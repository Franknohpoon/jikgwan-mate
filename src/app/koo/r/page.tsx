/**
 * 공유 결과 랜딩 — /koo/r?label=pinch&pa=3.9
 * 연봉 원값은 URL에 없다. 타석 수와 라벨만 보여주고 계산기로 유도.
 */

import type { Metadata } from 'next';
import Link from 'next/link';
import { LABELS, parseShared } from '@/lib/koo/calc';
import { FP, LABEL_MOOD, PEPE } from '@/lib/koo/theme';
import { Card, KooHeader, Pepe, TicketHero } from '../ui';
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
    <>
      <SharedVisit />
      <KooHeader />
      <div className="flex flex-col gap-3">
        {shared ? (
          <TicketHero
            kicker="친구 연봉 = 구자욱"
            value={shared.paText}
            unit="타석"
            label={LABELS[shared.label]}
            mood={LABEL_MOOD[shared.label]}
          />
        ) : null}

        <Card bar="accent">
          <div className="flex items-center justify-between gap-3">
            <h1 className="text-[22px] font-black leading-[1.3] break-keep" style={{ color: FP.text }}>
              {shared ? '너는 몇 타석?' : '님 연봉은 구자욱 몇 타석일까?'}
            </h1>
            <Pepe mood={PEPE.cheer} size={56} />
          </div>
          <Link
            href="/koo"
            className="mt-4 block w-full rounded-[14px] py-4 text-center text-[17px] font-black text-white transition-transform active:scale-[0.98]"
            style={{ background: FP.accent }}
          >
            내 연봉도 환전하기
          </Link>
        </Card>
      </div>
    </>
  );
}
