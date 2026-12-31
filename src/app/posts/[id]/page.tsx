import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth';
import { PostActions } from '@/components/PostActions';

export const dynamic = 'force-dynamic';

export default async function PostDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [user, post] = await Promise.all([
    getSessionUser(),
    prisma.post.findUnique({
      where: { id },
      include: {
        author: {
          select: { id: true, displayName: true, handle: true, avatarUrl: true },
        },
        _count: { select: { likes: true } },
        likes: { select: { userId: true } },
      },
    }),
  ]);

  if (!post) notFound();

  const isOwner = Boolean(user && user.id === post.authorId);
  const initialLiked = Boolean(user && post.likes.some((l) => l.userId === user.id));
  const dateText = post.createdAt.toISOString().slice(0, 10).replaceAll('-', '.');

  return (
    <div className="bg-white text-dark">
      <header className="border-bottom bg-white">
        <div
          className="container py-2 d-flex align-items-center justify-content-between"
          style={{ maxWidth: 960 }}
        >
          <Link href="/" className="text-decoration-none text-dark fw-bold fs-4">
            NEO FASCIO
          </Link>
          <Link href="/" className="btn btn-sm btn-light border">
            一覧に戻る
          </Link>
        </div>
      </header>

      <main className="container py-4 py-md-5" style={{ maxWidth: 960 }}>
        <div className="row g-0 border rounded-3 overflow-hidden bg-white">
          {/* 左カラム：記事画像 */}
          <div className="col-12 col-md-7 bg-light">
            <div className="ratio ratio-1x1 h-100">
              {post.imageUrl ? (
                <Image
                  src={post.imageUrl}
                  alt={post.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 560px"
                  className="object-fit-cover"
                  priority
                />
              ) : (
                <div className="d-flex flex-column justify-content-between p-5 bg-light">
                  <span className="text-secondary small">
                    {post.category} · {dateText}
                  </span>
                  <h2 className="h3 fw-bold mb-0">{post.title}</h2>
                  <span className="text-secondary small">@{post.author.handle}</span>
                </div>
              )}
            </div>
          </div>

          {/* 右カラム：投稿者・本文・いいね/編集/削除 */}
          <div className="col-12 col-md-5 d-flex flex-column p-4 border-start">
            {/* 投稿者ヘッダー（横並び） */}
            <div className="d-flex align-items-center gap-2 pb-3 border-bottom">
              <div
                className="position-relative flex-shrink-0 rounded-circle border overflow-hidden d-flex align-items-center justify-content-center bg-light fw-bold small"
                style={{ width: 36, height: 36 }}
              >
                {post.author.avatarUrl ? (
                  <Image
                    src={post.author.avatarUrl}
                    alt={post.author.displayName}
                    fill
                    sizes="36px"
                    className="object-fit-cover"
                  />
                ) : (
                  post.author.displayName.slice(0, 1)
                )}
              </div>
              <div className="min-w-0">
                <div className="fw-semibold small text-truncate">
                  {post.author.displayName}
                </div>
                <div className="text-secondary" style={{ fontSize: 12 }}>
                  @{post.author.handle}
                  {post.location ? ` · ${post.location}` : ''}
                </div>
              </div>
            </div>

            {/* 本文エリア */}
            <div className="flex-grow-1 py-4" style={{ maxHeight: 420, overflowY: 'auto' }}>
              <div className="text-secondary mb-2" style={{ fontSize: 12 }}>
                {post.category} · {dateText}
              </div>
              <h1 className="h5 fw-bold mb-3">{post.title}</h1>
              <div className="small lh-lg" style={{ whiteSpace: 'pre-wrap' }}>
                {post.content}
              </div>
              {post.tags.length > 0 && (
                <div className="d-flex flex-wrap gap-2 mt-3 small" style={{ color: '#00376b' }}>
                  {post.tags.map((t) => (
                    <span key={t}>#{t}</span>
                  ))}
                </div>
              )}
            </div>

            {/* アクション欄 */}
            <PostActions
              postId={post.id}
              initialLiked={initialLiked}
              initialLikeCount={post._count.likes}
              isOwner={isOwner}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
