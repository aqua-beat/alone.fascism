'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface PostActionsProps {
  postId: string;
  initialLiked: boolean;
  initialLikeCount: number;
  isOwner: boolean;
}

export function PostActions({
  postId,
  initialLiked,
  initialLikeCount,
  isOwner,
}: PostActionsProps) {
  const router = useRouter();
  const [liked, setLiked] = useState(initialLiked);
  const [likeCount, setLikeCount] = useState(initialLikeCount);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const handleLike = async () => {
    setError('');
    const res = await fetch(`/api/posts/${postId}/like`, { method: 'POST' });
    if (res.status === 401) {
      router.push('/login');
      return;
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error || '操作に失敗しました。');
      return;
    }
    setLiked(data.liked);
    setLikeCount(data.likeCount);
    router.refresh();
  };

  const handleDelete = async () => {
    setBusy(true);
    setError('');
    try {
      const res = await fetch(`/api/posts/${postId}`, { method: 'DELETE' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || '削除に失敗しました。');
        return;
      }
      router.push('/');
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="pt-3 border-top">
      {error && <div className="alert alert-danger py-2 small mb-2">{error}</div>}
      <div className="d-flex align-items-center justify-content-between gap-2">
        <button
          type="button"
          onClick={handleLike}
          className="btn btn-sm btn-light border d-inline-flex align-items-center gap-2"
        >
          <i className={`bi ${liked ? 'bi-heart-fill text-danger' : 'bi-heart'}`} />
          <span>{likeCount}</span>
        </button>

        {isOwner && !confirmDelete && (
          <div className="d-flex gap-2">
            <Link href={`/posts/${postId}/edit`} className="btn btn-sm btn-light border">
              <i className="bi bi-pencil me-1" />編集
            </Link>
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="btn btn-sm btn-outline-danger"
            >
              <i className="bi bi-trash me-1" />削除
            </button>
          </div>
        )}

        {isOwner && confirmDelete && (
          <div className="d-flex gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={handleDelete}
              className="btn btn-sm btn-danger"
            >
              {busy ? '削除中...' : '本当に削除'}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => setConfirmDelete(false)}
              className="btn btn-sm btn-light border"
            >
              やめる
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
