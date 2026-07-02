import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import crypto from 'crypto';
import { prisma } from '@/lib/prisma';
import { createPasswordHash } from '@/lib/password';

const requestSchema = z.object({
  token: z.string().min(20),
  newPassword: z.string().min(8).max(200),
});

function sha256(input: string) {
  return crypto.createHash('sha256').update(input).digest('hex');
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { token, newPassword } = parsed.data;
  const tokenHash = sha256(token);

  const resetToken = await prisma.passwordResetToken.findFirst({
    where: {
      tokenHash,
      usedAt: null,
      expiresAt: { gt: new Date() },
    },
  });

  if (!resetToken) {
    return NextResponse.json(
      { error: 'Token reset password tidak valid atau sudah kedaluwarsa.' },
      { status: 400 },
    );
  }

  const passwordHash = createPasswordHash(newPassword);

  await prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: resetToken.userId },
      data: { passwordHash, passwordUpdatedAt: new Date() },
    });

    await tx.passwordResetToken.update({
      where: { id: resetToken.id },
      data: { usedAt: new Date() },
    });
  });

  return NextResponse.json({ success: true, message: 'Password berhasil diubah.' });
}

