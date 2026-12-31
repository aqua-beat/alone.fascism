'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || 'ログインに失敗しました。');
        return;
      }
      router.push('/');
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center bg-white px-3">
      <div className="w-100" style={{ maxWidth: 390 }}>
        <div className="border rounded-3 p-4 p-sm-5 bg-white">
          <div className="text-center mb-4">
            <Link href="/" className="text-decoration-none text-dark fw-bold fs-4">
              NEO FASCIO
            </Link>
            <p className="text-secondary small mt-2 mb-0">アカウントにログイン</p>
          </div>

          {error && <div className="alert alert-danger py-2 small">{error}</div>}

          <form onSubmit={handleSubmit} className="vstack gap-3">
            <div>
              <label className="form-label small fw-medium mb-1">メールアドレス</label>
              <input
                type="email"
                required
                className="form-control bg-light"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
              />
            </div>
            <div>
              <label className="form-label small fw-medium mb-1">パスワード</label>
              <input
                type="password"
                required
                className="form-control bg-light"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="パスワードを入力"
              />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="btn text-white fw-semibold mt-1"
              style={{ backgroundColor: '#0095f6' }}
            >
              {busy ? 'ログイン中...' : 'ログイン'}
            </button>
          </form>

          <div className="text-center mt-4 pt-3 border-top small">
            <div className="mb-2">
              <Link href="/reset-password" className="text-decoration-none text-secondary">
                パスワードをお忘れですか？
              </Link>
            </div>
            <span className="text-secondary">アカウントがない方は </span>
            <Link href="/signup" className="text-decoration-none fw-semibold" style={{ color: '#0095f6' }}>
              新規登録
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
