import { describe, expect, it } from 'vitest';
import { calculate, labelForPa, labelName, parseSalaryMan, parseShared, shareTitle } from './calc';
import { PER_DAY, PER_GAME, PER_HIT, PER_HR, PER_MIN, PER_PA } from './constants';

describe('파생 단가', () => {
  it('지시문 근사값과 일치', () => {
    expect(Math.round(PER_GAME)).toBe(33_771_930);
    expect(Math.round(PER_PA)).toBe(7_746_479);
    expect(Math.round(PER_HIT)).toBe(24_679_487);
    expect(Math.round(PER_HR)).toBe(256_666_667);
    expect(Math.round(PER_DAY)).toBe(10_547_945);
    expect(Math.round(PER_MIN)).toBe(7_325);
  });
});

describe('calculate', () => {
  it('연봉 3,000만원', () => {
    const r = calculate(30_000_000);
    expect(r.earnTime).toBe('2.8일');
    expect(r.paText).toBe('3.9');
    expect(r.gamesText).toBe('0.89');
    expect(r.hrText).toBe('8.6년');
    expect(r.hitText).toBe('9.9개월');
    expect(r.label).toBe('pinch');
  });

  it('1일 미만이면 시간, 1시간 미만이면 분', () => {
    expect(calculate(5_000_000).earnTime).toBe('11.4시간');
    expect(calculate(100_000).earnTime).toBe('13.7분');
  });

  it('안타 1개가 1년 이상이면 년', () => {
    expect(calculate(10_000_000).hitText).toBe('2.5년');
  });

  it('고액 연봉은 개월/일/시간으로 단위를 내림 (0.0년 방지)', () => {
    const r = calculate(20_000_000_000); // 200억
    expect(r.hrText).toBe('4.7일');
    expect(r.hitText).toBe('10.8시간');
    expect(calculate(1_000_000_000).hrText).toBe('3.1개월'); // 10억
  });
});

describe('labelForPa', () => {
  it('경계값', () => {
    expect(labelForPa(0.9)).toBe('under');
    expect(labelForPa(1)).toBe('pinch');
    expect(labelForPa(4.3)).toBe('pinch');
    expect(labelForPa(4.4)).toBe('starter');
    expect(labelForPa(43.6)).toBe('regular');
    expect(labelForPa(497)).toBe('koo');
    expect(calculate(3_850_000_000).label).toBe('koo');
    expect(calculate(3_849_990_000).label).toBe('regular');
    expect(calculate(10_000_000_000).label).toBe('koo');
    expect(calculate(10_000_010_000).label).toBe('owner');
    expect(labelForPa(1291)).toBe('owner'); // 공유 링크: 타석 수로 역산
  });
});

describe('parseSalaryMan', () => {
  it('콤마 포함 입력', () => {
    expect(parseSalaryMan('3,000')).toEqual({ ok: true, won: 30_000_000 });
  });
  it('0 / 빈값 / 과대값 거부', () => {
    expect(parseSalaryMan('0').ok).toBe(false);
    expect(parseSalaryMan('').ok).toBe(false);
    expect(parseSalaryMan('-500').ok).toBe(true); // 숫자만 추출 — 음수 기호 무시
    expect(parseSalaryMan('100000000').ok).toBe(false);
  });
});

describe('parseShared', () => {
  it('정상 / 비정상 파라미터', () => {
    expect(parseShared({ label: 'pinch', pa: '3.9' })).toEqual({ pa: 3.9, paText: '3.9', label: 'pinch' });
    expect(parseShared({ label: 'hack', pa: '3.9' })?.label).toBe('pinch');
    expect(parseShared({ label: 'owner', pa: '999.9' })?.label).toBe('koo');
    expect(parseShared({ label: 'koo', pa: '497.0' })?.label).toBe('koo');
    expect(parseShared({ label: 'regular', pa: '497.0' })?.label).toBe('regular'); // 반올림 경계 허용
    expect(parseShared({ pa: 'abc' })).toBeNull();
    expect(parseShared({ pa: '-1' })).toBeNull();
  });

  it('등급만 공유 (pa 없음)', () => {
    expect(parseShared({ label: 'pinch' })).toEqual({ label: 'pinch', pa: null, paText: null });
    expect(parseShared({ label: 'owner', pa: 'abc' })).toEqual({ label: 'owner', pa: null, paText: null });
    expect(parseShared({ label: 'hack' })).toBeNull();
    expect(parseShared({})).toBeNull();
  });

  it('공유 제목·라벨 이름', () => {
    expect(shareTitle('pinch', '3.9')).toBe('내 연봉은 구자욱 3.9타석 🧾');
    expect(shareTitle('pinch', null)).toBe('내 연봉은 구자욱 기준 대타 한 타석 클럽 🪑');
    expect(shareTitle('pinch', null)).not.toMatch(/\d/);
    expect(labelName('owner')).toBe('님이 구단주임?');
    expect(labelName('under')).toBe('구자욱 1타석 미만러');
  });
});
