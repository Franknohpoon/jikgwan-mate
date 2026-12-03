/**
 * 공유 결과 랜딩 — /koo/r?label=pinch&pa=3.9
 * 연봉 원값은 URL에 없다. 타석 수와 라벨만 보여주고 계산기로 유도.
 */

import type { Metadata } from 'next';
import Link from 'next/link';
import { LABELS, parseShared } from '@/lib/koo/calc';
import SharedVisit from './SharedVisit';

type Props = { searchParams: Promise<{ label?: string | string[]; pa?: string | string[] }> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const shared = parseShared(await searchParams);
  if (!shared) return {};
  const title = `내 연봉은 구자욱 ${shared.paText}타석 🧾`;
  const og = `/koo/og?label=${shared.label}&pa=${shared.pa.toFixed(1)}`;
  return {
    title,
    openGraph: {
      title,
      description: '님 연봉도 환산해드림',
      images: [{ url: og, width: 1200, height: 630, alt: title }],
    },
    twitter: { card: 'summary_large_image', title, description: '님 연봉도 환산해드림', images: [og] },
  };
}

export default async function SharedResultPage({ searchParams }: Props) {
  const shared = parseShared(await searchParams);

  return (
    <div className="flex flex-1 flex-col justify-center gap-6 text-center">
      <SharedVisit />
      <p className="text-muted text-xs font-bold tracking-wider">구자욱 환율 계산기 🧾</p>
      {shared ? (
        <>
          <div className="rounded-2xl bg-[#f4f1e8] text-[#1b1b1f] px-5 py-6 shadow-lg space-y-3">
            <p className="text-sm font-bold text-[#4a4a52]">친구 연봉 =</p>
            <p className="text-[40px] font-black leading-none">
              구자욱 {shared.paText}
              <span className="text-xl">타석</span>
            </p>
            <div className="border-t-2 border-dashed border-[#1b1b1f]/25" />
            <p className="font-black">{LABELS[shared.label]}</p>
          </div>
          <h1 className="text-2xl font-black">너는 몇 타석?</h1>
        </>
      ) : (
        <h1 className="text-2xl font-black">님 연봉은 구자욱 몇 타석일까?</h1>
      )}
      <Link
        href="/koo"
        className="w-full rounded-2xl py-4 text-lg font-black text-white transition-transform active:scale-[0.98]"
        style={{ background: 'var(--accent-red)' }}
      >
        내 연봉도 환전하기 →
      </Link>
    </div>
  );
}
