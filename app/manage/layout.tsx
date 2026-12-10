import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'ブログ管理・記事編集スタジオ',
  description: '不細工ハーフ後輩のブログ専用 記事管理・執筆ダッシュボード',
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export default function ManageLayout({ children }: { children: React.ReactNode }) {
  return children;
}
