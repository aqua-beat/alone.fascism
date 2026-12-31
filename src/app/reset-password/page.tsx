'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';

export default function ResetPasswordPage() {
  const [step, setStep] = useState<'request' | 'confirm' | 'done'>('request');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [notice, setNotice] = useState('');
  const [previewCode, setPreviewCode] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleRequest = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setBusy(true);
    try {
      const res = await fetch('/api/auth/reset/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || '発行に失敗しました。');
        return;
      }
      setNotice(data.message || 'コードを発行しました。');
      if (data.previewCode) {
        setPreviewCode(data.previewCode);
        setCode(data.previewCode);
      }
      setStep('confirm');
    } finally {
      setBusy(false);
    }
  };

  const handleConfirm = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const res = await fetch('/api/auth/reset/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code, newPassword }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || '再設定に失敗しました。');
        return;
      }
      setNotice(data.message || 'パスワードを再設定しました。');
      setStep('done');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center bg-white px-3">
      <div className="w-100" style={{ maxWidth: 400 }}>
        <div className="border rounded-3 p-4 p-sm-5 bg-white">
          <div className="text-center mb-4">
            <Link href="/" className="text-decoration-none text-dark fw-bold fs-4">
              独りファシズム
            </Link>
            <p className="text-secondary small mt-2 mb-0">パスワード再設定</p>
          </div>

          {error && <div className="alert alert-danger py-2 small">{error}</div>}
          {notice && (
            <div className="alert alert-info py-2 small">
              <div>{notice}</div>
              {previewCode && (
                <div className="fw-bold mt-1">開発確認用コード: {previewCode}</div>
              )}
            </div>
          )}

          {step === 'request' && (
            <form onSubmit={handleRequest} className="vstack gap-3">
              <div>
                <label className="form-label small fw-medium mb-1">登録メールアドレス</label>
                <input
                  type="email"
                  required
                  className="form-control bg-light"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                />
              </div>
              <button
                type="submit"
                disabled={busy}
                className="btn text-white fw-semibold"
                style={{ backgroundColor: '#0095f6' }}
              >
                {busy ? '送信中...' : '再設定コードを発行'}
              </button>
            </form>
          )}

          {step === 'confirm' && (
            <form onSubmit={handleConfirm} className="vstack gap-3">
              <div>
                <label className="form-label small fw-medium mb-1">6桁の確認コード</label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  className="form-control bg-light"
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                  placeholder="123456"
                />
              </div>
              <div>
                <label className="form-label small fw-medium mb-1">新しいパスワード（8文字以上）</label>
                <input
                  type="password"
                  required
                  minLength={8}
                  className="form-control bg-light"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="新しいパスワードを入力"
                />
              </div>
              <button
                type="submit"
                disabled={busy}
                className="btn text-white fw-semibold"
                style={{ backgroundColor: '#0095f6' }}
              >
                {busy ? '更新中...' : 'パスワードを再設定'}
              </button>
            </form>
          )}

          <div className="text-center mt-4 pt-3 border-top small">
            <Link href="/login" className="text-decoration-none fw-semibold" style={{ color: '#0095f6' }}>
              ログイン画面に戻る
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
