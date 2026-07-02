import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth-helpers';
import { runConflictCheck } from '@/lib/ai/orchestrator';

const updateSchema = z.object({
  title: z.string().min(1).optional(),
  description: z.string().optional(),
  category: z.enum(['ACADEMIC', 'SOCIAL', 'WORK', 'EXTRACURRICULAR', 'REST', 'PERSONAL', 'OTHER']).optional(),
  startTime: z.string().datetime().optional(),
  endTime: z.string().datetime().optional(),
  isLocked: z.boolean().optional(),
  priorityLevel: z.number().min(1).max(5).optional(),
  status: z.enum(['SCHEDULED', 'COMPLETED', 'CANCELLED', 'SKIPPED']).optional(),
  location: z.string().optional(),
});

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { session, error } = await requireAuth();
  if (error) return error;

  const { id } = await params;
  const activity = await prisma.activity.findFirst({
    where: { id, userId: session!.user!.id },
    include: { energyLogs: true },
  });

  if (!activity) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json(activity);
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { session, error } = await requireAuth();
  if (error) return error;

  const { id } = await params;
  const existing = await prisma.activity.findFirst({
    where: { id, userId: session!.user!.id },
  });

  if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  if (existing.isLocked && (await req.clone().json()).startTime) {
    return NextResponse.json(
      { error: 'Jadwal terkunci tidak dapat digeser' },
      { status: 403 },
    );
  }

  const body = await req.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const data = parsed.data;
  const updateData: Record<string, unknown> = { ...data };
  if (data.startTime) updateData.startTime = new Date(data.startTime);
  if (data.endTime) updateData.endTime = new Date(data.endTime);
  if (data.isLocked === true) updateData.priorityLevel = 5;

  const activity = await prisma.activity.update({
    where: { id },
    data: updateData,
  });

  const allActivities = await prisma.activity.findMany({
    where: { userId: session!.user!.id, status: 'SCHEDULED' },
  });
  const conflicts = await runConflictCheck(allActivities);

  return NextResponse.json({ activity, conflicts });
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { session, error } = await requireAuth();
  if (error) return error;

  const { id } = await params;
  const existing = await prisma.activity.findFirst({
    where: { id, userId: session!.user!.id },
  });

  if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  await prisma.activity.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
