import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser, isAdminUser } from "@/lib/auth";

const postSchema = z.object({
  title: z.string().trim().min(1).max(120),
  content: z.string().trim().min(1).max(12000),
  category: z
    .enum(["開発記録", "技術", "ポートフォリオ", "思考・コラム"])
    .default("開発記録"),
  location: z.string().trim().max(80).optional().default(""),
  imageUrl: z.string().trim().max(600).optional().default(""),
  tags: z
    .array(z.string().trim().min(1).max(30))
    .max(10)
    .optional()
    .default([]),
});

function isSafeImageUrl(url: string) {
  if (!url) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json(
      { error: "ログインが必要です。" },
      { status: 401 },
    );
  }
  if (!isAdminUser(user)) {
    return NextResponse.json(
      { error: "編集権限がありません。" },
      { status: 403 },
    );
  }
  const { id } = await params;

  const existing = await prisma.post.findUnique({
    where: { id },
    select: { authorId: true },
  });
  if (!existing) {
    return NextResponse.json(
      { error: "記事が見つかりません。" },
      { status: 404 },
    );
  }
  if (existing.authorId !== user.id) {
    return NextResponse.json(
      { error: "編集権限がありません。" },
      { status: 403 },
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = postSchema.safeParse(body);
  if (!parsed.success || !isSafeImageUrl(parsed.data.imageUrl)) {
    return NextResponse.json(
      { error: "入力内容を確認してください。" },
      { status: 400 },
    );
  }

  const post = await prisma.post.update({
    where: { id },
    data: {
      title: parsed.data.title,
      excerpt: parsed.data.content.replace(/\s+/g, " ").slice(0, 96),
      content: parsed.data.content,
      category: parsed.data.category,
      location: parsed.data.location,
      imageUrl: parsed.data.imageUrl,
      tags: Array.from(
        new Set(parsed.data.tags.map((t) => t.replace(/^#/, ""))),
      ),
    },
  });

  return NextResponse.json({ post });
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json(
      { error: "ログインが必要です。" },
      { status: 401 },
    );
  }
  if (!isAdminUser(user)) {
    return NextResponse.json(
      { error: "削除権限がありません。" },
      { status: 403 },
    );
  }
  const { id } = await params;

  const existing = await prisma.post.findUnique({
    where: { id },
    select: { authorId: true },
  });
  if (!existing) {
    return NextResponse.json(
      { error: "記事が見つかりません。" },
      { status: 404 },
    );
  }
  if (existing.authorId !== user.id) {
    return NextResponse.json(
      { error: "削除権限がありません。" },
      { status: 403 },
    );
  }

  await prisma.post.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
