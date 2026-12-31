import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth';
import { PostForm } from '@/components/PostForm';

export const dynamic = 'force-dynamic';

export default async function EditPostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getSessionUser();
  if (!user) redirect('/login');

  const { id } = await params;
  const post = await prisma.post.findUnique({ where: { id } });
  if (!post) notFound();
  if (post.authorId !== user.id) redirect(`/posts/${id}`);

  return (
    <div className="min-vh-100 bg-white text-dark">
      <header className="border-bottom bg-white">
        <div className="container py-2 d-flex align-items-center justify-content-between" style={{ maxWidth: 960 }}>
          <Link href="/" className="text-decoration-none text-dark fw-bold fs-5">
            NEO FASCIO
          </Link>
          <Link href={`/posts/${id}`} className="btn btn-sm btn-light border">詳細へ戻る</Link>
        </div>
      </header>
      <main className="container py-5" style={{ maxWidth: 900 }}>
        <h1 className="h5 fw-bold mb-4">記事を編集</h1>
        <PostForm
          mode="edit"
          postId={post.id}
          initial={{
            title: post.title,
            content: post.content,
            category: post.category,
            location: post.location,
            tags: post.tags,
            imageUrl: post.imageUrl,
          }}
        />
      </main>
    </div>
  );
}
