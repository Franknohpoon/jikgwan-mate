/**
 * 구자욱 환율 계산기 OG 이미지 (1200x630)
 *  - /koo/og                     → 메인 카드
 *  - /koo/og?label=pinch&pa=3.9  → 공유 결과 카드
 *
 * opengraph-image 파일 컨벤션은 searchParams를 받지 못하므로 라우트 핸들러로 구현.
 * 한글 폰트는 직관메이트 ogFont(Noto Sans KR 900) 재사용.
 */

import { ImageResponse } from 'next/og';
import { getOgFonts } from '@/lib/ogFont';
import { LABELS, parseShared } from '@/lib/koo/calc';
import { PER_PA } from '@/lib/koo/constants';

const BG = '#0b0b12';
const PAPER = '#f4f1e8';
const INK = '#1b1b1f';
const INK_MUTED = '#6b6b73';
const GOLD = '#d4af37';
const RED = '#c41e3a';
const size = { width: 1200, height: 630 };

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        display: 'flex',
        width: '100%',
        height: '100%',
        backgroundColor: BG,
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: 'NotoSansKR',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          width: 860,
          padding: '36px 56px',
          marginBottom: 24,
          backgroundColor: PAPER,
          color: INK,
          borderRadius: 28,
        }}
      >
        {children}
      </div>
      <div style={{ display: 'flex', position: 'absolute', bottom: 22, fontSize: 18, color: '#8b8b9e', letterSpacing: 2 }}>
        FACTPEPE · 비공식 팬 콘텐츠
      </div>
    </div>
  );
}

/** 타석 수 자릿수에 따라 글자 크기 축소 — 카드(860px) 밖으로 넘치지 않게 */
function bigFont(paText: string) {
  if (paText.length <= 5) return 120; // "999.9"
  if (paText.length <= 7) return 96; // "9,999.9"
  return 72;
}

function Dash() {
  return <div style={{ display: 'flex', width: '100%', borderTop: `4px dashed ${INK}33`, margin: '22px 0' }} />;
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const shared = parseShared({ label: searchParams.get('label') ?? undefined, pa: searchParams.get('pa') ?? undefined });
  const fonts = await getOgFonts();

  const body = shared ? (
    <Frame>
      <div style={{ display: 'flex', fontSize: 26, color: INK_MUTED, letterSpacing: 6 }}>구자욱 환율 계산기 🧾</div>
      <Dash />
      <div style={{ display: 'flex', fontSize: 40 }}>내 연봉 =</div>
      <div style={{ display: 'flex', alignItems: 'baseline', marginTop: 6 }}>
        <div style={{ display: 'flex', fontSize: bigFont(shared.paText), lineHeight: 1.05, whiteSpace: 'nowrap' }}>{`구자욱 ${shared.paText}`}</div>
        <div style={{ display: 'flex', fontSize: 56, marginLeft: 8 }}>타석</div>
      </div>
      <div style={{ display: 'flex', fontSize: 40, marginTop: 14, color: RED }}>{LABELS[shared.label]}</div>
      <Dash />
      <div style={{ display: 'flex', fontSize: 36 }}>너는 몇 타석?</div>
    </Frame>
  ) : (
    <Frame>
      <div style={{ display: 'flex', fontSize: 30, color: INK_MUTED, letterSpacing: 8 }}>EXCHANGE RECEIPT</div>
      <Dash />
      <div style={{ display: 'flex', fontSize: 76, lineHeight: 1.1, whiteSpace: 'nowrap' }}>구자욱 환율 계산기 🧾</div>
      <div style={{ display: 'flex', fontSize: 34, marginTop: 18, color: INK_MUTED }}>님 연봉은 구자욱 몇 타석일까?</div>
      <Dash />
      <div style={{ display: 'flex', alignItems: 'baseline', fontSize: 52 }}>
        <div style={{ display: 'flex' }}>1타석 =</div>
        <div style={{ display: 'flex', color: GOLD, marginLeft: 14, fontSize: 68 }}>{`${Math.round(PER_PA / 10_000)}만원`}</div>
      </div>
    </Frame>
  );

  return new ImageResponse(body, {
    ...size,
    fonts,
    headers: { 'Cache-Control': 'public, max-age=86400, s-maxage=31536000, immutable' },
  });
}
