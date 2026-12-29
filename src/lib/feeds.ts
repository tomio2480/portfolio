import { XMLParser } from 'fast-xml-parser';

export interface FeedItem {
  title: string;
  link: string;
  pubDate: string | null;
}

export interface FeedResult {
  source: string;
  url: string;
  items: FeedItem[];
}

const FETCH_TIMEOUT_MS = 10_000;

const DATE_FORMAT = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Tokyo' });

/** 外部フィードの値をそのまま href へ出さないため，https の絶対 URL だけを通す． */
function isHttpsUrl(value: string): boolean {
  return URL.canParse(value) && new URL(value).protocol === 'https:';
}

/** RSS 2.0 の XML 文字列から記事一覧を取り出す． */
export function parseRss(xml: string): FeedItem[] {
  const parser = new XMLParser({ ignoreAttributes: false });
  const parsed = parser.parse(xml);
  const rawItems = parsed?.rss?.channel?.item;
  if (rawItems == null) return [];
  const list = Array.isArray(rawItems) ? rawItems : [rawItems];
  return list
    .filter((item) => item?.title != null && item?.link != null)
    .map((item) => ({
      title: String(item.title),
      link: String(item.link),
      pubDate: item.pubDate != null ? String(item.pubDate) : null,
    }))
    .filter((item) => isHttpsUrl(item.link));
}

/** pubDate を日本時間の YYYY-MM-DD へ整形する．解釈できなければ null を返す． */
export function formatDate(pubDate: string | null): string | null {
  if (pubDate == null) return null;
  const date = new Date(pubDate);
  if (Number.isNaN(date.getTime())) return null;
  return DATE_FORMAT.format(date);
}

/**
 * フィードをビルド時に取得する．
 * 失敗時は null を返し，呼び出し側はリンク表示へ退避する（ビルドは落とさない）．
 */
export async function fetchFeed(
  source: string,
  url: string,
  maxItems = 5,
): Promise<FeedResult | null> {
  try {
    const response = await fetch(url, {
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });
    if (!response.ok) return null;
    const items = parseRss(await response.text()).slice(0, maxItems);
    if (items.length === 0) return null;
    return { source, url, items };
  } catch {
    return null;
  }
}
