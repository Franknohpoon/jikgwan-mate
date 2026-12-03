'use client';

import { useEffect, useRef, useState } from 'react';
import { calculate, LABELS, parseSalaryMan, type KooResult } from '@/lib/koo/calc';
import { trackCalculate, trackVisit } from '@/lib/koo/analytics';
import { FACTPEPE_X_URL } from '@/lib/koo/constants';
import KooShareButtons from './KooShareButtons';

const CHIPS: { label: string; man: number }[] = [
  { label: '3,000만', man: 3000 },
  { label: '4,000만', man: 4000 },
  { label: '5,000만', man: 5000 },
  { label: '1억', man: 10000 },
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

  if (result) return <ResultView result={result} onReset={reset} />;

  return (
    <form onSubmit={handleSubmit} className="flex flex-1 flex-col">
      <div className="text-center space-y-2 mb-8">
        <h1 className="text-[28px] font-black leading-tight">구자욱 환율 계산기 🧾</h1>
        <p className="text-muted text-[15px]">님 연봉은 구자욱 몇 타석일까?</p>
      </div>

      <label htmlFor="salary" className="text-xs font-bold text-muted mb-2">
        내 연봉 (세전)
      </label>
      <div
        className="flex items-center rounded-2xl border px-4 py-3.5 bg-surface transition-colors"
        style={{ borderColor: error ? 'var(--accent-red)' : 'var(--border)' }}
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
          className="flex-1 min-w-0 bg-transparent text-2xl font-black outline-none placeholder:text-white/20"
        />
        <span className="text-muted font-bold ml-2 shrink-0">만원</span>
      </div>
      <p className="h-5 mt-1.5 text-xs font-bold" style={{ color: 'var(--accent-red)' }} role="alert">
        {error}
      </p>

      <div className="grid grid-cols-4 gap-2 mt-1">
        {CHIPS.map((c) => (
          <button
            key={c.man}
            type="button"
            onClick={() => handleChange(String(c.man))}
            className="rounded-full border border-border bg-surface-2 py-2 text-[13px] font-bold active:scale-95 transition-transform"
          >
            {c.label}
          </button>
        ))}
      </div>

      <button
        type="submit"
        className="mt-8 w-full rounded-2xl py-4 text-lg font-black text-white transition-transform active:scale-[0.98]"
        style={{ background: 'var(--accent-red)' }}
      >
        환전하기
      </button>
      <p className="text-center text-[11px] text-muted mt-3">🔒 입력한 연봉은 저장되지 않아요</p>
    </form>
  );
}

function ResultView({ result, onReset }: { result: KooResult; onReset: () => void }) {
  return (
    <div className="flex flex-1 flex-col gap-5">
      <div className="text-center space-y-3">
        <p className="text-muted text-xs font-bold tracking-wider">구자욱 환율 계산기 🧾</p>
        <h1 className="text-[26px] font-black leading-snug break-keep">
          구자욱은 님 연봉을
          <br />
          <span className="text-[44px]" style={{ color: 'var(--accent-gold)' }}>
            {result.earnTime}
          </span>{' '}
          만에 법니다
        </h1>
        <span className="inline-block rounded-full bg-surface-2 border border-border px-3.5 py-1.5 text-sm font-black">
          {LABELS[result.label]}
        </span>
      </div>

      <Receipt result={result} />

      <KooShareButtons label={result.label} pa={result.pa} paText={result.paText} />

      <div className="flex gap-2">
        <button
          onClick={onReset}
          className="flex-1 rounded-xl border border-border bg-surface py-3 text-sm font-bold"
        >
          다시 해보기
        </button>
        <a
          href={FACTPEPE_X_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 rounded-xl py-3 text-sm font-bold text-center text-white"
          style={{ background: 'var(--accent-red)' }}
        >
          팩트페페 팔로우 🐸
        </a>
      </div>
    </div>
  );
}

function Receipt({ result }: { result: KooResult }) {
  const rows: [string, string][] = [
    ['= 구자욱', `${result.gamesText}경기`],
    ['구자욱 홈런 1개 벌려면', result.hrText],
    ['구자욱 안타 1개 벌려면', result.hitText],
  ];
  return (
    <div className="rounded-2xl bg-[#f4f1e8] text-[#1b1b1f] px-5 py-5 shadow-lg">
      <p className="text-center text-[11px] font-bold tracking-[0.3em] text-[#6b6b73]">EXCHANGE RECEIPT</p>
      <div className="my-3 border-t-2 border-dashed border-[#1b1b1f]/25" />
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-sm font-bold">님 연봉 =</span>
        <span className="text-[34px] font-black leading-none">
          구자욱 {result.paText}
          <span className="text-lg">타석</span>
        </span>
      </div>
      <div className="my-3 border-t-2 border-dashed border-[#1b1b1f]/25" />
      <dl className="space-y-2">
        {rows.map(([k, v]) => (
          <div key={k} className="flex items-baseline justify-between gap-3 text-[15px]">
            <dt className="text-[#4a4a52]">{k}</dt>
            <dd className="font-black">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
