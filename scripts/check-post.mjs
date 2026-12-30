#!/usr/bin/env node
/**
 * 글 품질 검사기 — scripts/check-post.mjs
 * 사용법: node scripts/check-post.mjs   (또는 npm run check)
 *
 * 검사 항목
 *  1. frontmatter 필수 필드(title, description, publishDate, category)와 형식
 *  2. 카테고리 값이 src/config.ts의 CATEGORIES에 있는 slug인지
 *  3. 본문 길이(공백 제외 1,500자 이상)와 소제목(##) 개수(3개 이상)
 *  4. 남겨 둔 자리표시자(TODO, TBD, lorem ipsum 등)가 없는지
 *  5. 공개하면 안 되는 개인정보 패턴(휴대전화·주민등록번호·이메일 등)이 없는지
 *     · 운영자 이름·거주 지역처럼 고유한 금지 표현은 저장소에 적지 않고,
 *       환경 변수 PII_DENY_FILE로 지정한 파일(한 줄에 하나)에서 읽어 검사합니다.
 *       예) PII_DENY_FILE=~/.benefit-blog-deny.txt node scripts/check-post.mjs
 *
 * 외부 패키지 없이 동작합니다. (Node 18 이상)
 */
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');
const POSTS_DIR = join(ROOT, 'src', 'content', 'posts');
const CONFIG_FILE = join(ROOT, 'src', 'config.ts');

const MIN_BODY_CHARS = 1500;
const MIN_H2 = 3;

// ---- 카테고리 slug를 src/config.ts에서 읽어 옵니다 ----
function loadCategorySlugs() {
  if (!existsSync(CONFIG_FILE)) return ['benefits', 'careers', 'money'];
  const src = readFileSync(CONFIG_FILE, 'utf8');
  const block = src.match(/export const CATEGORIES\s*=\s*\[([\s\S]*?)\]\s*as const;/);
  const target = block ? block[1] : src;
  const slugs = [...target.matchAll(/slug:\s*['"]([a-z0-9-]+)['"]/g)].map((m) => m[1]);
  return slugs.length ? slugs : ['benefits', 'careers', 'money'];
}

// ---- 아주 단순한 frontmatter 파서 (key: value, [a, b] 배열, 따옴표 문자열) ----
function parseFrontmatter(raw) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) return { data: null, body: raw };
  const [, fmText, body] = match;
  const data = {};
  let currentKey = null;
  for (const line of fmText.split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    // "  - item" 형태의 배열 항목
    const listItem = line.match(/^\s+-\s+(.*)$/);
    if (listItem && currentKey) {
      if (!Array.isArray(data[currentKey])) data[currentKey] = [];
      data[currentKey].push(unquote(listItem[1].trim()));
      continue;
    }
    const kv = line.match(/^([A-Za-z_][\w-]*):\s*(.*)$/);
    if (kv) {
      const [, key, value] = kv;
      currentKey = key;
      const v = value.trim();
      if (v === '') {
        data[key] = [];
      } else if (v.startsWith('[') && v.endsWith(']')) {
        data[key] = v
          .slice(1, -1)
          .split(',')
          .map((s) => unquote(s.trim()))
          .filter(Boolean);
      } else {
        data[key] = unquote(v);
      }
    }
  }
  return { data, body };
}

function unquote(s) {
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
    return s.slice(1, -1);
  }
  return s;
}

// ---- 검사 규칙 ----
const PLACEHOLDER_PATTERNS = [
  { re: /\bTODO\b/i, label: 'TODO 자리표시자' },
  { re: /\bTBD\b/i, label: 'TBD 자리표시자' },
  { re: /lorem\s+ipsum/i, label: 'lorem ipsum' },
  { re: /\bplaceholder\b/i, label: 'placeholder' },
  { re: /여기에\s*(내용|입력|작성)/, label: '입력 안내 문구' },
  { re: /\[(?:작성|입력)\s*(?:필요|예정|예시)\]/, label: '작성 필요 표시' },
  { re: /ㅇㅇㅇ/, label: '미완성 자리표시자' },
];

// 공개 글에 들어가면 안 되는 일반 개인정보 패턴
const PII_PATTERNS = [
  { re: /01[016789][-.\s]?\d{3,4}[-.\s]?\d{4}/, label: '휴대전화 번호' },
  { re: /\b\d{6}[-.\s]?\d{7}\b/, label: '주민등록번호 형태' },
  { re: /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/, label: '이메일 주소' },
];

// 선택: 공개하면 안 되는 고유 표현(운영자 이름·거주 지역 등)은 저장소에 적지 않고
// 파일로 지정합니다.  PII_DENY_FILE=/경로/deny.txt node scripts/check-post.mjs
// (한 줄에 하나씩, '#'으로 시작하는 줄은 주석)
const denyFile = process.env.PII_DENY_FILE;
if (denyFile && existsSync(denyFile)) {
  const terms = readFileSync(denyFile, 'utf8')
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter((s) => s && !s.startsWith('#'));
  for (const term of terms) {
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    PII_PATTERNS.push({ re: new RegExp(escaped, 'i'), label: '금지 표현(운영자 지정 목록)', mask: true });
  }
}

/** 화면에 그대로 찍으면 안 되는 값은 앞 글자만 남기고 가립니다. */
function maskHit(value, masked) {
  if (!masked) return value;
  return `${value.slice(0, 1)}${'*'.repeat(Math.max(2, value.length - 1))}`;
}

function checkPost(file) {
  const errors = [];
  const warnings = [];
  const raw = readFileSync(join(POSTS_DIR, file), 'utf8');
  const { data, body } = parseFrontmatter(raw);
  const slug = file.replace(/\.md$/, '');

  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    errors.push('파일 이름(slug)은 영문 소문자·숫자·하이픈만 쓸 수 있습니다.');
  }
  if (slug.length > 80) warnings.push('slug가 80자를 넘습니다. 짧게 줄이는 것을 권합니다.');
  if (!data) {
    errors.push('frontmatter(--- ... ---)가 없습니다.');
    return { file, slug, errors, warnings, stats: null };
  }

  // 1) 필수 필드
  const required = ['title', 'description', 'publishDate', 'category'];
  for (const key of required) {
    if (data[key] === undefined || (Array.isArray(data[key]) && data[key].length === 0) || data[key] === '') {
      errors.push(`frontmatter 필수 필드 누락: ${key}`);
    }
  }

  // 2) 값 검사
  if (typeof data.category === 'string') {
    const slugs = loadCategorySlugs();
    if (!slugs.includes(data.category)) {
      errors.push(`category 값 '${data.category}'은(는) config.ts의 카테고리(${slugs.join(', ')})에 없습니다.`);
    }
  }
  if (typeof data.publishDate === 'string') {
    if (!/^\d{4}-\d{2}-\d{2}/.test(data.publishDate) || Number.isNaN(Date.parse(data.publishDate))) {
      errors.push(`publishDate 형식이 올바르지 않습니다: ${data.publishDate} (YYYY-MM-DD)`);
    } else if (Date.parse(data.publishDate) > Date.now()) {
      warnings.push(`publishDate(${data.publishDate})가 미래 날짜입니다.`);
    }
  }
  if (typeof data.title === 'string') {
    if (data.title.length < 15) warnings.push(`제목이 짧습니다(${data.title.length}자).`);
    if (data.title.length > 80) warnings.push(`제목이 깁니다(${data.title.length}자). 검색 결과에서 잘릴 수 있습니다.`);
  }
  if (typeof data.description === 'string') {
    if (data.description.length < 50) warnings.push(`설명이 짧습니다(${data.description.length}자, 50~160자 권장).`);
    if (data.description.length > 160) warnings.push(`설명이 깁니다(${data.description.length}자, 50~160자 권장).`);
  }

  // 3) 본문 품질
  const plainBody = body
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, ' ');
  const chars = plainBody.replace(/\s+/g, '').length;
  const h2Count = (body.match(/^##\s+\S/gm) || []).length;
  const h3Count = (body.match(/^###\s+\S/gm) || []).length;
  const tableCount = (body.match(/^\|.*\|\s*$/gm) || []).length;

  if (chars < MIN_BODY_CHARS) {
    errors.push(`본문이 너무 짧습니다(${chars.toLocaleString()}자, 최소 ${MIN_BODY_CHARS.toLocaleString()}자).`);
  }
  if (h2Count < MIN_H2) {
    errors.push(`소제목(##)이 ${h2Count}개입니다. 최소 ${MIN_H2}개 이상으로 나눠 주세요.`);
  }
  if (!/^#\s+/m.test(body)) {
    // H1은 레이아웃의 글 제목이 담당하므로 본문 H1은 쓰지 않습니다.
  } else {
    warnings.push('본문에 # (H1) 제목이 있습니다. 글 제목은 레이아웃이 출력하므로 ##부터 쓰세요.');
  }
  if (!/출처|공식 자료|참고 자료|참고자료/.test(body)) {
    warnings.push('본문 끝에 근거·출처 안내가 보이지 않습니다.');
  }

  // 4) 자리표시자 검사 (frontmatter + 본문)
  const allText = `${raw}`;
  for (const { re, label } of PLACEHOLDER_PATTERNS) {
    const hit = allText.match(re);
    if (hit) errors.push(`자리표시자가 남아 있습니다: ${label} ("${hit[0]}")`);
  }

  // 5) 개인정보 검사 (frontmatter + 본문)
  const piiHits = [];
  for (const { re, label, mask } of PII_PATTERNS) {
    const hit = allText.match(re);
    if (hit) {
      errors.push(`개인정보로 보이는 내용이 있습니다: ${label} ("${maskHit(hit[0], mask)}")`);
      piiHits.push(label);
    }
  }

  return {
    file,
    slug,
    errors,
    warnings,
    piiHits,
    stats: {
      title: data.title,
      category: data.category,
      publishDate: data.publishDate,
      chars,
      h2: h2Count,
      h3: h3Count,
      tableLines: tableCount,
      tags: Array.isArray(data.tags) ? data.tags.length : 0,
    },
  };
}

// ---- 실행 ----
if (!existsSync(POSTS_DIR)) {
  console.error(`❌ 글 폴더를 찾을 수 없습니다: ${POSTS_DIR}`);
  process.exit(1);
}

const files = readdirSync(POSTS_DIR)
  .filter((f) => f.endsWith('.md'))
  .sort();

if (files.length === 0) {
  console.error('❌ src/content/posts/ 에 검사할 글이 없습니다.');
  process.exit(1);
}

console.log(`\n📝 글 품질 검사 — ${files.length}편\n${'─'.repeat(52)}`);

let totalErrors = 0;
let totalWarnings = 0;
let totalPii = 0;

for (const file of files) {
  const result = checkPost(file);
  totalErrors += result.errors.length;
  totalWarnings += result.warnings.length;
  totalPii += result.piiHits?.length ?? 0;

  const ok = result.errors.length === 0;
  console.log(`${ok ? '✅' : '❌'} ${result.slug}`);
  if (result.stats) {
    const s = result.stats;
    console.log(`   제목   : ${s.title}`);
    console.log(
      `   분류   : ${s.category} | 발행일: ${s.publishDate} | 본문: ${s.chars.toLocaleString()}자 | 소제목: ##${s.h2} / ###${s.h3} | 표: ${s.tableLines}줄 | 태그: ${s.tags}`,
    );
  }
  for (const e of result.errors) console.log(`   ❌ ${e}`);
  for (const w of result.warnings) console.log(`   ⚠️  ${w}`);
  if (result.errors.length === 0) console.log('   통과 — 문제가 없습니다.');
  console.log('');
}

console.log('─'.repeat(52));
console.log(
  `결과: ${files.length}편 중 ${files.filter((f) => checkPost(f).errors.length === 0).length}편 통과 · 오류 ${totalErrors}건 · 경고 ${totalWarnings}건 · 개인정보 유출 ${totalPii}건`,
);

if (totalErrors > 0) {
  console.error('\n❌ 검사를 통과하지 못한 글이 있습니다. 위 오류를 고친 뒤 다시 실행하세요.');
  process.exit(1);
}

console.log('\n✅ 모든 글이 검사를 통과했습니다. 개인정보 유출도 없습니다.');
