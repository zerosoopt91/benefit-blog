# 알짜생활노트 (benefit-blog)

정부지원금·복지 혜택, 자격증 시험·채용 일정, 절약·생활경제 정보를 공식 자료로 확인해 정리하는 한국어 생활 정보 블로그입니다.
**Astro 5 정적 사이트**(출력 시 JS 0개 기본)로 만들어져 **Cloudflare Pages 무료 플랜**에 그대로 올릴 수 있고, 상업적 이용과 Google AdSense 게재가 가능합니다.

- 저장소: <https://github.com/zerosoopt91/benefit-blog>
- 기본 주소(예정): <https://benefit-note.pages.dev>

---

## 1. 빠른 시작

```bash
# Node.js 22 이상 필요 (.nvmrc = 22)
npm install
npm run dev       # http://localhost:4321 에서 미리보기
npm run build     # dist/ 에 정적 사이트 생성
npm run preview   # 빌드 결과 미리보기
npm run check     # 글 품질·개인정보 검사 (scripts/check-post.mjs)
```

## 2. 폴더 구조

```
benefit-blog/
├─ astro.config.mjs          # Astro 설정 (사이트 주소는 src/config.ts에서 읽음)
├─ package.json
├─ public/
│  ├─ ads.txt                # AdSense 승인 후 주석 해제 (지금은 주석만 있음)
│  ├─ favicon.svg
│  └─ _headers               # Cloudflare Pages 응답 헤더·캐시 설정
├─ scripts/
│  └─ check-post.mjs         # 글 품질 검사기 (frontmatter·길이·소제목·자리표시자·개인정보)
└─ src/
   ├─ config.ts              # ★ 브랜드·주소·이메일·애드센스 ID 설정 (여기만 바꾸면 됨)
   ├─ content.config.ts      # 글 컬렉션 스키마
   ├─ content/posts/*.md     # 글 (마크다운)
   ├─ layouts/BaseLayout.astro
   ├─ components/            # Header·Footer·PostCard·CategoryChips·AdSlot
   ├─ lib/posts.ts           # 글 정렬·읽는 시간·관련 글 등 유틸
   ├─ styles/global.css      # 전체 디자인 (모바일 우선, 다크 모드 지원)
   └─ pages/
      ├─ index.astro            # 홈 (카테고리 칩·주제별 카드·최신 글)
      ├─ category/[category].astro  # /category/benefits | careers | money
      ├─ posts/[slug].astro     # /posts/{slug}/
      ├─ about.astro            # /about/ 블로그 소개
      ├─ privacy.astro          # /privacy/ 개인정보처리방침 (AdSense·쿠키 고지 포함)
      ├─ contact.astro          # /contact/ 문의
      ├─ 404.astro
      ├─ rss.xml.ts             # /rss.xml
      └─ robots.txt.ts          # /robots.txt (자동 생성, sitemap 주소 포함)
```

빌드하면 `dist/`에 `index.html`, `category/*/index.html`, `posts/*/index.html`, `about/`, `privacy/`, `contact/`, `404.html`, `robots.txt`, `sitemap-index.xml`·`sitemap-0.xml`, `rss.xml`, `ads.txt`가 생성됩니다.

## 3. 설정 — `src/config.ts` 한 파일

| 상수 | 지금 값 | 언제 바꾸나 |
| --- | --- | --- |
| `SITE_NAME` | `알짜생활노트` | 브랜드명을 바꿀 때 |
| `SITE_URL` | `https://benefit-note.pages.dev` | 커스텀 도메인을 연결했을 때 (맨 끝 `/` 없이) |
| `CONTACT_EMAIL` | `contact@benefit-note.pages.dev` **(임시 자리표시자)** | **애드센스 신청 전에 반드시** 실제로 받을 수 있는 이메일로 교체 |
| `AUTHOR` | `알짜생활노트 편집팀` | 편집 명칭을 바꿀 때 |
| `ADSENSE_CLIENT_ID` | `""` (비어 있음 = 광고 코드 미출력) | 애드센스 승인 후 `ca-pub-...` 입력 |
| `ADSENSE_SLOT_ID` | `""` | 광고 단위(슬롯) ID 입력 (비워 두면 광고 자리 미출력) |
| `CATEGORIES` | 지원금·복지 / 자격·채용 / 절약·생활경제 | 주제를 바꿀 때 (slug를 바꾸면 기존 글의 `category`도 함께 수정) |

> ⚠️ **애드센스 신청 전 확인**
> 1. `CONTACT_EMAIL`이 `contact@benefit-note.pages.dev`라는 **임시 값**입니다. 이 주소로는 메일을 받을 수 없으니, 문의 페이지·개인정보처리방침에 표시될 **실제 이메일 주소**로 꼭 바꾸세요.
> 2. 같은 이메일이 `src/pages/contact.astro`·`privacy.astro`·`about.astro`·`Footer.astro`에도 자동으로 반영됩니다.
> 3. 도메인을 연결했다면 `SITE_URL`도 함께 바꿔야 canonical·sitemap·robots.txt가 새 주소를 가리킵니다.

## 4. Cloudflare Pages 배포

1. <https://dash.cloudflare.com> 로그인 → **Workers & Pages → Create → Pages → Connect to Git**.
2. GitHub 계정을 연결하고 **`zerosoopt91/benefit-blog`** 저장소를 선택합니다.
3. 빌드 설정을 아래처럼 입력합니다.

   | 항목 | 값 |
   | --- | --- |
   | Framework preset | `Astro` (없으면 `None`) |
   | Build command | `npm run build` |
   | Build output directory | `dist` |
   | 환경 변수 (선택) | `NODE_VERSION` = `22` |

4. **Save and Deploy** → `https://benefit-blog.pages.dev` 형태의 기본 주소가 발급됩니다.
   - 프로젝트 이름을 `benefit-note`로 만들면 주소가 `https://benefit-note.pages.dev`가 됩니다. (기본 주소가 다르면 `src/config.ts`의 `SITE_URL`을 실제 발급 주소로 맞춰 주세요.)
5. 이후 `main` 브랜치에 푸시할 때마다 자동으로 다시 배포됩니다.

### 커스텀 도메인 연결 (나중에)

1. Cloudflare Pages 프로젝트 → **Custom domains → Set up a custom domain** → 도메인 입력 → 안내에 따라 DNS 레코드(CNAME) 추가.
2. 연결되면 `src/config.ts`의 `SITE_URL`을 새 도메인으로 바꾸고 커밋·푸시.
3. Google Search Console·AdSense도 새 도메인 기준으로 등록합니다.

## 5. Google AdSense 켜는 방법 (승인 후)

1. `src/config.ts`에서 `ADSENSE_CLIENT_ID`에 게시자 ID를 입력합니다. (예: `ca-pub-1234567890123456`)
2. 광고 단위(슬롯) ID를 만들었다면 `ADSENSE_SLOT_ID`에 입력합니다. 비워 두면 자동 광고만 동작하고, 글 상단·하단의 광고 자리(`AdSlot.astro`)는 출력되지 않습니다.
3. `public/ads.txt` 둘째 줄의 `#`을 지우고 `pub-XXXXXXXXXXXXXXXX`을 본인의 게시자 ID로 바꿉니다.
4. 커밋·푸시 → Cloudflare Pages 자동 재배포.

광고 코드는 `ADSENSE_CLIENT_ID`가 빈 문자열인 동안에는 **HTML에 전혀 출력되지 않습니다.** (스크립트 0개)

## 6. 새 글 쓰기

`src/content/posts/`에 마크다운 파일을 추가합니다. 파일 이름이 그대로 주소가 됩니다.
예: `2027-new-benefit-guide.md` → `/posts/2027-new-benefit-guide/`

```markdown
---
title: "글 제목 (브랜드명은 넣지 않아도 자동으로 붙습니다)"
description: "검색 결과에 보이는 1~2문장 요약 (50~160자 권장)"
publishDate: 2026-12-31
category: benefits        # benefits | careers | money
tags:
  - 태그1
  - 태그2
featured: false           # true면 홈 상단 대표 글
---

첫 문단...

## 소제목 1

본문...
```

**작성 규칙**

- 본문 제목은 `##`(H2)부터 씁니다. (H1은 레이아웃이 출력)
- 날짜·금액·일정은 공식 자료로 확인하고, 글 끝에 **확인일**과 **출처 링크**를 남깁니다.
- **개인정보 금지**: 특정 개인의 이름·연락처·이메일·거주지·장애 여부·급여·사건사고 내용은 쓰지 않습니다. 글은 "알짜생활노트 편집팀"의 중립적인 목소리로 씁니다.
- 표는 마크다운 표(`| ... |`)로 넣으면 모바일에서 가로 스크롤되도록 스타일이 적용돼 있습니다.

**검사**

```bash
npm run check
```

- frontmatter 필수 필드·카테고리 값·발행일 형식
- 본문 길이(공백 제외 1,500자 이상), 소제목(##) 3개 이상
- 자리표시자(TODO, TBD, lorem ipsum, placeholder 등) 금지
- 개인정보 패턴(휴대전화 번호·주민등록번호 형태·이메일 주소) 검출 시 실패
- **고유 금지어 검사(선택)**: 운영자 이름·거주 지역처럼 공개 글에 들어가면 안 되는 고유 표현은 이 저장소 파일에 적지 말고, 별도 파일로 지정해 검사합니다.

  ```bash
  # deny.txt 파일에 한 줄에 하나씩 적고
  PII_DENY_FILE=~/.benefit-blog-deny.txt npm run check
  ```

오류가 있으면 0이 아닌 종료 코드로 끝나므로, 커밋 전에 꼭 통과시키세요.

## 7. Git

```bash
git init -b main
git add -A
git commit -m "chore: Astro 블로그 뼈대 및 첫 글 3편"
git remote add origin https://github.com/zerosoopt91/benefit-blog.git
git push -u origin main
```

## 8. 참고

- 글 컬렉션 스키마: `src/content.config.ts` (Astro Content Layer, glob 로더)
- 사이트맵: `@astrojs/sitemap`이 `sitemap-index.xml`·`sitemap-0.xml` 생성
- RSS: `src/pages/rss.xml.ts` → `/rss.xml`
- `robots.txt`는 `src/pages/robots.txt.ts`가 `SITE_URL`을 읽어 빌드 시 생성합니다. (`public/robots.txt` 고정 파일이 아닙니다)
- 이미지·외부 폰트는 쓰지 않아 첫 화면이 가볍습니다. (Core Web Vitals에 유리)
