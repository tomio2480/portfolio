import { fetchFeed, type FeedItem } from './feeds';
import { createThumbnail, type Thumbnail } from './thumbnails';

export interface Post extends FeedItem {
  thumbnail: Thumbnail | null;
}

export interface PostSource {
  source: string;
  archive: string;
  posts: Post[];
}

const SOURCES = [
  {
    source: 'はてなブログ',
    archive: 'https://tomio2480.hatenablog.com/archive',
    rss: 'https://tomio2480.hatenablog.com/rss',
  },
  {
    source: 'note',
    archive: 'https://note.com/tomio2480/all',
    rss: 'https://note.com/tomio2480/rss',
  },
];

async function load(): Promise<PostSource[]> {
  return Promise.all(
    SOURCES.map(async ({ source, archive, rss }) => {
      const items = (await fetchFeed(source, rss))?.items ?? [];
      const posts = await Promise.all(
        items.map(async (item) => ({
          ...item,
          thumbnail: item.image ? await createThumbnail(item.image) : null,
        })),
      );
      return { source, archive, posts };
    }),
  );
}

let cache: Promise<PostSource[]> | undefined;

/** 一覧ページと画像の出力で取得結果をそろえるため，1 回のビルドで 1 度だけ取得する． */
export function loadPosts(): Promise<PostSource[]> {
  return (cache ??= load());
}
