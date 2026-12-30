import { getCollection, type CollectionEntry } from 'astro:content';
import { CATEGORIES, AUTHOR, type CategorySlug } from '../config';

export type Post = CollectionEntry<'posts'>;

/** 발행된 글을 최신순으로 반환 (draft 제외) */
export async function getAllPosts(): Promise<Post[]> {
  const posts = await getCollection('posts', ({ data }) => !data.draft);
  return posts.sort(
    (a, b) => b.data.publishDate.valueOf() - a.data.publishDate.valueOf(),
  );
}

export function postsByCategory(posts: Post[], category: CategorySlug): Post[] {
  return posts.filter((post) => post.data.category === category);
}

export function postUrl(post: Post): string {
  return `/posts/${post.id}/`;
}

export function postAuthor(post: Post): string {
  return post.data.author ?? AUTHOR;
}

/** 마크다운 본문에서 대략적인 읽는 시간(분)을 계산 — 한국어 기준 분당 약 500자 */
export function readingTime(post: Post): number {
  const raw = post.body ?? '';
  const text = raw
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[#>*_`|\-]/g, ' ')
    .replace(/\s+/g, '');
  const chars = text.length;
  return Math.max(1, Math.round(chars / 500));
}

/** 날짜를 '2026년 12월 30일' 형태로 표시 (한국 시간 기준) */
export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'Asia/Seoul',
  }).format(date);
}

/** ISO 날짜 문자열 (YYYY-MM-DD, 한국 시간 기준) — <time datetime="...">용 */
export function isoDate(date: Date): string {
  return new Intl.DateTimeFormat('en-CA', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    timeZone: 'Asia/Seoul',
  }).format(date);
}

export function categoriesWithCount(posts: Post[]) {
  return CATEGORIES.map((category) => ({
    ...category,
    count: posts.filter((post) => post.data.category === category.slug).length,
  }));
}

/** 같은 카테고리의 다른 글 (최신순) */
export function relatedPosts(posts: Post[], current: Post, limit = 3): Post[] {
  return posts
    .filter(
      (post) =>
        post.id !== current.id && post.data.category === current.data.category,
    )
    .slice(0, limit);
}
