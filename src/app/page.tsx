import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [user, posts] = await Promise.all([
    getSessionUser(),
    prisma.post.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        author: {
          select: { displayName: true, handle: true, avatarUrl: true },
        },
        _count: { select: { likes: true } },
      },
    }),
  ]);

  const totalLikes = posts.reduce((sum, p) => sum + p._count.likes, 0);

  return (
    <div className="min-vh-100 bg-white text-dark">
      {/* ヘッダー（ライト固定） */}
      <header className="sticky-top bg-white border-bottom">
        <div className="container py-2 d-flex align-items-center justify-content-between" style={{ maxWidth: 960 }}>
          <Link href="/" className="text-decoration-none text-dark fw-bold fs-5">
            独りファシズム
          </Link>
          <div className="d-flex align-items-center gap-3">
            <Link href="/posts/new" className="btn btn-sm text-white fw-semibold" style={{ backgroundColor: '#0095f6' }}>
              新規投稿
            </Link>
            {user ? (
              <Link href="/profile" className="text-decoration-none text-dark small fw-medium">
                {user.displayName}
              </Link>
            ) : (
              <Link href="/login" className="text-decoration-none text-secondary small fw-medium">
                ログイン
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="container py-5" style={{ maxWidth: 935 }}>
        {/* Instagram 風プロフィールヘッダー */}
        <section className="row align-items-center g-4 pb-5 border-bottom">
          <div className="col-12 col-sm-4 text-center">
            <div
              className="rounded-circle border d-inline-flex align-items-center justify-content-center bg-light fw-bold fs-1"
              style={{ width: 132, height: 132 }}
            >
              独
            </div>
          </div>
          <div className="col-12 col-sm-8">
            <div className="d-flex flex-wrap align-items-center gap-3 mb-3">
              <h1 className="h4 mb-0 fw-semibold">@alone_fascism</h1>
              <Link href="/posts/new" className="btn btn-sm btn-light border fw-semibold">
                記事を投稿
              </Link>
              {user ? (
                <Link href="/profile" className="btn btn-sm btn-light border fw-semibold">
                  プロフィール編集
                </Link>
              ) : (
                <Link href="/signup" className="btn btn-sm btn-light border fw-semibold">
                  新規登録
                </Link>
              )}
            </div>

            <div className="d-flex gap-4 mb-3 small">
              <span><strong>{posts.length}</strong> 投稿</span>
              <span><strong>{totalLikes}</strong> いいね</span>
            </div>

            <div className="small">
              <div className="fw-bold mb-1">独りファシズム</div>
              <p className="text-secondary mb-1">
                転職活動用ポートフォリオ＆ブログ。Next.js v16 / TypeScript / Bootstrap / PostgreSQL / Prisma / Cloudinary。
              </p>
            </div>
          </div>
        </section>

        {/* 3列 Instagram グリッド */}
        <section className="pt-4">
          {posts.length === 0 ? (
            <div className="text-center py-5 border rounded bg-light">
              <p className="text-secondary mb-3 small">まだ投稿がありません。</p>
              <Link href="/posts/new" className="btn btn-sm text-white fw-semibold" style={{ backgroundColor: '#0095f6' }}>
                最初の記事を投稿する
              </Link>
            </div>
          ) : (
            <div className="row g-2 g-md-3">
              {posts.map((post) => (
                <div className="col-4" key={post.id}>
                  <Link
                    href={`/posts/${post.id}`}
                    className="d-block ratio ratio-1x1 overflow-hidden bg-light border text-decoration-none text-dark"
                  >
                    {post.imageUrl ? (
                      <img
                        src={post.imageUrl}
                        alt={post.title}
                        className="w-100 h-100 object-fit-cover"
                      />
                    ) : (
                      <div className="d-flex flex-column justify-content-between p-3 bg-light">
                        <span className="text-secondary" style={{ fontSize: 11 }}>{post.category}</span>
                        <span className="fw-semibold small">{post.title}</span>
                        <span className="text-secondary" style={{ fontSize: 11 }}>@{post.author.handle}</span>
                      </div>
                    )}
                  </Link>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
