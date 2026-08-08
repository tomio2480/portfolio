// @ts-check
import { defineConfig } from 'astro/config';
import yaml from '@rollup/plugin-yaml';

// GitHub Pages のプロジェクトページ公開時はビルド時に BASE_PATH を渡す
export default defineConfig({
  site: 'https://tomio2480.github.io',
  base: process.env.BASE_PATH ?? '/',
  vite: {
    plugins: [yaml()],
  },
});
