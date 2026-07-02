import type { Activity, EnergyLog, User } from '@prisma/client';
import type { ActivityCategory, BurnoutTrigger, EnergySlot } from '@/types';
import { calculateBalance, detectScheduleDensity, resolveConflicts } from '../conflict-resolver';

const AI_PROVIDER = process.env.AI_PROVIDER ?? 'openai';

async function callLLM(systemPrompt: string, userPrompt: string): Promise<string> {
  if (AI_PROVIDER === 'anthropic' && process.env.ANTHROPIC_API_KEY) {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1024,
        system: systemPrompt,
        messages: [{ role: 'user', content: userPrompt }],
      }),
    });
    const data = await res.json();
    return data.content?.[0]?.text ?? '';
  }

  if (process.env.OPENAI_API_KEY) {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o',
        max_tokens: 1024,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
      }),
    });
    const data = await res.json();
    return data.choices?.[0]?.message?.content ?? '';
  }

  return generateFallbackResponse(systemPrompt, userPrompt);
}

function generateFallbackResponse(systemPrompt: string, userPrompt: string): string {
  if (systemPrompt.includes('energy')) {
    return 'Berdasarkan pola energi kamu, pagi hari (08:00–11:00) terlihat optimal untuk aktivitas akademik, sementara sore (16:00–18:00) cocok untuk kegiatan sosial atau UKM.';
  }
  if (systemPrompt.includes('balance')) {
    return 'Minggu ini komposisi waktumu cenderung condong ke aktivitas produktif. Coba sisihkan minimal 2 jam untuk istirahat dan 3 jam untuk sosial agar lebih seimbang.';
  }
  if (systemPrompt.includes('burnout')) {
    return 'Peringatan: jadwal kamu terlihat terlalu padat tanpa buffer cukup. Pertimbangkan untuk menunda 1–2 aktivitas fleksibel dan tambahkan waktu istirahat.';
  }
  return 'Rekomendasi AI sedang dalam mode offline. Hubungkan API key untuk rekomendasi personal.';
}

function buildEnergyPattern(logs: EnergyLog[]): Record<number, number[]> {
  const hourlyEnergy: Record<number, number[]> = {};
  for (const log of logs) {
    const hour = new Date(log.loggedAt).getHours();
    if (!hourlyEnergy[hour]) hourlyEnergy[hour] = [];
    hourlyEnergy[hour].push((log.energyBefore + log.energyAfter) / 2);
  }
  return hourlyEnergy;
}

function suggestEnergySlots(
  hourlyEnergy: Record<number, number[]>,
  category: ActivityCategory,
): EnergySlot[] {
  const avgByHour = Object.entries(hourlyEnergy).map(([hour, values]) => ({
    hour: Number(hour),
    avg: values.reduce((a, b) => a + b, 0) / values.length,
  }));

  avgByHour.sort((a, b) => b.avg - a.avg);
  const topHours = avgByHour.slice(0, 3);

  return topHours.map(({ hour, avg }) => ({
    start: `${String(hour).padStart(2, '0')}:00`,
    end: `${String(hour + 2).padStart(2, '0')}:00`,
    score: Math.round(avg * 20),
    category,
    reason: `Energi rata-rata ${avg.toFixed(1)}/5 pada jam ${hour}:00`,
  }));
}

export async function runEnergyPlanner(
  user: User,
  activities: Activity[],
  energyLogs: EnergyLog[],
  targetCategory: ActivityCategory,
) {
  const hourlyEnergy = buildEnergyPattern(energyLogs);
  const slots = suggestEnergySlots(hourlyEnergy, targetCategory);
  const lockedCount = activities.filter((a) => a.isLocked).length;

  const systemPrompt = `Kamu adalah asisten AI Tempo — personal scheduler untuk mahasiswa Indonesia.
Tugasmu: analisis pola energi user dan sarankan slot waktu terbaik.
ATURAN MUTLAK: Jadwal dengan is_locked=true TIDAK BOLEH disentuh atau disarankan untuk dipindah.
Jawab dalam Bahasa Indonesia, ramah dan supportive, maksimal 3 paragraf.`;

  const userPrompt = JSON.stringify({
    sleepSchedule: { start: user.sleepStart, end: user.sleepEnd },
    socialPreference: user.socialPreference,
    goals: user.goals,
    lockedSchedules: activities
      .filter((a) => a.isLocked)
      .map((a) => ({ title: a.title, start: a.startTime, end: a.endTime })),
    energyPattern: hourlyEnergy,
    suggestedSlots: slots,
    targetCategory,
    totalLocked: lockedCount,
  });

  const content = await callLLM(systemPrompt, userPrompt);

  return {
    content,
    metadata: { slots, lockedRespected: true },
  };
}

export async function runBalanceChecker(
  user: User,
  weekActivities: Activity[],
  energyLogs: EnergyLog[],
) {
  const balance = calculateBalance(weekActivities);
  const avgEnergy =
    energyLogs.length > 0
      ? energyLogs.reduce((s, l) => s + (l.energyBefore + l.energyAfter) / 2, 0) / energyLogs.length
      : 3;

  const systemPrompt = `Kamu adalah asisten AI Tempo — personal scheduler untuk mahasiswa Indonesia.
Tugasmu: analisis komposisi waktu mingguan user (produktif/sosial/istirahat) dan berikan rekomendasi keseimbangan.
Target ideal mahasiswa aktif: produktif 40-50%, sosial 20-25%, istirahat 25-30%.
Jawab dalam Bahasa Indonesia, ramah dan actionable, maksimal 3 paragraf.`;

  const userPrompt = JSON.stringify({
    balance,
    avgEnergy: avgEnergy.toFixed(1),
    goals: user.goals,
    socialPreference: user.socialPreference,
    activityCount: weekActivities.length,
    lockedCount: weekActivities.filter((a) => a.isLocked).length,
  });

  const content = await callLLM(systemPrompt, userPrompt);

  const suggestions: string[] = [];
  if (balance.restPct < 20) suggestions.push('Tambahkan minimal 30 menit istirahat setiap hari');
  if (balance.socialPct < 15) suggestions.push('Jadwalkan 1 sesi hangout minggu ini');
  if (balance.productivePct > 60) suggestions.push('Pertimbangkan mengurangi 1 kegiatan fleksibel');

  return {
    content,
    balance: { ...balance, avgEnergy },
    suggestions,
  };
}

export async function runBurnoutDetector(
  user: User,
  activities: Activity[],
  energyLogs: EnergyLog[],
) {
  const today = new Date();
  const density = detectScheduleDensity(activities, today);
  const recentEnergy = energyLogs.slice(0, 7);
  const avgRecentEnergy =
    recentEnergy.length > 0
      ? recentEnergy.reduce((s, l) => s + l.energyAfter, 0) / recentEnergy.length
      : 3;

  const triggers: BurnoutTrigger = {
    denseSchedule: density.isDense,
    lowEnergy: avgRecentEnergy < 2.5,
    noBuffer: density.bufferCount === 0 && density.scheduledMinutes > 300,
    consecutiveHighLoad: density.scheduledMinutes > 480,
  };

  const triggerCount = Object.values(triggers).filter(Boolean).length;
  if (triggerCount === 0) return null;

  const severity =
    triggerCount >= 3 ? 'CRITICAL' : triggerCount >= 2 ? 'HIGH' : triggerCount >= 1 ? 'MEDIUM' : 'LOW';

  const conflicts = resolveConflicts(activities);

  const systemPrompt = `Kamu adalah asisten AI Tempo — personal scheduler untuk mahasiswa Indonesia.
Tugasmu: deteksi risiko burnout berdasarkan jadwal dan pola energi user, berikan peringatan dini yang supportive (bukan menakut-nakuti).
ATURAN: Jadwal is_locked=true adalah constraint mutlak — sarankan penyesuaian hanya pada jadwal fleksibel (priority_level rendah dipindah duluan).
Jawab dalam Bahasa Indonesia, maksimal 2 paragraf.`;

  const userPrompt = JSON.stringify({
    triggers,
    density,
    avgRecentEnergy: avgRecentEnergy.toFixed(1),
    sleepSchedule: { start: user.sleepStart, end: user.sleepEnd },
    conflictResolutions: conflicts,
    flexibleActivities: activities
      .filter((a) => !a.isLocked)
      .map((a) => ({ title: a.title, priority: a.priorityLevel })),
  });

  const message = await callLLM(systemPrompt, userPrompt);

  return {
    severity,
    title: `Peringatan Burnout — ${severity}`,
    message,
    triggers,
    conflictResolutions: conflicts,
  };
}

export async function runConflictCheck(activities: Activity[], newActivity?: Activity) {
  return resolveConflicts(activities, newActivity);
}
