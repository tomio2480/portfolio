import { describe, expect, it } from 'vitest';
import { formatDate, parseRss } from '../src/lib/feeds';

const RSS_SAMPLE = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>sample blog</title>
    <item>
      <title>記事その 1</title>
      <link>https://example.com/entry/1</link>
      <pubDate>Mon, 04 Aug 2025 12:00:00 +0900</pubDate>
    </item>
    <item>
      <title>記事その 2</title>
      <link>https://example.com/entry/2</link>
    </item>
  </channel>
</rss>`;

const RSS_SINGLE_ITEM = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>single</title>
    <item>
      <title>only one</title>
      <link>https://example.com/only</link>
    </item>
  </channel>
</rss>`;

describe('parseRss', () => {
  it('複数 item を順に取り出す', () => {
    const items = parseRss(RSS_SAMPLE);
    expect(items).toHaveLength(2);
    expect(items[0]).toEqual({
      title: '記事その 1',
      link: 'https://example.com/entry/1',
      pubDate: 'Mon, 04 Aug 2025 12:00:00 +0900',
      image: null,
    });
    expect(items[1]?.pubDate).toBeNull();
  });

  it('item が 1 件でも配列として返す', () => {
    expect(parseRss(RSS_SINGLE_ITEM)).toHaveLength(1);
  });

  it('RSS でない XML は空配列を返す', () => {
    expect(parseRss('<feed></feed>')).toEqual([]);
  });

  it('壊れた item は除外する', () => {
    const xml = `<rss><channel><item><title>no link</title></item></channel></rss>`;
    expect(parseRss(xml)).toEqual([]);
  });

  it.each(['javascript:alert(1)', 'data:text/html,x', 'http://example.com/', '/entry/1'])(
    'https の絶対 URL でないリンク %s は除外する',
    (link) => {
      const xml = `<rss><channel><item><title>t</title><link>${link}</link></item></channel></rss>`;
      expect(parseRss(xml)).toEqual([]);
    },
  );
});

describe('parseRss の記事画像', () => {
  const parseImage = (tag: string) =>
    parseRss(
      `<rss><channel><item><title>t</title><link>https://example.com/1</link>${tag}</item></channel></rss>`,
    )[0]?.image;

  it('はてなブログ形式（enclosure の url 属性）から取り出す', () => {
    expect(
      parseImage('<enclosure url="https://example.com/a.png" type="image/png" length="0" />'),
    ).toBe('https://example.com/a.png');
  });

  it('note 形式（media:thumbnail の本文）から取り出す', () => {
    expect(
      parseImage('<media:thumbnail>https://example.com/a.png?width=800</media:thumbnail>'),
    ).toBe('https://example.com/a.png?width=800');
  });

  it('画像でない enclosure は使わない', () => {
    expect(
      parseImage('<enclosure url="https://example.com/a.mp3" type="audio/mpeg" length="0" />'),
    ).toBeNull();
  });

  it('https でない画像は使わず，記事は残す', () => {
    expect(parseImage('<media:thumbnail>http://example.com/a.png</media:thumbnail>')).toBeNull();
  });
});

describe('formatDate', () => {
  it('RFC 822 形式を YYYY-MM-DD へ整形する', () => {
    expect(formatDate('Mon, 04 Aug 2025 12:00:00 +0900')).toBe('2025-08-04');
  });

  it('日本時間の日付で整形する', () => {
    expect(formatDate('Mon, 04 Aug 2025 08:00:00 +0900')).toBe('2025-08-04');
    expect(formatDate('Sun, 03 Aug 2025 23:00:00 GMT')).toBe('2025-08-04');
  });

  it('解釈できない文字列は null を返す', () => {
    expect(formatDate('not a date')).toBeNull();
  });

  it('null は null のまま返す', () => {
    expect(formatDate(null)).toBeNull();
  });
});
