import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSessionUser, isAdminUser } from '@/lib/auth';
import { uploadToAloneFascism } from '@/lib/cloudinary';

const schema = z.object({
  dataUrl: z.string().min(20).max(8_000_000),
  subFolder: z.enum(['posts', 'avatars']).optional().default('posts'),
});

const MAX_BYTES = 5 * 1024 * 1024;

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'ログインが必要です。' }, { status: 401 });
  }
  if (!isAdminUser(user)) return NextResponse.json({ error: '画像アップロード権限がありません。' }, { status: 403 });

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: '画像データの形式が正しくありません。' }, { status: 400 });
  }

  const match = /^data:(image\/(?:jpeg|png|webp|gif));base64,([A-Za-z0-9+/=]+)$/.exec(
    parsed.data.dataUrl
  );
  if (!match) {
    return NextResponse.json(
      { error: 'JPEG / PNG / WebP / GIF 画像のみアップロードできます。' },
      { status: 400 }
    );
  }

  const buffer = Buffer.from(match[2], 'base64');
  if (buffer.length > MAX_BYTES) {
    return NextResponse.json({ error: '画像サイズは5MB以内にしてください。' }, { status: 400 });
  }

  try {
    const result = await uploadToAloneFascism(parsed.data.dataUrl, parsed.data.subFolder);
    return NextResponse.json(result);
  } catch (err) {
    console.error('Cloudinary upload error:', err);
    return NextResponse.json(
      { error: 'Cloudinary へのアップロードに失敗しました。.env のキー設定を確認してください。' },
      { status: 500 }
    );
  }
}
