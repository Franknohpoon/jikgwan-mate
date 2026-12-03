/**
 * 구자욱 환율 계산기 — 기준 상수
 *
 * 계약: 2026.12.03 공식 발표, SSG 8년 최대 308억 (옵션 포함)
 * 기록: 2026 정규시즌
 * 숫자가 바뀌면 이 파일만 고치면 된다.
 */

// ─── 계약 ───────────────────────────────────────────────────────────
export const CONTRACT_TOTAL = 30_800_000_000; // 옵션 포함 최대
export const CONTRACT_YEARS = 8;
export const SIGNING_BONUS = 15_000_000_000;
export const SALARY_TOTAL = 12_900_000_000;
export const OPTION_TOTAL = 2_900_000_000;
export const ANNUAL = CONTRACT_TOTAL / CONTRACT_YEARS; // 3,850,000,000

// ─── 2026 정규시즌 기록 ─────────────────────────────────────────────
export const GAMES = 114;
export const PA = 497;
export const HITS = 156;
export const HR = 15;
export const RBI = 102;

// ─── 파생 단가 (원) ─────────────────────────────────────────────────
export const PER_GAME = ANNUAL / GAMES; // ≈ 33,771,930
export const PER_PA = ANNUAL / PA; // ≈ 7,746,479
export const PER_HIT = ANNUAL / HITS; // ≈ 24,679,487
export const PER_HR = ANNUAL / HR; // ≈ 256,666,667
export const PER_DAY = CONTRACT_TOTAL / (CONTRACT_YEARS * 365); // ≈ 10,547,945
export const PER_MIN = PER_DAY / 1440; // ≈ 7,325

/** 1경기 평균 타석 (≈ 4.36) — 라벨 경계 계산용 */
export const PA_PER_GAME = PA / GAMES;

// ─── 입력 한도 ──────────────────────────────────────────────────────
/** 이 연봉(원)을 넘으면 "님이 구단주임?" 이스터에그 */
export const OWNER_THRESHOLD = 10_000_000_000; // 100억
/** 입력 가능한 최대 연봉 (만원) — 9,999억 */
export const MAX_SALARY_MAN = 99_990_000;

// ─── 공유 / 지표 ────────────────────────────────────────────────────
export const DEFAULT_CAMPAIGN = 'koo_rate';
export const FACTPEPE_X_URL = 'https://x.com/factpepe_';

export const FOOTNOTE =
  '옵션 포함 최대 금액(8년 308억) · 2026 정규시즌 기록(114경기·497타석·156안타·15홈런·102타점) 기준 단순 환산 · 세전 · 비공식 팬 콘텐츠';
