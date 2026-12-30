import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import { CATEGORY_SLUGS } from './config';

/**
 * 글(포스트) 컬렉션 — src/content/posts/*.md
 * 새 글은 src/content/posts/ 안에 마크다운 파일로 추가하면 됩니다.
 */
const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: z.object({
    /** 글 제목 (브랜드명을 넣지 않아도 레이아웃에서 뒤에 붙여 줍니다) */
    title: z.string().min(5).max(120),
    /** 검색 결과·요약에 보이는 1~2문장 설명 (50~160자 권장) */
    description: z.string().min(30).max(220),
    /** 발행일 (YYYY-MM-DD) */
    publishDate: z.coerce.date(),
    /** 내용을 고친 날 (있으면 글 상단과 JSON-LD에 표시) */
    updatedDate: z.coerce.date().optional(),
    /** 카테고리 slug: benefits | careers | money */
    category: z.enum(CATEGORY_SLUGS as [string, ...string[]]),
    /** 태그(선택) */
    tags: z.array(z.string()).default([]),
    /** 홈 상단 대표 글로 띄우기(선택) */
    featured: z.boolean().default(false),
    /** 초안이면 빌드에서 제외 */
    draft: z.boolean().default(false),
    /** 저자 표시를 바꾸고 싶을 때만 입력 */
    author: z.string().optional(),
  }),
});

export const collections = { posts };
