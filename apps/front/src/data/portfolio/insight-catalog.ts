import { formatReadTime } from '@/lib/format-date';

import { formatRetrospectivePeriod } from './insight-retrospective';

import type { SeedRetrospective } from './retrospectives';
import type { FeatureDto } from './types/feature.dto';
import type {
  InsightArchiveDto,
  InsightDto,
  InsightNavigationDto,
  InsightSeriesDto,
  InsightTagDto
} from './types/insight.dto';

export type InsightCatalogInput = {
  /** 사례형·탐구형·유형 없는 예전 글. 쓴 날 내림차순이어야 한다 */
  technical: InsightDto[];
  /** `retrospective`가 채워진 회고형 글 */
  retrospectives: InsightDto[];
  series: InsightSeriesDto[];
  features: Pick<FeatureDto, 'slug' | 'title'>[];
  /** 옛 경로 slug에서 현재 slug로 가는 별칭. 정적 경로에만 쓴다 */
  aliases?: Readonly<Record<string, string>>;
};

export type InsightNavigation = { prev: InsightNavigationDto | null; next: InsightNavigationDto | null };

export type RetrospectiveEpisodeSummary = {
  slug: string;
  title: string;
  episode: number;
  /** 화면에 쓰는 회고 대상 시기. 예: `2026.04 – 2026.05` */
  periodLabel: string;
  /** 화면에 쓰는 읽는 시간. 예: `2분` */
  readTimeLabel: string;
  feature: Pick<FeatureDto, 'slug' | 'title'>;
};

export type InsightSeriesOverview = InsightSeriesDto & {
  /** 그 연재의 공개 편 수 */
  episodeCount: number;
  firstEpisodeSlug: string;
  /** 편 번호 오름차순 */
  episodes: RetrospectiveEpisodeSummary[];
};

export type RetrospectiveContext = {
  series: InsightSeriesDto;
  episode: number;
  /** 그 연재의 공개 편 수. 아직 싣지 않은 편은 세지 않는다 */
  episodeCount: number;
  periodLabel: string;
  feature: Pick<FeatureDto, 'slug' | 'title'>;
};

export type FeatureRetrospectiveGroup = {
  series: InsightSeriesDto;
  /** 한 작업물에 연결된 편만, 편 번호 오름차순 */
  episodes: RetrospectiveEpisodeSummary[];
};

export type InsightCatalog = ReturnType<typeof createInsightCatalog>;

export const retrospectiveSeedToDto = (seed: SeedRetrospective, timestamp: string): InsightDto => ({
  id: `insight-${seed.slug}`,
  slug: seed.slug,
  title: seed.title,
  excerpt: seed.excerpt,
  content: seed.content,
  date: seed.date.toISOString(),
  tags: seed.tags,
  readTime: seed.readTime,
  featureSlug: seed.featureSlug,
  studySlug: null,
  editorial: null,
  visual: null,
  retrospective: {
    ...seed.retrospective,
    period: { ...seed.retrospective.period },
    images: seed.retrospective.images.map((image) => ({ ...image }))
  },
  createdAt: timestamp,
  updatedAt: timestamp
});

const toNavigation = (insight: InsightDto): InsightNavigationDto => ({ slug: insight.slug, title: insight.title });

type EpisodeEntry = { seriesId: string; summary: RetrospectiveEpisodeSummary };

/** 화면에 보일 수 있는 편만 편 번호 오름차순으로 모은다. */
const collectEpisodes = ({
  retrospectives,
  series,
  features
}: Pick<InsightCatalogInput, 'retrospectives' | 'series' | 'features'>): EpisodeEntry[] =>
  // 연재나 작업물을 찾을 수 없는 회고는 검사(validateRetrospectiveSet)가 막으므로 화면 조회에서는 뺀다.
  retrospectives
    .flatMap((insight) => {
      const metadata = insight.retrospective;
      const feature = features.find(({ slug }) => slug === insight.featureSlug);
      if (!metadata || !feature || !series.some(({ id }) => id === metadata.seriesId)) return [];

      return [
        {
          seriesId: metadata.seriesId,
          summary: {
            slug: insight.slug,
            title: insight.title,
            episode: metadata.episode,
            periodLabel: formatRetrospectivePeriod(metadata.period),
            readTimeLabel: formatReadTime(insight.readTime),
            feature: { slug: feature.slug, title: feature.title }
          } satisfies RetrospectiveEpisodeSummary
        }
      ];
    })
    .sort((a, b) => a.summary.episode - b.summary.episode);

const groupByYear = (insights: InsightDto[]): InsightArchiveDto[] => {
  const groups = new Map<string, InsightDto[]>();
  for (const insight of insights) {
    const year = new Date(insight.date).getFullYear().toString();
    groups.set(year, [...(groups.get(year) ?? []), insight]);
  }

  return Array.from(groups.entries())
    .sort((a, b) => Number(b[0]) - Number(a[0]))
    .map(([year, items]) => ({
      year,
      insights: items.map((insight) => ({
        id: insight.id,
        slug: insight.slug,
        title: insight.title,
        date: insight.date,
        tags: insight.tags,
        isRetrospective: Boolean(insight.retrospective)
      }))
    }));
};

const countTags = (insights: InsightDto[]): InsightTagDto[] => {
  const counts = new Map<string, number>();
  for (const insight of insights) {
    for (const tag of insight.tags) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  }

  return Array.from(counts.entries())
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count);
};

/** 연재와 편만 읽는 조회를 만든다. 기술 글은 다루지 않는다. */
const createRetrospectiveQueries = (episodes: EpisodeEntry[], series: InsightSeriesDto[]) => {
  const getSeriesEpisodes = (seriesId: string): RetrospectiveEpisodeSummary[] =>
    episodes.filter((episode) => episode.seriesId === seriesId).map(({ summary }) => summary);

  /** 회고형이면 같은 연재의 바로 앞·뒤 편을 편 번호와 함께 돌려준다. 회고형이 아니면 `null`이다. */
  const getSeriesNavigation = (slug: string): InsightNavigation | null => {
    const current = episodes.find(({ summary }) => summary.slug === slug);
    if (!current) return null;

    const findEpisode = (episode: number): InsightNavigationDto | null => {
      const neighbor = getSeriesEpisodes(current.seriesId).find((candidate) => candidate.episode === episode);

      return neighbor ? { slug: neighbor.slug, title: neighbor.title, episode: neighbor.episode } : null;
    };

    return { prev: findEpisode(current.summary.episode - 1), next: findEpisode(current.summary.episode + 1) };
  };

  /** 편이 하나 이상인 연재만 연재 배열 순서로 돌려준다. 편이 없는 연재는 화면에 나오지 않는다. */
  const getInsightSeriesOverviews = (): InsightSeriesOverview[] =>
    series.flatMap(({ id, title, summary }) => {
      const seriesEpisodes = getSeriesEpisodes(id);
      if (seriesEpisodes.length === 0) return [];

      return [
        {
          id,
          title,
          summary,
          episodeCount: seriesEpisodes.length,
          firstEpisodeSlug: seriesEpisodes[0].slug,
          episodes: seriesEpisodes
        }
      ];
    });

  /**
   * 그 작업물에 연결된 편만 연재별로 묶는다. 같은 연재라도 다른 작업물에 연결된 편은 빠진다.
   * 연결된 편이 없으면 빈 배열이다.
   */
  const getFeatureRetrospectives = (featureSlug: string): FeatureRetrospectiveGroup[] =>
    series.flatMap((entry) => {
      const featureEpisodes = getSeriesEpisodes(entry.id).filter(({ feature }) => feature.slug === featureSlug);

      return featureEpisodes.length > 0 ? [{ series: entry, episodes: featureEpisodes }] : [];
    });

  /** 회고형 글이 연재의 몇 번째 편인지 돌려준다. 회고형이 아니면 `null`이다. */
  const getRetrospectiveContext = (slug: string): RetrospectiveContext | null => {
    const current = episodes.find(({ summary }) => summary.slug === slug);
    const currentSeries = series.find(({ id }) => id === current?.seriesId);
    if (!current || !currentSeries) return null;

    return {
      series: currentSeries,
      episode: current.summary.episode,
      episodeCount: getSeriesEpisodes(current.seriesId).length,
      periodLabel: current.summary.periodLabel,
      feature: current.summary.feature
    };
  };

  return { getSeriesNavigation, getInsightSeriesOverviews, getFeatureRetrospectives, getRetrospectiveContext };
};

/**
 * 인사이트 조회 함수를 한곳에서 만든다. 실제 데이터와 시험 고정 데이터가 같은 코드를 쓴다.
 * `getAllInsights()`는 기술 글만 돌려주므로 홈·목록·작업물 사이드바·기존 이전·다음에 회고형이 섞이지 않는다.
 */
export const createInsightCatalog = ({
  technical,
  retrospectives,
  series,
  features,
  aliases = {}
}: InsightCatalogInput) => {
  const { getSeriesNavigation, ...retrospectiveQueries } = createRetrospectiveQueries(
    collectEpisodes({ retrospectives, series, features }),
    series
  );

  // 보관함과 태그는 두 종류를 함께 보인다. 안정 정렬이라 회고가 없으면 기술 글의 기존 순서 그대로다.
  const everyInsight = [...technical, ...retrospectives].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  const getAllInsights = (): InsightDto[] => technical;

  const getInsightBySlug = (slug: string): InsightDto | null =>
    everyInsight.find((insight) => insight.slug === slug) ?? null;

  const getInsightRouteSlugs = (): readonly string[] => [
    ...technical.map(({ slug }) => slug),
    ...retrospectives.map(({ slug }) => slug),
    ...Object.keys(aliases)
  ];

  const getInsightArchive = (): InsightArchiveDto[] => groupByYear(everyInsight);

  const getInsightsByTag = (tag: string): InsightDto[] => everyInsight.filter((insight) => insight.tags.includes(tag));

  const getInsightTags = (): InsightTagDto[] => countTags(everyInsight);

  /**
   * 기술 글은 쓴 날 순서의 바로 옆 기술 글을, 회고형은 같은 연재의 바로 앞·뒤 편만 가리킨다.
   * 회고형의 결과에는 편 번호가 함께 들어간다.
   */
  const getInsightNavigation = (slug: string): InsightNavigation => {
    const seriesNavigation = getSeriesNavigation(slug);
    if (seriesNavigation) return seriesNavigation;

    const index = technical.findIndex((insight) => insight.slug === slug);
    if (index === -1) return { prev: null, next: null };

    return {
      prev: index < technical.length - 1 ? toNavigation(technical[index + 1]) : null,
      next: index > 0 ? toNavigation(technical[index - 1]) : null
    };
  };

  return {
    getAllInsights,
    getInsightBySlug,
    getInsightRouteSlugs,
    getInsightArchive,
    getInsightsByTag,
    getInsightTags,
    getInsightNavigation,
    ...retrospectiveQueries
  };
};
