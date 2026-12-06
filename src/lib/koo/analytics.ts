'use client';

/**
 * 구자욱 환율 계산기 지표.
 * 원칙: 연봉 원값·구간·환산값(타석 수/라벨)은 어떤 이벤트에도 싣지 않는다.
 * 이벤트 속성은 UTM과 공유 채널뿐.
 */

import { track } from '@vercel/analytics';
import type { BeforeSendEvent } from '@vercel/analytics/next';
import { DEFAULT_CAMPAIGN } from './constants';

export type ShareChannel = 'native' | 'x' | 'copy';

interface Utm {
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
}

const STORAGE_KEY = 'koo_utm';

/** 첫 진입 URL의 UTM을 세션에 기억해 두고, 이후 이벤트에 붙인다. */
export function getUtm(): Utm {
  const fallback: Utm = { utm_source: 'direct', utm_medium: 'none', utm_campaign: DEFAULT_CAMPAIGN };
  if (typeof window === 'undefined') return fallback;

  const q = new URLSearchParams(window.location.search);
  if (q.get('utm_source') || q.get('utm_medium') || q.get('utm_campaign')) {
    const utm: Utm = {
      utm_source: q.get('utm_source') ?? fallback.utm_source,
      utm_medium: q.get('utm_medium') ?? fallback.utm_medium,
      utm_campaign: q.get('utm_campaign') ?? DEFAULT_CAMPAIGN,
    };
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(utm));
    } catch {
      /* 인앱 브라우저 등에서 저장 불가 — 무시 */
    }
    return utm;
  }
  try {
    const saved = sessionStorage.getItem(STORAGE_KEY);
    if (saved) return JSON.parse(saved) as Utm;
  } catch {
    /* 무시 */
  }
  return fallback;
}

/**
 * <Analytics/>는 Suspense 안에서 늦게 마운트되어, 첫 화면 effect의 track()이
 * window.va가 생기기 전에 호출되면 조용히 버려진다. 직접 큐를 만들면 beforeSend
 * 등록보다 이벤트가 앞서 URL 필터가 안 걸릴 수 있으므로, va가 생길 때까지 기다렸다 보낸다.
 */
function safeTrack(name: string, props: Record<string, string>, attempt = 0) {
  if (typeof window === 'undefined') return;
  if ((window as { va?: unknown }).va) {
    track(name, props);
  } else if (attempt < 40) {
    setTimeout(() => safeTrack(name, props, attempt + 1), 100);
  }
}

export function trackVisit() {
  safeTrack('koo_visit', { ...getUtm() });
}

export function trackSharedVisit() {
  safeTrack('koo_shared_visit', { ...getUtm() });
}

/** 계산 실행 — 결과값은 절대 넣지 않는다 */
export function trackCalculate() {
  safeTrack('koo_calculate', { ...getUtm() });
}

/** 공유 — 채널과 타석 수 공개 여부(yes/no)만. 타석 수 값 자체는 보내지 않는다 */
export function trackShare(channel: ShareChannel, paShared: boolean) {
  safeTrack('koo_share', { channel, pa_shared: paShared ? 'yes' : 'no', ...getUtm() });
}

/**
 * Vercel Analytics로 나가는 URL에서 결과 파라미터(label, pa)를 지운다.
 * pa는 연봉을 역산할 수 있는 값이라 분석 도구에 남기지 않는다. UTM은 유지.
 */
export function stripResultParams(event: BeforeSendEvent): BeforeSendEvent {
  try {
    const url = new URL(event.url);
    url.searchParams.delete('pa');
    url.searchParams.delete('label');
    return { ...event, url: url.toString() };
  } catch {
    return event;
  }
}
