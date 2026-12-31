import crypto from "crypto";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { prisma } from "./prisma";

export const SESSION_COOKIE_NAME = "af_session";
const SESSION_DAYS = 7;

export function hashToken(raw: string) {
  return crypto.createHash("sha256").update(raw).digest("hex");
}

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

export async function createSession(userId: string) {
  const token = crypto.randomBytes(32).toString("base64url");
  const tokenHash = hashToken(token);
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);

  await prisma.session.create({
    data: { userId, tokenHash, expiresAt },
  });

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
}

export async function destroySession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (token) {
    await prisma.session.deleteMany({
      where: { tokenHash: hashToken(token) },
    });
  }
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function getSessionUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const session = await prisma.session.findUnique({
    where: { tokenHash: hashToken(token) },
    include: {
      user: {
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
      },
    },
  });

  if (!session || session.expiresAt < new Date()) {
    return null;
  }
  return session.user;
}

/**
 * 渡されたユーザーが管理者（サイトオーナー）かどうかを判定する。
 *
 * 環境変数 `ADMIN_EMAIL` とユーザーのメールアドレスを
 * 大文字・小文字を区別せず比較する。
 *
 * @param user - 判定対象のセッションユーザー（未ログイン時は `null`）
 * @returns 管理者であれば `true`、それ以外は `false`
 */
export function isAdminUser(user: { email: string } | null | undefined) {
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (!user || !adminEmail) return false;
  return user.email.toLowerCase() === adminEmail;
}
