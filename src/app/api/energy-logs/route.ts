import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth-helpers';

const logSchema = z.object({
  activityId: z.string().optional(),
  energyBefore: z.number().min(1).max(5),
  energyAfter: z.number().min(1).max(5),
  mood: z.number().min(1).max(5).optional(),
  notes: z.string().optional(),
});

export async function GET(req: NextRequest) {
  const { session, error } = await requireAuth();
  if (error) return error;

  const { searchParams } = new URL(req.url);
  const days = Number(searchParams.get('days') ?? 30);

  const since = new Date();
  since.setDate(since.getDate() - days);

  const logs = await prisma.energyLog.findMany({
    where: { userId: session!.user!.id, loggedAt: { gte: since } },
    orderBy: { loggedAt: 'desc' },
    include: { activity: { select: { title: true, category: true } } },
  });

  return NextResponse.json(logs);
}

export async function POST(req: NextRequest) {
  const { session, error } = await requireAuth();
  if (error) return error;

  const body = await req.json();
  const parsed = logSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const log = await prisma.energyLog.create({
    data: {
      ...parsed.data,
      userId: session!.user!.id,
    },
  });

  if (parsed.data.activityId) {
    await prisma.activity.update({
      where: { id: parsed.data.activityId },
      data: { status: 'COMPLETED' },
    });
  }

  return NextResponse.json(log, { status: 201 });
}
