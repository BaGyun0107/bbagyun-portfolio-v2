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

const count = (html: string, text: string): number => html.split(text).length - 1;

describe('인사이트 목록 페이지 조합', () => {
  it('연재 카드를 기술 글 목록 앞에 그린다', async () => {
    const html = await renderInsightsPage(createFixtureCatalog());

    expect(count(html, '회고 연재')).toBe(1);
    expect(html).toContain('합성 연재 도전기');
    expect(html).toContain('총 5편');
    expect(html).toContain('연표 보기');
    expect(html.indexOf('회고 연재')).toBeGreaterThan(html.indexOf('전체글'));
    expect(html.indexOf('</section>')).toBeLessThan(html.indexOf('합성 사례형 글'));
  });

  it('편이 없는 연재는 카드를 만들지 않는다', async () => {
    const html = await renderInsightsPage(createFixtureCatalog());

    expect(html).not.toContain('편이 없는 합성 연재');
    expect(count(html, '<section')).toBe(1);
  });

  it('기술 글 영역에는 회고형이 없고 기존 표시가 그대로다', async () => {
    const html = await renderInsightsPage(createFixtureCatalog());
    const technicalArea = html.slice(html.indexOf('</section>'));

    expect(technicalArea).not.toContain('fixture-retro-');
    expect(technicalArea).not.toContain('회고');
    expect(count(technicalArea, 'href="/insights/fixture-')).toBe(3);
    expect(technicalArea.indexOf('합성 사례형 글')).toBeLessThan(technicalArea.indexOf('합성 탐구형 글'));
    expect(technicalArea.indexOf('합성 탐구형 글')).toBeLessThan(technicalArea.indexOf('합성 예전 글'));
    expect(count(technicalArea, '프로젝트 사례형')).toBe(1);
    expect(count(technicalArea, '기술 탐구형')).toBe(1);
  });

  it('연재가 없으면 카드와 감싸는 요소, 빈 문구가 없다', async () => {
    const html = await renderInsightsPage(createFixtureCatalog({ retrospectives: [] }));

    expect(html).toContain('합성 사례형 글');
    expect(html).not.toContain('data-slot="insight-series-list"');
    expect(html).not.toMatch(/<section|<details|회고 연재|연표 보기|처음부터 읽기|예정|준비 중/);
  });

  it('연재가 있으면 카드를 감싸는 요소는 하나다', async () => {
    const html = await renderInsightsPage(createFixtureCatalog());

    expect(count(html, 'data-slot="insight-series-list"')).toBe(1);
  });

  it('실제 목록에는 모두의창업 연재 카드가 있다', () => {
    const html = renderToStaticMarkup(InsightsPage());

    expect(html).toContain('모두의창업 도전기');
    expect(html).toContain('href="/insights/modu-startup-journey-1"');
    expect(count(html, 'data-slot="insight-series-list"')).toBe(1);
    expect(count(html, 'href="/insights/')).toBeGreaterThanOrEqual(17);
  });
});

const renderProjectPage = (catalog: FixtureCatalog, slug: string) =>
  renderWithCatalog(catalog, async () =>
    (await import('@/app/(public)/projects/[slug]/page')).default({ params: Promise.resolve({ slug }) })
  );

const RETROSPECTIVES_SECTION = /<section[^>]*aria-labelledby="project-retrospectives-title"[\s\S]*?<\/section>/;

/** 사이드바의 첫 카드 제목이다. 본문 열이 끝난 자리를 가리킨다. */
const SIDEBAR_START = '>기술</h4>';

describe('작업물 상세 페이지 조합', () => {
  it('구조화 상세의 본문 열 끝에 그 작업물의 회고만 그린다', async () => {
    const html = await renderProjectPage(createFixtureCatalog(), 'fixture-project-a');
    const section = html.match(RETROSPECTIVES_SECTION)?.[0] ?? '';

    expect(count(html, '이 프로젝트의 회고')).toBe(1);
    expect(html.indexOf('이 프로젝트의 회고')).toBeGreaterThan(html.indexOf('관련 인사이트'));
    expect(html.indexOf('이 프로젝트의 회고')).toBeLessThan(html.indexOf(SIDEBAR_START));
    expect(section.match(/href="\/insights\/[^"]+"/g)).toEqual([
      'href="/insights/fixture-retro-1"',
      'href="/insights/fixture-retro-2"',
      'href="/insights/fixture-retro-3"'
    ]);
  });

  it('사이드바와 관련 인사이트에는 회고형이 없고 사례형은 그대로 있다', async () => {
    const html = await renderProjectPage(createFixtureCatalog(), 'fixture-project-a');
    const outsideSection = html.replace(RETROSPECTIVES_SECTION, '');

    expect(outsideSection.length).toBeLessThan(html.length);
    expect(outsideSection).not.toContain('fixture-retro-');
    expect(count(outsideSection, 'href="/insights/fixture-case-insight"')).toBe(2);
  });

  it('예전 Markdown 상세에서도 본문 열 끝에 그린다', async () => {
    const html = await renderProjectPage(createFixtureCatalog(), 'fixture-project-b');
    const section = html.match(RETROSPECTIVES_SECTION)?.[0] ?? '';

    expect(count(html, '이 프로젝트의 회고')).toBe(1);
    expect(html.indexOf('이 프로젝트의 회고')).toBeGreaterThan(html.indexOf('예전 Markdown 상세로 그리는'));
    expect(html.indexOf('이 프로젝트의 회고')).toBeLessThan(html.indexOf(SIDEBAR_START));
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

    expect(html).toContain(SIDEBAR_START);
    expect(html).not.toContain('이 프로젝트의 회고');
    expect(html).not.toContain('project-retrospectives-title');
    expect(html).not.toContain('fixture-retro-');
  });

  it('회고가 연결되지 않은 하네스 작업물에는 회고 영역이 없다', async () => {
    const html = renderToStaticMarkup(
      await FeatureDetailPage({ params: Promise.resolve({ slug: 'codi-harness-dx-platform' }) })
    );

    expect(html).toContain(SIDEBAR_START);
    expect(html).not.toContain('이 프로젝트의 회고');
    expect(html).not.toContain('project-retrospectives-title');
  });
});

const renderInsightDetailPage = (catalog: FixtureCatalog, slug: string) =>
  renderWithCatalog(catalog, async () =>
    (await import('@/app/(public)/insights/[slug]/page')).default({ params: Promise.resolve({ slug }) })
  );

const textOf = (html: string): string =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const RETROSPECTIVE_BADGE = />회고<\//g;

describe('회고 상세 페이지 조합', () => {
  it('머리에 회고 표시·n/N편·시기·쓴 날·연재·작업물을 보이고 읽는 시간을 유지한다', async () => {
    const html = await renderInsightDetailPage(createFixtureCatalog(), 'fixture-retro-3');
    const text = textOf(html);

    expect(html.match(RETROSPECTIVE_BADGE)).toHaveLength(1);
    expect(text).toContain('3/5편');
    expect(text).toContain('회고 대상 시기 2031.04 – 2031.05');
    expect(text).toContain('쓴 날 2031.06.20');
    expect(text).toContain('합성 연재 도전기');
    expect(text).toContain('3 min');
    expect(html).toMatch(/<a[^>]*href="\/projects\/fixture-project-a"[^>]*>작업물: 합성 작업물 가<\/a>/);
    expect(text).not.toMatch(/회고형|프로젝트 사례형|기술 탐구형/);
  });

  it('글 끝의 이동은 같은 연재의 이전 편·다음 편이고 이전글·다음글은 없다', async () => {
    const html = await renderInsightDetailPage(createFixtureCatalog(), 'fixture-retro-3');
    const navigation = html.match(/<nav[^>]*aria-label="합성 연재 도전기 연재 이동"[\s\S]*?<\/nav>/)?.[0] ?? '';

    expect(navigation.match(/href="[^"]+"/g)).toEqual([
      'href="/insights/fixture-retro-2"',
      'href="/insights/fixture-retro-4"'
    ]);
    expect(navigation).toContain('이전 편');
    expect(navigation).toContain('다음 편');
    expect(html).not.toMatch(/이전글|다음글/);
    expect(html.indexOf('Thanks for reading!')).toBeLessThan(html.indexOf(navigation));
  });

  it.each([
    ['첫 편', 'fixture-retro-1', '다음 편', '이전 편', '/insights/fixture-retro-2'],
    ['마지막 편', 'fixture-retro-5', '이전 편', '다음 편', '/insights/fixture-retro-4']
  ])('%s은 없는 방향을 생략한다', async (_label, slug, shown, hidden, target) => {
    const html = await renderInsightDetailPage(createFixtureCatalog(), slug);
    const navigation = html.match(/<nav[^>]*aria-label="합성 연재 도전기 연재 이동"[\s\S]*?<\/nav>/)?.[0] ?? '';

    expect(navigation.match(/href="[^"]+"/g)).toEqual([`href="${target}"`]);
    expect(navigation).toContain(shown);
    expect(navigation).not.toContain(hidden);
  });

  it('사이드바는 연결 작업물만 보이고 공부 기록 카드와 구조화 도식은 없다', async () => {
    const html = await renderInsightDetailPage(createFixtureCatalog(), 'fixture-retro-4');
    const sidebar = html.slice(html.indexOf('연관된 기록'));

    expect(html).toContain('연관된 기록');
    expect(sidebar).toContain('href="/projects/fixture-project-b"');
    expect(sidebar).toContain('합성 작업물 나');
    expect(html).not.toContain('공부 기록');
    expect(html).not.toMatch(/<svg[^>]*role="img"|data-insight-visual/);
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

    expect(textOf(html)).toContain('(2개의 게시물)');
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
    expect(textOf(tagged)).toContain('(7개의 게시물)');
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
