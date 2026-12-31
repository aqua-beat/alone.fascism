import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { createSession, hashPassword } from "@/lib/auth";

const signupSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(8),
  displayName: z.string().trim().min(1).max(50),
  handle: z
    .string()
    .trim()
    .min(2)
    .max(30)
    .regex(/^[a-zA-Z0-9_.-]+$/),
});

export async function POST(req: Request) {
  if (process.env.ALLOW_SIGNUP !== "true") {
    return NextResponse.json(
      { error: "現在、新規登録は受け付けていません。" },
      { status: 403 },
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = signupSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          "入力内容を確認してください（有効なメールアドレス、パスワード8文字以上、ハンドルは英数字2〜30文字）。",
      },
      { status: 400 },
    );
  }

  const email = parsed.data.email.toLowerCase();
  const handle = parsed.data.handle.toLowerCase();

  const exists = await prisma.user.findFirst({
    where: { OR: [{ email }, { handle }] },
    select: { id: true },
  });
  if (exists) {
    return NextResponse.json(
      { error: "このメールアドレスまたはハンドルはすでに登録されています。" },
      { status: 409 },
    );
  }

  const user = await prisma.user.create({
    data: {
      email,
      handle,
      displayName: parsed.data.displayName,
      passwordHash: await hashPassword(parsed.data.password),
      headline: "エンジニア / 転職活動中",
    },
    select: { id: true, handle: true, displayName: true, email: true },
  });

  await createSession(user.id);
  return NextResponse.json({ user }, { status: 201 });
}
