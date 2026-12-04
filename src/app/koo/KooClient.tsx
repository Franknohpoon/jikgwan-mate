'use client';

import { useEffect, useRef, useState } from 'react';
import { calculate, LABELS, parseSalaryMan, type KooResult } from '@/lib/koo/calc';
import { trackCalculate, trackVisit } from '@/lib/koo/analytics';
import { FACTPEPE_X_URL, PER_PA } from '@/lib/koo/constants';
import { FP, LABEL_MOOD, PEPE } from '@/lib/koo/theme';
import KooShareButtons from './KooShareButtons';
import { Card, HERO_NUM, KooHeader, Pepe, SectionHead, TicketHero } from './ui';

const CHIPS: { label: string; man: number }[] = [
  { label: '3,000만', man: 3000 },
  { label: '4,000만', man: 4000 },
  { label: '5,000만', man: 5000 },
  { label: '1억', man: 10000 },
];

const PA_RATE_MAN = Math.round(PER_PA / 10_000); // 775

const withCommas = (digits: string) => (digits ? Number(digits).toLocaleString('ko-KR') : '');

export default function KooClient() {
  const [input, setInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<KooResult | null>(null);
  const visited = useRef(false);

  useEffect(() => {
    if (visited.current) return;
    visited.current = true;
    trackVisit();
  }, []);

  const handleChange = (v: string) => {
    const digits = v.replace(/[^\d]/g, '').replace(/^0+(?=\d)/, '').slice(0, 9);
    setInput(withCommas(digits));
    setError(null);
  };

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    const parsed = parseSalaryMan(input);
    if (!parsed.ok) {
      setError(parsed.message);
      return;
    }
    // 연봉 값은 이 컴포넌트 state에만 존재 — URL·저장소·분석 어디에도 남기지 않음
    setResult(calculate(parsed.won));
    trackCalculate();
    window.scrollTo({ top: 0 });
  };

  const reset = () => {
    setResult(null);
    setInput('');
    setError(null);
    window.scrollTo({ top: 0 });
  };

  return (
    <>
      <KooHeader />
      {result ? <ResultView result={result} onReset={reset} /> : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <Card bar="accent">
            <div className="flex items-start justify-between gap-3">
              <div>
                <SectionHead kicker="구자욱 환율 계산기" />
                <h1 className="text-[24px] font-black leading-[1.25] break-keep -mt-1">
                  님 연봉은
                  <br />
                  구자욱 몇 타석일까?
                </h1>
              </div>
              <div className="shrink-0 -mr-1">
                <Pepe mood={PEPE.pondering} size={72} priority />
              </div>
            </div>
            <div
              className="mt-4 flex items-baseline justify-between rounded-[14px] px-4 py-3"
              style={{ background: FP.brandBg }}
            >
              <span className="text-[12px] font-bold" style={{ color: FP.brand }}>
                오늘의 환율
              </span>
              <span className="text-[15px] font-black" style={{ color: FP.text }}>
                1타석 = <span style={{ ...HERO_NUM, color: FP.brand, fontSize: 22 }}>{PA_RATE_MAN}</span>만원
              </span>
            </div>
          </Card>

          <Card>
            <label htmlFor="salary" className="block text-[11px] font-black mb-2" style={{ color: FP.textMuted }}>
              내 연봉 (세전)
            </label>
            <div
              className="flex items-center rounded-[14px] px-4 py-3.5 transition-colors"
              style={{
                background: FP.cardSoft,
                border: `1.5px solid ${error ? FP.accent : 'transparent'}`,
              }}
            >
              <input
                id="salary"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                enterKeyHint="go"
                placeholder="예: 3,500"
                value={input}
                onChange={(e) => handleChange(e.target.value)}
                className="flex-1 min-w-0 bg-transparent text-[26px] outline-none placeholder:text-[#B0B8C1]"
                style={{ ...HERO_NUM, lineHeight: 1.2, color: FP.text }}
              />
              <span className="font-bold ml-2 shrink-0" style={{ color: FP.textSecondary }}>
                만원
              </span>
            </div>
            <p className="h-5 mt-1.5 text-xs font-bold" style={{ color: FP.accent }} role="alert">
              {error}
            </p>

            <div className="grid grid-cols-4 gap-2">
              {CHIPS.map((c) => (
                <button
                  key={c.man}
                  type="button"
                  onClick={() => handleChange(String(c.man))}
                  className="rounded-[10px] py-2.5 text-[13px] font-bold active:scale-95 transition-transform"
                  style={{ background: FP.zinc100, color: FP.textSecondary }}
                >
                  {c.label}
                </button>
              ))}
            </div>

            <button
              type="submit"
              className="mt-5 w-full rounded-[14px] py-4 text-[17px] font-black text-white transition-transform active:scale-[0.98]"
              style={{ background: FP.accent }}
            >
              환전하기
            </button>
            <p className="text-center text-[11px] mt-3" style={{ color: FP.textMuted }}>
              입력한 연봉은 저장되지 않아요
            </p>
          </Card>
        </form>
      )}
    </>
  );
}

function ResultView({ result, onReset }: { result: KooResult; onReset: () => void }) {
  const rows: [string, string][] = [
    ['구자욱 경기 수로', `${result.gamesText}경기`],
    ['구자욱 홈런 1개 벌려면', result.hrText],
    ['구자욱 안타 1개 벌려면', result.hitText],
  ];

  return (
    <div className="flex flex-col gap-3">
      <Card bar="accent">
        <SectionHead kicker="환전 결과" />
        <p className="text-[18px] font-extrabold break-keep" style={{ color: FP.text }}>
          구자욱은 님 연봉을
        </p>
        <p className="mt-2 break-keep">
          <span style={{ ...HERO_NUM, fontSize: 52, color: FP.accent }}>{result.earnTime}</span>
          <span className="text-[18px] font-extrabold ml-1.5" style={{ color: FP.text }}>
            만에 법니다
          </span>
        </p>
      </Card>

      <TicketHero
        kicker="님 연봉 = 구자욱"
        value={result.paText}
        unit="타석"
        label={LABELS[result.label]}
        mood={LABEL_MOOD[result.label]}
      />

      <Card bar="brand">
        <SectionHead kicker="환산 내역" title="구자욱 단가로 바꾸면" tone="brand" />
        <dl className="divide-y" style={{ borderColor: FP.cardBorder }}>
          {rows.map(([k, v]) => (
            <div key={k} className="flex items-baseline justify-between gap-3 py-2.5" style={{ borderColor: FP.cardBorder }}>
              <dt className="text-[13px] font-bold" style={{ color: FP.textSecondary }}>
                {k}
              </dt>
              <dd style={{ ...HERO_NUM, fontSize: 20, lineHeight: 1.1, color: FP.brand }}>{v}</dd>
            </div>
          ))}
        </dl>
      </Card>

      <div className="mt-1">
        <KooShareButtons label={result.label} pa={result.pa} paText={result.paText} />
      </div>

      <div className="flex gap-2">
        <button
          onClick={onReset}
          className="flex-1 rounded-[14px] py-3.5 text-sm font-bold"
          style={{ background: FP.card, color: FP.textSecondary, border: `1px solid ${FP.cardBorder}` }}
        >
          다시 해보기
        </button>
        <a
          href={FACTPEPE_X_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-1 items-center justify-center gap-1.5 rounded-[14px] py-3.5 text-sm font-bold"
          style={{ background: FP.accentBg, color: FP.accent, border: `1px solid ${FP.accentBorder}` }}
        >
          팩트페페 팔로우
        </a>
      </div>
    </div>
  );
}
