import { isHttpsUrl } from './feeds';

const FETCH_TIMEOUT_MS = 10_000;

// 属性値の中の > で区切らないよう，引用符の中を 1 かたまりとして読む．
const META_TAG = /<meta\s(?:"[^"]*"|'[^']*'|[^'">])*>/gi;

function readAttribute(tag: string, name: string): string | null {
  const match = tag.match(new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, 'i'));
  return match ? (match[1] ?? match[2] ?? null) : null;
}

/** HTML から og:image の URL を取り出す．https の絶対 URL でなければ null を返す． */
export function findOgImage(html: string): string | null {
  const tag = html.match(META_TAG)?.find((meta) => readAttribute(meta, 'property') === 'og:image');
  const url = tag && readAttribute(tag, 'content')?.replaceAll('&amp;', '&');
  return url && isHttpsUrl(url) ? url : null;
}

/**
 * 公開ページの og:image をビルド時に調べる．
 * 失敗時は null を返し，呼び出し側は画像なしで表示する（ビルドは落とさない）．
 */
export async function fetchOgImageUrl(pageUrl: string): Promise<string | null> {
  try {
    const response = await fetch(pageUrl, { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) });
    return response.ok ? findOgImage(await response.text()) : null;
  } catch {
    return null;
  }
}
