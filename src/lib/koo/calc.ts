import {
  GAMES,
  MAX_SALARY_MAN,
  OWNER_THRESHOLD,
  PA_PER_GAME,
  PER_DAY,
  PER_GAME,
  PER_HIT,
  PER_HR,
  PER_PA,
} from './constants';

export type LabelKey = 'under' | 'pinch' | 'starter' | 'regular' | 'koo' | 'owner';

export const LABELS: Record<LabelKey, string> = {
  under: '구자욱 1타석 미만러 🥲',
  pinch: '대타 한 타석 클럽 🪑',
  starter: '선발 라인업 입성 💼',
  regular: '주전 풀타임급 🔥',
  koo: '님이 구자욱임? 👑',
  owner: '님이 구단주임? 🏟️',
};

export function isLabelKey(v: unknown): v is LabelKey {
  return typeof v === 'string' && v in LABELS;
}

/** 환산 타석 수 → 라벨. 구단주(100억 초과)는 원 단위 연봉이 있어야 판별되므로 별도 인자. */
export function labelForPa(pa: number, won?: number): LabelKey {
  if (won !== undefined ? won > OWNER_THRESHOLD : pa * PER_PA > OWNER_THRESHOLD) return 'owner';
  // 부동소수 오차로 38.5억이 113.999…경기가 되는 걸 막기 위한 보정
  const games = pa / PA_PER_GAME + 1e-9;
  if (pa + 1e-9 < 1) return 'under';
  if (games < 1) return 'pinch';
  if (games < 10) return 'starter';
  if (games < GAMES) return 'regular';
  return 'koo';
}

const nf = (digits: number) =>
  new Intl.NumberFormat('ko-KR', { minimumFractionDigits: digits, maximumFractionDigits: digits });

export const fmt1 = (n: number) => nf(1).format(n);
export const fmt2 = (n: number) => nf(2).format(n);
export const fmt0 = (n: number) => nf(0).format(n);

/** 반올림 후 소수 1자리 (공유 URL용 — 콤마 없음) */
export const round1 = (n: number) => Math.round(n * 10) / 10;

/** 년 → "8.6년" / "9.9개월" / "3.2일" / "5.1시간" (고액 연봉에서 0.0년이 나오지 않게 단위를 내린다) */
export function fmtYears(years: number): string {
  if (years >= 1) return `${fmt1(years)}년`;
  if (years * 12 >= 1) return `${fmt1(years * 12)}개월`;
  if (years * 365 >= 1) return `${fmt1(years * 365)}일`;
  return `${fmt1(Math.max(years * 365 * 24, 0.1))}시간`;
}

export interface KooResult {
  /** "{N}일" / "{M}시간" / "{K}분" */
  earnTime: string;
  pa: number;
  paText: string;
  gamesText: string;
  hrText: string;
  hitText: string;
  label: LabelKey;
}

export function calculate(won: number): KooResult {
  const days = won / PER_DAY;
  let earnTime: string;
  if (days >= 1) earnTime = `${fmt1(days)}일`;
  else if (days * 24 >= 1) earnTime = `${fmt1(days * 24)}시간`;
  else earnTime = `${fmt1(Math.max(days * 1440, 0.1))}분`;

  const pa = won / PER_PA;
  const hrYears = PER_HR / won;
  const hitYears = PER_HIT / won;

  return {
    earnTime,
    pa,
    paText: fmt1(pa),
    gamesText: fmt2(won / PER_GAME),
    hrText: fmtYears(hrYears),
    hitText: fmtYears(hitYears),
    label: labelForPa(pa, won),
  };
}

export type ParseResult = { ok: true; won: number } | { ok: false; message: string };

/** 입력 문자열(만원 단위, 콤마 허용) 검증 */
export function parseSalaryMan(input: string): ParseResult {
  const digits = input.replace(/[^\d]/g, '');
  if (!digits) return { ok: false, message: '연봉을 입력해 주세요' };
  const man = Number(digits);
  if (!Number.isFinite(man) || man <= 0) return { ok: false, message: '0원은 환전이 안 돼요 🥲' };
  if (man > MAX_SALARY_MAN) return { ok: false, message: '숫자가 너무 커요. 혹시 재벌이세요?' };
  return { ok: true, won: man * 10_000 };
}

/** 라벨 문구에서 끝의 이모지를 뗀 이름 (OG 큰 글씨용) */
export const labelName = (k: LabelKey) => LABELS[k].replace(/\s*\S+$/, '');

/** 타석 수 없이 등급만 공유할 때 보여줄 구간 설명 — 연봉을 좁히지 않는 넓은 범위만 */
export const LABEL_RANGE: Record<LabelKey, string> = {
  under: '구자욱 1타석도 안 되는 연봉',
  pinch: '구자욱 1타석 이상, 1경기 미만',
  starter: '구자욱 1경기 이상, 10경기 미만',
  regular: '구자욱 10경기 이상, 한 시즌 미만',
  koo: '구자욱 한 시즌 연봉 이상',
  owner: '구자욱 연봉이 용돈인 수준',
};

/** 공유 제목 — 타석 수를 공개할 때만 숫자를 넣는다 */
export function shareTitle(label: LabelKey, paText: string | null): string {
  return paText ? `내 연봉은 구자욱 ${paText}타석 🧾` : `내 연봉은 구자욱 기준 ${LABELS[label]}`;
}

export type Shared = { label: LabelKey; pa: number | null; paText: string | null };

/**
 * 공유 URL 파라미터 정규화 — 서버/OG에서 사용
 *  - label + pa : 숫자 공개 공유 (라벨은 pa와 맞을 때만 신뢰)
 *  - label 만   : 등급만 공유 (기본값 — 연봉을 역산할 수 없다)
 */
export function parseShared(params: { label?: string | string[]; pa?: string | string[] }): Shared | null {
  const rawPa = Array.isArray(params.pa) ? params.pa[0] : params.pa;
  const rawLabel = Array.isArray(params.label) ? params.label[0] : params.label;
  const n = Number(rawPa);
  if (!rawPa || !Number.isFinite(n) || n < 0 || n > 1_000_000) {
    return isLabelKey(rawLabel) ? { label: rawLabel, pa: null, paText: null } : null;
  }
  const pa = round1(n);
  // 라벨은 타석 수와 맞을 때만 신뢰 (반올림 경계 ±0.05 허용) — 조작된 조합 방지
  const consistent =
    isLabelKey(rawLabel) && (rawLabel === labelForPa(pa - 0.05) || rawLabel === labelForPa(pa + 0.05));
  const label = consistent ? rawLabel : labelForPa(pa);
  return { pa, paText: fmt1(pa), label };
}
