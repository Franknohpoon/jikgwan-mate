/**
 * 팩트페페 디자인 토큰 — 팩트페페 디자인 에셋 키트 v1 기준
 *
 * 컬러: 차콜 #17191A · 라임 #B6F23A · 아이보리 #F6F3EA · 앰버 #FFB020 · 속보 오렌지 #FF5A1F
 * 폰트: Black Han Sans(제목) · Noto Sans KR(본문) · Space Mono(숫자)
 * 배경·타일 값은 키트의 X 템플릿(06_x_templates/editable_html) 그대로.
 * OG(Satori)에서도 쓰므로 CSS 변수가 아닌 실제 값으로 둔다.
 */

import type { LabelKey } from './calc';

export const FP = {
  bg: '#0E1011',
  dot: '#1D2021',
  charcoal: '#17191A',
  tile: '#1A1D1F',
  tileBorder: '#2C3133',

  ivory: '#F6F3EA',
  textSub: '#C9C6BC',
  muted: '#8F948C',

  lime: '#B6F23A',
  amber: '#FFB020',
  orange: '#FF5A1F',
} as const;

/** 도트 그리드 배경 (CSS background 단축 속성) */
export const DOT_GRID = `radial-gradient(${FP.dot} 1.6px, transparent 1.8px) 0 0/26px 26px, ${FP.bg}`;

/** 키트 01_mascot 중 이 페이지에서 쓰는 것 (public/factpepe/*.png, 400px로 축소) */
export type Mascot =
  | 'basic' | 'happy' | 'cheer' | 'wink' | 'cool' | 'fired' | 'cry' | 'think' | 'blank'
  | 'megaphone' | 'scorebook' | 'factcheck';

/** 결과 라벨별 마스코트 */
export const LABEL_MASCOT: Record<LabelKey, Mascot> = {
  under: 'cry', // 오열
  pinch: 'blank', // 현타
  starter: 'wink', // 윙크
  regular: 'fired', // 불타오름
  koo: 'cheer', // 환호
  owner: 'cool', // 자신만만 (선글라스)
};

/** 화면별 고정 마스코트 */
export const MASCOT = {
  input: 'scorebook', // 기록 중 — 계산기
  shared: 'megaphone', // 응원 — "너는 몇 타석?"
} as const satisfies Record<string, Mascot>;

export const mascotSrc = (m: Mascot) => `/factpepe/${m}.png`;
