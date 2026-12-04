'use client';

import { useEffect, useState } from 'react';
import { trackShare, type ShareChannel } from '@/lib/koo/analytics';
import { DEFAULT_CAMPAIGN } from '@/lib/koo/constants';
import type { LabelKey } from '@/lib/koo/calc';
import { FP } from '@/lib/koo/theme';

/** 공유 URL — 연봉 원값 없이 라벨 키 + 타석 수(소수 1자리)만 */
function buildShareUrl(label: LabelKey, pa: number, channel: ShareChannel) {
  const url = new URL('/koo/r', window.location.origin);
  url.searchParams.set('label', label);
  url.searchParams.set('pa', pa.toFixed(1));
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

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 브라우저 기능 감지는 마운트 후에만 가능
    setCanNativeShare(typeof navigator !== 'undefined' && typeof navigator.share === 'function');
  }, []);

  const shareText = `내 연봉은 구자욱 ${paText}타석 🧾 너는 몇 타석?`;

  const handleNative = async () => {
    const url = buildShareUrl(label, pa, 'native');
    trackShare('native');
    try {
      await navigator.share({ title: '구자욱 환율 계산기', text: shareText, url });
    } catch {
      /* 사용자 취소 */
    }
  };

  const handleX = () => {
    const url = buildShareUrl(label, pa, 'x');
    trackShare('x');
    const intent = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(url)}`;
    window.open(intent, '_blank', 'noopener,noreferrer');
  };

  const handleCopy = async () => {
    const url = buildShareUrl(label, pa, 'copy');
    trackShare('copy');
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
        <button
          onClick={handleX}
          className="flex-1 rounded-[14px] py-3.5 text-sm font-black"
          style={{ background: FP.ivory, color: FP.charcoal, border: `2px solid ${FP.ivory}` }}
        >
          X로 공유
        </button>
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
