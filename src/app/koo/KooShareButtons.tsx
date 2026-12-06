'use client';

import { useEffect, useState } from 'react';
import { trackShare, type ShareChannel } from '@/lib/koo/analytics';
import { DEFAULT_CAMPAIGN } from '@/lib/koo/constants';
import { shareTitle, type LabelKey } from '@/lib/koo/calc';
import { FP } from '@/lib/koo/theme';

/**
 * 공유 URL — 연봉 원값은 절대 없다.
 * 기본은 라벨 키만. 사용자가 고른 경우에만 타석 수(소수 1자리)를 붙인다 (타석 수 ≈ 연봉 ÷ 775만이라 역산 가능).
 */
function buildShareUrl(label: LabelKey, pa: number | null, channel: ShareChannel) {
  const url = new URL('/koo/r', window.location.origin);
  url.searchParams.set('label', label);
  if (pa !== null) url.searchParams.set('pa', pa.toFixed(1));
  url.searchParams.set('utm_source', channel);
  url.searchParams.set('utm_medium', 'share');
  url.searchParams.set('utm_campaign', DEFAULT_CAMPAIGN);
  return url.toString();
}

/** 카톡 인앱 등 clipboard API가 막힌 환경을 위한 폴백 */
async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, text.length);
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch {
      return false;
    }
  }
}

export default function KooShareButtons({ label, pa, paText }: { label: LabelKey; pa: number; paText: string }) {
  const [canNativeShare, setCanNativeShare] = useState(false);
  const [copied, setCopied] = useState(false);
  const [manualUrl, setManualUrl] = useState<string | null>(null);
  const [includePa, setIncludePa] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 브라우저 기능 감지는 마운트 후에만 가능
    setCanNativeShare(typeof navigator !== 'undefined' && typeof navigator.share === 'function');
  }, []);

  const sharedPa = includePa ? pa : null;
  const shareText = `${shareTitle(label, includePa ? paText : null)} 너는 몇 타석?`;

  const handleNative = async () => {
    const url = buildShareUrl(label, sharedPa, 'native');
    trackShare('native', includePa);
    try {
      await navigator.share({ title: '구자욱 환율 계산기', text: shareText, url });
    } catch {
      /* 사용자 취소 */
    }
  };

  // X는 window.open 대신 일반 링크로 연다 — 인앱 브라우저·모바일 팝업 차단에 걸리지 않고, X 앱이 있으면 앱으로 넘어간다
  const xIntent = `https://x.com/intent/post?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(buildShareUrl(label, sharedPa, 'x'))}`;

  const handleCopy = async () => {
    const url = buildShareUrl(label, sharedPa, 'copy');
    trackShare('copy', includePa);
    const ok = await copyText(`${shareText}\n${url}`);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } else {
      setManualUrl(url);
    }
  };

  return (
    <div className="space-y-2">
      <label
        className="flex cursor-pointer items-start gap-3 rounded-[14px] px-4 py-3"
        style={{ background: FP.tile, border: `2px solid ${includePa ? FP.lime : FP.tileBorder}` }}
      >
        <input
          type="checkbox"
          checked={includePa}
          onChange={(e) => {
            setIncludePa(e.target.checked);
            setManualUrl(null);
          }}
          className="mt-0.5 h-5 w-5 shrink-0"
          style={{ accentColor: FP.lime }}
        />
        <span className="min-w-0">
          <span className="block text-sm font-black" style={{ color: FP.ivory }}>
            타석 수({paText}타석)도 같이 공유
          </span>
          <span className="block text-[12px] leading-snug mt-0.5" style={{ color: FP.muted }}>
            {includePa ? '숫자를 보면 연봉을 대략 짐작할 수 있어요' : '지금은 등급만 공유돼요. 연봉은 드러나지 않아요'}
          </span>
        </span>
      </label>
      {canNativeShare && (
        <button
          onClick={handleNative}
          className="w-full rounded-[14px] py-4 transition-transform active:scale-[0.98]"
          style={{ fontFamily: 'var(--font-fp-display), sans-serif', fontSize: 20, background: FP.lime, color: FP.charcoal }}
        >
          결과 공유하기
        </button>
      )}
      <div className="flex gap-2">
        {/* 기기 공유창이 없는 환경(데스크톱·일부 인앱)에선 링크 복사가 주 버튼 */}
        <button
          onClick={handleCopy}
          className="flex-1 rounded-[14px] py-3.5 text-sm font-black"
          style={
            canNativeShare
              ? { background: FP.tile, color: FP.ivory, border: `2px solid ${FP.tileBorder}` }
              : { background: FP.lime, color: FP.charcoal, border: `2px solid ${FP.lime}` }
          }
        >
          {copied ? '복사됨 ✓' : '링크 복사'}
        </button>
        <a
          href={xIntent}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackShare('x', includePa)}
          className="flex flex-1 items-center justify-center rounded-[14px] py-3.5 text-sm font-black"
          style={{ background: FP.ivory, color: FP.charcoal, border: `2px solid ${FP.ivory}` }}
        >
          X로 공유
        </a>
      </div>
      {manualUrl && (
        <div className="space-y-1">
          <p className="text-[11px]" style={{ color: FP.muted }}>자동 복사가 막힌 브라우저예요. 길게 눌러 복사해 주세요.</p>
          <input
            readOnly
            value={manualUrl}
            onFocus={(e) => e.currentTarget.select()}
            className="w-full rounded-[10px] px-3 py-2 text-xs"
            style={{ background: FP.tile, border: `2px solid ${FP.tileBorder}`, color: FP.ivory }}
          />
        </div>
      )}
    </div>
  );
}
