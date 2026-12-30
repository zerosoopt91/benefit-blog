import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { getAllPosts, postUrl, postAuthor, readingTime } from '../lib/posts';
import { SITE_NAME, SITE_DESCRIPTION, SITE_URL, getCategory } from '../config';

export const GET: APIRoute = async (context) => {
  const posts = await getAllPosts();
  return rss({
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    site: context.site ?? SITE_URL,
    trailingSlash: true,
    customData: `<language>ko-KR</language>`,
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.publishDate,
      link: postUrl(post),
      categories: [
        getCategory(post.data.category)?.name ?? post.data.category,
        ...post.data.tags,
      ],
      author: postAuthor(post),
      customData: `<readingTime>${readingTime(post)}</readingTime>`,
    })),
  });
};
