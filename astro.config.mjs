// @ts-check
import { defineConfig } from 'astro/config';
import yaml from '@rollup/plugin-yaml';

// CI では configure-pages の出力から SITE_ORIGIN と BASE_PATH を渡す．
// 独自ドメインの設定前後で配信パスが変わるため，値を固定しない．
// 独自ドメインでは BASE_PATH が空文字になるので，?? でなく || で受ける．
export default defineConfig({
  site: process.env.SITE_ORIGIN || 'https://tomio.info',
  base: process.env.BASE_PATH || '/',
  build: {
    // CSP で style-src 'self' に絞るため，HTML 内へ展開させない．
    inlineStylesheets: 'never',
  },
  vite: {
    plugins: [yaml()],
  },
});
