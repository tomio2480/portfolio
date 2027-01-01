import { access, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LOGO_DIR, linkCategories, loadLinkThumbnail } from '../src/lib/links';
import { THUMBNAIL_HEIGHT, THUMBNAIL_WIDTH, thumbnailName } from '../src/lib/thumbnails';

const ENTRY = { label: '例', url: 'https://example.com/' };
const OG_IMAGE = 'https://example.com/og.png';

let png: Uint8Array<ArrayBuffer>;
let logoDir: string;

beforeEach(async () => {
  png = new Uint8Array(
    await sharp({ create: { width: 10, height: 10, channels: 3, background: '#336699' } })
      .png()
      .toBuffer(),
  );
  logoDir = await mkdtemp(join(tmpdir(), 'portfolio-logo-'));
  await writeFile(join(logoDir, 'logo.png'), png);
});

afterEach(async () => {
  vi.unstubAllGlobals();
  await rm(logoDir, { recursive: true });
});

function stubSite() {
  const fetchMock = vi.fn(async (url: string) =>
    url === ENTRY.url
      ? new Response(`<meta property="og:image" content="${OG_IMAGE}">`)
      : new Response(png),
  );
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

describe('loadLinkThumbnail', () => {
  it('logo があれば，通信せずにそのファイルから作る', async () => {
    const fetchMock = stubSite();
    const thumbnail = await loadLinkThumbnail({ ...ENTRY, logo: 'logo.png' }, logoDir);
    const { width, height } = await sharp(thumbnail!.data).metadata();
    expect([width, height]).toEqual([THUMBNAIL_WIDTH, THUMBNAIL_HEIGHT]);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('logo のファイルがなければ，気づけるようにエラーにする', async () => {
    await expect(loadLinkThumbnail({ ...ENTRY, logo: 'none.png' }, logoDir)).rejects.toThrow();
  });

  it('ogp を指定したリンクは，ページの og:image を使う', async () => {
    stubSite();
    const thumbnail = await loadLinkThumbnail({ ...ENTRY, ogp: true }, logoDir);
    expect(thumbnail?.name).toBe(thumbnailName(OG_IMAGE));
  });

  it('og:image の取得に失敗したら null を返し，ビルドを止めない', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('', { status: 403 })));
    expect(await loadLinkThumbnail({ ...ENTRY, ogp: true }, logoDir)).toBeNull();
  });

  it('どちらの指定もなければ，リンク先へアクセスしない', async () => {
    const fetchMock = stubSite();
    expect(await loadLinkThumbnail(ENTRY, logoDir)).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe('links.yaml の画像の指定', () => {
  const items = linkCategories.flatMap((category) => category.items);

  it('logo のファイルがすべて存在する', async () => {
    for (const { logo } of items) {
      if (logo) await expect(access(join(LOGO_DIR, logo))).resolves.toBeUndefined();
    }
  });

  it('自動アクセスを規約で禁じている connpass には ogp を指定しない', () => {
    const targets = items.filter(({ ogp }) => ogp).map(({ url }) => new URL(url).hostname);
    expect(targets.filter((host) => /(^|\.)connpass\.com$/.test(host))).toEqual([]);
  });
});
