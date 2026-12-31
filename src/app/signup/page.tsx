'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function SignupPage() {
  const router = useRouter();
  const [displayName, setDisplayName] = useState('');
  const [handle, setHandle] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ displayName, handle, email, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || '登録に失敗しました。');
        return;
      }
      router.push('/');
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center bg-white px-3 py-4">
      <div className="w-100" style={{ maxWidth: 400 }}>
        <div className="border rounded-3 p-4 p-sm-5 bg-white">
          <div className="text-center mb-4">
            <Link href="/" className="text-decoration-none text-dark fw-bold fs-4">
              独りファシズム
            </Link>
            <p className="text-secondary small mt-2 mb-0">新規アカウント作成</p>
          </div>

          {error && <div className="alert alert-danger py-2 small">{error}</div>}

          <form onSubmit={handleSubmit} className="vstack gap-3">
            <div>
              <label className="form-label small fw-medium mb-1">表示名</label>
              <input
                type="text"
                required
                className="form-control bg-light"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="例: 山田 太郎"
              />
            </div>
            <div>
              <label className="form-label small fw-medium mb-1">ハンドル（英数字）</label>
              <input
                type="text"
                required
                pattern="[a-zA-Z0-9_.\-]{2,30}"
                className="form-control bg-light"
                value={handle}
                onChange={(e) => setHandle(e.target.value)}
                placeholder="例: alone_fascism"
              />
            </div>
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
              <label className="form-label small fw-medium mb-1">パスワード（8文字以上）</label>
              <input
                type="password"
                required
                minLength={8}
                className="form-control bg-light"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="8文字以上"
              />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="btn text-white fw-semibold mt-1"
              style={{ backgroundColor: '#0095f6' }}
            >
              {busy ? '登録中...' : 'サインアップ'}
            </button>
          </form>

          <div className="text-center mt-4 pt-3 border-top small">
            <span className="text-secondary">すでに登録済みの方は </span>
            <Link href="/login" className="text-decoration-none fw-semibold" style={{ color: '#0095f6' }}>
              ログイン
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
