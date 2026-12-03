import type { Metadata } from 'next';
import { siteUrl } from '@/lib/koo/siteUrl';
import { FOOTNOTE } from '@/lib/koo/constants';
import KooAnalytics from './KooAnalytics';

export const metadata: Metadata = {
  metadataBase: siteUrl(),
  title: '구자욱 환율 계산기',
  description: '님 연봉도 환산해드림',
  openGraph: {
    title: '구자욱 환율 계산기',
    description: '님 연봉도 환산해드림',
    images: [{ url: '/koo/og', width: 1200, height: 630, alt: '구자욱 환율 계산기' }],
    type: 'website',
    locale: 'ko_KR',
  },
  twitter: { card: 'summary_large_image' },
};

export default function KooLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-1 flex-col">
      <KooAnalytics />
      <main className="flex flex-1 flex-col px-5 pt-10 pb-6 max-w-md mx-auto w-full">{children}</main>
      <footer className="px-5 pb-8 max-w-md mx-auto w-full">
        <p className="text-[11px] leading-relaxed text-muted text-center break-keep">{FOOTNOTE}</p>
      </footer>
    </div>
  );
}
