import worksData from '../data/works.yaml';
import { fetchOgImageUrl } from './ogp';
import { createThumbnail, type Thumbnail } from './thumbnails';

interface WorkEntry {
  label: string;
  url: string;
  description: string;
}

export interface Work extends WorkEntry {
  thumbnail: Thumbnail | null;
}

export interface WorkCategory {
  name: string;
  items: Work[];
}

const { categories } = worksData as { categories: { name: string; items: WorkEntry[] }[] };

async function load(): Promise<WorkCategory[]> {
  return Promise.all(
    categories.map(async ({ name, items }) => ({
      name,
      items: await Promise.all(
        items.map(async (item) => {
          const image = await fetchOgImageUrl(item.url);
          return { ...item, thumbnail: image ? await createThumbnail(image) : null };
        }),
      ),
    })),
  );
}

let cache: Promise<WorkCategory[]> | undefined;

/** 一覧ページと画像の出力で取得結果をそろえるため，1 回のビルドで 1 度だけ取得する． */
export function loadWorks(): Promise<WorkCategory[]> {
  return (cache ??= load());
}
