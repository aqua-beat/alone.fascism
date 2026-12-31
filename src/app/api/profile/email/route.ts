import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getSessionUser, verifyPassword } from '@/lib/auth';

const schema = z.object({
  newEmail: z.string().trim().email(),
  currentPassword: z.string().min(1),
});

export async function PUT(req: Request) {
  const sessionUser = await getSessionUser();
  if (!sessionUser) {
    return NextResponse.json({ error: 'ログインが必要です。' }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: '有効なメールアドレスと現在のパスワードを入力してください。' }, { status: 400 });
  }

  const dbUser = await prisma.user.findUnique({ where: { id: sessionUser.id } });
  if (!dbUser || !(await verifyPassword(parsed.data.currentPassword, dbUser.passwordHash))) {
    return NextResponse.json({ error: '現在のパスワードが正しくありません。' }, { status: 401 });
  }

  const nextEmail = parsed.data.newEmail.toLowerCase();
  const conflict = await prisma.user.findFirst({
    where: { email: nextEmail, NOT: { id: dbUser.id } },
    select: { id: true },
  });
  if (conflict) {
    return NextResponse.json({ error: 'このメールアドレスはすでに使用されています。' }, { status: 409 });
  }

  await prisma.user.update({
    where: { id: dbUser.id },
    data: { email: nextEmail },
  });

  return NextResponse.json({ ok: true, email: nextEmail, message: 'メールアドレスを変更しました。' });
}
