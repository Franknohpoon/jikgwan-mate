import type { Metadata, Viewport } from 'next';
import { siteUrl } from '@/lib/koo/siteUrl';
import { FOOTNOTE } from '@/lib/koo/constants';
import { FP } from '@/lib/koo/theme';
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

// 팩트페페는 라이트 모드 단일 톤
export const viewport: Viewport = { themeColor: FP.bg, colorScheme: 'light' };

export default function KooLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-1 flex-col" style={{ background: FP.bg, color: FP.text, colorScheme: 'light' }}>
      <KooAnalytics />
      <main className="flex flex-1 flex-col px-4 pt-4 pb-6 max-w-md mx-auto w-full">{children}</main>
      <footer className="px-5 pb-8 max-w-md mx-auto w-full">
        <p className="text-[11px] leading-relaxed text-center break-keep" style={{ color: FP.textMuted }}>
          {FOOTNOTE}
        </p>
      </footer>
    </div>
  );
}
