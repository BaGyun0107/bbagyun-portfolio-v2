import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { describe, expect, it, vi } from 'vitest';

import InsightsPage from '@/app/(public)/insights/page';
import { createFixtureCatalog, FIXTURE_FEATURES } from '@/data/portfolio/__fixtures__/retrospective-fixtures';

type FixtureCatalog = ReturnType<typeof createFixtureCatalog>;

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
      getFeatureDetailBySlug: () => null,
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
