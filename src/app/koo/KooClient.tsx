'use client';

import { useEffect, useRef, useState } from 'react';
import { calculate, fmt0, LABELS, parseSalaryMan, type KooResult } from '@/lib/koo/calc';
import { trackCalculate, trackVisit } from '@/lib/koo/analytics';
import { FACTPEPE_X_URL, PER_GAME, PER_PA } from '@/lib/koo/constants';
import { FP, LABEL_MASCOT, MASCOT } from '@/lib/koo/theme';
import KooShareButtons from './KooShareButtons';
import { DISPLAY, HeroCard, KooHeader, Mascot, MONO, Panel, Pill, StatTile } from './ui';

const CHIPS: { label: string; man: number }[] = [
  { label: '3,000만', man: 3000 },
  { label: '4,000만', man: 4000 },
  { label: '5,000만', man: 5000 },
  { label: '1억', man: 10000 },
];

const RATE_TILES: [string, string][] = [
  ['기간', '8년'],
  ['총액(옵션 포함)', '308억'],
  ['1타석', `${fmt0(PER_PA / 10_000)}만`],
  ['1경기', `${fmt0(PER_GAME / 10_000)}만`],
];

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
      {result ? (
        <ResultView result={result} onReset={reset} />
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="relative">
            <div className="flex gap-2">
              <Pill>구자욱 환율</Pill>
              <Pill variant="outline">FA 8년 308억</Pill>
            </div>
            <h1 className="mt-3" style={{ ...DISPLAY, fontSize: 42, lineHeight: 1.05 }}>
              구자욱
              <br />
              환율 계산기
            </h1>
            <p className="mt-3 text-[16px] font-bold" style={{ color: FP.textSub }}>
              님 연봉은 구자욱 몇 타석일까?
            </p>
            <div className="pointer-events-none absolute right-0 top-8">
              <Mascot name={MASCOT.input} width={118} priority />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {RATE_TILES.map(([k, v], i) => (
              <StatTile key={k} label={k} value={v} accent={i === 2} />
            ))}
          </div>

          <Panel>
            <label htmlFor="salary" className="block text-[12px] font-bold mb-2" style={{ color: FP.muted }}>
              내 연봉 (세전)
            </label>
            <div
              className="flex items-center rounded-[14px] px-4 py-3"
              style={{ background: FP.bg, border: `2px solid ${error ? FP.orange : FP.tileBorder}` }}
            >
              <input
                id="salary"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                enterKeyHint="go"
                placeholder="3,500"
                value={input}
                onChange={(e) => handleChange(e.target.value)}
                className="flex-1 min-w-0 bg-transparent outline-none placeholder:text-[#4A4F52]"
                style={{ ...MONO, fontSize: 28, color: FP.ivory }}
              />
              <span className="font-bold ml-2 shrink-0" style={{ color: FP.textSub }}>
                만원
              </span>
            </div>
            <p className="h-5 mt-1.5 text-xs font-bold" style={{ color: FP.orange }} role="alert">
              {error}
            </p>

            <div className="grid grid-cols-4 gap-2">
              {CHIPS.map((c) => (
                <button
                  key={c.man}
                  type="button"
                  onClick={() => handleChange(String(c.man))}
                  className="rounded-[10px] py-2.5 text-[13px] font-bold active:scale-95 transition-transform"
                  style={{ background: FP.bg, color: FP.textSub, border: `2px solid ${FP.tileBorder}` }}
                >
                  {c.label}
                </button>
              ))}
            </div>

            <button
              type="submit"
              className="mt-5 w-full rounded-[14px] py-4 transition-transform active:scale-[0.98]"
              style={{ ...DISPLAY, fontSize: 22, background: FP.lime, color: FP.charcoal }}
            >
              환전하기
            </button>
            <p className="text-center text-[11px] mt-3" style={{ color: FP.muted }}>
              🔒 입력한 연봉은 저장되지 않아요
            </p>
          </Panel>
        </form>
      )}
    </>
  );
}

function ResultView({ result, onReset }: { result: KooResult; onReset: () => void }) {
  return (
    <div className="flex flex-col gap-4">
      <div>
        <div className="flex gap-2">
          <Pill>환전 결과</Pill>
          <Pill variant="outline">구자욱 환율</Pill>
        </div>
        <p className="mt-4 text-[18px] font-bold" style={{ color: FP.textSub }}>
          구자욱은 님 연봉을
        </p>
        <p className="mt-1 break-keep">
          <span style={{ ...MONO, fontSize: 54, lineHeight: 1, color: FP.lime, letterSpacing: '-0.05em' }}>
            {result.earnTime}
          </span>
          <span className="ml-2" style={{ ...DISPLAY, fontSize: 26 }}>
            만에 법니다
          </span>
        </p>
      </div>

      <HeroCard
        kicker="님 연봉 = 구자욱"
        value={result.paText}
        unit="타석"
        label={LABELS[result.label]}
        mascot={LABEL_MASCOT[result.label]}
      />

      <div className="grid grid-cols-3 gap-2">
        <StatTile label="경기로 치면" value={`${result.gamesText}경기`} valueSize={16} />
        <StatTile label="홈런 1개 벌려면" value={result.hrText} valueSize={16} />
        <StatTile label="안타 1개 벌려면" value={result.hitText} valueSize={16} />
      </div>

      <KooShareButtons label={result.label} pa={result.pa} paText={result.paText} />

      <div className="flex gap-2">
        <button
          onClick={onReset}
          className="flex-1 rounded-[14px] py-3.5 text-sm font-bold"
          style={{ background: FP.tile, color: FP.textSub, border: `2px solid ${FP.tileBorder}` }}
        >
          다시 해보기
        </button>
        <a
          href={FACTPEPE_X_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-1 items-center justify-center rounded-[14px] py-3.5 text-sm font-bold"
          style={{ background: FP.charcoal, color: FP.lime, border: `2px solid ${FP.lime}` }}
        >
          팩트페페 팔로우
        </a>
      </div>
    </div>
  );
}
