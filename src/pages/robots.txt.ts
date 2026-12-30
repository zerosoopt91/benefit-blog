import type { APIRoute } from 'astro';
import { SITE_URL, SITE_INDEXABLE } from '../config';

/**
 * robots.txt — 사이트 주소(src/config.ts의 SITE_URL)를 바꾸면 자동으로 최신 주소가 반영됩니다.
 * sitemap은 @astrojs/sitemap 통합이 만들어 주는 /sitemap-index.xml을 가리킵니다.
 */
export const GET: APIRoute = () => {
  const lines = SITE_INDEXABLE
    ? [
        'User-agent: *',
        'Allow: /',
        '',
        `Sitemap: ${SITE_URL}/sitemap-index.xml`,
        '',
      ]
    : ['User-agent: *', 'Disallow: /', ''];

  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
