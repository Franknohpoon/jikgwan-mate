'use client';

import { useEffect, useRef } from 'react';
import { getUtm, trackSharedVisit } from '@/lib/koo/analytics';

/** 공유 링크 유입 이벤트 (UTM만, 타석 수·라벨은 보내지 않음) */
export default function SharedVisit() {
  const sent = useRef(false);
  useEffect(() => {
    if (sent.current) return;
    sent.current = true;
    getUtm(); // 세션에 UTM 저장 → 이후 /koo 계산 이벤트에도 공유 유입 출처가 붙는다
    trackSharedVisit();
  }, []);
  return null;
}
