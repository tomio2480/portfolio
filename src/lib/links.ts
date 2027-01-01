import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import linksData from '../data/links.yaml';
import { fetchOgImageUrl } from './ogp';
import { createThumbnail, renderThumbnail, type Thumbnail, thumbnailName } from './thumbnails';

/** ロゴの元画像の置き場所．ビルドで読むだけのため，配信対象の public には置かない． */
export const LOGO_DIR = join(process.cwd(), 'src/assets/logos');

interface LinkEntry {
  label: string;
  url: string;
  /** LOGO_DIR に置いた画像のファイル名． */
  logo?: string;
  /** リンク先の og:image を使う．自動アクセスを認めているサイトだけに指定する． */
  ogp?: boolean;
}

interface LinkCategoryEntry {
  name: string;
  /** 画像つきのタイルで並べる． */
  tiles?: boolean;
  items: LinkEntry[];
}

export interface Link extends LinkEntry {
  thumbnail: Thumbnail | null;
}

export interface LinkCategory extends LinkCategoryEntry {
  items: Link[];
}

export const { categories: linkCategories } = linksData as { categories: LinkCategoryEntry[] };

/**
 * リンクに添える画像を用意する．画像の指定がなければ null を返し，名前だけを表示する．
 * logo のファイルがないときは書き間違いなので，取得の失敗と違ってビルドを止める．
 */
export async function loadLinkThumbnail(
  { url, logo, ogp }: LinkEntry,
  logoDir = LOGO_DIR,
): Promise<Thumbnail | null> {
  if (logo) {
    const source = await readFile(join(logoDir, logo));
    return { name: thumbnailName(source), data: await renderThumbnail(source, 'contain') };
  }
  const image = ogp ? await fetchOgImageUrl(url) : null;
  return image ? createThumbnail(image) : null;
}

async function load(): Promise<LinkCategory[]> {
  return Promise.all(
    linkCategories.map(async (category) => ({
      ...category,
      items: await Promise.all(
        category.items.map(async (item) => ({
          ...item,
          thumbnail: await loadLinkThumbnail(item),
        })),
      ),
    })),
  );
}

let cache: Promise<LinkCategory[]> | undefined;

/** 一覧ページと画像の出力で取得結果をそろえるため，1 回のビルドで 1 度だけ取得する． */
export function loadLinks(): Promise<LinkCategory[]> {
  return (cache ??= load());
}
