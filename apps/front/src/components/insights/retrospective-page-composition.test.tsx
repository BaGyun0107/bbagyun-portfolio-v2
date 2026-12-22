import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { describe, expect, it, vi } from 'vitest';

import InsightsArchivePage from '@/app/(public)/insights/archive/page';
import InsightsPage from '@/app/(public)/insights/page';
import InsightsTagsPage from '@/app/(public)/insights/tags/page';
import FeatureDetailPage from '@/app/(public)/projects/[slug]/page';
import type { FeatureDetailDto } from '@/data/portfolio';
import { createFixtureCatalog, FIXTURE_FEATURES } from '@/data/portfolio/__fixtures__/retrospective-fixtures';

type FixtureCatalog = ReturnType<typeof createFixtureCatalog>;

// 작업물 가는 구조화 상세로, 작업물 나는 예전 Markdown 상세로 그려 두 자리를 모두 확인한다.
const STRUCTURED_FEATURE_SLUG = 'fixture-project-a';

const FIXTURE_FEATURE_DETAIL: FeatureDetailDto = {
  role: '합성 역할입니다.',
  highlights: [],
  problem: '합성 문제 상황입니다.',
  constraints: '합성 제약 조건입니다.',
  alternatives: '합성 대안 검토입니다.',
  implementation: '합성 구현 설명입니다.',
  outcomes: '합성 결과입니다.',
  retrospective: '합성 다음 개선입니다.'
};

/**
 * 공개 데이터 모듈을 고정 catalog로 바꿔 페이지를 그린다.
 * 페이지 모듈이 mock을 다시 읽도록 모듈 캐시를 비우고, 끝나면 다른 테스트가 실제 데이터를 쓰게 되돌린다.
 */
const renderWithCatalog = async (
  catalog: FixtureCatalog,
  renderPage: () => Promise<ReactElement> | ReactElement
): Promise<string> => {
  vi.resetModules();
  vi.doMock('@/data/portfolio', async () => {
    const actual = await vi.importActual<typeof import('@/data/portfolio')>('@/data/portfolio');

    return {
      ...actual,
      ...catalog,
      getAllFeatures: () => FIXTURE_FEATURES,
      getFeatureBySlug: (slug: string) => FIXTURE_FEATURES.find((feature) => feature.slug === slug) ?? null,
      getFeatureDetailBySlug: (slug: string) => (slug === STRUCTURED_FEATURE_SLUG ? FIXTURE_FEATURE_DETAIL : null),
      getStudyBySlug: () => null,
      resolveInsightAlias: () => null
    };
  });

  try {
    return renderToStaticMarkup(await renderPage());
  } finally {
    vi.doUnmock('@/data/portfolio');
    vi.resetModules();
  }
};

const renderInsightsPage = (catalog: FixtureCatalog) =>
  renderWithCatalog(catalog, async () => (await import('@/app/(public)/insights/page')).default());

const textOf = (html: string): string =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const count = (html: string, text: string): number => html.split(text).length - 1;

const getPanel = (html: string, id: string): string => {
  const start = html.indexOf(`id="panel-${id}"`);
  const next = html.indexOf('id="panel-', start + 1);

  return start < 0 ? '' : html.slice(start, next < 0 ? undefined : next);
};

describe('인사이트 목록 페이지 조합', () => {
  it('기술 글과 회고 연재를 탭으로 나누고 데이터의 개수를 보인다', async () => {
    const html = await renderInsightsPage(createFixtureCatalog());

    expect(textOf(html)).toContain('기술 글 3 회고 연재 5');
    expect(getPanel(html, 'series')).toContain('합성 연재 도전기');
    expect(html.indexOf('id="panel-posts"')).toBeLessThan(html.indexOf('id="panel-series"'));
  });

  it('스크립트가 돌기 전에는 두 목록이 모두 보이고 탭은 각 목록으로 가는 링크다', async () => {
    const html = await renderInsightsPage(createFixtureCatalog());

    expect(html).not.toMatch(/ hidden=""|role="tab"/);
    expect(html).toContain('href="#panel-posts"');
    expect(html).toContain('href="#panel-series"');
  });

  it('편이 없는 연재는 만들지 않는다', async () => {
    expect(await renderInsightsPage(createFixtureCatalog())).not.toContain('편이 없는 합성 연재');
  });

  it('기술 글 목록에는 회고형이 없고 유형 표시가 그대로다', async () => {
    const posts = getPanel(await renderInsightsPage(createFixtureCatalog()), 'posts');

    expect(posts).not.toContain('fixture-retro-');
    expect(posts).not.toContain('회고');
    expect(count(posts, 'href="/insights/fixture-')).toBe(3);
    expect(posts.indexOf('합성 사례형 글')).toBeLessThan(posts.indexOf('합성 탐구형 글'));
    expect(posts.indexOf('합성 탐구형 글')).toBeLessThan(posts.indexOf('합성 예전 글'));
    expect(count(posts, '프로젝트 사례형')).toBe(1);
    expect(count(posts, '기술 탐구형')).toBe(1);
  });

  it('연재가 없으면 탭과 빈 문구 없이 기술 글만 보인다', async () => {
    const html = await renderInsightsPage(createFixtureCatalog({ retrospectives: [] }));

    expect(html).toContain('합성 사례형 글');
    expect(html).not.toMatch(/panel-|회고 연재|처음부터 읽기|예정|준비 중/);
  });

  it('실제 목록에는 기술 글 17편과 모두의창업 연재 11편이 있다', () => {
    const html = renderToStaticMarkup(InsightsPage());

    expect(count(getPanel(html, 'posts'), '<h3')).toBe(17);
    expect(getPanel(html, 'series')).toContain('모두의창업 도전기');
    expect(new Set(getPanel(html, 'series').match(/href="\/insights\/modu-startup-journey-\d+"/g)).size).toBe(11);
  });

  it('아카이브와 태그로 갈 수 있다', () => {
    const html = renderToStaticMarkup(InsightsPage());

    expect(html).toContain('href="/insights/archive"');
    expect(html).toContain('href="/insights/tags"');
  });
});

const renderProjectPage = (catalog: FixtureCatalog, slug: string) =>
  renderWithCatalog(catalog, async () =>
    (await import('@/app/(public)/projects/[slug]/page')).default({ params: Promise.resolve({ slug }) })
  );

const RETROSPECTIVES_SECTION = /<section[^>]*aria-labelledby="project-retrospectives-title"[\s\S]*?<\/section>/;

/** 본문 열이 끝난 뒤 처음 나오는 영역이다. */
const AFTER_CONTENT = 'mailto:';

describe('작업물 상세 페이지 조합', () => {
  it('구조화 상세의 본문 열 끝에 그 작업물의 회고만 그린다', async () => {
    const html = await renderProjectPage(createFixtureCatalog(), 'fixture-project-a');
    const section = html.match(RETROSPECTIVES_SECTION)?.[0] ?? '';

    expect(count(html, '이 작업의 회고</h2>')).toBe(1);
    expect(html).toMatch(/<a[^>]*href="#project-retrospectives"[^>]*>이 작업의 회고<\/a>/);
    expect(html.indexOf(section)).toBeGreaterThan(html.indexOf('합성 다음 개선입니다.'));
    expect(html.indexOf(section)).toBeLessThan(html.indexOf(AFTER_CONTENT));
    expect(section.match(/href="\/insights\/[^"]+"/g)).toEqual([
      'href="/insights/fixture-retro-1"',
      'href="/insights/fixture-retro-2"',
      'href="/insights/fixture-retro-3"'
    ]);
  });

  it('관련 인사이트에는 회고형이 없고 사례형은 그대로 있다', async () => {
    const html = await renderProjectPage(createFixtureCatalog(), 'fixture-project-a');
    const outsideSection = html.replace(RETROSPECTIVES_SECTION, '');

    expect(outsideSection.length).toBeLessThan(html.length);
    expect(outsideSection).not.toContain('fixture-retro-');
    expect(count(outsideSection, 'href="/insights/fixture-case-insight"')).toBe(1);
  });

  it('예전 Markdown 상세에서도 본문 열 끝에 그린다', async () => {
    const html = await renderProjectPage(createFixtureCatalog(), 'fixture-project-b');
    const section = html.match(RETROSPECTIVES_SECTION)?.[0] ?? '';

    expect(count(html, '이 작업의 회고')).toBe(1);
    expect(html.indexOf('이 작업의 회고')).toBeGreaterThan(html.indexOf('예전 Markdown 상세로 그리는'));
    expect(html.indexOf('이 작업의 회고')).toBeLessThan(html.indexOf(AFTER_CONTENT));
    expect(section.match(/href="\/insights\/[^"]+"/g)).toEqual([
      'href="/insights/fixture-retro-4"',
      'href="/insights/fixture-retro-5"'
    ]);
  });

  it.each([
    ['회고가 연결되지 않은 작업물', createFixtureCatalog(), 'fixture-project-c'],
    ['회고가 하나도 없는 catalog', createFixtureCatalog({ retrospectives: [] }), 'fixture-project-a']
  ])('%s에는 제목과 감싸는 요소가 없다', async (_label, catalog, slug) => {
    const html = await renderProjectPage(catalog, slug);

    expect(html).toContain(AFTER_CONTENT);
    expect(html).not.toContain('이 작업의 회고');
    expect(html).not.toContain('project-retrospectives-title');
    expect(html).not.toContain('fixture-retro-');
  });

  it('회고가 연결되지 않은 하네스 작업물에는 회고 영역이 없다', async () => {
    const html = renderToStaticMarkup(
      await FeatureDetailPage({ params: Promise.resolve({ slug: 'codi-harness-dx-platform' }) })
    );

    expect(html).toContain(AFTER_CONTENT);
    expect(html).not.toContain('이 작업의 회고');
    expect(html).not.toContain('project-retrospectives-title');
  });
});

const renderInsightDetailPage = (catalog: FixtureCatalog, slug: string) =>
  renderWithCatalog(catalog, async () =>
    (await import('@/app/(public)/insights/[slug]/page')).default({ params: Promise.resolve({ slug }) })
  );

const RETROSPECTIVE_BADGE = />회고<\//g;

const getSeriesNavigation = (html: string): string =>
  html.match(/<nav[^>]*aria-label="합성 연재 도전기 연재 이동"[\s\S]*?<\/nav>/)?.[0] ?? '';

describe('회고 상세 페이지 조합', () => {
  it('머리에 회고 연재의 위치·시기·쓴 날·연재·작업물·읽는 시간을 보인다', async () => {
    const html = await renderInsightDetailPage(createFixtureCatalog(), 'fixture-retro-3');
    const text = textOf(html);

    expect(text).toContain('회고 연재 3 / 5');
    expect(text).toContain('합성 연재 도전기 3편');
    expect(text).toContain('회고 대상 시기 2031년 4월 – 5월');
    expect(text).toContain('쓴 날 2031년 6월 20일');
    expect(text).toContain('3분');
    expect(html).toMatch(/<a[^>]*aria-label="작업물: 합성 작업물 가"[^>]*href="\/projects\/fixture-project-a"/);
    expect(text).not.toMatch(/회고형|프로젝트 사례형|기술 탐구형/);
  });

  it('이동은 같은 연재의 이전 편·다음 편이고 글 끝에서 다음 편을 권한다', async () => {
    const html = await renderInsightDetailPage(createFixtureCatalog(), 'fixture-retro-3');
    const navigation = getSeriesNavigation(html);

    expect(navigation).toMatch(/aria-label="이전 편: 2편 [^"]+"[^>]*href="\/insights\/fixture-retro-2"/);
    expect(navigation).toMatch(/aria-label="다음 편: 4편 [^"]+"[^>]*href="\/insights\/fixture-retro-4"/);
    expect(count(navigation, 'aria-current="page"')).toBe(1);
    expect(textOf(html)).toContain('다음 편 · 4 / 5 · 2031년 6월');
    expect(html).not.toMatch(/이전글|다음글/);
  });

  it.each([
    ['첫 편', 'fixture-retro-1', '다음 편', '이전 편'],
    ['마지막 편', 'fixture-retro-5', '이전 편', '다음 편']
  ])('%s은 없는 방향을 생략한다', async (_label, slug, shown, hidden) => {
    const html = await renderInsightDetailPage(createFixtureCatalog(), slug);

    expect(getSeriesNavigation(html)).toContain(`aria-label="${shown}: `);
    expect(html).not.toContain(`aria-label="${hidden}`);
  });

  it('회고에는 목차, 공부 기록, 구조화 도식이 없다', async () => {
    const html = await renderInsightDetailPage(createFixtureCatalog(), 'fixture-retro-4');

    expect(html).toContain('href="/projects/fixture-project-b"');
    expect(html).not.toMatch(/관련 공부 기록|이 글의 목차|data-insight-visual/);
  });

  it('정적 경로에 회고형 slug가 들어간다', async () => {
    vi.resetModules();
    vi.doMock('@/data/portfolio', async () => ({
      ...(await vi.importActual<typeof import('@/data/portfolio')>('@/data/portfolio')),
      ...createFixtureCatalog()
    }));

    try {
      const { generateStaticParams } = await import('@/app/(public)/insights/[slug]/page');

      expect(generateStaticParams()).toContainEqual({ slug: 'fixture-retro-1' });
      expect(generateStaticParams()).toContainEqual({ slug: 'fixture-case-insight' });
    } finally {
      vi.doUnmock('@/data/portfolio');
      vi.resetModules();
    }
  });
});

describe('기존 유형 상세 페이지 조합', () => {
  it('사례형 글은 유형 표시와 이전글·다음글을 그대로 쓰고 회고형을 건너뛴다', async () => {
    const html = await renderInsightDetailPage(createFixtureCatalog(), 'fixture-case-insight');
    const text = textOf(html);

    expect(text).toContain('프로젝트 사례형');
    expect(text).toContain('이전글');
    expect(html).toContain('href="/insights/fixture-exploration-insight"');
    expect(html).not.toContain('fixture-retro-');
    expect(html.match(RETROSPECTIVE_BADGE)).toBeNull();
    expect(text).not.toMatch(/이전 편|다음 편|회고 대상 시기|쓴 날|\d+\/\d+편/);
    expect(html).not.toContain('연재 이동');
  });

  it('유형 없는 예전 글에는 유형 표시도 회고 표시도 없다', async () => {
    const html = await renderInsightDetailPage(createFixtureCatalog(), 'fixture-legacy-insight');
    const text = textOf(html);

    expect(text).toContain('합성 예전 글');
    expect(text).toContain('다음글');
    expect(text).not.toMatch(/프로젝트 사례형|기술 탐구형|회고|이전 편|다음 편/);
  });
});

const renderArchivePage = (catalog: FixtureCatalog) =>
  renderWithCatalog(catalog, async () => (await import('@/app/(public)/insights/archive/page')).default());

const renderTagsPage = (catalog: FixtureCatalog, tag?: string) =>
  renderWithCatalog(catalog, async () =>
    (await import('@/app/(public)/insights/tags/page')).default({ searchParams: Promise.resolve(tag ? { tag } : {}) })
  );

describe('보관함과 태그 페이지 조합', () => {
  it('보관함은 회고형 항목에만 제목 옆에 회고 표시를 보인다', async () => {
    const html = await renderArchivePage(createFixtureCatalog());
    const items = html.match(/<li[\s\S]*?<\/li>/g) ?? [];
    const retrospectiveItems = items.filter((item) => item.includes('/insights/fixture-retro-'));
    const technicalItems = items.filter((item) => !item.includes('/insights/fixture-retro-'));

    expect(items).toHaveLength(8);
    expect(retrospectiveItems).toHaveLength(5);
    expect(retrospectiveItems.every((item) => item.match(RETROSPECTIVE_BADGE)?.length === 1)).toBe(true);
    expect(technicalItems.some((item) => item.includes('회고'))).toBe(false);
    expect(html.indexOf('>2031<')).toBeLessThan(html.indexOf('>2030<'));
  });

  it('태그 목록의 수에 회고형이 들어간다', async () => {
    const text = textOf(await renderTagsPage(createFixtureCatalog()));

    expect(text).toMatch(/Fixture Retro 5/);
    expect(text).toMatch(/Fixture Shared 2/);
  });

  it('태그별 글 목록은 회고형 항목에만 회고 표시를 보인다', async () => {
    const html = await renderTagsPage(createFixtureCatalog(), 'Fixture Shared');
    const cards = html.match(/<a[^>]*href="\/insights\/fixture-[^"]+"[\s\S]*?<\/a>/g) ?? [];

    expect(textOf(html)).toContain('Fixture Shared 2편');
    const [caseCard = '', retrospectiveCard = ''] = cards;

    expect(cards).toHaveLength(2);
    expect(caseCard).toContain('fixture-case-insight');
    expect(caseCard.match(RETROSPECTIVE_BADGE)).toBeNull();
    expect(retrospectiveCard).toContain('fixture-retro-1');
    expect(retrospectiveCard.match(RETROSPECTIVE_BADGE)).toHaveLength(1);
  });

  it('공개 보관함은 회고를 표시하고 Architecture 태그의 기술 글은 기존 표시를 유지한다', async () => {
    const archive = renderToStaticMarkup(InsightsArchivePage());
    const tagged = renderToStaticMarkup(
      await InsightsTagsPage({ searchParams: Promise.resolve({ tag: 'Architecture' }) })
    );

    expect(archive.match(/<li/g)).toHaveLength(28);
    expect(archive.match(RETROSPECTIVE_BADGE)).toHaveLength(11);
    expect(textOf(tagged)).toContain('Architecture 7편');
    expect(tagged.match(RETROSPECTIVE_BADGE)).toBeNull();
  });
});

describe('회고 상세의 본문 이미지', () => {
  it('구조화 도식 없이 기존 Markdown 표시로 대체 텍스트와 함께 그린다', async () => {
    const html = await renderInsightDetailPage(createFixtureCatalog(), 'fixture-retro-2');
    const figures = html.match(/<figure[\s\S]*?<\/figure>/g) ?? [];

    expect(figures).toHaveLength(1);
    expect(figures[0]).toMatch(/<img[^>]*src="\/retrospectives\/fixture-project-a\/fixture-screen-list\.png"/);
    expect(figures[0]).toMatch(/<img[^>]*alt="합성 앱 화면의 목록"/);
    expect(figures[0]).toMatch(/<figcaption[^>]*>합성 앱 화면의 목록<\/figcaption>/);
  });
});
