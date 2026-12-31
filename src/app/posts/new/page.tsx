import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getSessionUser, isAdminUser } from '@/lib/auth';
import { PostForm } from '@/components/PostForm';

export const dynamic = 'force-dynamic';

export default async function NewPostPage() {
  const user = await getSessionUser();
  if (!user) redirect('/login');
  if (!isAdminUser(user)) redirect('/');

  return (
    <div className="min-vh-100 bg-white text-dark">
      <header className="border-bottom bg-white">
        <div className="container py-2 d-flex align-items-center justify-content-between" style={{ maxWidth: 960 }}>
          <Link href="/" className="text-decoration-none text-dark fw-bold fs-5">
            NEO FASCIO
          </Link>
          <Link href="/" className="btn btn-sm btn-light border">戻る</Link>
        </div>
      </header>
      <main className="container py-5" style={{ maxWidth: 900 }}>
        <h1 className="h5 fw-bold mb-4">新規投稿を作成</h1>
        <PostForm mode="create" />
      </main>
    </div>
  );
}
