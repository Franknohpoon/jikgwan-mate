import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  outputFileTracingIncludes: {
    '/api/fan/og': ['./public/fan/og-*.png', './public/fan/korean.woff'],
    // /koo/og가 팩트페페 마스코트 PNG를 파일에서 직접 읽는다 (public/은 함수 번들에 기본 포함되지 않음)
    '/koo/og': ['./public/factpepe/**/*'],
  },
};

export default nextConfig;
