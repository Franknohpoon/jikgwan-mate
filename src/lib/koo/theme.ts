/**
 * 팩트페페 디자인 토큰 — "스타디움 나이트" (factpepe-v3 src/tossTheme.js 기준)
 *
 * 듀얼 컬러: 레드 = 정체성·감정·결과 / 블루 = 데이터·분석
 * OG(Satori)에서도 쓰므로 CSS 변수가 아닌 실제 값으로 둔다.
 */

import type { LabelKey } from './calc';

export const FP = {
  bg: '#F5F6F9',
  card: '#FFFFFF',
  cardSoft: '#F5F6F9',
  cardBorder: '#ECEEF2',

  text: '#12151C',
  textSecondary: '#4B5563',
  textMuted: '#8B95A1',

  accent: '#D2123F', // 팩트페페 레드 (정체성)
  accentHover: '#A80E32',
  accentBg: 'rgba(210, 18, 63, 0.08)',
  accentBorder: 'rgba(210, 18, 63, 0.22)',

  brand: '#2F6FED', // 데이터 블루
  brandBg: 'rgba(47, 111, 237, 0.08)',

  pepe: '#4FAF35',

  zinc100: '#F2F4F6',
  zinc200: '#E5E8EB',

  shadowCard: '0 1px 2px rgba(15, 20, 30, 0.04), 0 8px 20px rgba(15, 20, 30, 0.06)',
  shadowStrong: '0 20px 60px rgba(10, 14, 25, 0.18)',
} as const;

/** 대각선 크로스해치 텍스처 (팩트페페 히어로/공유 카드 배경) */
export const crossHatch = (color: string, gap = 16) =>
  `repeating-linear-gradient(45deg, ${color} 0, ${color} 1px, transparent 1px, transparent ${gap}px),` +
  `repeating-linear-gradient(-45deg, ${color} 0, ${color} 1px, transparent 1px, transparent ${gap}px)`;

export type PepeMood = 'happy' | 'excited' | 'cool' | 'sad' | 'sleepy' | 'analyzing' | 'cheering';

/**
 * 주의: 팩트페페 원본 PNG는 파일명과 그림이 일치하지 않는다 (팩트페페 앱도 파일명 그대로 사용 중이라 이름은 유지).
 * 실제 그림:
 *   happy=응원봉 · cheering=잔잔한 미소 · analyzing=눈 큰 신남 · excited=안경 무표정
 *   cool=눈 감음 · sleepy=선글라스 · sad=시무룩
 * 아래 매핑은 파일명이 아니라 그림 기준.
 */
export const LABEL_MOOD: Record<LabelKey, PepeMood> = {
  under: 'sad', // 시무룩
  pinch: 'cool', // 눈 감음 — 벤치에서 꾸벅
  starter: 'cheering', // 잔잔한 미소
  regular: 'analyzing', // 눈 큰 신남
  koo: 'happy', // 응원봉
  owner: 'sleepy', // 선글라스
};

/** 화면별 고정 페페 (그림 기준) */
export const PEPE = {
  brand: 'happy', // 응원봉 — 팩트페페 헤더와 동일
  pondering: 'excited', // 안경 — "몇 타석일까?"
  cheer: 'analyzing', // 눈 큰 신남 — 공유 랜딩 CTA
} as const satisfies Record<string, PepeMood>;

export const pepeSrc = (mood: PepeMood) => `/pepe/pepe-${mood}.png`;
