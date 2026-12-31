import Link from "next/link";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { getSessionUser, isAdminUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

function safeHref(url: string) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:"
      ? url
      : "";
  } catch {
    return "";
  }
}

export default async function HomePage() {
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();

  const [user, ownerProfile, posts] = await Promise.all([
    getSessionUser(),
    adminEmail
      ? prisma.user.findUnique({
          where: { email: adminEmail },
          select: {
            displayName: true,
            handle: true,
            headline: true,
            bio: true,
            location: true,
            websiteUrl: true,
            skills: true,
            avatarUrl: true,
          },
        })
      : prisma.user.findFirst({
          orderBy: { createdAt: "asc" },
          select: {
            displayName: true,
            handle: true,
            headline: true,
            bio: true,
            location: true,
            websiteUrl: true,
            skills: true,
            avatarUrl: true,
          },
        }),
    prisma.post.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        author: {
          select: { displayName: true, handle: true, avatarUrl: true },
        },
        _count: { select: { likes: true } },
      },
    }),
  ]);

  const isAdmin = isAdminUser(user);
  const profile = ownerProfile;
  const totalLikes = posts.reduce((sum, p) => sum + p._count.likes, 0);
  const website = profile?.websiteUrl ? safeHref(profile.websiteUrl) : "";

  return (
    <div className="min-vh-100 bg-white text-dark">
      {/* ヘッダー（ライト固定） */}
      <header className="sticky-top bg-white border-bottom">
        <div
          className="container py-2 d-flex align-items-center justify-content-between"
          style={{ maxWidth: 960 }}
        >
          <Link
            href="/"
            className="text-decoration-none text-dark fw-bold fs-4"
          >
            NEO FASCIO
          </Link>
          <div className="d-flex align-items-center gap-3">
            {isAdmin && (
              <Link
                href="/posts/new"
                className="btn btn-sm text-white fw-semibold"
                style={{ backgroundColor: "#0095f6" }}
              >
                新規投稿
              </Link>
            )}
            {user ? (
              <Link
                href="/profile"
                className="btn btn-sm btn-light border fw-medium text-dark"
              >
                {isAdmin ? "NEO.FASCIO" : user.displayName}
              </Link>
            ) : (
              <div className="d-flex align-items-center gap-2">
                <Link
                  href="/login"
                  className="btn btn-sm text-white fw-semibold px-3"
                  style={{ backgroundColor: "#0095f6" }}
                >
                  ログイン
                </Link>
                <Link
                  href="/signup"
                  className="btn btn-sm btn-light border fw-semibold px-3"
                >
                  新規登録
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="container py-5" style={{ maxWidth: 935 }}>
        {/* プロフィールヘッダー */}
        <section className="row align-items-center g-4 pb-5 border-bottom">
          <div className="col-12 col-sm-4 text-center">
            <div
              className="position-relative rounded-circle border overflow-hidden d-inline-flex align-items-center justify-content-center bg-light fw-bold fs-1"
              style={{ width: 136, height: 136 }}
            >
              {profile?.avatarUrl ? (
                <Image
                  src={profile.avatarUrl}
                  alt={profile.displayName || "独りファシズム"}
                  fill
                  sizes="136px"
                  className="object-fit-cover"
                  priority
                />
              ) : (
                (profile?.displayName || "独").slice(0, 1)
              )}
            </div>
          </div>

          <div className="col-12 col-sm-8">
            <div className="d-flex flex-wrap align-items-center gap-3 mb-3">
              <h1 className="h4 mb-0 fw-semibold">
                @{profile?.handle || "alone_fascism"}
              </h1>
              {isAdmin && (
                <>
                  <Link
                    href="/posts/new"
                    className="btn btn-sm btn-light border fw-semibold"
                  >
                    記事を投稿
                  </Link>
                  <Link
                    href="/profile"
                    className="btn btn-sm btn-light border fw-semibold"
                  >
                    プロフィール編集
                  </Link>
                </>
              )}
            </div>

            <div className="d-flex gap-4 mb-3 small">
              <span>
                <strong>{posts.length}</strong> 投稿
              </span>
              <span>
                <strong>{totalLikes}</strong> いいね
              </span>
            </div>

            <div className="small">
              <div className="d-flex flex-wrap align-items-baseline gap-2 mb-2">
                <span className="fw-bold fs-5">
                  {profile?.displayName || "独りファシズム"}
                </span>
                {profile?.headline && (
                  <span className="fw-normal text-secondary small">
                    {profile.headline}
                  </span>
                )}
              </div>
              {profile?.bio && (
                <p
                  className="text-dark mb-1"
                  style={{ whiteSpace: "pre-line" }}
                >
                  {profile.bio}
                </p>
              )}
              {profile?.skills && (
                <p className="text-secondary mb-1">{profile.skills}</p>
              )}
              <div className="d-flex flex-wrap align-items-center gap-3 pt-1">
                {profile?.location && (
                  <span className="text-secondary">{profile.location}</span>
                )}
                {website && (
                  <a
                    href={website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-decoration-none fw-medium"
                    style={{ color: "#00376b" }}
                  >
                    GitHub / リンク
                  </a>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* 3列 グリッド */}
        <section className="pt-4">
          {posts.length === 0 ? (
            <div className="text-center py-5 border rounded bg-light">
              <p className="text-secondary mb-3 small">
                まだ投稿がありません。
              </p>
              {isAdmin && (
                <Link
                  href="/posts/new"
                  className="btn btn-sm text-white fw-semibold"
                  style={{ backgroundColor: "#0095f6" }}
                >
                  最初の記事を投稿する
                </Link>
              )}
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
                      <Image
                        src={post.imageUrl}
                        alt={post.title}
                        fill
                        sizes="(max-width: 768px) 33vw, 300px"
                        className="object-fit-cover"
                      />
                    ) : (
                      <div className="d-flex flex-column justify-content-between p-3 bg-light">
                        <span
                          className="text-secondary"
                          style={{ fontSize: 11 }}
                        >
                          {post.category}
                        </span>
                        <span className="fw-semibold small">{post.title}</span>
                        <span
                          className="text-secondary"
                          style={{ fontSize: 11 }}
                        >
                          @{post.author.handle}
                        </span>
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
