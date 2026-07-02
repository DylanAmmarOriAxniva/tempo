import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth-helpers';
import {
  runEnergyPlanner,
  runBalanceChecker,
  runBurnoutDetector,
} from '@/lib/ai/orchestrator';
import { tierLimits } from '@/lib/utils';

const requestSchema = z.object({
  type: z.enum(['energy-planner', 'balance-checker', 'burnout-detector']),
  category: z
    .enum(['ACADEMIC', 'SOCIAL', 'WORK', 'EXTRACURRICULAR', 'REST', 'PERSONAL', 'OTHER'])
    .optional(),
});

export async function POST(req: NextRequest) {
  const { session, error } = await requireAuth();
  if (error) return error;

  const body = await req.json();
  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const userId = session!.user!.id;
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { subscription: true },
  });

  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

  const tier = user.subscription?.tier ?? 'FREE';
  const limits = tierLimits(tier);

  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);

  const weekCount = await prisma.scheduleRecommendation.count({
    where: { userId, createdAt: { gte: weekAgo } },
  });

  if (weekCount >= limits.aiRecommendationsPerWeek) {
    return NextResponse.json(
      { error: 'Batas rekomendasi AI mingguan tercapai. Upgrade ke Premium untuk lebih banyak.' },
      { status: 429 },
    );
  }

  const activities = await prisma.activity.findMany({
    where: { userId, status: 'SCHEDULED' },
  });

  const energyLogs = await prisma.energyLog.findMany({
    where: { userId },
    orderBy: { loggedAt: 'desc' },
    take: 50,
  });

  const { type, category } = parsed.data;

  if (type === 'energy-planner') {
    const result = await runEnergyPlanner(
      user,
      activities,
      energyLogs,
      category ?? 'ACADEMIC',
    );

    const recommendation = await prisma.scheduleRecommendation.create({
      data: {
        userId,
        type: 'ENERGY_PLANNER',
        title: 'Rekomendasi Slot Energi',
        content: result.content,
        metadata: JSON.parse(JSON.stringify(result.metadata)),
      },
    });

    return NextResponse.json(recommendation);
  }

  if (type === 'balance-checker') {
    if (!limits.balanceReports) {
      return NextResponse.json(
        { error: 'Balance Checker memerlukan Premium' },
        { status: 403 },
      );
    }

    const weekActivities = activities.filter((a) => a.startTime >= weekAgo);
    const result = await runBalanceChecker(user, weekActivities, energyLogs);

    const { start, end } = { start: weekAgo, end: new Date() };

    const report = await prisma.balanceReport.create({
      data: {
        userId,
        weekStart: start,
        weekEnd: end,
        productivePct: result.balance.productivePct,
        socialPct: result.balance.socialPct,
        restPct: result.balance.restPct,
        otherPct: result.balance.otherPct,
        avgEnergy: result.balance.avgEnergy,
        aiSummary: result.content,
        suggestions: JSON.parse(JSON.stringify(result.suggestions)),
      },
    });

    await prisma.scheduleRecommendation.create({
      data: {
        userId,
        type: 'BALANCE_CHECKER',
        title: 'Laporan Keseimbangan Mingguan',
        content: result.content,
        metadata: JSON.parse(JSON.stringify({ balance: result.balance, suggestions: result.suggestions })),
      },
    });

    return NextResponse.json(report);
  }

  if (type === 'burnout-detector') {
    if (!limits.burnoutAlerts) {
      return NextResponse.json(
        { error: 'Burnout Early Warning memerlukan Premium' },
        { status: 403 },
      );
    }

    const result = await runBurnoutDetector(user, activities, energyLogs);

    if (!result) {
      return NextResponse.json({ message: 'Tidak ada risiko burnout terdeteksi', severity: null });
    }

    const warning = await prisma.burnoutWarning.create({
      data: {
        userId,
        severity: result.severity as 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL',
        title: result.title,
        message: result.message,
        triggers: JSON.parse(JSON.stringify(result.triggers)),
      },
    });

    return NextResponse.json(warning);
  }

  return NextResponse.json({ error: 'Unknown type' }, { status: 400 });
}

export async function GET(req: NextRequest) {
  const { session, error } = await requireAuth();
  if (error) return error;

  const recommendations = await prisma.scheduleRecommendation.findMany({
    where: { userId: session!.user!.id },
    orderBy: { createdAt: 'desc' },
    take: 20,
  });

  return NextResponse.json(recommendations);
}
