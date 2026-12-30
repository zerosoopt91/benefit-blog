// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { SITE_URL } from './src/config.ts';

// https://astro.build/config
export default defineConfig({
  // 사이트 주소는 src/config.ts 한 곳에서 관리합니다.
  site: SITE_URL,
  trailingSlash: 'always',
  output: 'static',
  build: {
    format: 'directory',
  },
  compressHTML: true,
  integrations: [
    sitemap({
      // 자동 생성되는 sitemap-index.xml / sitemap-0.xml을 robots.txt에서 안내합니다.
      filter: (page) => !page.includes('/404'),
    }),
  ],
  devToolbar: { enabled: false },
  server: {
    host: '127.0.0.1',
    port: 4321,
  },
});
