/**
 * OG 이미지 등 절대 URL이 필요한 곳의 기준 주소.
 * Vercel이 자동 주입하는 환경변수를 쓰므로 도메인을 하드코딩하지 않는다.
 *  - production: 프로젝트 대표 도메인
 *  - preview: 브랜치 URL (미리보기에서도 OG가 자기 배포를 가리키도록)
 */
export function siteUrl(): URL {
  const env = process.env;
  const host =
    env.VERCEL_ENV === 'production'
      ? env.VERCEL_PROJECT_PRODUCTION_URL
      : env.VERCEL_BRANCH_URL ?? env.VERCEL_URL;
  return new URL(host ? `https://${host}` : 'http://localhost:3000');
}
