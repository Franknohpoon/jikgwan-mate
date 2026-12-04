/**
 * 구자욱 환율 계산기 OG 이미지 (1200x630) — 팩트페페 티켓형 공유 카드 레이아웃
 *  - /koo/og                     → 메인 카드
 *  - /koo/og?label=pinch&pa=3.9  → 공유 결과 카드
 *
 * opengraph-image 파일 컨벤션은 searchParams를 받지 못하므로 라우트 핸들러로 구현.
 * 한글 폰트는 직관메이트 ogFont(Noto Sans KR 900) 재사용.
 */

/* eslint-disable @next/next/no-img-element -- Satori는 <img>만 지원 */

import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { getOgFonts } from '@/lib/ogFont';
import { LABELS, parseShared } from '@/lib/koo/calc';
import { PER_PA } from '@/lib/koo/constants';
import { FP, LABEL_MOOD, PEPE, crossHatch, type PepeMood } from '@/lib/koo/theme';

const size = { width: 1200, height: 630 };

const pepeCache = new Map<PepeMood, string>();
async function pepeDataUri(mood: PepeMood): Promise<string | null> {
  const hit = pepeCache.get(mood);
  if (hit) return hit;
  try {
    const buf = await readFile(join(process.cwd(), 'public', 'pepe', `pepe-${mood}.png`));
    const uri = `data:image/png;base64,${buf.toString('base64')}`;
    pepeCache.set(mood, uri);
    return uri;
  } catch {
    return null; // 이미지가 없어도 카드는 그린다
  }
}

/** 타석 수 자릿수에 따라 글자 크기 축소 — 본문 폭 밖으로 넘치지 않게 */
function heroFont(text: string) {
  if (text.length <= 4) return 230; // "99.9"
  if (text.length <= 5) return 200; // "999.9"
  if (text.length <= 7) return 160; // "9,999.9"
  return 120;
}

function Ticket({
  kicker,
  sub,
  value,
  unit,
  label,
  footer,
  pepe,
}: {
  kicker: string;
  sub: string;
  value: string;
  unit: string;
  label: string;
  footer: string;
  pepe: string | null;
}) {
  return (
    <div style={{ display: 'flex', width: '100%', height: '100%', fontFamily: 'NotoSansKR', backgroundColor: FP.bg }}>
      {/* 본문 — 레드 크로스해치 */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          flex: 1,
          position: 'relative',
          padding: '56px 64px',
          backgroundColor: FP.accent,
          backgroundImage: crossHatch('rgba(255,255,255,0.08)', 28),
          color: '#fff',
        }}
      >
        <div style={{ display: 'flex', fontSize: 40 }}>{kicker}</div>
        <div style={{ display: 'flex', fontSize: 26, marginTop: 8, color: 'rgba(255,255,255,0.7)' }}>{sub}</div>
        <div style={{ display: 'flex', alignItems: 'flex-start', marginTop: 20 }}>
          <div style={{ display: 'flex', fontSize: heroFont(value), lineHeight: 0.9, letterSpacing: '-0.04em' }}>{value}</div>
          <div style={{ display: 'flex', fontSize: 64, marginLeft: 14, marginTop: 14 }}>{unit}</div>
        </div>
        <div style={{ display: 'flex', fontSize: 44, marginTop: 'auto' }}>{label}</div>
        <div style={{ display: 'flex', fontSize: 26, marginTop: 10, color: 'rgba(255,255,255,0.7)' }}>{footer}</div>
        {pepe && (
          <img
            src={pepe}
            width={230}
            height={230}
            alt=""
            style={{ position: 'absolute', right: 40, bottom: 28 }}
          />
        )}
      </div>

      {/* 스텁 — 점선 절취선 + 세로 워드마크 */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          width: 200,
          backgroundColor: '#fff',
          borderLeft: `6px dashed ${FP.zinc200}`,
          gap: 36,
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', fontSize: 22, color: FP.textMuted, lineHeight: 1.15 }}>
          {['구', '자', '욱', '환', '율'].map((c, i) => (
            <div key={i} style={{ display: 'flex' }}>{c}</div>
          ))}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', fontSize: 52, color: FP.text, lineHeight: 1.1 }}>
          {['팩', '트', '페', '페'].map((c, i) => (
            <div key={i} style={{ display: 'flex' }}>{c}</div>
          ))}
        </div>
        <div style={{ display: 'flex', fontSize: 18, color: FP.accent }}>비공식</div>
      </div>
    </div>
  );
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const shared = parseShared({ label: searchParams.get('label') ?? undefined, pa: searchParams.get('pa') ?? undefined });
  const [fonts, pepe] = await Promise.all([
    getOgFonts(),
    pepeDataUri(shared ? LABEL_MOOD[shared.label] : PEPE.pondering),
  ]);

  const body = shared ? (
    <Ticket
      kicker="내 연봉 = 구자욱"
      sub="구자욱 환율 계산기"
      value={shared.paText}
      unit="타석"
      label={LABELS[shared.label]}
      footer="너는 몇 타석?"
      pepe={pepe}
    />
  ) : (
    <Ticket
      kicker="구자욱 환율 계산기"
      sub="오늘의 환율 · 구자욱 1타석 ="
      value={String(Math.round(PER_PA / 10_000))}
      unit="만원"
      label="님 연봉은 구자욱 몇 타석일까?"
      footer="8년 최대 308억 기준 · 세전 단순 환산"
      pepe={pepe}
    />
  );

  return new ImageResponse(body, {
    ...size,
    fonts,
    headers: { 'Cache-Control': 'public, max-age=86400, s-maxage=31536000, immutable' },
  });
}
