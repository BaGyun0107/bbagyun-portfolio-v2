import { createElement, type ComponentType } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { beforeAll, describe, expect, it } from 'vitest';

import { MarkdownViewer } from '@/components/ui/MarkdownViewer';
import {
  createFixtureCatalog,
  FIXTURE_LONG_TITLE,
  FIXTURE_SERIES_ID
} from '@/data/portfolio/__fixtures__/retrospective-fixtures';

type EpisodeSummary = {
  slug: string;
  title: string;
  episode: number;
  periodLabel: string;
  feature: { slug: string; title: string };
};

type SeriesOverview = {
  id: string;
  title: string;
  summary: string;
  episodeCount: number;
  firstEpisodeSlug: string;
  episodes: EpisodeSummary[];
};

const components: Record<string, ComponentType<never> | null> = {};

const loadComponent = async (relativePath: string, exportName: string) => {
  const moduleUrl = new URL(relativePath, import.meta.url);
  if (!existsSync(fileURLToPath(moduleUrl))) return;

  const loadedModule = (await import(/* @vite-ignore */ moduleUrl.href)) as Record<string, ComponentType<never>>;
  components[exportName] = loadedModule[exportName] ?? null;
};

beforeAll(async () => {
  await loadComponent('./InsightSeriesCard.tsx', 'InsightSeriesCard');
  await loadComponent('./RetrospectiveTimeline.tsx', 'RetrospectiveTimeline');
});

const render = <Props extends object>(exportName: string, props: Props): string => {
  const component = components[exportName] as ComponentType<Props> | null | undefined;
  expect(component, `${exportName} 컴포넌트가 아직 구현되지 않았습니다.`).toEqual(expect.any(Function));
  if (!component) return '';

  return renderToStaticMarkup(createElement(component, props));
};

/** 아직 없는 조회 함수가 TypeError가 아니라 단언으로 실패하도록 이름으로 꺼낸다. */
const callCatalogQuery = <Result,>(name: string, ...args: unknown[]): Result => {
  const query = (createFixtureCatalog() as Record<string, unknown>)[name];
  expect(query, `catalog의 ${name}가 아직 구현되지 않았습니다.`).toEqual(expect.any(Function));

  return (typeof query === 'function' ? query(...args) : undefined) as Result;
};

const getFixtureSeries = (): SeriesOverview =>
  callCatalogQuery<SeriesOverview[] | undefined>('getInsightSeriesOverviews')?.find(
    ({ id }) => id === FIXTURE_SERIES_ID
  ) ?? { id: FIXTURE_SERIES_ID, title: '', summary: '', episodeCount: 0, firstEpisodeSlug: '', episodes: [] };

const listItems = (html: string): string[] => html.match(/<li[\s\S]*?<\/li>/g) ?? [];

const openingTags = (html: string, tagName: string): string[] =>
  html.match(new RegExp(`<${tagName}(\\s[^>]*)?>`, 'g')) ?? [];

/** 새 조작 요소가 네이티브 링크와 details/summary뿐이고 포커스 순서를 건드리지 않는지 본다. */
const expectNativeControlsOnly = (html: string) => {
  expect(html).not.toMatch(/<button|<input|<select|<textarea|role="button"|tabindex|onclick/i);
};

describe('연재 카드', () => {
  it('제목으로 이름 붙은 section이 머리 문구·제목·소개·편 수를 글자로 보인다', () => {
    const html = render('InsightSeriesCard', { series: getFixtureSeries() });
    const section = openingTags(html, 'section')[0] ?? '';
    const headingId = section.match(/aria-labelledby="([^"]+)"/)?.[1];

    expect(openingTags(html, 'section')).toHaveLength(1);
    expect(headingId).toBeTruthy();
    expect(html).toMatch(new RegExp(`<h2[^>]*id="${headingId}"[^>]*>합성 연재 도전기</h2>`));
    expect(html).toContain('회고 연재');
    expect(html).toContain('합성 작업물 두 개에 걸친 다섯 편의 시험용 회고입니다.');
    expect(html).toContain('총 5편');
  });

  it('처음부터 읽기는 연재 제목이 들어간 이름으로 가장 앞 편을 가리킨다', () => {
    const html = render('InsightSeriesCard', { series: getFixtureSeries() });
    const link = openingTags(html, 'a').find((tag) => tag.includes('처음부터 읽기')) ?? '';

    expect(link).toContain('href="/insights/fixture-retro-1"');
    expect(link).toContain('aria-label="합성 연재 도전기 처음부터 읽기"');
    expect(html).toMatch(/<a[^>]*>[^<]*처음부터 읽기/);
  });

  it('연표는 닫힌 details 안에 있고 summary가 연표 보기다', () => {
    const html = render('InsightSeriesCard', { series: getFixtureSeries() });
    const details = html.match(/<details[\s\S]*<\/details>/)?.[0] ?? '';

    expect(openingTags(html, 'details')).toHaveLength(1);
    expect(openingTags(html, 'details')[0]).not.toMatch(/\sopen/);
    expect(details).toMatch(/<summary[^>]*>[\s\S]*연표 보기[\s\S]*<\/summary>/);
    expect(listItems(details)).toHaveLength(5);
    expect(html.indexOf('처음부터 읽기')).toBeLessThan(html.indexOf('<details'));
  });

  it('조작 요소는 네이티브 링크와 details뿐이다', () => {
    const html = render('InsightSeriesCard', { series: getFixtureSeries() });

    expectNativeControlsOnly(html);
    expect(openingTags(html, 'a')).toHaveLength(6);
  });
});

describe('회고 연표', () => {
  it('편 번호 오름차순 ol에 편 번호·제목 링크·시기·작업물을 글자로 보인다', () => {
    const { episodes } = getFixtureSeries();
    const html = render('RetrospectiveTimeline', { episodes, showFeature: true });
    const items = listItems(html);

    expect(openingTags(html, 'ol')).toHaveLength(1);
    expect(items).toHaveLength(5);
    expect(items.map((item) => item.match(/(\d+)편/)?.[1])).toEqual(['1', '2', '3', '4', '5']);
    expect(items[0]).toContain('href="/insights/fixture-retro-1"');
    expect(items[0]).toContain('합성 1편: 시작한 달');
    expect(items[0]).toContain('2031.01 – 2031.02');
    expect(items[0]).toContain('작업물: 합성 작업물 가');
    expect(items[1]).toContain('2031.03');
    expect(items[3]).toContain('href="/insights/fixture-retro-4"');
    expect(items[3]).toContain('작업물: 합성 작업물 나');
  });

  it('showFeature가 없으면 작업물을 되풀이하지 않는다', () => {
    const html = render('RetrospectiveTimeline', { episodes: getFixtureSeries().episodes });

    expect(listItems(html)).toHaveLength(5);
    expect(html).not.toContain('작업물:');
  });

  it('띄어쓰기 없는 긴 제목이 줄바꿈되도록 제목 링크와 감싸는 항목이 줄어들 수 있다', () => {
    const html = render('RetrospectiveTimeline', { episodes: getFixtureSeries().episodes, showFeature: true });
    const longTitleItem = listItems(html).find((item) => item.includes(FIXTURE_LONG_TITLE)) ?? '';
    const titleLink = openingTags(longTitleItem, 'a')[0] ?? '';

    expect(longTitleItem).toContain(FIXTURE_LONG_TITLE);
    expect(titleLink).toContain('[overflow-wrap:anywhere]');
    expect(longTitleItem).toMatch(/<div class="[^"]*min-w-0/);
    expect(html).not.toMatch(/whitespace-nowrap[^"]*"[^>]*>[^<]*띄어쓰기없이/);
  });

  it('조작 요소는 네이티브 링크뿐이다', () => {
    const html = render('RetrospectiveTimeline', { episodes: getFixtureSeries().episodes, showFeature: true });

    expectNativeControlsOnly(html);
    expect(openingTags(html, 'a')).toHaveLength(5);
  });
});

type FeatureRetrospectiveGroup = {
  series: { id: string; title: string; summary: string };
  episodes: EpisodeSummary[];
};

const getFeatureGroups = (featureSlug: string): FeatureRetrospectiveGroup[] =>
  callCatalogQuery<FeatureRetrospectiveGroup[] | undefined>('getFeatureRetrospectives', featureSlug) ?? [];

describe('작업물 상세의 회고 영역', () => {
  beforeAll(async () => {
    await loadComponent('../projects/ProjectRetrospectives.tsx', 'ProjectRetrospectives');
  });

  it('제목 이 프로젝트의 회고로 이름 붙은 section에 연재 제목과 그 작업물의 편만 보인다', () => {
    const html = render('ProjectRetrospectives', { groups: getFeatureGroups('fixture-project-a') });
    const section = openingTags(html, 'section')[0] ?? '';
    const headingId = section.match(/aria-labelledby="([^"]+)"/)?.[1];
    const items = listItems(html);

    expect(openingTags(html, 'section')).toHaveLength(1);
    expect(headingId).toBeTruthy();
    expect(html).toMatch(new RegExp(`<h2[^>]*id="${headingId}"[^>]*>이 프로젝트의 회고</h2>`));
    expect(html).toMatch(/<h3[^>]*>합성 연재 도전기<\/h3>/);
    expect(items.map((item) => item.match(/href="([^"]+)"/)?.[1])).toEqual([
      '/insights/fixture-retro-1',
      '/insights/fixture-retro-2',
      '/insights/fixture-retro-3'
    ]);
    expect(items.map((item) => item.match(/(\d+)편/)?.[1])).toEqual(['1', '2', '3']);
    expect(items[1]).toContain('2031.03');
    expect(html).not.toContain('fixture-retro-4');
    expect(html).not.toContain('작업물:');
  });

  it('다른 작업물에는 같은 연재의 나머지 편만 보인다', () => {
    const html = render('ProjectRetrospectives', { groups: getFeatureGroups('fixture-project-b') });

    expect(listItems(html).map((item) => item.match(/href="([^"]+)"/)?.[1])).toEqual([
      '/insights/fixture-retro-4',
      '/insights/fixture-retro-5'
    ]);
  });

  it('연결된 편이 없으면 아무것도 그리지 않는다', () => {
    expect(render('ProjectRetrospectives', { groups: [] })).toBe('');
  });

  it('조작 요소는 네이티브 링크뿐이다', () => {
    const html = render('ProjectRetrospectives', { groups: getFeatureGroups('fixture-project-a') });

    expectNativeControlsOnly(html);
    expect(openingTags(html, 'a')).toHaveLength(3);
  });
});

type RetrospectiveContext = {
  series: { id: string; title: string; summary: string };
  episode: number;
  episodeCount: number;
  periodLabel: string;
  feature: { slug: string; title: string };
};

type EpisodeNavigation = { slug: string; title: string; episode?: number } | null;

const EMPTY_CONTEXT: RetrospectiveContext = {
  series: { id: '', title: '', summary: '' },
  episode: 0,
  episodeCount: 0,
  periodLabel: '',
  feature: { slug: '', title: '' }
};

const getContext = (slug: string): RetrospectiveContext =>
  callCatalogQuery<RetrospectiveContext | null | undefined>('getRetrospectiveContext', slug) ?? EMPTY_CONTEXT;

/** 태그를 걷어 낸 글자만 본다. 표시 문구가 여러 요소로 나뉘어도 읽히는 순서대로 이어진다. */
const textOf = (html: string): string =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

describe('회고 글의 머리 정보', () => {
  beforeAll(async () => {
    await loadComponent('./RetrospectiveHeader.tsx', 'RetrospectiveHeader');
  });

  const renderHeader = (slug: string, date: string, readTime: string) =>
    render('RetrospectiveHeader', { context: getContext(slug), date, readTime });

  it('회고 표시·n/N편·회고 대상 시기·쓴 날·읽는 시간을 글자로 보인다', () => {
    const html = renderHeader('fixture-retro-2', '2031-06-05T00:00:00.000Z', '5 min');
    const text = textOf(html);

    expect(html).toMatch(/>회고<\//);
    expect(text).toContain('2/5편');
    expect(text).toContain('회고 대상 시기 2031.03');
    expect(text).toContain('쓴 날 2031.06.05');
    expect(text).toContain('5 min');
    expect(text.indexOf('회고')).toBeLessThan(text.indexOf('2/5편'));
    expect(text.indexOf('2/5편')).toBeLessThan(text.indexOf('회고 대상 시기'));
    expect(text.indexOf('회고 대상 시기')).toBeLessThan(text.indexOf('쓴 날'));
    expect(text).not.toContain('회고형');
  });

  it('여러 달 시기는 양쪽 연월로 쓴다', () => {
    expect(textOf(renderHeader('fixture-retro-3', '2031-06-20T00:00:00.000Z', '3 min'))).toContain(
      '회고 대상 시기 2031.04 – 2031.05'
    );
  });

  it('연재 제목과 연결 작업물 링크를 보인다', () => {
    const html = renderHeader('fixture-retro-4', '2031-07-01T00:00:00.000Z', '6 min');
    const links = openingTags(html, 'a');

    expect(textOf(html)).toContain('합성 연재 도전기');
    expect(links).toHaveLength(1);
    expect(links[0]).toContain('href="/projects/fixture-project-b"');
    expect(html).toMatch(/<a[^>]*>작업물: 합성 작업물 나<\/a>/);
    expectNativeControlsOnly(html);
  });
});

describe('연재 안 이전·다음 이동', () => {
  beforeAll(async () => {
    await loadComponent('./SeriesEpisodeNavigation.tsx', 'SeriesEpisodeNavigation');
  });

  const renderNavigation = (prev: EpisodeNavigation, next: EpisodeNavigation) =>
    render('SeriesEpisodeNavigation', { seriesTitle: '합성 연재 도전기', prev, next });

  const second = { slug: 'fixture-retro-2', title: '합성 2편: 한 달의 기록', episode: 2 };
  const fourth = { slug: 'fixture-retro-4', title: '합성 4편: 두 번째 작업물로', episode: 4 };

  it('가운데 편은 이름 붙은 nav 안에 이전 편과 다음 편 링크를 편 번호·제목이 들어간 이름으로 보인다', () => {
    const html = renderNavigation(second, fourth);
    const links = openingTags(html, 'a');

    expect(openingTags(html, 'nav')).toEqual([expect.stringContaining('aria-label="합성 연재 도전기 연재 이동"')]);
    expect(links).toHaveLength(2);
    expect(links[0]).toContain('href="/insights/fixture-retro-2"');
    expect(links[0]).toContain('aria-label="이전 편: 2편 합성 2편: 한 달의 기록"');
    expect(links[1]).toContain('href="/insights/fixture-retro-4"');
    expect(links[1]).toContain('aria-label="다음 편: 4편 합성 4편: 두 번째 작업물로"');
    expect(textOf(html)).toMatch(/이전 편.*합성 2편: 한 달의 기록.*다음 편.*합성 4편: 두 번째 작업물로/);
    expect(html).not.toMatch(/이전글|다음글/);
    expectNativeControlsOnly(html);
  });

  it.each([
    ['첫 편', null, second, '다음 편', '이전 편'],
    ['마지막 편', fourth, null, '이전 편', '다음 편']
  ])('%s은 없는 방향의 링크와 자리 채움 요소를 만들지 않는다', (_label, prev, next, shown, hidden) => {
    const html = renderNavigation(prev, next);
    const navChildren = html.replace(/^<nav[^>]*>/, '').replace(/<\/nav>$/, '');

    expect(openingTags(html, 'a')).toHaveLength(1);
    expect(html).toContain(shown);
    expect(html).not.toContain(hidden);
    expect(navChildren).toMatch(/^<a[\s\S]*<\/a>$/);
    expect(navChildren).not.toMatch(/<(div|span)[^>]*><\/\1>/);
  });

  it('앞·뒤 편이 모두 없으면 아무것도 그리지 않는다', () => {
    expect(renderNavigation(null, null)).toBe('');
  });

  it('긴 제목이 줄바꿈되도록 링크가 줄어들 수 있다', () => {
    const html = renderNavigation({ slug: 'fixture-retro-3', title: FIXTURE_LONG_TITLE, episode: 3 }, null);

    expect(openingTags(html, 'a')[0]).toContain('min-w-0');
    expect(html).toMatch(/\[overflow-wrap:anywhere\][^>]*>[^<]*띄어쓰기없이/);
  });
});

describe('회고 본문 이미지', () => {
  it('기존 Markdown 표시가 대체 텍스트를 그림 설명으로 함께 보인다', () => {
    const insight = createFixtureCatalog().getInsightBySlug('fixture-retro-4');
    const html = renderToStaticMarkup(createElement(MarkdownViewer, { content: insight?.content ?? '' }));
    const figures = html.match(/<figure[\s\S]*?<\/figure>/g) ?? [];

    expect(figures).toHaveLength(2);
    expect(figures[0]).toMatch(/<img[^>]*src="\/retrospectives\/fixture-project-b\/fixture-user-flow\.png"/);
    expect(figures[0]).toMatch(/<img[^>]*alt="합성 사용자 흐름"/);
    expect(figures[0]).toMatch(/<figcaption[^>]*>합성 사용자 흐름<\/figcaption>/);
    expect(figures[1]).toMatch(/<img[^>]*alt="합성 회의 보드"/);
    expect(figures[1]).toMatch(/<figcaption[^>]*>합성 회의 보드<\/figcaption>/);
  });
});
