"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";

interface ProfileFormProps {
  initialUser: {
    email: string;
    handle: string;
    displayName: string;
    headline: string;
    bio: string;
    location: string;
    websiteUrl: string;
    skills: string;
    avatarUrl: string;
  };
}

export function ProfileForm({ initialUser }: ProfileFormProps) {
  const router = useRouter();
  const [tab, setTab] = useState<"profile" | "email" | "password">("profile");

  const [displayName, setDisplayName] = useState(initialUser.displayName);
  const [handle, setHandle] = useState(initialUser.handle);
  const [headline, setHeadline] = useState(initialUser.headline);
  const [bio, setBio] = useState(initialUser.bio);
  const [location, setLocation] = useState(initialUser.location);
  const [websiteUrl, setWebsiteUrl] = useState(initialUser.websiteUrl);
  const [skills, setSkills] = useState(initialUser.skills);
  const [avatarUrl, setAvatarUrl] = useState(initialUser.avatarUrl);

  const [newEmail, setNewEmail] = useState(initialUser.email);
  const [emailPassword, setEmailPassword] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [nextPassword, setNextPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const handleAvatarUpload = (e: ChangeEvent<HTMLInputElement>) => {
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
    setNotice("");
    setUploading(true);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const res = await fetch("/api/upload", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            dataUrl: String(reader.result || ""),
            subFolder: "avatars",
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          setError(data.error || "アップロードに失敗しました。");
          return;
        }
        setAvatarUrl(data.url);
        setNotice(
          "画像を読み込みました。「プロフィールを保存」を押して確定してください。",
        );
      } finally {
        setUploading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setNotice("");
    setBusy(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          displayName,
          handle,
          headline,
          bio,
          location,
          websiteUrl,
          skills,
          avatarUrl,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "更新に失敗しました。");
        return;
      }
      setNotice("プロフィールを更新しました。");
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  const handleChangeEmail = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setNotice("");
    setBusy(true);
    try {
      const res = await fetch("/api/profile/email", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ newEmail, currentPassword: emailPassword }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "メールアドレス変更に失敗しました。");
        return;
      }
      setEmailPassword("");
      setNotice(data.message || "メールアドレスを変更しました。");
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setNotice("");
    if (nextPassword !== confirmPassword) {
      setError("新しいパスワード（確認）が一致しません。");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/profile/password", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword: nextPassword }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "パスワード変更に失敗しました。");
        return;
      }
      setCurrentPassword("");
      setNextPassword("");
      setConfirmPassword("");
      setNotice(data.message || "パスワードを変更しました。");
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  };

  return (
    <div>
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 pb-4 border-bottom mb-4">
        <div className="d-flex align-items-center gap-3">
          <div
            className="position-relative flex-shrink-0 rounded-circle border overflow-hidden d-flex align-items-center justify-content-center bg-light fw-bold fs-4"
            style={{ width: 68, height: 68 }}
          >
            {avatarUrl ? (
              <Image
                src={avatarUrl}
                alt={displayName}
                width={68}
                height={68}
                className="w-100 h-100 object-fit-cover"
              />
            ) : (
              displayName.slice(0, 1)
            )}
          </div>
          <div>
            <div className="fw-bold fs-5">{displayName}</div>
            <div className="text-secondary small">@{handle}</div>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="btn btn-sm btn-light border"
        >
          ログアウト
        </button>
      </div>

      <ul className="nav nav-tabs mb-4">
        {[
          { id: "profile" as const, label: "プロフィール編集" },
          { id: "email" as const, label: "メールアドレス変更" },
          { id: "password" as const, label: "パスワード変更" },
        ].map((item) => (
          <li className="nav-item" key={item.id}>
            <button
              type="button"
              onClick={() => {
                setTab(item.id);
                setError("");
                setNotice("");
              }}
              className={`nav-link small ${tab === item.id ? "active fw-semibold text-dark" : "text-secondary"}`}
            >
              {item.label}
            </button>
          </li>
        ))}
      </ul>

      {error && <div className="alert alert-danger py-2 small">{error}</div>}
      {notice && <div className="alert alert-success py-2 small">{notice}</div>}

      {tab === "profile" && (
        <form
          onSubmit={handleSaveProfile}
          className="vstack gap-3"
          style={{ maxWidth: 620 }}
        >
          <div className="d-flex align-items-center gap-3 p-3 border rounded bg-light">
            <label className="btn btn-sm btn-white bg-white border fw-medium">
              <i className="bi bi-camera me-1" />
              {uploading ? "送信中..." : "アバター写真を変更"}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleAvatarUpload}
                disabled={uploading}
                className="d-none"
              />
            </label>
            <span className="text-secondary small">
              Cloudinary（alone_fascism/avatars）へ保存
            </span>
          </div>

          <div className="row g-3">
            <div className="col-sm-6">
              <label className="form-label small fw-medium mb-1">
                表示名 *
              </label>
              <input
                type="text"
                required
                className="form-control"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
              />
            </div>
            <div className="col-sm-6">
              <label className="form-label small fw-medium mb-1">
                ハンドル *
              </label>
              <input
                type="text"
                required
                className="form-control"
                value={handle}
                onChange={(e) => setHandle(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="form-label small fw-medium mb-1">肩書き</label>
            <input
              type="text"
              className="form-control"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              placeholder="例: フルスタックエンジニア / 転職活動中"
            />
          </div>

          <div>
            <label className="form-label small fw-medium mb-1">自己紹介</label>
            <textarea
              rows={4}
              className="form-control"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
            />
          </div>

          <div className="row g-3">
            <div className="col-sm-6">
              <label className="form-label small fw-medium mb-1">所在地</label>
              <input
                type="text"
                className="form-control"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>
            <div className="col-sm-6">
              <label className="form-label small fw-medium mb-1">
                外部リンク（GitHub等）
              </label>
              <input
                type="url"
                className="form-control"
                value={websiteUrl}
                onChange={(e) => setWebsiteUrl(e.target.value)}
                placeholder="https://github.com/..."
              />
            </div>
          </div>

          <div>
            <label className="form-label small fw-medium mb-1">
              技術スタック
            </label>
            <input
              type="text"
              className="form-control"
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
              placeholder="TypeScript · React · Next.js · PostgreSQL · Prisma"
            />
          </div>

          <div>
            <button
              type="submit"
              disabled={busy || uploading}
              className="btn btn-sm text-white fw-semibold px-4"
              style={{ backgroundColor: "#0095f6" }}
            >
              {busy ? "保存中..." : "プロフィールを保存"}
            </button>
          </div>
        </form>
      )}

      {tab === "email" && (
        <form
          onSubmit={handleChangeEmail}
          className="vstack gap-3"
          style={{ maxWidth: 460 }}
        >
          <div>
            <label className="form-label small fw-medium mb-1">
              新しいメールアドレス
            </label>
            <input
              type="email"
              required
              className="form-control"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
            />
          </div>
          <div>
            <label className="form-label small fw-medium mb-1">
              現在のパスワード
            </label>
            <input
              type="password"
              required
              className="form-control"
              value={emailPassword}
              onChange={(e) => setEmailPassword(e.target.value)}
            />
          </div>
          <div>
            <button
              type="submit"
              disabled={busy}
              className="btn btn-sm text-white fw-semibold px-4"
              style={{ backgroundColor: "#0095f6" }}
            >
              {busy ? "変更中..." : "メールアドレスを変更"}
            </button>
          </div>
        </form>
      )}

      {tab === "password" && (
        <form
          onSubmit={handleChangePassword}
          className="vstack gap-3"
          style={{ maxWidth: 460 }}
        >
          <div>
            <label className="form-label small fw-medium mb-1">
              現在のパスワード
            </label>
            <input
              type="password"
              required
              className="form-control"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
          </div>
          <div>
            <label className="form-label small fw-medium mb-1">
              新しいパスワード（8文字以上）
            </label>
            <input
              type="password"
              required
              minLength={8}
              className="form-control"
              value={nextPassword}
              onChange={(e) => setNextPassword(e.target.value)}
            />
          </div>
          <div>
            <label className="form-label small fw-medium mb-1">
              新しいパスワード（確認）
            </label>
            <input
              type="password"
              required
              minLength={8}
              className="form-control"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>
          <div>
            <button
              type="submit"
              disabled={busy}
              className="btn btn-sm text-white fw-semibold px-4"
              style={{ backgroundColor: "#0095f6" }}
            >
              {busy ? "変更中..." : "パスワードを変更"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
