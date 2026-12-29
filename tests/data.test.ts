import { describe, expect, it } from 'vitest';
import linksData from '../src/data/links.yaml';
import worksData from '../src/data/works.yaml';

interface Item {
  label: string;
  url: string;
  description?: string;
}
interface Category {
  name: string;
  items: Item[];
}

const sources = [
  { file: 'links.yaml', categories: (linksData as { categories: Category[] }).categories },
  { file: 'works.yaml', categories: (worksData as { categories: Category[] }).categories },
];

describe.each(sources)('$file', ({ categories }) => {
  const items = categories.flatMap((category) => category.items);

  it('空の分類がない', () => {
    expect(categories.length).toBeGreaterThan(0);
    for (const category of categories) expect(category.items.length).toBeGreaterThan(0);
  });

  it('URL はすべて https である', () => {
    for (const item of items) expect(new URL(item.url).protocol).toBe('https:');
  });

  it('リンク文字列と URL が重複しない', () => {
    expect(new Set(items.map((item) => item.label)).size).toBe(items.length);
    expect(new Set(items.map((item) => item.url)).size).toBe(items.length);
  });

  it('仮の文言が残っていない', () => {
    expect(JSON.stringify(items)).not.toMatch(/TODO|サンプル|example\.com/);
  });
});

describe('works.yaml', () => {
  it('すべての作品に説明がある', () => {
    const items = sources[1]!.categories.flatMap((category) => category.items);
    for (const item of items) expect(item.description).toBeTruthy();
  });
});
