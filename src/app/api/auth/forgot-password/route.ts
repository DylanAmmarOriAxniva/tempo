import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import crypto from 'crypto';
import { prisma } from '@/lib/prisma';

const requestSchema = z.object({
  identifier: z.string().min(3).max(120),
});

function sha256(input: string) {
  return crypto.createHash('sha256').update(input).digest('hex');
}

async function sendResetEmail(params: {
  toEmail: string;
  token: string;
}) {
  const baseUrl = process.env.NEXTAUTH_URL ?? process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';
  const resetUrl = `${baseUrl}/reset-password?token=${encodeURIComponent(params.token)}`;

  // MVP: tanpa integrasi email (agar build tetap jalan tanpa dependency).
  // Saat produksi, ganti fungsi ini dengan provider email (Resend/SendGrid/Nodemailer).
  // Untuk dev, kita log link reset di server.
  console.log(`[Tempo] Reset password link for ${params.toEmail}: ${resetUrl}`);
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const identifier = parsed.data.identifier.trim();

  const user = await prisma.user.findFirst({
    where: {
      OR: [{ email: identifier }, { username: identifier }],
    },
  });

  // Jangan bocorkan apakah user ada atau tidak.
  if (!user) {
    return NextResponse.json({ message: 'Jika akun ditemukan, kami akan kirim instruksi reset password.' });
  }

  const token = crypto.randomBytes(32).toString('hex');
  const tokenHash = sha256(token);
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 jam

  await prisma.passwordResetToken.create({
    data: {
      userId: user.id,
      tokenHash,
      expiresAt,
    },
  });

  await sendResetEmail({ toEmail: user.email, token });

  return NextResponse.json({ message: 'Jika akun ditemukan, kami akan kirim instruksi reset password.' });
}

