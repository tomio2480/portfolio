import sharp from 'sharp';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createThumbnail,
  renderThumbnail,
  THUMBNAIL_HEIGHT,
  THUMBNAIL_WIDTH,
  thumbnailName,
} from '../src/lib/thumbnails';

const URL_A = 'https://example.com/a.png';

function stubFetch(response: () => Response | Promise<Response>) {
  vi.stubGlobal('fetch', vi.fn(async () => response()));
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('createThumbnail', () => {
  it('縦横比の違う画像も，決まった大きさの WebP へそろえる', async () => {
    const source = await sharp({
      create: { width: 900, height: 900, channels: 3, background: '#336699' },
    })
      .png()
      .toBuffer();
    stubFetch(() => new Response(new Uint8Array(source)));

    const thumbnail = await createThumbnail(URL_A);

    const metadata = await sharp(thumbnail!.data).metadata();
    expect(metadata.format).toBe('webp');
    expect([metadata.width, metadata.height]).toEqual([THUMBNAIL_WIDTH, THUMBNAIL_HEIGHT]);
    expect(thumbnail!.name).toBe(thumbnailName(URL_A));
  });

  it('contain では画像を切らずに収め，余白と透明な部分を白にする', async () => {
    const source = await sharp({
      create: { width: 500, height: 500, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
    })
      .composite([
        {
          input: { create: { width: 500, height: 20, channels: 3, background: '#ff0000' } },
          gravity: 'north',
        },
      ])
      .png()
      .toBuffer();

    const rendered = await renderThumbnail(source, 'contain');

    const { data, info } = await sharp(rendered).raw().toBuffer({ resolveWithObject: true });
    expect([info.width, info.height]).toEqual([THUMBNAIL_WIDTH, THUMBNAIL_HEIGHT]);
    expect(info.channels).toBe(3);
    const pixel = (x: number, y: number) => {
      const start = (y * info.width + x) * info.channels;
      return [...data.subarray(start, start + 3)];
    };
    const isWhite = (rgb: number[]) => rgb.every((value) => value > 245);
    const [red, green] = pixel(THUMBNAIL_WIDTH / 2, 4);
    expect(red! > 200 && green! < 80).toBe(true);
    expect(isWhite(pixel(4, THUMBNAIL_HEIGHT / 2))).toBe(true);
    expect(isWhite(pixel(THUMBNAIL_WIDTH / 2, THUMBNAIL_HEIGHT / 2))).toBe(true);
  });

  it.each([
    ['HTTP エラー', () => new Response('', { status: 404 })],
    ['画像でない応答', () => new Response('<html></html>')],
    ['通信の失敗', () => Promise.reject(new Error('network'))],
  ])('%s では null を返し，ビルドを止めない', async (_, response) => {
    stubFetch(response);
    expect(await createThumbnail(URL_A)).toBeNull();
  });
});

describe('thumbnailName', () => {
  it('URL ごとに異なり，ファイル名に使える文字だけで作る', () => {
    expect(thumbnailName(URL_A)).toMatch(/^[0-9a-f]+$/);
    expect(thumbnailName(URL_A)).not.toBe(thumbnailName('https://example.com/b.png'));
  });
});
