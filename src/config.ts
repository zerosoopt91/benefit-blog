/**
 * 알짜생활노트 — 사이트 설정
 * ---------------------------------------------
 * 브랜드 이름·주소·이메일·애드센스 ID는 이 파일에서만 바꾸면 됩니다.
 * (astro.config.mjs, 레이아웃, RSS, robots.txt, 개인정보처리방침이 모두 이 값을 읽어 갑니다.)
 */

/** 사이트 이름 (브랜드명) */
export const SITE_NAME = '알짜생활노트';

/**
 * 사이트 주소 (맨 끝에 슬래시 없이)
 * - Cloudflare Pages 기본 주소를 쓰는 동안: https://benefit-note.pages.dev
 * - 나중에 직접 산 도메인을 연결하면 여기를 바꾸세요. (예: https://example.com)
 */
export const SITE_URL = 'https://benefit-blog.zerosoopt.workers.dev';

/** 한 줄 소개 — 검색 결과, OG, RSS에 쓰입니다. (100자 안팎 권장) */
export const SITE_DESCRIPTION =
  '정부지원금·복지 혜택, 자격증 시험·채용 일정, 절약·생활경제 정보를 공공기관 공고와 공식 자료로 확인해 정리하는 생활 정보 블로그입니다.';

/** 편집 이름 (기사·소개·저작자 표시) — 개인 이름이 아닌 중립 편집 명칭을 유지하세요. */
export const AUTHOR = '알짜생활노트 편집팀';

/** 문의 이메일 — 애드센스 신청 전에 실제로 받을 수 있는 주소로 바꾸세요. */
export const CONTACT_EMAIL = 'contact@benefit-note.pages.dev';

/**
 * Google AdSense 게시자 ID (예: 'ca-pub-1234567890123456')
 * - 빈 문자열('')이면 광고 스크립트와 광고 자리(AdSlot)가 전혀 출력되지 않습니다.
 * - 애드센스 승인 후 이 값만 넣으면 각 글의 광고 자리가 자동으로 켜집니다.
 */
export const ADSENSE_CLIENT_ID = '';

/** 애드센스 광고 단위(슬롯) ID (예: '1234567890') — 광고를 켤 때 함께 입력하세요. 비워 두면 자동 광고만 동작합니다. */
export const ADSENSE_SLOT_ID = '';

/** 검색엔진 색인 허용 여부. 미리보기 중 잠시 막고 싶을 때만 false로 바꾸세요. */
export const SITE_INDEXABLE = true;

/** 사이트 기본 언어·지역 */
export const SITE_LANG = 'ko';
export const SITE_LOCALE = 'ko_KR';

/** 카테고리 정의 — slug는 URL(/category/{slug}/)과 글 frontmatter의 category 값에 씁니다. */
export const CATEGORIES = [
  {
    slug: 'benefits',
    name: '지원금·복지',
    shortName: '지원금·복지',
    description:
      '정부·지자체의 현금 지원, 바우처, 보조기기, 복지 제도를 공식 기준으로 정리합니다.',
    accent: '#0e6f5c',
  },
  {
    slug: 'careers',
    name: '자격·채용',
    shortName: '자격·채용',
    description:
      '국가·민간 자격증 시험 일정과 공공기관 채용 정보를 한눈에 정리합니다.',
    accent: '#1d5fbf',
  },
  {
    slug: 'money',
    name: '절약·생활경제',
    shortName: '절약·생활경제',
    description:
      '세금·연말정산, 카드, 통신비, 금융 일정 등 생활 속 돈 이야기를 다룹니다.',
    accent: '#a4550f',
  },
] as const;

export type CategorySlug = (typeof CATEGORIES)[number]['slug'];

export const CATEGORY_SLUGS: CategorySlug[] = CATEGORIES.map((c) => c.slug);

export function getCategory(slug: string) {
  return CATEGORIES.find((c) => c.slug === slug);
}

/** 카테고리 목록 페이지 주소 */
export function categoryUrl(slug: string): string {
  return `/category/${slug}/`;
}
