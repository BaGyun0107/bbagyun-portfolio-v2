import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { beforeAll, describe, expect, it, vi } from 'vitest';

import { MarkdownViewer } from '@/components/ui/MarkdownViewer';

import {
  createFixtureCatalog,
  FIXTURE_FEATURES,
  FIXTURE_IMAGE_SOURCES,
  FIXTURE_LONG_TITLE,
  FIXTURE_RETROSPECTIVE_INSIGHTS,
  FIXTURE_RETROSPECTIVES,
  FIXTURE_SERIES,
  FIXTURE_SERIES_ID,
  FIXTURE_TECHNICAL_INSIGHTS
} from './__fixtures__/retrospective-fixtures';
import * as labels from './insight-editorial-labels';

import * as portfolio from './index';

import type { InsightDto } from './index';

type SeedModule = {
  REAL_INSIGHT_SERIES: unknown[];
  REAL_RETROSPECTIVES: unknown[];
};

type RetrospectiveCandidate = Record<string, unknown> & { slug: string };

type SeriesCandidate = { id?: unknown; title?: unknown; summary?: unknown };

type ValidationInput = {
  retrospectives: readonly RetrospectiveCandidate[];
  series: readonly SeriesCandidate[];
  featureSlugs: ReadonlySet<string>;
  takenInsightSlugs: ReadonlySet<string>;
  imageFileExists?: (src: string) => boolean;
};

type RetrospectiveModule = {
  validateRetrospectiveSet: (input: ValidationInput) => string[];
  formatRetrospectivePeriod: (period: { start: string; end: string }) => string;
};

const REAL_TECHNICAL_SLUGS = [
  'config-driven-architecture-react',
  'context-api-encapsulation-and-router-level-isolation',
  'json-outbox-pattern-for-settlement',
  'socketio-realtime-architecture-and-reliability',
  'jenkins-retirement-and-github-actions-migration',
  'codi-harness-dx-platform-design',
  'vercel-team-plan-bypass-and-serverless-cost-analysis',
  'infisical-centralized-secrets-and-spof-defense',
  'cloudflare-tunnel-zero-trust-cicd-and-troubleshooting',
  'ai-vibe-coding',
  'nestjs-middleware-vs-guard-tradeoff',
  'nextjs-nestjs-domain-separation-and-bff',
  'https-and-plaintext-password-transmission',
  'logging-decoupling-and-buffering-in-external-api-systems',
  'optimizing-770k-text-search-in-rdbms',
  'spa-api-key-exposure-and-bff-architecture',
  'sso-authentication-and-soft-fk'
];

const REAL_ALIAS_SLUG = 'enterprise-bff-architecture-and-cors';

const REAL_TOP_TAG_COUNTS = [
  ['Architecture', 7],
  ['Backend', 7],
  ['DevOps', 5],
  ['GitHub Actions', 4],
  ['Security', 4],
  ['Authentication', 4]
];

const loadOptionalModule = async <T>(relativePath: string): Promise<T | null> => {
  const moduleUrl = new URL(relativePath, import.meta.url);
  if (!existsSync(fileURLToPath(moduleUrl))) return null;

  return (await import(/* @vite-ignore */ moduleUrl.href)) as T;
};

const SOURCE_ROOT = fileURLToPath(new URL('../../', import.meta.url));
const PUBLIC_ROOT = fileURLToPath(new URL('../../../public', import.meta.url));

const listProductionSources = (directory: string): string[] =>
  readdirSync(directory).flatMap((entry) => {
    const path = join(directory, entry);
    if (statSync(path).isDirectory()) return entry === '__fixtures__' ? [] : listProductionSources(path);
    if (!/\.tsx?$/.test(entry) || /\.test\.tsx?$/.test(entry)) return [];
    return [path];
  });

let seedModule: SeedModule | null = null;
let retrospectiveModule: RetrospectiveModule | null = null;

beforeAll(async () => {
  seedModule = await loadOptionalModule<SeedModule>('./retrospectives.ts');
  retrospectiveModule = await loadOptionalModule<RetrospectiveModule>('./insight-retrospective.ts');
});

const fixtureFeatureSlugs = new Set(FIXTURE_FEATURES.map(({ slug }) => slug));
const fixtureTechnicalSlugs = new Set(FIXTURE_TECHNICAL_INSIGHTS.map(({ slug }) => slug));

const validate = (overrides: Partial<ValidationInput> = {}): string[] => {
  const validator = retrospectiveModule?.validateRetrospectiveSet;
  expect(validator, '회고 집합 검사 함수가 아직 구현되지 않았습니다.').toEqual(expect.any(Function));
  if (!validator) return ['validator-missing'];

  return validator({
    retrospectives: FIXTURE_RETROSPECTIVES,
    series: FIXTURE_SERIES,
    featureSlugs: fixtureFeatureSlugs,
    takenInsightSlugs: fixtureTechnicalSlugs,
    ...overrides
  });
};

/** 통과하는 고정 회고에서 한 편만 바꾼 집합을 만든다. */
const withChangedEpisode = (
  slug: string,
  change: (retrospective: (typeof FIXTURE_RETROSPECTIVES)[number]) => RetrospectiveCandidate
): RetrospectiveCandidate[] =>
  FIXTURE_RETROSPECTIVES.map((retrospective) => (retrospective.slug === slug ? change(retrospective) : retrospective));

const withChangedMetadata = (slug: string, metadata: Record<string, unknown>): RetrospectiveCandidate[] =>
  withChangedEpisode(slug, (retrospective) => ({
    ...retrospective,
    retrospective: { ...retrospective.retrospective, ...metadata }
  }));

/** 아직 없는 조회 함수가 타입 오류나 TypeError가 아니라 단언으로 실패하도록 이름으로 꺼낸다. */
const callCatalogQuery = <Result>(catalog: object, name: string, ...args: unknown[]): Result | undefined => {
  const query = (catalog as Record<string, unknown>)[name];
  expect(query, `catalog의 ${name}가 아직 구현되지 않았습니다.`).toEqual(expect.any(Function));

  return typeof query === 'function' ? (query(...args) as Result) : undefined;
};

describe('인사이트 세 유형 계약', () => {
  it('유형 label은 사례형·탐구형·회고형 정확히 세 개다', () => {
    expect(labels.INSIGHT_TYPE_LABELS).toEqual({
      'project-case': '프로젝트 사례형',
      'technical-exploration': '기술 탐구형',
      retrospective: '회고형'
    });
  });

  it('글 머리·보관함·태그의 짧은 표시는 회고다', () => {
    expect((labels as Record<string, unknown>).RETROSPECTIVE_BADGE_LABEL).toBe('회고');
  });

  it('공개 연재는 pickEat 1~5편과 다시장 6~11편을 순서대로 연결한다', () => {
    expect(seedModule?.REAL_INSIGHT_SERIES).toMatchObject([{ id: 'modu-startup-journey', title: '모두의창업 도전기' }]);
    expect(seedModule?.REAL_RETROSPECTIVES).toMatchObject(
      Array.from({ length: 11 }, (_, index) => ({
        slug: `modu-startup-journey-${index + 1}`,
        featureSlug: index < 5 ? 'pickeat' : 'dasijang',
        retrospective: { episode: index + 1, seriesId: 'modu-startup-journey' }
      }))
    );
  });

  it('운영 코드는 시험 고정 데이터를 import하지 않는다', () => {
    const offenders = listProductionSources(SOURCE_ROOT).filter((path) =>
      readFileSync(path, 'utf8').includes('__fixtures__')
    );

    expect(offenders).toEqual([]);
  });
});

describe('기존 인사이트 보존', () => {
  it('getAllInsights()는 기존 17편을 같은 순서로 돌려준다', () => {
    expect(portfolio.getAllInsights().map(({ slug }) => slug)).toEqual(REAL_TECHNICAL_SLUGS);
  });

  it('홈이 쓰는 갯수와 최근 세 편이 그대로다', () => {
    const insights = portfolio.getAllInsights();

    expect(insights).toHaveLength(17);
    expect(insights.slice(0, 3).map(({ slug }) => slug)).toEqual(REAL_TECHNICAL_SLUGS.slice(0, 3));
  });

  it('정적 경로는 기술 글과 회고 11편, 기존 별칭을 포함한다', () => {
    expect(portfolio.getInsightRouteSlugs()).toEqual([
      ...REAL_TECHNICAL_SLUGS,
      ...Array.from({ length: 11 }, (_, index) => `modu-startup-journey-${index + 1}`),
      REAL_ALIAS_SLUG
    ]);
  });

  it('보관함은 회고와 함께 2026년 기술 글을 기존 순서로 담는다', () => {
    const archive = portfolio.getInsightArchive();
    expect(archive).toHaveLength(1);
    expect(archive[0]?.year).toBe('2026');
    expect(archive[0]?.insights.filter(({ isRetrospective }) => !isRetrospective).map(({ slug }) => slug)).toEqual(
      REAL_TECHNICAL_SLUGS
    );
  });

  it('태그 수와 태그별 글이 그대로다', () => {
    const tags = portfolio.getInsightTags();

    expect(tags).toHaveLength(48);
    expect(
      tags
        .filter(({ tag }) => !['모두의창업', 'pickEat', '다시장'].includes(tag))
        .slice(0, 6)
        .map(({ tag, count }) => [tag, count])
    ).toEqual(REAL_TOP_TAG_COUNTS);
    expect(portfolio.getInsightsByTag('모두의창업')).toHaveLength(11);
    expect(portfolio.getInsightsByTag('pickEat')).toHaveLength(5);
    expect(portfolio.getInsightsByTag('다시장')).toHaveLength(6);
    expect(tags.reduce((total, { count }) => total + count, 0)).toBe(
      portfolio.getAllInsights().reduce((total, { tags: insightTags }) => total + insightTags.length, 0) + 22
    );
    expect(portfolio.getInsightsByTag('Authentication').map(({ slug }) => slug)).toEqual(
      REAL_TECHNICAL_SLUGS.filter((slug) => portfolio.getInsightBySlug(slug)?.tags.includes('Authentication'))
    );
  });

  it('이전·다음은 쓴 날 순서의 바로 옆 글을 가리킨다', () => {
    const insights = portfolio.getAllInsights();
    const toNavigation = (insight: InsightDto | undefined) =>
      insight ? { slug: insight.slug, title: insight.title } : null;

    REAL_TECHNICAL_SLUGS.forEach((slug, index) => {
      expect(portfolio.getInsightNavigation(slug), slug).toEqual({
        prev: toNavigation(insights[index + 1]),
        next: toNavigation(insights[index - 1])
      });
    });
    expect(portfolio.getInsightNavigation('missing-insight')).toEqual({ prev: null, next: null });
  });

  it('기존 17편의 DTO에는 회고 metadata 키가 없다', () => {
    expect(portfolio.getAllInsights().filter((insight) => 'retrospective' in insight)).toEqual([]);
  });

  it('실제 회고 집합은 검사를 통과한다', () => {
    expect(seedModule, '회고 seed 모듈이 아직 없습니다.').not.toBeNull();

    expect(
      validate({
        retrospectives: (seedModule?.REAL_RETROSPECTIVES ?? []) as RetrospectiveCandidate[],
        series: (seedModule?.REAL_INSIGHT_SERIES ?? []) as SeriesCandidate[],
        featureSlugs: new Set(portfolio.getAllFeatures().map(({ slug }) => slug)),
        takenInsightSlugs: new Set([...REAL_TECHNICAL_SLUGS, ...Object.keys(portfolio.INSIGHT_ALIASES)]),
        imageFileExists: (src) => existsSync(join(PUBLIC_ROOT, src))
      })
    ).toEqual([]);
  });
});

describe('고정 catalog의 기술 글 조회', () => {
  it('getAllInsights()는 회고형을 빼고 기술 글만 돌려준다', () => {
    const catalog = createFixtureCatalog();

    expect(catalog.getAllInsights().map(({ slug }) => slug)).toEqual([
      'fixture-case-insight',
      'fixture-exploration-insight',
      'fixture-legacy-insight'
    ]);
  });

  it('기술 글의 이전·다음은 사이에 쓰인 회고형을 건너뛴다', () => {
    const catalog = createFixtureCatalog();

    expect(catalog.getInsightNavigation('fixture-case-insight')).toEqual({
      prev: { slug: 'fixture-exploration-insight', title: '합성 탐구형 글' },
      next: null
    });
    expect(catalog.getInsightNavigation('fixture-exploration-insight')).toEqual({
      prev: { slug: 'fixture-legacy-insight', title: '합성 예전 글' },
      next: { slug: 'fixture-case-insight', title: '합성 사례형 글' }
    });
  });
});

describe('회고 집합 검사: 연결·연재·시기', () => {
  it('고정 회고 집합은 통과한다', () => {
    expect(validate()).toEqual([]);
  });

  it('편 번호가 쓴 날 순서와 달라도 통과한다', () => {
    const byEpisode = [...FIXTURE_RETROSPECTIVES].sort((a, b) => a.retrospective.episode - b.retrospective.episode);
    const byDate = [...FIXTURE_RETROSPECTIVES].sort((a, b) => a.date.getTime() - b.date.getTime());

    expect(byEpisode.map(({ slug }) => slug)).not.toEqual(byDate.map(({ slug }) => slug));
    expect(validate()).toEqual([]);
  });

  it('편이 없는 연재만 있어도 통과한다', () => {
    expect(validate({ retrospectives: [] })).toEqual([]);
  });

  it('duplicate-insight-slug: slug가 다른 회고와 겹친다', () => {
    expect(
      validate({
        retrospectives: withChangedEpisode('fixture-retro-2', (retrospective) => ({
          ...retrospective,
          slug: 'fixture-retro-1'
        }))
      })
    ).toEqual(['duplicate-insight-slug:fixture-retro-1']);
  });

  it('duplicate-insight-slug: slug가 기존 인사이트와 겹친다', () => {
    expect(
      validate({
        retrospectives: withChangedEpisode('fixture-retro-4', (retrospective) => ({
          ...retrospective,
          slug: 'fixture-case-insight'
        }))
      })
    ).toEqual(['duplicate-insight-slug:fixture-case-insight']);
  });

  it('duplicate-insight-slug: slug가 별칭과 겹친다', () => {
    expect(
      validate({
        retrospectives: withChangedEpisode('fixture-retro-4', (retrospective) => ({
          ...retrospective,
          slug: 'fixture-alias'
        })),
        takenInsightSlugs: new Set([...fixtureTechnicalSlugs, 'fixture-alias'])
      })
    ).toEqual(['duplicate-insight-slug:fixture-alias']);
  });

  it.each([[undefined], [''], [null]])('missing-feature-source: featureSlug가 %s', (featureSlug) => {
    expect(
      validate({
        retrospectives: withChangedEpisode('fixture-retro-1', (retrospective) => ({ ...retrospective, featureSlug }))
      })
    ).toEqual(['missing-feature-source:fixture-retro-1']);
  });

  it('unknown-feature-source: 데이터에 없는 작업물을 가리킨다', () => {
    expect(
      validate({
        retrospectives: withChangedEpisode('fixture-retro-1', (retrospective) => ({
          ...retrospective,
          featureSlug: 'fixture-project-missing'
        }))
      })
    ).toEqual(['unknown-feature-source:fixture-retro-1']);
  });

  it.each([
    ['conflicting-study-source', { studySlug: 'fixture-study' }],
    ['retrospective-has-editorial', { editorial: { type: 'technical-exploration', independentReason: '합성 이유' } }],
    [
      'retrospective-has-editorial',
      { editorial: { type: 'project-case', visualAssessment: { decision: 'not-needed', rationale: '합성' } } }
    ],
    ['retrospective-has-visual', { visual: { id: 'fixture-visual', variant: 'data-flow', nodes: [], edges: [] } }]
  ])('%s: 회고형이 가질 수 없는 필드가 섞여 들어온다', (code, forbidden) => {
    expect(
      validate({
        retrospectives: withChangedEpisode('fixture-retro-5', (retrospective) => ({ ...retrospective, ...forbidden }))
      })
    ).toEqual([`${code}:fixture-retro-5`]);
  });

  it('duplicate-series-id: 연재 id가 겹친다', () => {
    expect(validate({ series: [...FIXTURE_SERIES, { ...FIXTURE_SERIES[0], title: '겹친 합성 연재' }] })).toEqual([
      `duplicate-series-id:${FIXTURE_SERIES_ID}`
    ]);
  });

  it.each([
    ['title', 'series-missing-text:fixture-empty-series'],
    ['summary', 'series-missing-text:fixture-empty-series'],
    ['id', 'series-missing-text:#2']
  ])('series-missing-text: 연재의 %s가 비었다', (field, expected) => {
    expect(validate({ series: [FIXTURE_SERIES[0], { ...FIXTURE_SERIES[1], [field]: '  ' }] })).toEqual([expected]);
  });

  it('invalid-series-id: 연재 id가 영문 소문자·숫자·하이픈이 아니다', () => {
    expect(validate({ series: [FIXTURE_SERIES[0], { ...FIXTURE_SERIES[1], id: 'Fixture_Series' }] })).toEqual([
      'invalid-series-id:Fixture_Series'
    ]);
  });

  it.each([['fixture-series-missing'], [undefined]])('unknown-series: seriesId가 %s', (seriesId) => {
    expect(validate({ retrospectives: withChangedMetadata('fixture-retro-5', { seriesId }) })).toEqual([
      'unknown-series:fixture-retro-5'
    ]);
  });

  it.each([[0], [-1], [1.5], ['2'], [Number.NaN], [undefined]])('invalid-episode-number: 편 번호가 %s', (episode) => {
    expect(validate({ retrospectives: withChangedMetadata('fixture-retro-3', { episode }) })).toEqual([
      'invalid-episode-number:fixture-retro-3'
    ]);
  });

  it('series-episode-duplicate: 한 연재 안에서 편 번호가 겹친다', () => {
    expect(validate({ retrospectives: withChangedMetadata('fixture-retro-5', { episode: 4 }) })).toEqual([
      `series-episode-duplicate:${FIXTURE_SERIES_ID}`
    ]);
  });

  it.each([
    ['가운데 편이 빠진다', 'fixture-retro-3'],
    ['1편 없이 시작한다', 'fixture-retro-1']
  ])('series-episode-gap: %s', (_label, removedSlug) => {
    expect(validate({ retrospectives: FIXTURE_RETROSPECTIVES.filter(({ slug }) => slug !== removedSlug) })).toEqual([
      `series-episode-gap:${FIXTURE_SERIES_ID}`
    ]);
  });

  it.each([
    [{ start: '2031-13', end: '2031-13' }],
    [{ start: '2031-00', end: '2031-04' }],
    [{ start: '2031-4', end: '2031-05' }],
    [{ start: '2031.04', end: '2031.05' }],
    [{ start: '2031-04' }],
    [undefined]
  ])('invalid-period-format: 시기가 %j', (period) => {
    expect(validate({ retrospectives: withChangedMetadata('fixture-retro-3', { period }) })).toEqual([
      'invalid-period-format:fixture-retro-3'
    ]);
  });

  it('period-start-after-end: 시작이 끝보다 늦다', () => {
    expect(
      validate({
        retrospectives: withChangedMetadata('fixture-retro-3', { period: { start: '2031-05', end: '2031-04' } })
      })
    ).toEqual(['period-start-after-end:fixture-retro-3']);
  });

  it('period-end-after-written-date: 끝이 쓴 날의 연월보다 늦다', () => {
    expect(
      validate({
        retrospectives: withChangedMetadata('fixture-retro-3', { period: { start: '2031-04', end: '2031-07' } })
      })
    ).toEqual(['period-end-after-written-date:fixture-retro-3']);
  });

  it.each([
    ['잘못된 Date', new Date('fixture-not-a-date')],
    ['날짜로 읽을 수 없는 문자열', 'fixture-not-a-date'],
    // 문자열은 날짜로 읽혀도 DTO로 바꿀 때 `toISOString`이 없어 예외가 난다.
    ['날짜로 읽히는 문자열', '2031-08-01'],
    ['ISO 문자열', '2031-08-01T00:00:00.000Z'],
    ['빈 값', undefined],
    ['null', null],
    ['숫자', 20310801]
  ])('invalid-written-date: 쓴 날이 %s다', (_label, date) => {
    expect(
      validate({
        retrospectives: withChangedEpisode('fixture-retro-1', (retrospective) => ({ ...retrospective, date }))
      })
    ).toEqual(['invalid-written-date:fixture-retro-1']);
  });

  it('쓴 날이 잘못됐으면 시기 형식 오류와 함께 돌려준다', () => {
    expect(
      validate({
        retrospectives: withChangedEpisode('fixture-retro-1', (retrospective) => ({
          ...retrospective,
          date: new Date(Number.NaN),
          retrospective: { ...retrospective.retrospective, period: { start: '2031-13', end: '2031-13' } }
        }))
      })
    ).toEqual(['invalid-written-date:fixture-retro-1', 'invalid-period-format:fixture-retro-1']);
  });

  it('검사를 통과한 고정 회고는 DTO로 바꿀 때 쓴 날에서 실패하지 않는다', () => {
    expect(validate()).toEqual([]);
    expect(FIXTURE_RETROSPECTIVE_INSIGHTS.map(({ date }) => new Date(date).toISOString())).toEqual(
      FIXTURE_RETROSPECTIVES.map(({ date }) => date.toISOString())
    );
  });

  it('끝이 쓴 날과 같은 달이면 통과한다', () => {
    expect(
      validate({
        retrospectives: withChangedMetadata('fixture-retro-3', { period: { start: '2031-04', end: '2031-06' } })
      })
    ).toEqual([]);
  });

  it('여러 규칙을 어기면 오류를 모두 돌려준다', () => {
    expect(
      validate({
        retrospectives: withChangedEpisode('fixture-retro-5', (retrospective) => ({
          ...retrospective,
          featureSlug: 'fixture-project-missing',
          studySlug: 'fixture-study',
          retrospective: { ...retrospective.retrospective, period: { start: '2031-07', end: '2031-06' } }
        }))
      }).sort()
    ).toEqual([
      'conflicting-study-source:fixture-retro-5',
      'period-start-after-end:fixture-retro-5',
      'unknown-feature-source:fixture-retro-5'
    ]);
  });
});

describe('회고 대상 시기 표기', () => {
  it.each([
    [{ start: '2031-01', end: '2031-02' }, '2031.01 – 2031.02'],
    [{ start: '2030-11', end: '2031-02' }, '2030.11 – 2031.02'],
    [{ start: '2031-03', end: '2031-03' }, '2031.03']
  ])('%j는 %s로 쓴다', (period, expected) => {
    const format = retrospectiveModule?.formatRetrospectivePeriod;
    expect(format, '시기 표기 함수가 아직 구현되지 않았습니다.').toEqual(expect.any(Function));

    expect(format?.(period)).toBe(expected);
  });
});

type EpisodeSummary = {
  slug: string;
  title: string;
  episode: number;
  periodLabel: string;
  readTimeLabel: string;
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

const FIXTURE_FEATURE_A = { slug: 'fixture-project-a', title: '합성 작업물 가' };
const FIXTURE_FEATURE_B = { slug: 'fixture-project-b', title: '합성 작업물 나' };

const FIXTURE_EPISODES: EpisodeSummary[] = [
  {
    slug: 'fixture-retro-1',
    title: '합성 1편: 시작한 달',
    episode: 1,
    periodLabel: '2031.01 – 2031.02',
    readTimeLabel: '4분',
    feature: FIXTURE_FEATURE_A
  },
  {
    slug: 'fixture-retro-2',
    title: '합성 2편: 한 달의 기록',
    episode: 2,
    periodLabel: '2031.03',
    readTimeLabel: '5분',
    feature: FIXTURE_FEATURE_A
  },
  {
    slug: 'fixture-retro-3',
    title: FIXTURE_LONG_TITLE,
    episode: 3,
    periodLabel: '2031.04 – 2031.05',
    readTimeLabel: '3분',
    feature: FIXTURE_FEATURE_A
  },
  {
    slug: 'fixture-retro-4',
    title: '합성 4편: 두 번째 작업물로',
    episode: 4,
    periodLabel: '2031.06',
    readTimeLabel: '6분',
    feature: FIXTURE_FEATURE_B
  },
  {
    slug: 'fixture-retro-5',
    title: '합성 5편: 마지막 편',
    episode: 5,
    periodLabel: '2031.06 – 2031.07',
    readTimeLabel: '2분',
    feature: FIXTURE_FEATURE_B
  }
];

describe('연재 개요 조회', () => {
  it('편이 있는 연재만 편 수·첫 편·편 번호 순서의 연표와 함께 돌려준다', () => {
    expect(callCatalogQuery<SeriesOverview[]>(createFixtureCatalog(), 'getInsightSeriesOverviews')).toEqual([
      {
        id: FIXTURE_SERIES_ID,
        title: '합성 연재 도전기',
        summary: '합성 작업물 두 개에 걸친 다섯 편의 시험용 회고입니다.',
        episodeCount: 5,
        firstEpisodeSlug: 'fixture-retro-1',
        episodes: FIXTURE_EPISODES
      }
    ]);
  });

  it('연재 순서는 연재 배열 순서를 따른다', () => {
    const secondSeries = { id: 'fixture-second-series', title: '두 번째 합성 연재', summary: '합성 소개입니다.' };
    const movedEpisode = FIXTURE_RETROSPECTIVE_INSIGHTS.map((insight) =>
      insight.slug === 'fixture-retro-5'
        ? { ...insight, retrospective: { ...insight.retrospective!, seriesId: secondSeries.id, episode: 1 } }
        : insight
    );
    const catalog = createFixtureCatalog({ series: [secondSeries, ...FIXTURE_SERIES], retrospectives: movedEpisode });

    expect(
      callCatalogQuery<SeriesOverview[]>(catalog, 'getInsightSeriesOverviews')?.map(
        ({ id, episodeCount, firstEpisodeSlug }) => [id, episodeCount, firstEpisodeSlug]
      )
    ).toEqual([
      ['fixture-second-series', 1, 'fixture-retro-5'],
      [FIXTURE_SERIES_ID, 4, 'fixture-retro-1']
    ]);
  });

  it('회고가 없으면 빈 배열이다', () => {
    expect(callCatalogQuery(createFixtureCatalog({ retrospectives: [] }), 'getInsightSeriesOverviews')).toEqual([]);
  });

  it('공개 연재 개요는 1편부터 시작하는 11편을 담는다', () => {
    expect(callCatalogQuery(portfolio, 'getInsightSeriesOverviews')).toMatchObject([
      { id: 'modu-startup-journey', episodeCount: 11, firstEpisodeSlug: 'modu-startup-journey-1' }
    ]);
  });
});

type FeatureRetrospectiveGroup = {
  series: { id: string; title: string; summary: string };
  episodes: EpisodeSummary[];
};

describe('작업물별 회고 조회', () => {
  it('그 작업물에 연결된 편만 연재별로 묶어 편 번호 순서로 돌려준다', () => {
    const catalog = createFixtureCatalog();

    expect(
      callCatalogQuery<FeatureRetrospectiveGroup[]>(catalog, 'getFeatureRetrospectives', 'fixture-project-a')
    ).toEqual([{ series: FIXTURE_SERIES[0], episodes: FIXTURE_EPISODES.slice(0, 3) }]);
    expect(
      callCatalogQuery<FeatureRetrospectiveGroup[]>(catalog, 'getFeatureRetrospectives', 'fixture-project-b')
    ).toEqual([{ series: FIXTURE_SERIES[0], episodes: FIXTURE_EPISODES.slice(3) }]);
  });

  it('한 작업물에 두 연재의 편이 있으면 연재 배열 순서로 묶는다', () => {
    const secondSeries = { id: 'fixture-second-series', title: '두 번째 합성 연재', summary: '합성 소개입니다.' };
    const movedEpisode = FIXTURE_RETROSPECTIVE_INSIGHTS.map((insight) =>
      insight.slug === 'fixture-retro-3'
        ? { ...insight, retrospective: { ...insight.retrospective!, seriesId: secondSeries.id, episode: 1 } }
        : insight
    );
    const catalog = createFixtureCatalog({ series: [...FIXTURE_SERIES, secondSeries], retrospectives: movedEpisode });

    expect(
      callCatalogQuery<FeatureRetrospectiveGroup[]>(catalog, 'getFeatureRetrospectives', 'fixture-project-a')?.map(
        ({ series, episodes }) => [series.id, episodes.map(({ slug }) => slug)]
      )
    ).toEqual([
      [FIXTURE_SERIES_ID, ['fixture-retro-1', 'fixture-retro-2']],
      ['fixture-second-series', ['fixture-retro-3']]
    ]);
  });

  it.each([['fixture-project-c'], ['fixture-project-missing']])('회고가 없는 %s는 빈 배열이다', (featureSlug) => {
    expect(callCatalogQuery(createFixtureCatalog(), 'getFeatureRetrospectives', featureSlug)).toEqual([]);
  });

  it('두 작업물에는 해당 편만 연결하고 기존 작업물에는 연재를 추가하지 않는다', () => {
    const expected: Record<string, number[]> = { pickeat: [1, 2, 3, 4, 5], dasijang: [6, 7, 8, 9, 10, 11] };
    for (const { slug } of portfolio.getAllFeatures()) {
      const groups = callCatalogQuery<FeatureRetrospectiveGroup[]>(portfolio, 'getFeatureRetrospectives', slug);
      expect(
        groups?.flatMap(({ episodes }) => episodes.map(({ episode }) => episode)),
        slug
      ).toEqual(expected[slug] ?? []);
    }
  });
});

type RetrospectiveContext = {
  series: { id: string; title: string; summary: string };
  episode: number;
  episodeCount: number;
  periodLabel: string;
  feature: { slug: string; title: string };
};

describe('회고 글의 편 위치 조회', () => {
  it('연재, n/N, 시기 표기, 연결 작업물을 돌려준다', () => {
    const catalog = createFixtureCatalog();

    expect(callCatalogQuery<RetrospectiveContext>(catalog, 'getRetrospectiveContext', 'fixture-retro-2')).toEqual({
      series: FIXTURE_SERIES[0],
      episode: 2,
      episodeCount: 5,
      periodLabel: '2031.03',
      feature: FIXTURE_FEATURE_A
    });
    expect(callCatalogQuery<RetrospectiveContext>(catalog, 'getRetrospectiveContext', 'fixture-retro-4')).toEqual({
      series: FIXTURE_SERIES[0],
      episode: 4,
      episodeCount: 5,
      periodLabel: '2031.06',
      feature: FIXTURE_FEATURE_B
    });
  });

  it.each([['fixture-case-insight'], ['fixture-legacy-insight'], ['fixture-missing']])(
    '회고형이 아닌 %s는 null이다',
    (slug) => {
      expect(callCatalogQuery(createFixtureCatalog(), 'getRetrospectiveContext', slug)).toBeNull();
    }
  );

  it('기존 기술 인사이트에는 편 위치가 없다', () => {
    for (const slug of REAL_TECHNICAL_SLUGS) {
      expect(callCatalogQuery(portfolio, 'getRetrospectiveContext', slug), slug).toBeNull();
    }
  });
});

describe('회고형의 이전·다음', () => {
  const toEpisode = (episode: number) => {
    const { slug, title } = FIXTURE_EPISODES[episode - 1];
    return { slug, title, episode };
  };

  it('첫 편은 다음 편만 가리킨다', () => {
    expect(createFixtureCatalog().getInsightNavigation('fixture-retro-1')).toEqual({ prev: null, next: toEpisode(2) });
  });

  it('가운데 편은 작업물이 달라도 같은 연재의 바로 앞·뒤 편을 가리킨다', () => {
    expect(createFixtureCatalog().getInsightNavigation('fixture-retro-3')).toEqual({
      prev: toEpisode(2),
      next: toEpisode(4)
    });
  });

  it('마지막 편은 이전 편만 가리킨다', () => {
    expect(createFixtureCatalog().getInsightNavigation('fixture-retro-5')).toEqual({ prev: toEpisode(4), next: null });
  });

  it('다른 연재의 편이나 기술 글로 넘어가지 않는다', () => {
    const secondSeries = { id: 'fixture-second-series', title: '두 번째 합성 연재', summary: '합성 소개입니다.' };
    const movedEpisode = FIXTURE_RETROSPECTIVE_INSIGHTS.map((insight) =>
      insight.slug === 'fixture-retro-5'
        ? { ...insight, retrospective: { ...insight.retrospective!, seriesId: secondSeries.id, episode: 1 } }
        : insight
    );
    const catalog = createFixtureCatalog({ series: [...FIXTURE_SERIES, secondSeries], retrospectives: movedEpisode });

    expect(catalog.getInsightNavigation('fixture-retro-5')).toEqual({ prev: null, next: null });
    expect(catalog.getInsightNavigation('fixture-retro-4')).toEqual({ prev: toEpisode(3), next: null });
  });
});

describe('회고형을 포함하는 조회', () => {
  it('slug 조회는 회고형을 회고 metadata와 함께 돌려준다', () => {
    expect(createFixtureCatalog().getInsightBySlug('fixture-retro-2')).toMatchObject({
      id: 'insight-fixture-retro-2',
      slug: 'fixture-retro-2',
      featureSlug: 'fixture-project-a',
      studySlug: null,
      editorial: null,
      visual: null,
      retrospective: { seriesId: FIXTURE_SERIES_ID, episode: 2, period: { start: '2031-03', end: '2031-03' } }
    });
    expect(createFixtureCatalog().getInsightBySlug('fixture-case-insight')?.slug).toBe('fixture-case-insight');
  });

  it('정적 경로 slug는 기술 글, 회고형, 별칭을 모두 담는다', () => {
    const catalog = createFixtureCatalog({ aliases: { 'fixture-alias': 'fixture-case-insight' } });

    expect([...catalog.getInsightRouteSlugs()].sort()).toEqual(
      [
        'fixture-alias',
        'fixture-case-insight',
        'fixture-exploration-insight',
        'fixture-legacy-insight',
        'fixture-retro-1',
        'fixture-retro-2',
        'fixture-retro-3',
        'fixture-retro-4',
        'fixture-retro-5'
      ].sort()
    );
  });

  it('보관함은 두 종류를 합쳐 쓴 날 내림차순으로 묶고 회고형을 표시한다', () => {
    expect(
      createFixtureCatalog()
        .getInsightArchive()
        .map(({ year, insights }) => [year, insights.map(({ slug, isRetrospective }) => [slug, isRetrospective])])
    ).toEqual([
      [
        '2031',
        [
          ['fixture-retro-5', true],
          ['fixture-retro-4', true],
          ['fixture-retro-3', true],
          ['fixture-case-insight', false],
          ['fixture-retro-1', true],
          ['fixture-retro-2', true],
          ['fixture-exploration-insight', false]
        ]
      ],
      ['2030', [['fixture-legacy-insight', false]]]
    ]);
  });

  it('태그 수와 태그별 글에 회고형이 들어간다', () => {
    const catalog = createFixtureCatalog();

    expect(Object.fromEntries(catalog.getInsightTags().map(({ tag, count }) => [tag, count]))).toEqual({
      'Fixture Retro': 5,
      'Fixture Shared': 2,
      'Fixture Case': 1,
      'Fixture Exploration': 1,
      'Fixture Legacy': 1
    });
    expect(catalog.getInsightsByTag('Fixture Shared').map(({ slug }) => slug)).toEqual([
      'fixture-case-insight',
      'fixture-retro-1'
    ]);
  });

  it('공개 보관함에서 회고 11편만 회고형 표시를 갖는다', () => {
    const items = portfolio.getInsightArchive().flatMap(({ insights }) => insights);
    expect(items).toHaveLength(28);
    expect(items.filter(({ isRetrospective }) => isRetrospective)).toHaveLength(11);
  });
});

describe('회고 집합 검사: 이미지 공개 확인', () => {
  const IMAGE_SLUG = 'fixture-retro-2';
  const IMAGE_SRC = '/retrospectives/fixture-project-a/fixture-screen-list.png';
  const IMAGE_ALT = '합성 앱 화면의 목록';
  const approvedRecord = { src: IMAGE_SRC, alt: IMAGE_ALT, sourceKind: 'app-screen', ownerApproved: true };

  /** 그림 한 장이 있는 2편의 본문과 공개 확인 기록을 바꾼 집합을 만든다. */
  const withImages = (content: string, images: unknown, slug = IMAGE_SLUG): RetrospectiveCandidate[] =>
    withChangedEpisode(slug, (retrospective) => ({
      ...retrospective,
      content,
      retrospective: { ...retrospective.retrospective, images }
    }));

  const markdownImage = (alt: string, src: string) => `합성 본문입니다.\n\n![${alt}](${src})`;

  it('대체 텍스트와 승인된 기록이 본문 이미지와 일대일로 맞으면 통과한다', () => {
    expect(validate({ imageFileExists: () => true })).toEqual([]);
    expect(validate({ retrospectives: withImages(markdownImage(IMAGE_ALT, IMAGE_SRC), [approvedRecord]) })).toEqual([]);
  });

  it('제목이 붙은 Markdown 이미지도 src로 기록과 맞춘다', () => {
    expect(
      validate({
        retrospectives: withImages(`![${IMAGE_ALT}](${IMAGE_SRC} "합성 제목")`, [approvedRecord])
      })
    ).toEqual([]);
  });

  it('코드 블록과 인라인 코드 안의 이미지 문법은 이미지로 세지 않는다', () => {
    const content = [
      '합성 본문입니다.',
      '```md',
      '![코드 예시](/retrospectives/fixture-project-a/fixture-code.png)',
      '<img src="/fixture.png">',
      '```',
      '문장 안의 `![인라인](/fixture-inline.png)` 예시입니다.'
    ].join('\n');

    expect(validate({ retrospectives: withImages(content, []) })).toEqual([]);
  });

  it('image-missing-alt: 본문 이미지의 대체 텍스트가 비었다', () => {
    expect(
      validate({ retrospectives: withImages(markdownImage('', IMAGE_SRC), [{ ...approvedRecord, alt: '' }]) })
    ).toEqual([`image-missing-alt:${IMAGE_SLUG}`]);
    expect(validate({ retrospectives: withImages(markdownImage('  ', IMAGE_SRC), [approvedRecord]) })).toEqual([
      `image-missing-alt:${IMAGE_SLUG}`
    ]);
  });

  it.each([
    ['기록이 없다', []],
    ['기록 배열이 없다', undefined],
    ['같은 src의 기록이 둘이다', [approvedRecord, approvedRecord]]
  ])('image-missing-disclosure: 본문 이미지의 %s', (_label, images) => {
    expect(validate({ retrospectives: withImages(markdownImage(IMAGE_ALT, IMAGE_SRC), images) })).toEqual([
      `image-missing-disclosure:${IMAGE_SLUG}`
    ]);
  });

  it('image-missing-disclosure: 참조형 이미지 문법은 기록과 맞출 수 없다', () => {
    const content = `![${IMAGE_ALT}][fixture-ref]\n\n[fixture-ref]: ${IMAGE_SRC}`;

    expect(validate({ retrospectives: withImages(content, []) })).toEqual([`image-missing-disclosure:${IMAGE_SLUG}`]);
  });

  it.each([
    ['전체 참조형', `![${IMAGE_ALT}][fixture-ref]\n\n[fixture-ref]: ${IMAGE_SRC}`],
    ['빈 참조형', `![${IMAGE_ALT}][]\n\n[${IMAGE_ALT}]: ${IMAGE_SRC}`],
    ['짧은 참조형', `![${IMAGE_ALT}]\n\n[${IMAGE_ALT}]: ${IMAGE_SRC}`]
  ])('image-missing-disclosure: %s 이미지는 같은 src의 기록이 있어도 막는다', (_label, content) => {
    expect(validate({ retrospectives: withImages(content, []) })).toEqual([`image-missing-disclosure:${IMAGE_SLUG}`]);
    expect(validate({ retrospectives: withImages(content, [approvedRecord]) })).toEqual([
      `image-missing-disclosure:${IMAGE_SLUG}`,
      `image-disclosure-orphan:${IMAGE_SLUG}`
    ]);
  });

  it('대체 텍스트의 대괄호와 꺾쇠로 감싼 src도 화면에 나오는 값으로 기록과 맞춘다', () => {
    const alt = '합성 [앱] 화면';
    const src = '/retrospectives/fixture-project-a/fixture screen (1).png';
    const content = `합성 본문입니다.\n\n![${alt}](<${src}>)`;

    expect(validate({ retrospectives: withImages(content, [{ ...approvedRecord, alt, src }]) })).toEqual([]);
    expect(validate({ retrospectives: withImages(content, []) })).toEqual([`image-missing-disclosure:${IMAGE_SLUG}`]);
  });

  // 검사가 화면과 다른 것을 이미지로 세면 공개 확인 없는 그림이 통과한다. 실제 화면 컴포넌트로 그려 맞춘다.
  it.each([
    ['인라인', `![${IMAGE_ALT}](${IMAGE_SRC})`, 1],
    ['제목이 붙은 인라인', `![${IMAGE_ALT}](${IMAGE_SRC} '합성 제목')`, 1],
    ['전체 참조형', `![${IMAGE_ALT}][fixture-ref]\n\n[fixture-ref]: ${IMAGE_SRC}`, 1],
    ['빈 참조형', `![${IMAGE_ALT}][]\n\n[${IMAGE_ALT}]: ${IMAGE_SRC}`, 1],
    ['짧은 참조형', `![${IMAGE_ALT}]\n\n[${IMAGE_ALT}]: ${IMAGE_SRC}`, 1],
    ['대체 텍스트에 대괄호', `![합성 [앱] 화면](${IMAGE_SRC})`, 1],
    ['꺾쇠로 감싼 띄어쓰기 있는 src', '![합성 화면](</retrospectives/fixture-project-a/fixture screen.png>)', 1],
    ['괄호가 든 src', '![합성 화면](/retrospectives/fixture-project-a/fixture(1).png)', 1],
    ['링크로 감싼 이미지', `[![${IMAGE_ALT}](${IMAGE_SRC})](https://example.com/fixture)`, 1],
    ['인용문과 목록 안의 이미지', `> ![${IMAGE_ALT}](${IMAGE_SRC})\n\n- ![${IMAGE_ALT}](${IMAGE_SRC})`, 2],
    ['표 칸 안의 이미지', `| 합성 |\n| --- |\n| ![${IMAGE_ALT}](${IMAGE_SRC}) |`, 1],
    ['정의가 없는 참조형', `![${IMAGE_ALT}][fixture-missing]`, 0],
    ['정의가 없는 짧은 참조형', `![${IMAGE_ALT}]`, 0],
    ['느낌표를 escape한 링크', `\\![${IMAGE_ALT}](${IMAGE_SRC})`, 0],
    ['들여쓴 코드 블록', `합성 본문입니다.\n\n    ![${IMAGE_ALT}](${IMAGE_SRC})`, 0],
    ['코드 블록', `~~~md\n![${IMAGE_ALT}](${IMAGE_SRC})\n~~~`, 0],
    ['인라인 코드', `문장 안의 \`![${IMAGE_ALT}](${IMAGE_SRC})\` 예시입니다.`, 0],
    // 화면은 굵은 글씨 앞뒤에 띄어쓰기를 넣은 본문을 읽는다. 그 뒤에야 참조 이름이 정의와 같아진다.
    [
      '굵은 글씨 띄어쓰기 뒤에 정의와 맞는 참조형',
      '![figure][ref**a**]\n\n[ref **a** ]: /retrospectives/fixture-project-a/synthetic.png',
      1
    ]
  ])('화면에 그려지는 이미지를 빠짐없이 센다: %s', (_label, content, renderedCount) => {
    const html = renderToStaticMarkup(createElement(MarkdownViewer, { content }));

    expect(html.match(/<img\b/g)?.length ?? 0).toBe(renderedCount);
    expect(validate({ retrospectives: withImages(content, []) })).toEqual(
      renderedCount > 0 ? [`image-missing-disclosure:${IMAGE_SLUG}`] : []
    );
  });

  it('굵은 글씨가 든 대체 텍스트는 화면에 나오는 값으로 기록과 맞춘다', () => {
    const content = `![합성 **앱** 화면](${IMAGE_SRC})`;
    const html = renderToStaticMarkup(createElement(MarkdownViewer, { content }));
    const renderedAlt = /<img[^>]*alt="([^"]*)"/.exec(html)?.[1];

    expect(renderedAlt).toBe('합성  앱  화면');
    expect(validate({ retrospectives: withImages(content, [{ ...approvedRecord, alt: renderedAlt }]) })).toEqual([]);
    expect(validate({ retrospectives: withImages(content, [{ ...approvedRecord, alt: '합성 앱 화면' }]) })).toEqual([
      `image-alt-mismatch:${IMAGE_SLUG}`
    ]);
  });

  it.each([[false], [undefined], ['true'], [1]])('image-not-owner-approved: ownerApproved가 %s', (ownerApproved) => {
    expect(
      validate({
        retrospectives: withImages(markdownImage(IMAGE_ALT, IMAGE_SRC), [{ ...approvedRecord, ownerApproved }])
      })
    ).toEqual([`image-not-owner-approved:${IMAGE_SLUG}`]);
  });

  it('image-alt-mismatch: 기록의 대체 텍스트가 본문과 다르다', () => {
    expect(
      validate({
        retrospectives: withImages(markdownImage(IMAGE_ALT, IMAGE_SRC), [{ ...approvedRecord, alt: '다른 설명' }])
      })
    ).toEqual([`image-alt-mismatch:${IMAGE_SLUG}`]);
  });

  it('image-disclosure-orphan: 본문에 없는 src의 기록이 있다', () => {
    expect(
      validate({
        retrospectives: withImages(
          '그림이 없는 합성 본문입니다.',
          [{ ...approvedRecord, src: '/retrospectives/fixture-project-a/fixture-unused.png' }],
          'fixture-retro-1'
        )
      })
    ).toEqual(['image-disclosure-orphan:fixture-retro-1']);
  });

  it.each([['screenshot'], [undefined], ['']])('image-invalid-source-kind: sourceKind가 %s', (sourceKind) => {
    expect(
      validate({
        retrospectives: withImages(markdownImage(IMAGE_ALT, IMAGE_SRC), [{ ...approvedRecord, sourceKind }])
      })
    ).toEqual([`image-invalid-source-kind:${IMAGE_SLUG}`]);
  });

  it.each([
    ['외부 주소', 'https://example.com/fixture.png'],
    ['작업물 도식 폴더', '/diagrams/fixture-project-a/fixture-flow.png'],
    ['다른 작업물의 회고 폴더', '/retrospectives/fixture-project-b/fixture-borrowed.png'],
    ['폴더를 벗어나는 상대 경로', '/retrospectives/fixture-project-a/../fixture-project-b/fixture.png'],
    ['파일 이름 없는 폴더 경로', '/retrospectives/fixture-project-a/']
  ])('image-src-outside-feature-folder: src가 %s다', (_label, src) => {
    const imageFileExists = vi.fn<(src: string) => boolean>(() => true);

    expect(
      validate({
        retrospectives: withImages(markdownImage(IMAGE_ALT, src), [{ ...approvedRecord, src }]),
        imageFileExists
      })
    ).toEqual([`image-src-outside-feature-folder:${IMAGE_SLUG}`]);
    expect(imageFileExists).not.toHaveBeenCalledWith(src);
  });

  it('image-file-missing: 파일 존재 확인 함수가 거짓을 돌려준다', () => {
    expect(validate({ imageFileExists: (src) => src !== IMAGE_SRC })).toEqual([`image-file-missing:${IMAGE_SLUG}`]);
  });

  it('파일 존재 확인 함수는 본문 이미지마다 한 번씩 불린다', () => {
    const imageFileExists = vi.fn<(src: string) => boolean>(() => true);

    expect(validate({ imageFileExists })).toEqual([]);
    expect(imageFileExists.mock.calls.map(([src]) => src).sort()).toEqual([...FIXTURE_IMAGE_SOURCES].sort());
  });

  it.each([
    ['<img src="/retrospectives/fixture-project-a/fixture-screen-list.png" alt="합성">'],
    ['<IMG\n  src="/retrospectives/fixture-project-a/fixture-screen-list.png" />']
  ])('raw-html-image: 본문에 HTML img가 있다', (html) => {
    expect(validate({ retrospectives: withImages(`합성 본문입니다.\n\n${html}`, []) })).toEqual([
      `raw-html-image:${IMAGE_SLUG}`
    ]);
  });

  it('한 글의 여러 이미지가 같은 규칙을 어겨도 오류는 한 번만 낸다', () => {
    const second = '/retrospectives/fixture-project-a/fixture-second.png';

    expect(
      validate({
        retrospectives: withImages(`${markdownImage(IMAGE_ALT, IMAGE_SRC)}\n\n![두 번째 합성 화면](${second})`, [
          { ...approvedRecord, ownerApproved: false },
          { src: second, alt: '두 번째 합성 화면', sourceKind: 'document', ownerApproved: false }
        ])
      })
    ).toEqual([`image-not-owner-approved:${IMAGE_SLUG}`]);
  });
});
