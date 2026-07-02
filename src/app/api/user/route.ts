import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth-helpers';
import { calculateBalance } from '@/lib/conflict-resolver';
import { tierLimits } from '@/lib/utils';

export async function GET(req: NextRequest) {
  const { session, error } = await requireAuth();
  if (error) return error;

  const userId = session!.user!.id;
  const { searchParams } = new URL(req.url);
  const period = searchParams.get('period') ?? 'week';

  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { subscription: true },
  });

  const limits = tierLimits(user?.subscription?.tier ?? 'FREE');
  const days = period === 'month' ? 30 : 7;
  const maxDays = Math.min(days, limits.statsHistoryDays);

  const since = new Date();
  since.setDate(since.getDate() - maxDays);

  const [activities, energyLogs, warnings, balanceReports] = await Promise.all([
    prisma.activity.findMany({
      where: { userId, startTime: { gte: since } },
    }),
    prisma.energyLog.findMany({
      where: { userId, loggedAt: { gte: since } },
      orderBy: { loggedAt: 'asc' },
    }),
    prisma.burnoutWarning.findMany({
      where: { userId, createdAt: { gte: since } },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.balanceReport.findMany({
      where: { userId, weekStart: { gte: since } },
      orderBy: { weekStart: 'desc' },
    }),
  ]);

  const balance = calculateBalance(activities);

  const categoryFrequency: Record<string, number> = {};
  for (const act of activities) {
    categoryFrequency[act.category] = (categoryFrequency[act.category] ?? 0) + 1;
  }

  const energyTrend = energyLogs.map((log) => ({
    date: log.loggedAt.toISOString().split('T')[0],
    energy: (log.energyBefore + log.energyAfter) / 2,
    mood: log.mood,
  }));

  const avgEnergy =
    energyLogs.length > 0
      ? energyLogs.reduce((s, l) => s + (l.energyBefore + l.energyAfter) / 2, 0) / energyLogs.length
      : 0;

  return NextResponse.json({
    balance,
    avgEnergy: Math.round(avgEnergy * 10) / 10,
    categoryFrequency,
    energyTrend,
    burnoutWarnings: warnings,
    balanceReports,
    totalActivities: activities.length,
    completedActivities: activities.filter((a) => a.status === 'COMPLETED').length,
  });
}

const onboardingSchema = z.object({
  sleepStart: z.string(),
  sleepEnd: z.string(),
  socialPreference: z.number().min(1).max(5),
  goals: z.array(z.string()),
  activityTypes: z.array(
    z.enum(['ACADEMIC', 'SOCIAL', 'WORK', 'EXTRACURRICULAR', 'REST', 'PERSONAL', 'OTHER']),
  ),
});

export async function POST(req: NextRequest) {
  const { session, error } = await requireAuth();
  if (error) return error;

  const body = await req.json();
  const parsed = onboardingSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const user = await prisma.user.update({
    where: { id: session!.user!.id },
    data: { ...parsed.data, onboardingDone: true },
  });

  await prisma.subscription.upsert({
    where: { userId: user.id },
    create: { userId: user.id, tier: 'FREE' },
    update: {},
  });

  return NextResponse.json(user);
}

export async function PATCH(req: NextRequest) {
  const { session, error } = await requireAuth();
  if (error) return error;

  const body = await req.json();
  const user = await prisma.user.update({
    where: { id: session!.user!.id },
    data: body,
  });

  return NextResponse.json(user);
}
