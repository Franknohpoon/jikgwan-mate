'use client';

import { Analytics } from '@vercel/analytics/next';
import { stripResultParams } from '@/lib/koo/analytics';

export default function KooAnalytics() {
  return <Analytics beforeSend={stripResultParams} />;
}
