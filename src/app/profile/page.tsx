import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import { ProfileForm } from '@/components/ProfileForm';

export const dynamic = 'force-dynamic';

export default async function ProfilePage() {
  const user = await getSessionUser();
  if (!user) redirect('/login');

  return (
    <div className="min-vh-100 bg-white text-dark">
      <header className="border-bottom bg-white">
        <div className="container py-2 d-flex align-items-center justify-content-between" style={{ maxWidth: 960 }}>
          <Link href="/" className="text-decoration-none text-dark fw-bold fs-5">
            NEO FASCIO
          </Link>
          <div className="d-flex gap-2">
            <Link href="/posts/new" className="btn btn-sm text-white fw-semibold" style={{ backgroundColor: '#0095f6' }}>
              新規投稿
            </Link>
            <Link href="/" className="btn btn-sm btn-light border">戻る</Link>
          </div>
        </div>
      </header>

      <main className="container py-5" style={{ maxWidth: 820 }}>
        <ProfileForm initialUser={user} />
      </main>
    </div>
  );
}
