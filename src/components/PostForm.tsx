"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Image from "next/image";

interface PostFormProps {
  mode: "create" | "edit";
  postId?: string;
  initial?: {
    title: string;
    content: string;
    category: string;
    location: string;
    tags: string[];
    imageUrl: string;
  };
}

const CATEGORIES = ["開発記録", "技術", "ポートフォリオ", "思考・コラム"];

export function PostForm({ mode, postId, initial }: PostFormProps) {
  const router = useRouter();
  const [title, setTitle] = useState(initial?.title ?? "");
  const [content, setContent] = useState(initial?.content ?? "");
  const [category, setCategory] = useState(initial?.category ?? "開発記録");
  const [location, setLocation] = useState(
    initial?.location ?? "Nagoya, Japan",
  );
  const [tagsText, setTagsText] = useState(initial?.tags.join(", ") ?? "");
  const [imageUrl, setImageUrl] = useState(initial?.imageUrl ?? "");

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (
      !["image/jpeg", "image/png", "image/webp", "image/gif"].includes(
        file.type,
      )
    ) {
      setError("JPEG / PNG / WebP / GIF 画像を選択してください。");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("画像サイズは5MB以内にしてください。");
      return;
    }

    setError("");
    setUploading(true);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const res = await fetch("/api/upload", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            dataUrl: String(reader.result || ""),
            subFolder: "posts",
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          setError(data.error || "画像のアップロードに失敗しました。");
          return;
        }
        setImageUrl(data.url);
      } finally {
        setUploading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const tags = tagsText
        .split(/[,、\s]+/)
        .map((t) => t.trim().replace(/^#/, ""))
        .filter(Boolean)
        .slice(0, 10);

      const url =
        mode === "edit" && postId ? `/api/posts/${postId}` : "/api/posts";
      const method = mode === "edit" ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          content,
          category,
          location,
          imageUrl,
          tags,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "保存に失敗しました。");
        return;
      }
      router.push(`/posts/${data.post.id}`);
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="row g-4">
      <div className="col-12 col-md-5">
        <div className="ratio ratio-1x1 border rounded overflow-hidden bg-light mb-3">
          {imageUrl ? (
            // 👇 この 1 行を次の <Image ... /> に置き換え
            <Image
              src={imageUrl}
              alt="プレビュー"
              fill
              sizes="(max-width: 768px) 100vw, 380px"
              className="object-fit-cover"
            />
          ) : (
            <div className="d-flex flex-column justify-content-between p-4 bg-light">
              <span className="text-secondary small">{category}</span>
              <span className="fw-bold fs-5">
                {title || "ここにタイトルが表示されます"}
              </span>
              <span className="text-secondary" style={{ fontSize: 12 }}>
                画像未設定時はカード表示
              </span>
            </div>
          )}
        </div>

        <label className="btn btn-sm btn-light border w-100 fw-medium">
          <i className="bi bi-image me-1" />
          {uploading
            ? "Cloudinary へ送信中..."
            : "画像をアップロード（5MBまで）"}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={handleFileChange}
            disabled={uploading}
            className="d-none"
          />
        </label>

        {imageUrl && (
          <button
            type="button"
            onClick={() => setImageUrl("")}
            className="btn btn-sm btn-link text-danger text-decoration-none w-100 mt-1"
          >
            画像を削除
          </button>
        )}
      </div>

      <div className="col-12 col-md-7 vstack gap-3">
        {error && (
          <div className="alert alert-danger py-2 small mb-0">{error}</div>
        )}

        <div>
          <label className="form-label small fw-medium mb-1">タイトル *</label>
          <input
            type="text"
            required
            maxLength={120}
            className="form-control"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="例: ブログ作成の記録"
          />
        </div>

        <div className="row g-2">
          <div className="col-sm-6">
            <label className="form-label small fw-medium mb-1">カテゴリ</label>
            <select
              className="form-select"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="col-sm-6">
            <label className="form-label small fw-medium mb-1">
              場所・サブ見出し
            </label>
            <input
              type="text"
              maxLength={80}
              className="form-control"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </div>
        </div>

        <div>
          <label className="form-label small fw-medium mb-1">本文 *</label>
          <textarea
            required
            rows={8}
            maxLength={12000}
            className="form-control"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="ここに本文を記載してください。"
          />
        </div>

        <div>
          <label className="form-label small fw-medium mb-1">
            タグ（カンマ区切り）
          </label>
          <input
            type="text"
            className="form-control"
            value={tagsText}
            onChange={(e) => setTagsText(e.target.value)}
            placeholder="タグを入力"
          />
        </div>

        <div className="d-flex justify-content-end gap-2 pt-2 border-top">
          <Link
            href={mode === "edit" && postId ? `/posts/${postId}` : "/"}
            className="btn btn-sm btn-light border"
          >
            キャンセル
          </Link>
          <button
            type="submit"
            disabled={saving || uploading}
            className="btn btn-sm text-white fw-semibold px-4"
            style={{ backgroundColor: "#0095f6" }}
          >
            {saving
              ? "保存中..."
              : mode === "edit"
                ? "変更を保存"
                : "記事を投稿"}
          </button>
        </div>
      </div>
    </form>
  );
}
