import type { APIRoute, GetStaticPaths } from 'astro';
import { loadPosts } from '../../lib/posts';
import type { Thumbnail } from '../../lib/thumbnails';
import { loadWorks } from '../../lib/works';

// 記事と作品の画像を自サイトから配信する．閲覧者の通信を外部へ送らず，CSP も 'self' のまま保つ．
export const getStaticPaths = (async () => {
  const [works, postSources] = await Promise.all([loadWorks(), loadPosts()]);
  const entries = [
    ...works.flatMap(({ items }) => items),
    ...postSources.flatMap(({ posts }) => posts),
  ];
  const thumbnails = new Map<string, Thumbnail>();
  for (const { thumbnail } of entries) {
    if (thumbnail) thumbnails.set(thumbnail.name, thumbnail);
  }
  return [...thumbnails.values()].map(({ name, data }) => ({ params: { name }, props: { data } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute<Pick<Thumbnail, 'data'>> = ({ props }) =>
  new Response(props.data, { headers: { 'Content-Type': 'image/webp' } });
