import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { hashToken } from '@/lib/auth';

const schema = z.object({
  email: z.string().trim().email(),
});

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: '有効なメールアドレスを入力してください。' },
      { status: 400 }
    );
  }

  const email = parsed.data.email.toLowerCase();
  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });

  if (!user) {
    return NextResponse.json({
      ok: true,
      message: '登録済みのメールアドレスであれば、6桁の再設定コードを発行しました。',
    });
  }

  const code = String(crypto.randomInt(100000, 999999));
  const codeHash = hashToken(code);
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

  await prisma.passwordResetToken.deleteMany({ where: { userId: user.id } });
  await prisma.passwordResetToken.create({
    data: { userId: user.id, codeHash, expiresAt },
  });

  return NextResponse.json({
    ok: true,
    message: '6桁の再設定コードを発行しました（有効期限15分）。',
    previewCode: process.env.NODE_ENV !== 'production' ? code : undefined,
  });
}
