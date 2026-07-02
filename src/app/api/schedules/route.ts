import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth-helpers';
import { runConflictCheck } from '@/lib/ai/orchestrator';

const createSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  category: z.enum(['ACADEMIC', 'SOCIAL', 'WORK', 'EXTRACURRICULAR', 'REST', 'PERSONAL', 'OTHER']),
  startTime: z.string().datetime(),
  endTime: z.string().datetime(),
  isLocked: z.boolean().default(false),
  priorityLevel: z.number().min(1).max(5).default(3),
  location: z.string().optional(),
  color: z.string().optional(),
});

export async function GET(req: NextRequest) {
  const { session, error } = await requireAuth();
  if (error) return error;

  const { searchParams } = new URL(req.url);
  const start = searchParams.get('start');
  const end = searchParams.get('end');

  const where: Record<string, unknown> = { userId: session!.user!.id };
  if (start && end) {
    where.startTime = { gte: new Date(start) };
    where.endTime = { lte: new Date(end) };
  }

  const activities = await prisma.activity.findMany({
    where,
    orderBy: { startTime: 'asc' },
    include: { energyLogs: true },
  });

  return NextResponse.json(activities);
}

export async function POST(req: NextRequest) {
  const { session, error } = await requireAuth();
  if (error) return error;

  const body = await req.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const data = parsed.data;
  const priorityLevel = data.isLocked ? 5 : data.priorityLevel;

  const activity = await prisma.activity.create({
    data: {
      ...data,
      priorityLevel,
      startTime: new Date(data.startTime),
      endTime: new Date(data.endTime),
      userId: session!.user!.id,
    },
  });

  const allActivities = await prisma.activity.findMany({
    where: { userId: session!.user!.id, status: 'SCHEDULED' },
  });

  const conflicts = await runConflictCheck(allActivities, activity);

  return NextResponse.json({ activity, conflicts }, { status: 201 });
}
