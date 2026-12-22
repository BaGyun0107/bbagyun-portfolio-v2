import { renderToStaticMarkup } from 'react-dom/server';

import { describe, expect, it } from 'vitest';

import { ProjectRetrospectives } from '@/components/projects/ProjectRetrospectives';
import { MarkdownViewer } from '@/components/ui/MarkdownViewer';
import {
  createFixtureCatalog,
  FIXTURE_LONG_TITLE,
  FIXTURE_SERIES_ID
} from '@/data/portfolio/__fixtures__/retrospective-fixtures';

import { InsightSeriesSection } from './InsightSeriesSection';

const catalog = createFixtureCatalog();

const getFixtureSeries = () => {
  const series = catalog.getInsightSeriesOverviews().find(({ id }) => id === FIXTURE_SERIES_ID);
  if (!series) throw new Error('합성 연재를 찾을 수 없습니다.');

  return series;
};

const listItems = (html: string): string[] => html.match(/<li[\s\S]*?<\/li>/g) ?? [];

const openingTags = (html: string, tagName: string): string[] =>
  html.match(new RegExp(`<${tagName}(\\s[^>]*)?>`, 'g')) ?? [];

/** 태그를 걷어 낸 글자만 본다. 표시 문구가 여러 요소로 나뉘어도 읽히는 순서대로 이어진다. */
const textOf = (html: string): string =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

/** 조작 요소가 네이티브 링크뿐이고 포커스 순서를 건드리지 않는지 본다. */
const expectNativeLinksOnly = (html: string) => {
  expect(html).not.toMatch(/<button|<input|<select|<textarea|<summary|role="button"|tabindex|onclick/i);
};

describe('회고 연재 목록', () => {
  const html = renderToStaticMarkup(<InsightSeriesSection series={getFixtureSeries()} />);

  it('제목으로 이름 붙은 section이 연재 제목과 소개를 보인다', () => {
    const headingId = openingTags(html, 'section')[0]?.match(/aria-labelledby="([^"]+)"/)?.[1];

    expect(openingTags(html, 'section')).toHaveLength(1);
    expect(html).toMatch(new RegExp(`<h2[^>]*id="${headingId}"[^>]*>합성 연재 도전기</h2>`));
    expect(html).toContain('합성 작업물 두 개에 걸친 다섯 편의 시험용 회고입니다.');
  });

  it('처음부터 읽기는 연재 제목이 들어간 이름으로 가장 앞 편을 가리킨다', () => {
    const link = openingTags(html, 'a').find((tag) => tag.includes('처음부터 읽기')) ?? '';

    expect(link).toContain('href="/insights/fixture-retro-1"');
    expect(link).toContain('aria-label="합성 연재 도전기 처음부터 읽기"');
  });

  it('편 번호 오름차순으로 제목·시기·작업물·읽는 시간을 글자로 보인다', () => {
    const items = listItems(html);

    expect(items.map((item) => item.match(/href="([^"]+)"/)?.[1])).toEqual(
      [1, 2, 3, 4, 5].map((episode) => `/insights/fixture-retro-${episode}`)
    );
    expect(textOf(items[0])).toBe('1편 합성 1편: 시작한 달 회고 대상 시기 2031년 1월 – 2월 · 합성 작업물 가 · 4분');
    expect(textOf(items[3])).toContain('회고 대상 시기 2031년 6월 · 합성 작업물 나 · 6분');
  });

  it('기간을 글자로만 보이고 그래프를 그리지 않는다', () => {
    expect(html).not.toMatch(/<svg|<canvas|<meter|<progress|role="img"/);
  });

  it('작업물마다 이어지는 편의 범위와 링크를 보인다', () => {
    const legend = html.slice(html.lastIndexOf('</ol>'));

    expect(textOf(legend)).toBe('합성 작업물 가 1~3편 · 합성 작업물 나 4~5편');
    expect(legend).toContain('href="/projects/fixture-project-a"');
    expect(legend).toContain('href="/projects/fixture-project-b"');
  });

  it('띄어쓰기 없는 긴 제목도 줄바꿈되고 조작 요소는 네이티브 링크뿐이다', () => {
    expect(html).toMatch(new RegExp(`\\[overflow-wrap:anywhere\\][^>]*>${FIXTURE_LONG_TITLE.slice(0, 8)}`));
    expectNativeLinksOnly(html);
  });
});

describe('작업물 상세의 회고 영역', () => {
  const renderGroups = (slug: string) =>
    renderToStaticMarkup(<ProjectRetrospectives groups={catalog.getFeatureRetrospectives(slug)} />);

  it('제목 이 작업의 회고로 이름 붙은 section에 연재 제목과 그 작업물의 편만 보인다', () => {
    const html = renderGroups('fixture-project-a');
    const headingId = openingTags(html, 'section')[0]?.match(/aria-labelledby="([^"]+)"/)?.[1];
    const items = listItems(html);

    expect(openingTags(html, 'section')).toHaveLength(1);
    expect(html).toMatch(new RegExp(`<h2[^>]*id="${headingId}"[^>]*>이 작업의 회고</h2>`));
    expect(html).toMatch(/<h3[^>]*>합성 연재 도전기<\/h3>/);
    expect(items.map((item) => item.match(/href="([^"]+)"/)?.[1])).toEqual([
      '/insights/fixture-retro-1',
      '/insights/fixture-retro-2',
      '/insights/fixture-retro-3'
    ]);
    expect(textOf(items[1])).toContain('회고 대상 시기 2031년 3월');
    expect(html).not.toContain('fixture-retro-4');
  });

  it('다른 작업물에는 같은 연재의 나머지 편만 보인다', () => {
    expect(listItems(renderGroups('fixture-project-b')).map((item) => item.match(/href="([^"]+)"/)?.[1])).toEqual([
      '/insights/fixture-retro-4',
      '/insights/fixture-retro-5'
    ]);
  });

  it('연결된 편이 없으면 아무것도 그리지 않는다', () => {
    expect(renderToStaticMarkup(<ProjectRetrospectives groups={[]} />)).toBe('');
  });

  it('연재 전체로 가는 링크가 있고 조작 요소는 네이티브 링크뿐이다', () => {
    const html = renderGroups('fixture-project-a');

    expect(openingTags(html, 'a').at(-1)).toContain('href="/insights#series"');
    expect(openingTags(html, 'a')).toHaveLength(4);
    expectNativeLinksOnly(html);
  });
});

describe('회고 본문 이미지', () => {
  it('대체 텍스트를 그림 설명으로 함께 보인다', () => {
    const insight = catalog.getInsightBySlug('fixture-retro-4');
    const html = renderToStaticMarkup(<MarkdownViewer content={insight?.content ?? ''} />);
    const figures = html.match(/<figure[\s\S]*?<\/figure>/g) ?? [];

    expect(figures).toHaveLength(2);
    expect(figures[0]).toMatch(/<img[^>]*src="\/retrospectives\/fixture-project-b\/fixture-user-flow\.png"/);
    expect(figures[0]).toMatch(/<img[^>]*alt="합성 사용자 흐름"/);
    expect(figures[0]).toMatch(/<figcaption[^>]*>합성 사용자 흐름<\/figcaption>/);
    expect(figures[1]).toMatch(/<img[^>]*alt="합성 회의 보드"/);
    expect(figures[1]).toMatch(/<figcaption[^>]*>합성 회의 보드<\/figcaption>/);
  });
});
