import type { Metadata } from 'next';
import Link from 'next/link';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import './globals.css';

export const metadata: Metadata = {
  title: '独りファシズム',
  description: 'ポートフォリオ・ブログ',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="ja"
      data-bs-theme="light"
      data-scroll-behavior="smooth"
      style={{ colorScheme: 'light only' }}
    >
      <body className="d-flex flex-column min-vh-100 bg-white text-dark">
        <div className="flex-grow-1">{children}</div>

        <footer className="border-top bg-white py-4 mt-5">
          <div
            className="container d-flex flex-column flex-sm-row align-items-center justify-content-between gap-2 text-secondary small"
            style={{ maxWidth: 960 }}
          >
            <span>© {new Date().getFullYear()} 独りファシズム</span>
            <nav className="d-flex align-items-center gap-4">
              <Link href="/" className="text-decoration-none text-secondary">
                ホーム
              </Link>
              <Link href="/login" className="text-decoration-none text-secondary">
                ログイン
              </Link>
              <a
                href="https://github.com/aqua-beat/alone.fascism"
                target="_blank"
                rel="noopener noreferrer"
                className="text-decoration-none text-secondary"
              >
                GitHub
              </a>
            </nav>
          </div>
        </footer>
      </body>
    </html>
  );
}
