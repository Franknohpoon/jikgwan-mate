/**
 * 팩트페페 스타일 프리미티브 (factpepe-v3 TossApp.jsx의 cardStyle / ColorBar / SectionHead / HERO_NUM 이식)
 */

import Image from 'next/image';
import { FP, PEPE, crossHatch, pepeSrc, type PepeMood } from '@/lib/koo/theme';

export const HERO_NUM: React.CSSProperties = {
  fontWeight: 900,
  letterSpacing: '-0.04em',
  lineHeight: 0.85,
  fontVariantNumeric: 'tabular-nums',
};

export function Pepe({ mood, size, priority }: { mood: PepeMood; size: number; priority?: boolean }) {
  return <Image src={pepeSrc(mood)} alt="" width={size} height={size} priority={priority} draggable={false} />;
}

/** 상단 헤더 — 페페 + 팩트페페 워드마크 */
export function KooHeader() {
  return (
    <header className="flex items-center gap-2 px-1 pb-4">
      <Pepe mood={PEPE.brand} size={34} priority />
      <div className="leading-none">
        <p className="text-[15px] font-black" style={{ color: FP.text }}>
          팩트페페
        </p>
        <p className="text-[10px] font-bold mt-1" style={{ color: FP.textMuted }}>
          구자욱 환율 계산기
        </p>
      </div>
    </header>
  );
}

/** 흰 카드 + 좌측 3px 컬러바 (레드=정체성 / 블루=데이터) */
export function Card({
  bar,
  children,
  className = '',
}: {
  bar?: 'accent' | 'brand';
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`relative overflow-hidden rounded-[20px] px-5 py-5 ${className}`}
      style={{ background: FP.card, border: `1px solid ${FP.cardBorder}`, boxShadow: FP.shadowCard }}
    >
      {bar && (
        <span
          aria-hidden
          className="absolute left-0 top-0 bottom-0 w-[3px]"
          style={{ background: bar === 'accent' ? FP.accent : FP.brand }}
        />
      )}
      {children}
    </section>
  );
}

/** kicker(10px 컬러) + 제목(15px) 헤더 — 이모지 없이 색·굵기로 위계 */
export function SectionHead({ kicker, title, tone = 'accent' }: { kicker: string; title?: string; tone?: 'accent' | 'brand' }) {
  return (
    <div className="mb-3">
      <p className="text-[10px] font-black tracking-wider" style={{ color: tone === 'accent' ? FP.accent : FP.brand }}>
        {kicker}
      </p>
      {title && (
        <h2 className="text-[15px] font-extrabold mt-0.5" style={{ color: FP.text }}>
          {title}
        </h2>
      )}
    </div>
  );
}

/**
 * 티켓형 히어로 — 팩트페페 "직관 승률" 공유 카드 레이아웃
 * 레드 크로스해치 본문 + 우측 흰 스텁(세로 워드마크)
 */
export function TicketHero({
  kicker,
  sub,
  value,
  unit,
  label,
  mood,
}: {
  kicker: string;
  sub?: string;
  value: string;
  unit: string;
  label: string;
  mood: PepeMood;
}) {
  const valueSize = value.length <= 4 ? 84 : value.length <= 6 ? 64 : 48;
  return (
    <div className="flex overflow-hidden rounded-[20px]" style={{ boxShadow: FP.shadowStrong }}>
      <div
        className="relative flex-1 min-w-0 px-5 pt-5 pb-4"
        style={{ backgroundColor: FP.accent, backgroundImage: crossHatch('rgba(255,255,255,0.08)', 14), color: '#fff' }}
      >
        <p className="text-[13px] font-black">{kicker}</p>
        {sub && <p className="text-[11px] font-bold mt-0.5 text-white/70">{sub}</p>}
        <div className="flex items-start gap-1 mt-5">
          <span style={{ ...HERO_NUM, fontSize: valueSize }}>{value}</span>
          <span className="text-[22px] font-black mt-1">{unit}</span>
        </div>
        <div className="flex items-end justify-between mt-4 gap-2">
          <p className="text-[14px] font-black break-keep pb-1">{label}</p>
          <div className="shrink-0 -mb-2 -mr-1">
            <Pepe mood={mood} size={68} priority />
          </div>
        </div>
      </div>
      {/* 스텁 — 점선 절취선 + 세로 워드마크 */}
      <div
        className="relative flex w-[52px] shrink-0 flex-col items-center justify-center gap-3 bg-white"
        style={{ borderLeft: `2px dashed ${FP.zinc200}` }}
      >
        <span className="text-[9px] font-bold" style={{ color: FP.textMuted, writingMode: 'vertical-rl' }}>
          구자욱 환율
        </span>
        <span className="text-[17px] font-black tracking-[0.15em]" style={{ color: FP.text, writingMode: 'vertical-rl' }}>
          팩트페페
        </span>
      </div>
    </div>
  );
}
