import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth-helpers';

export async function GET() {
  const { session, error } = await requireAuth();
  if (error) return error;

  const warnings = await prisma.burnoutWarning.findMany({
    where: { userId: session!.user!.id, dismissed: false },
    orderBy: { createdAt: 'desc' },
    take: 10,
  });

  return NextResponse.json(warnings);
}

export async function PATCH(req: Request) {
  const { session, error } = await requireAuth();
  if (error) return error;

  const { id } = await req.json();

  await prisma.burnoutWarning.updateMany({
    where: { id, userId: session!.user!.id },
    data: { dismissed: true },
  });

  return NextResponse.json({ success: true });
}
