import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import {
  createSession,
  getSessionUser,
  hashPassword,
  verifyPassword,
} from '@/lib/auth';

const schema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8).max(128),
});

export async function PUT(req: Request) {
  const sessionUser = await getSessionUser();
  if (!sessionUser) {
    return NextResponse.json({ error: 'ログインが必要です。' }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: '現在のパスワードと8文字以上の新しいパスワードを入力してください。' },
      { status: 400 }
    );
  }

  const dbUser = await prisma.user.findUnique({ where: { id: sessionUser.id } });
  if (!dbUser || !(await verifyPassword(parsed.data.currentPassword, dbUser.passwordHash))) {
    return NextResponse.json({ error: '現在のパスワードが正しくありません。' }, { status: 401 });
  }

  const passwordHash = await hashPassword(parsed.data.newPassword);
  await prisma.$transaction([
    prisma.user.update({
      where: { id: dbUser.id },
      data: { passwordHash },
    }),
    prisma.session.deleteMany({
      where: { userId: dbUser.id },
    }),
  ]);
  await createSession(dbUser.id);

  return NextResponse.json({ ok: true, message: 'パスワードを変更しました。' });
}
