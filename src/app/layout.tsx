import type { Metadata } from 'next';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import './globals.css';

export const metadata: Metadata = {
  title: '独りファシズム',
  description: '転職活動向けの Instagram 風ポートフォリオ・ブログ',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja" data-bs-theme="light" style={{ colorScheme: 'light only' }}>
      <body>{children}</body>
    </html>
  );
}
