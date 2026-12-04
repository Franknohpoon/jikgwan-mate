/**
 * OG(Satori)용 팩트페페 키트 폰트 로더.
 * Satori는 woff2를 못 읽으므로 구형 Safari UA로 Google Fonts에서 woff/ttf를 받는다 (lib/ogFont.ts와 같은 방식).
 */

const UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_8_5) AppleWebKit/600.1.17 (KHTML, like Gecko) Version/6.2 Safari/537.85.10';

const cache = new Map<string, Promise<ArrayBuffer>>();

function loadGoogleFont(family: string, weight: number): Promise<ArrayBuffer> {
  const key = `${family}:${weight}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const p = (async () => {
    const css = await fetch(
      `https://fonts.googleapis.com/css2?family=${family.replace(/ /g, '+')}:wght@${weight}&display=swap`,
      { headers: { 'User-Agent': UA } },
    ).then((r) => r.text());
    const url = css.match(/url\(([^)]+)\)/)?.[1];
    if (!url) throw new Error(`Google Fonts CSS에서 ${family} URL을 찾지 못함`);
    return fetch(url).then((r) => r.arrayBuffer());
  })();
  p.catch(() => cache.delete(key)); // 실패는 캐시하지 않음
  cache.set(key, p);
  return p;
}

type Weight = 400 | 700 | 900;

export async function getKooOgFonts() {
  const [display, mono, noto700, noto900] = await Promise.all([
    loadGoogleFont('Black Han Sans', 400),
    loadGoogleFont('Space Mono', 700),
    loadGoogleFont('Noto Sans KR', 700),
    loadGoogleFont('Noto Sans KR', 900),
  ]);
  return [
    { name: 'Display', data: display, weight: 400 as Weight, style: 'normal' as const },
    { name: 'Mono', data: mono, weight: 700 as Weight, style: 'normal' as const },
    { name: 'Noto', data: noto700, weight: 700 as Weight, style: 'normal' as const },
    { name: 'Noto', data: noto900, weight: 900 as Weight, style: 'normal' as const },
  ];
}
