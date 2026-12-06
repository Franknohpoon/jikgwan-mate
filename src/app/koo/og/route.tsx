/**
 * 구자욱 환율 계산기 OG 이미지 (1200x630) — 팩트페페 에셋 키트 X 템플릿 문법
 * (도트 그리드 차콜 배경 · 심볼+워드마크 · 라임 필 · Space Mono 수치 · 마스코트 우하단)
 *  - /koo/og                     → 메인 카드
 *  - /koo/og?label=pinch         → 공유 결과 카드 (등급만, 기본)
 *  - /koo/og?label=pinch&pa=3.9  → 공유 결과 카드 (타석 수 공개)
 *
 * opengraph-image 파일 컨벤션은 searchParams를 받지 못하므로 라우트 핸들러로 구현.
 */

/* eslint-disable @next/next/no-img-element -- Satori는 <img>만 지원 */

import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { LABEL_RANGE, LABELS, fmt0, labelName, parseShared } from '@/lib/koo/calc';
import { PER_DAY, PER_GAME, PER_HR, PER_PA } from '@/lib/koo/constants';
import { getKooOgFonts } from '@/lib/koo/ogFonts';
import { FP, LABEL_MASCOT, MASCOT, type Mascot } from '@/lib/koo/theme';

const size = { width: 1200, height: 630 };

const mascotCache = new Map<Mascot, string>();
async function mascotDataUri(m: Mascot): Promise<string | null> {
  const hit = mascotCache.get(m);
  if (hit) return hit;
  try {
    const buf = await readFile(join(process.cwd(), 'public', 'factpepe', `${m}.png`));
    const uri = `data:image/png;base64,${buf.toString('base64')}`;
    mascotCache.set(m, uri);
    return uri;
  } catch {
    return null; // 이미지가 없어도 카드는 그린다
  }
}

function Frame({ children, mascot }: { children: React.ReactNode; mascot: string | null }) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        width: '100%',
        height: '100%',
        padding: '40px 56px',
        backgroundColor: FP.bg,
        // Satori는 px 단위 stop을 무시해서 % 단위로 지정 (26px 셀 기준 ≈ 1.6px 점)
        backgroundImage: `radial-gradient(circle at center, ${FP.dot} 0%, ${FP.dot} 9%, transparent 11%)`,
        backgroundSize: '26px 26px',
        color: FP.ivory,
        fontFamily: 'Noto',
      }}
    >
      {/* 헤더: 심볼 + 워드마크 + 핸들 */}
      <div style={{ display: 'flex', alignItems: 'center' }}>
        <svg width="40" height="40" viewBox="0 0 96 96">
          <circle cx="30" cy="30" r="18" fill={FP.lime} />
          <circle cx="66" cy="30" r="18" fill={FP.lime} />
          <rect x="8" y="30" width="80" height="58" rx="22" fill={FP.lime} />
          <rect x="23" y="23" width="14" height="14" rx="3" fill={FP.charcoal} />
          <rect x="59" y="23" width="14" height="14" rx="3" fill={FP.charcoal} />
        </svg>
        <div style={{ display: 'flex', marginLeft: 12, fontFamily: 'Display', fontSize: 28 }}>팩트</div>
        <div style={{ display: 'flex', marginLeft: 3, padding: '0 6px', fontFamily: 'Display', fontSize: 28, background: FP.lime, color: FP.charcoal }}>
          페페
        </div>
        <div style={{ display: 'flex', marginLeft: 12, fontFamily: 'Mono', fontSize: 18, color: FP.muted }}>@factpepe_</div>
      </div>
      {children}
      {mascot && <img src={mascot} width={360} alt="" style={{ position: 'absolute', right: 36, bottom: 28 }} />}
    </div>
  );
}

function Pills({ solid, outline }: { solid: string; outline: string }) {
  const base = { display: 'flex', padding: '4px 16px', borderRadius: 8, fontSize: 24, fontWeight: 900 } as const;
  return (
    <div style={{ display: 'flex', gap: 10, marginTop: 34 }}>
      <div style={{ ...base, background: FP.lime, color: FP.charcoal, border: '3px solid transparent' }}>{solid}</div>
      <div style={{ ...base, background: FP.charcoal, color: FP.lime, border: `3px solid ${FP.lime}` }}>{outline}</div>
    </div>
  );
}

function Tile({ label, value }: { label: string; value: string }) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        width: 172,
        padding: '14px 18px',
        borderRadius: 16,
        background: FP.tile,
        border: `2px solid ${FP.tileBorder}`,
      }}
    >
      <div style={{ display: 'flex', fontSize: 18, color: FP.muted }}>{label}</div>
      <div style={{ display: 'flex', fontFamily: 'Mono', fontSize: 32, color: FP.ivory }}>{value}</div>
    </div>
  );
}

/** 타석 수 자릿수에 따라 글자 크기 축소 — 마스코트와 겹치지 않게 */
function heroFont(text: string) {
  if (text.length <= 4) return 200; // "99.9"
  if (text.length <= 5) return 176; // "999.9"
  if (text.length <= 7) return 136; // "9,999.9"
  return 104;
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const shared = parseShared({ label: searchParams.get('label') ?? undefined, pa: searchParams.get('pa') ?? undefined });
  const [fonts, mascot] = await Promise.all([
    getKooOgFonts(),
    mascotDataUri(shared ? LABEL_MASCOT[shared.label] : MASCOT.input),
  ]);

  const body = shared && shared.paText === null ? (
    <Frame mascot={mascot}>
      <Pills solid="구자욱 환율 계산기" outline="FA 8년 308억" />
      <div style={{ display: 'flex', marginTop: 26, fontFamily: 'Display', fontSize: 52 }}>내 연봉 = 구자욱 기준</div>
      <div style={{ display: 'flex', marginTop: 10, maxWidth: 700, fontFamily: 'Display', fontSize: labelName(shared.label).length > 9 ? 76 : 92, lineHeight: 1.08, wordBreak: 'keep-all', color: FP.lime }}>
        {labelName(shared.label)}
      </div>
      <div style={{ display: 'flex', marginTop: 'auto', alignItems: 'center', gap: 16 }}>
        <div style={{ display: 'flex', padding: '6px 16px', borderRadius: 8, background: FP.tile, border: `2px solid ${FP.tileBorder}`, fontSize: 30, fontWeight: 900 }}>
          {LABEL_RANGE[shared.label]}
        </div>
        <div style={{ display: 'flex', fontSize: 30, fontWeight: 700, color: FP.textSub }}>너는 몇 타석?</div>
      </div>
    </Frame>
  ) : shared && shared.paText !== null ? (
    <Frame mascot={mascot}>
      <Pills solid="구자욱 환율 계산기" outline="FA 8년 308억" />
      <div style={{ display: 'flex', marginTop: 26, fontFamily: 'Display', fontSize: 56 }}>내 연봉 = 구자욱</div>
      <div style={{ display: 'flex', alignItems: 'flex-end', marginTop: 4 }}>
        <div style={{ display: 'flex', fontFamily: 'Mono', fontSize: heroFont(shared.paText), lineHeight: 1, letterSpacing: '-0.06em', color: FP.lime }}>
          {shared.paText}
        </div>
        <div style={{ display: 'flex', fontFamily: 'Display', fontSize: 72, marginLeft: 12, marginBottom: 22 }}>타석</div>
      </div>
      <div style={{ display: 'flex', marginTop: 'auto', alignItems: 'center', gap: 16 }}>
        <div style={{ display: 'flex', padding: '6px 16px', borderRadius: 8, background: FP.tile, border: `2px solid ${FP.tileBorder}`, fontSize: 32, fontWeight: 900 }}>
          {LABELS[shared.label]}
        </div>
        <div style={{ display: 'flex', fontSize: 30, fontWeight: 700, color: FP.textSub }}>너는 몇 타석?</div>
      </div>
    </Frame>
  ) : (
    <Frame mascot={mascot}>
      <Pills solid="FA 8년 308억" outline="비공식 팬 계산기" />
      <div style={{ display: 'flex', marginTop: 22, fontFamily: 'Display', fontSize: 96, lineHeight: 1 }}>구자욱 환율 계산기</div>
      <div style={{ display: 'flex', marginTop: 20, fontSize: 34, fontWeight: 700, color: FP.textSub }}>님 연봉은 구자욱 몇 타석일까?</div>
      <div style={{ display: 'flex', gap: 14, marginTop: 'auto' }}>
        <Tile label="1타석" value={`${fmt0(PER_PA / 10_000)}만`} />
        <Tile label="1경기" value={`${fmt0(PER_GAME / 10_000)}만`} />
        <Tile label="하루" value={`${fmt0(PER_DAY / 10_000)}만`} />
        <Tile label="홈런 1개" value={`${(PER_HR / 1e8).toFixed(1)}억`} />
      </div>
    </Frame>
  );

  return new ImageResponse(body, {
    ...size,
    fonts,
    headers: { 'Cache-Control': 'public, max-age=86400, s-maxage=31536000, immutable' },
  });
}
