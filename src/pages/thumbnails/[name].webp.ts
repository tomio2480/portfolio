import type { APIRoute, GetStaticPaths } from 'astro';
import { loadPosts } from '../../lib/posts';
import type { Thumbnail } from '../../lib/thumbnails';

// 記事画像を自サイトから配信する．閲覧者の通信を外部へ送らず，CSP も 'self' のまま保つ．
export const getStaticPaths = (async () => {
  const thumbnails = new Map<string, Thumbnail>();
  for (const { posts } of await loadPosts()) {
    for (const { thumbnail } of posts) {
      if (thumbnail) thumbnails.set(thumbnail.name, thumbnail);
    }
  }
  return [...thumbnails.values()].map(({ name, data }) => ({ params: { name }, props: { data } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute<Pick<Thumbnail, 'data'>> = ({ props }) =>
  new Response(props.data, { headers: { 'Content-Type': 'image/webp' } });
