import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { describe, expect, it, vi } from 'vitest';

import InsightsPage from '@/app/(public)/insights/page';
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

  it('실제 데이터로 그린 목록에는 연재 카드가 없다', () => {
    const html = renderToStaticMarkup(InsightsPage());

    expect(html).not.toMatch(/회고 연재|연표 보기|처음부터 읽기|<details|data-slot="insight-series-list"/);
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

  it('실제 작업물 상세에는 회고 영역이 없다', async () => {
    const html = renderToStaticMarkup(
      await FeatureDetailPage({ params: Promise.resolve({ slug: 'codi-harness-dx-platform' }) })
    );

    expect(html).toContain(SIDEBAR_START);
    expect(html).not.toContain('이 프로젝트의 회고');
    expect(html).not.toContain('project-retrospectives-title');
  });
});
