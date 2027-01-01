import { createHash } from 'node:crypto';
import sharp from 'sharp';

/** 表示幅は最大 224px ほど．高精細な画面に備えて約 2 倍で作る．比率は OGP 画像に合わせる． */
export const THUMBNAIL_WIDTH = 480;
export const THUMBNAIL_HEIGHT = 252;

const FETCH_TIMEOUT_MS = 10_000;

export interface Thumbnail {
  name: string;
  data: Uint8Array<ArrayBuffer>;
}

/** 元画像の URL か中身から，拡張子を除いたファイル名を決める． */
export function thumbnailName(source: string | Uint8Array): string {
  return createHash('sha256').update(source).digest('hex').slice(0, 16);
}

/**
 * 画像を一覧用の大きさの WebP にする．
 * contain は切らずに収める．ロゴは白地が前提の図柄が多く，暗い配色でも読めるよう背景を白にする．
 */
export async function renderThumbnail(
  source: ArrayBuffer | Uint8Array,
  fit: 'cover' | 'contain',
): Promise<Uint8Array<ArrayBuffer>> {
  const image = sharp(source).resize(THUMBNAIL_WIDTH, THUMBNAIL_HEIGHT, {
    fit,
    background: '#ffffff',
  });
  if (fit === 'contain') image.flatten({ background: '#ffffff' });
  return new Uint8Array(await image.webp({ quality: 75 }).toBuffer());
}

/**
 * 記事画像をビルド時に取得し，一覧用の大きさへ縮小する．
 * 失敗時は null を返し，呼び出し側は画像なしで表示する（ビルドは落とさない）．
 */
export async function createThumbnail(url: string): Promise<Thumbnail | null> {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) });
    if (!response.ok) return null;
    const data = await renderThumbnail(await response.arrayBuffer(), 'cover');
    return { name: thumbnailName(url), data };
  } catch {
    return null;
  }
}
