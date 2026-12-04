import type { Metadata, Viewport } from 'next';
import { Black_Han_Sans, Space_Mono } from 'next/font/google';
import { siteUrl } from '@/lib/koo/siteUrl';
import { FOOTNOTE } from '@/lib/koo/constants';
import { DOT_GRID, FP } from '@/lib/koo/theme';
import KooAnalytics from './KooAnalytics';

// 팩트페페 키트 폰트: 제목 Black Han Sans / 숫자 Space Mono (본문 Noto Sans KR은 루트 레이아웃)
const display = Black_Han_Sans({ weight: '400', subsets: ['latin'], variable: '--font-fp-display' });
const mono = Space_Mono({ weight: ['400', '700'], subsets: ['latin'], variable: '--font-fp-mono' });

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

export const viewport: Viewport = { themeColor: FP.bg, colorScheme: 'dark' };

export default function KooLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      className={`${display.variable} ${mono.variable} flex flex-1 flex-col`}
      style={{ background: DOT_GRID, color: FP.ivory }}
    >
      <KooAnalytics />
      <main className="flex flex-1 flex-col px-4 pt-5 pb-6 max-w-md mx-auto w-full">{children}</main>
      <footer className="px-5 pb-8 max-w-md mx-auto w-full">
        <p className="text-[11px] leading-relaxed text-center break-keep" style={{ color: FP.muted }}>
          {FOOTNOTE}
        </p>
      </footer>
    </div>
  );
}
