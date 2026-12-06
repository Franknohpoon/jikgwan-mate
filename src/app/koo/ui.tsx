/**
 * 팩트페페 에셋 키트 v1 스타일 프리미티브 (X 템플릿의 로고·필·스탯 타일 문법 이식)
 */

import Image from 'next/image';
import { FP, mascotSrc, type Mascot } from '@/lib/koo/theme';

/** 제목용 Black Han Sans */
export const DISPLAY: React.CSSProperties = { fontFamily: 'var(--font-fp-display), var(--font-sans), sans-serif', fontWeight: 400 };
/** 숫자용 Space Mono (한글은 Noto Sans KR로 폴백) */
export const MONO: React.CSSProperties = {
  fontFamily: 'var(--font-fp-mono), var(--font-sans), monospace',
  fontWeight: 700,
  letterSpacing: '-0.02em',
};

/** 팩트페페 심볼 (키트 X 템플릿의 인라인 SVG) */
export function FpSymbol({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 96 96" aria-hidden>
      <circle cx="30" cy="30" r="18" fill={FP.lime} />
      <circle cx="66" cy="30" r="18" fill={FP.lime} />
      <rect x="8" y="30" width="80" height="58" rx="22" fill={FP.lime} />
      <rect x="23" y="23" width="14" height="14" rx="3" fill={FP.charcoal} />
      <rect x="59" y="23" width="14" height="14" rx="3" fill={FP.charcoal} />
    </svg>
  );
}

/** 워드마크 "팩트 [페페]" */
export function Wordmark({ size = 22 }: { size?: number }) {
  return (
    <span style={{ ...DISPLAY, fontSize: size, lineHeight: 1 }}>
      팩트
      <span style={{ background: FP.lime, color: FP.charcoal, padding: '0 5px', marginLeft: 3 }}>페페</span>
    </span>
  );
}

export function KooHeader() {
  return (
    <header className="flex items-center gap-2.5 pb-5">
      <FpSymbol size={30} />
      <Wordmark size={22} />
      <span className="text-[12px]" style={{ ...MONO, color: FP.muted }}>
        @factpepe_
      </span>
    </header>
  );
}

export function Mascot({ name, width, priority }: { name: Mascot; width: number; priority?: boolean }) {
  return (
    <Image
      src={mascotSrc(name)}
      alt=""
      width={width}
      height={width}
      priority={priority}
      draggable={false}
      style={{ width, height: 'auto' }}
    />
  );
}

/** 태그 필 — solid(라임 배경) / outline(라임 테두리) */
export function Pill({ children, variant = 'solid' }: { children: React.ReactNode; variant?: 'solid' | 'outline' }) {
  const solid = variant === 'solid';
  return (
    <span
      className="inline-block rounded-[8px] px-2.5 py-1 text-[12px] font-black"
      style={{
        background: solid ? FP.lime : FP.charcoal,
        color: solid ? FP.charcoal : FP.lime,
        border: `2px solid ${solid ? 'transparent' : FP.lime}`,
      }}
    >
      {children}
    </span>
  );
}

/** 스탯 타일 — 라벨(muted) + Space Mono 값 */
export function StatTile({ label, value, accent, valueSize = 19 }: { label: string; value: string; accent?: boolean; valueSize?: number }) {
  return (
    <div className="rounded-[16px] px-3.5 py-3 min-w-0" style={{ background: FP.tile, border: `2px solid ${FP.tileBorder}` }}>
      <div className="text-[11px] font-bold break-keep" style={{ color: FP.muted }}>
        {label}
      </div>
      <div className="mt-1 truncate" style={{ ...MONO, fontSize: valueSize, color: accent ? FP.lime : FP.ivory }}>
        {value}
      </div>
    </div>
  );
}

/** 타일과 같은 톤의 큰 패널 */
export function Panel({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <section className={`rounded-[20px] p-5 ${className}`} style={{ background: FP.tile, border: `2px solid ${FP.tileBorder}` }}>
      {children}
    </section>
  );
}

/**
 * 결과 히어로 — 라임 카드 위 "구자욱 N타석" + 라벨별 마스코트
 */
export function HeroCard({ kicker, value, unit, label, mascot }: { kicker: string; value: string; unit: string; label: string; mascot: Mascot }) {
  // 우측 마스코트(≈110px) 자리를 비우고 숫자 크기를 자릿수에 맞춘다
  const size = value.length <= 4 ? 72 : value.length <= 5 ? 52 : value.length <= 7 ? 40 : 28;
  return (
    <div
      className="relative overflow-hidden rounded-[20px] px-5 pt-5 pb-5"
      style={{ background: FP.lime, color: FP.charcoal, border: `3px solid ${FP.charcoal}` }}
    >
      <p className="text-[14px] font-black">{kicker}</p>
      <div className="flex items-end gap-1.5 mt-3 pr-24">
        <span style={{ ...MONO, fontSize: size, lineHeight: 0.9, letterSpacing: '-0.05em' }}>{value}</span>
        <span className="shrink-0 whitespace-nowrap" style={{ ...DISPLAY, fontSize: value.length > 7 ? 20 : 26, lineHeight: 1 }}>{unit}</span>
      </div>
      <p className="mt-5 inline-block rounded-[8px] px-2.5 py-1 text-[13px] font-black" style={{ background: FP.charcoal, color: FP.lime }}>
        {label}
      </p>
      <div className="pointer-events-none absolute -right-2 -bottom-3">
        <Mascot name={mascot} width={118} priority />
      </div>
    </div>
  );
}

/** 등급만 공유된 결과 카드 — 숫자 대신 라벨을 크게, 넓은 구간 설명만 */
export function LabelHeroCard({ kicker, label, range, mascot }: { kicker: string; label: string; range: string; mascot: Mascot }) {
  return (
    <div
      className="relative overflow-hidden rounded-[20px] px-5 pt-5 pb-5"
      style={{ background: FP.lime, color: FP.charcoal, border: `3px solid ${FP.charcoal}` }}
    >
      <p className="text-[14px] font-black">{kicker}</p>
      <p className="mt-3 pr-24 break-keep" style={{ ...DISPLAY, fontSize: 34, lineHeight: 1.15 }}>
        {label}
      </p>
      <p className="mt-4 inline-block rounded-[8px] px-2.5 py-1 text-[13px] font-black" style={{ background: FP.charcoal, color: FP.lime }}>
        {range}
      </p>
      <div className="pointer-events-none absolute -right-2 -bottom-3">
        <Mascot name={mascot} width={118} priority />
      </div>
    </div>
  );
}
