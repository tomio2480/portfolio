import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchOgImageUrl, findOgImage } from '../src/lib/ogp';

const PAGE = 'https://example.com/work/';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('findOgImage', () => {
  it.each([
    ['1 行の meta', '<meta property="og:image" content="https://example.com/a.png">'],
    ['改行を挟む meta', '<meta\n  property="og:image"\n  content="https://example.com/a.png"\n/>'],
    ['属性の順が逆', '<meta content="https://example.com/a.png" property="og:image">'],
    ['単一引用符', "<meta property='og:image' content='https://example.com/a.png'>"],
  ])('%s から画像の URL を取り出す', (_, html) => {
    expect(findOgImage(html)).toBe('https://example.com/a.png');
  });

  it('属性値の中の > で meta を区切らない', () => {
    const html = '<meta content="https://example.com/a.png?q=a>b" property="og:image">';
    expect(findOgImage(html)).toBe('https://example.com/a.png?q=a>b');
  });

  it('文字参照の & を戻す', () => {
    const html = '<meta property="og:image" content="https://example.com/a?w=1&amp;h=2">';
    expect(findOgImage(html)).toBe('https://example.com/a?w=1&h=2');
  });

  it.each([
    ['og:image がない', '<meta property="og:title" content="題名">'],
    ['似た名前だけがある', '<meta property="og:image:width" content="1200">'],
    ['https でない', '<meta property="og:image" content="http://example.com/a.png">'],
    ['絶対 URL でない', '<meta property="og:image" content="/a.png">'],
    ['空の値', '<meta property="og:image" content="">'],
  ])('%s ときは null を返す', (_, html) => {
    expect(findOgImage(html)).toBeNull();
  });
});

describe('fetchOgImageUrl', () => {
  it('ページを取得して画像の URL を返す', async () => {
    const html = '<meta property="og:image" content="https://example.com/a.png">';
    vi.stubGlobal('fetch', vi.fn(async () => new Response(html)));
    expect(await fetchOgImageUrl(PAGE)).toBe('https://example.com/a.png');
  });

  it.each([
    ['HTTP エラー', () => Promise.resolve(new Response('', { status: 404 }))],
    ['通信の失敗', () => Promise.reject(new Error('network'))],
  ])('%s では null を返し，ビルドを止めない', async (_, response) => {
    vi.stubGlobal('fetch', vi.fn(response));
    expect(await fetchOgImageUrl(PAGE)).toBeNull();
  });
});
