# NEO FASCIO（独りファシズム）

シンプルなレイアウトで構成した、ポートフォリオ兼ブログアプリケーションです。  
OS・ブラウザのダークモード設定に左右されない**ライトテーマ固定**で設計し、投稿の閲覧・いいね・認証・プロフィール管理・画像アップロードまでを一貫して実装しています。

- **GitHub**: https://github.com/aqua-beat/alone.fascism
- **Demo**: （Vercel デプロイ後に URL を記載）

## 主な機能

- **認証機能**
  - 新規登録（`ALLOW_SIGNUP` 環境変数で受付の有効／無効を制御）
  - ログイン／ログアウト（`bcryptjs` によるパスワードハッシュ化 + SHA-256 ハッシュ化した HttpOnly セッション Cookie）
  - パスワードリセット
- **権限分離（オーナー／読者）**
  - **未ログイン**: プロフィールと投稿の閲覧のみ
  - **登録読者**: 記事への「いいね」・自身のアカウント管理
  - **オーナー（`ADMIN_EMAIL`）**: 記事の作成・編集・削除、Cloudinary への画像アップロード、トップページへのプロフィール表示
- **ブログ・ポートフォリオ機能**
  - Instagram 風 3 カラム正方形グリッドでの投稿一覧
  - 記事詳細（2 カラム構成：画像／本文・タグ・いいね・編集／削除）
  - 記事の新規作成・編集・削除
  - Cloudinary への画像アップロード（`alone_fascism/posts`, `alone_fascism/avatars`、`f_auto` / `q_auto` 最適化）
- **プロフィール管理**
  - 表示名・アバター画像の編集
  - メールアドレス変更・パスワード変更

## 技術スタック

| 領域 | 技術 |
| --- | --- |
| フレームワーク | Next.js 16 (App Router) / TypeScript |
| UI | Bootstrap 5 / Bootstrap Icons |
| データベース / ORM | PostgreSQL 18 / Prisma 6.x |
| 画像ストレージ | Cloudinary (Free プラン) |
| バリデーション | Zod |
| 認証 | bcryptjs / HttpOnly Cookie セッション |
| テスト | Vitest / `@vitest/coverage-v8` |
| ホスティング | Vercel（想定） |

## ディレクトリ構成

```text
.
├── prisma/                 # Prisma スキーマ・マイグレーション
├── public/                 # 静的アセット
└── src/
    ├── app/
    │   ├── api/
    │   │   ├── auth/       # login / logout / signup / reset
    │   │   ├── posts/      # 記事 CRUD・いいね API
    │   │   ├── profile/    # プロフィール・メール・パスワード変更 API
    │   │   └── upload/     # Cloudinary 画像アップロード API
    │   ├── login/          # ログイン画面
    │   ├── signup/         # 新規登録画面
    │   ├── reset-password/ # パスワードリセット画面
    │   ├── profile/        # プロフィール編集画面
    │   ├── posts/          # 記事詳細・新規作成・編集画面
    │   ├── layout.tsx      # 共通レイアウト・フッター
    │   └── page.tsx        # トップページ（プロフィール＋投稿グリッド）
    ├── components/         # UI コンポーネント
    └── lib/                # Prisma / 認証 / Cloudinary 共通処理
```

## ローカル環境構築（Windows 11 / PowerShell）

### 1. 前提条件

- Node.js 20 以上（検証環境: `v24.14.0`）
- PostgreSQL 18（`psql` にパスが通っていること）
- Cloudinary アカウント（Free プラン）

### 2. クローンと依存関係インストール

```powershell
git clone https://github.com/aqua-beat/alone.fascism.git
cd alone.fascism
npm install
```

### 3. データベース作成

```powershell
createdb -U postgres alone_fascism_db
```

### 4. 環境変数の設定

プロジェクト直下に `.env` を作成し、各値を設定してください（`.env` は Git にコミットしないこと）。

```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/alone_fascism_db?schema=public"

CLOUDINARY_CLOUD_NAME="your_cloud_name"
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME="your_cloud_name"
CLOUDINARY_API_KEY="your_api_key"
CLOUDINARY_API_SECRET="your_api_secret"

ALLOW_SIGNUP="true"
ADMIN_EMAIL="your_admin_email@example.com"
```

### 5. Prisma マイグレーションと開発サーバー起動

```powershell
npx prisma generate
npx prisma migrate dev --name init
npm run dev
```

http://localhost:3000 にアクセスして動作を確認できます。

## ビルド・デプロイ（Vercel）

1. `package.json` のビルドスクリプトを以下に更新しておきます。
   ```json
   "build": "prisma generate && next build"
   ```
2. マネージド PostgreSQL（Neon / Supabase / Vercel Postgres など）を作成し、本番用 `DATABASE_URL` を取得します。
3. Vercel の Environment Variables に `.env` と同じキーを登録します（運用で新規登録を閉じる場合は `ALLOW_SIGNUP="false"`）。
4. 本番 DB に対してマイグレーションを適用します。
   ```powershell
   $env:DATABASE_URL="本番の接続URL"
   npx prisma migrate deploy
   ```
5. GitHub の `main` ブランチへ push するとデプロイされます。

## 工夫した点・こだわり

- **ライトテーマ固定設計**: `color-scheme: light only` と `data-bs-theme="light"` により、ブラウザや OS のダークモード設定下でも意図した配色を維持します。
- **セキュアな認証・権限管理**: セッション ID は SHA-256 でハッシュ化して DB に保存し、API 側で管理者（`ADMIN_EMAIL`）の検証を行うことで、登録読者による投稿改変や画像アップロードを防いでいます。
- **画像表示の最適化**: `next/image` と Cloudinary の自動変換（`f_auto, q_auto`）を併用し、表示速度と通信量を最適化しています。

## ライセンス

Private Portfolio Project
