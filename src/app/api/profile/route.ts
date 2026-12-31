import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth';

const schema = z.object({
  displayName: z.string().trim().min(1).max(50),
  handle: z.string().trim().min(2).max(30).regex(/^[a-zA-Z0-9_.-]+$/),
  headline: z.string().trim().max(100).optional().default(''),
  bio: z.string().trim().max(600).optional().default(''),
  location: z.string().trim().max(80).optional().default(''),
  websiteUrl: z.string().trim().max(300).optional().default(''),
  skills: z.string().trim().max(400).optional().default(''),
  avatarUrl: z.string().trim().max(600).optional().default(''),
});

function isSafeUrl(url: string) {
  if (!url) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export async function PUT(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'ログインが必要です。' }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (
    !parsed.success ||
    !isSafeUrl(parsed.data.websiteUrl) ||
    !isSafeUrl(parsed.data.avatarUrl)
  ) {
    return NextResponse.json({ error: '入力内容または URL を確認してください。' }, { status: 400 });
  }

  const nextHandle = parsed.data.handle.toLowerCase();
  const conflict = await prisma.user.findFirst({
    where: { handle: nextHandle, NOT: { id: user.id } },
    select: { id: true },
  });
  if (conflict) {
    return NextResponse.json({ error: 'このハンドルはすでに使用されています。' }, { status: 409 });
  }

  const updated = await prisma.user.update({
    where: { id: user.id },
    data: {
      displayName: parsed.data.displayName,
      handle: nextHandle,
      headline: parsed.data.headline,
      bio: parsed.data.bio,
      location: parsed.data.location,
      websiteUrl: parsed.data.websiteUrl,
      skills: parsed.data.skills,
      avatarUrl: parsed.data.avatarUrl,
    },
    select: {
      id: true,
      email: true,
      handle: true,
      displayName: true,
      headline: true,
      bio: true,
      location: true,
      websiteUrl: true,
      skills: true,
      avatarUrl: true,
    },
  });

  return NextResponse.json({ user: updated });
}
