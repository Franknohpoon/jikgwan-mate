/**
 * 공유 결과 랜딩
 *  - /koo/r?label=pinch         → 등급만 (기본 공유)
 *  - /koo/r?label=pinch&pa=3.9  → 사용자가 숫자 공개를 고른 경우
 * 연봉 원값은 URL에 없다. 결과를 보여주고 계산기로 유도.
 */

import type { Metadata } from 'next';
import Link from 'next/link';
import { LABEL_RANGE, LABELS, parseShared, shareTitle } from '@/lib/koo/calc';
import { FP, LABEL_MASCOT, MASCOT } from '@/lib/koo/theme';
import { DISPLAY, HeroCard, KooHeader, LabelHeroCard, Mascot, Panel, Pill } from '../ui';
import SharedVisit from './SharedVisit';

type Props = { searchParams: Promise<{ label?: string | string[]; pa?: string | string[] }> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const shared = parseShared(await searchParams);
  if (!shared) return {};
  const title = shareTitle(shared.label, shared.paText);
  const og = `/koo/og?label=${shared.label}${shared.pa !== null ? `&pa=${shared.pa.toFixed(1)}` : ''}`;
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
      <div className="flex flex-col gap-4">
        <div className="flex gap-2">
          <Pill>친구 결과</Pill>
          <Pill variant="outline">구자욱 환율</Pill>
        </div>
        {shared && shared.paText === null && (
          <LabelHeroCard
            kicker="친구 연봉 = 구자욱 기준"
            label={LABELS[shared.label]}
            range={LABEL_RANGE[shared.label]}
            mascot={LABEL_MASCOT[shared.label]}
          />
        )}
        {shared && shared.paText !== null && (
          <HeroCard
            kicker="친구 연봉 = 구자욱"
            value={shared.paText}
            unit="타석"
            label={LABELS[shared.label]}
            mascot={LABEL_MASCOT[shared.label]}
          />
        )}

        <Panel>
          <div className="flex items-center justify-between gap-3">
            <h1 className="break-keep" style={{ ...DISPLAY, fontSize: 30, lineHeight: 1.15 }}>
              {shared ? '너는 몇 타석?' : '님 연봉은 구자욱 몇 타석일까?'}
            </h1>
            <Mascot name={MASCOT.shared} width={96} />
          </div>
          <Link
            href="/koo"
            className="mt-4 block w-full rounded-[14px] py-4 text-center transition-transform active:scale-[0.98]"
            style={{ ...DISPLAY, fontSize: 22, background: FP.lime, color: FP.charcoal }}
          >
            내 연봉도 환전하기
          </Link>
        </Panel>
      </div>
    </>
  );
}
