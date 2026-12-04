import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // /koo/og가 페페 PNG를 파일에서 직접 읽는다 (public/은 함수 번들에 기본 포함되지 않음)
  outputFileTracingIncludes: {
    "/koo/og": ["./public/pepe/**/*"],
  },
};

export default nextConfig;
