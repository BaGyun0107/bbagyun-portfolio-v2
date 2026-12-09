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
  feature: Pick<FeatureDto, 'slug' | 'title'>;
};

export type InsightSeriesOverview = InsightSeriesDto & {
  /** 그 연재의 공개 편 수 */
  episodeCount: number;
  firstEpisodeSlug: string;
  /** 편 번호 오름차순 */
  episodes: RetrospectiveEpisodeSummary[];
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
  // 연재나 작업물을 찾을 수 없는 회고는 검사(validateRetrospectiveSet)가 막으므로 화면 조회에서는 뺀다.
  const episodes = retrospectives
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
            feature: { slug: feature.slug, title: feature.title }
          } satisfies RetrospectiveEpisodeSummary
        }
      ];
    })
    .sort((a, b) => a.summary.episode - b.summary.episode);

  const getSeriesEpisodes = (seriesId: string): RetrospectiveEpisodeSummary[] =>
    episodes.filter((episode) => episode.seriesId === seriesId).map(({ summary }) => summary);

  const getAllInsights = (): InsightDto[] => technical;

  const getInsightBySlug = (slug: string): InsightDto | null =>
    technical.find((insight) => insight.slug === slug) ?? null;

  const getInsightRouteSlugs = (): readonly string[] => [...technical.map(({ slug }) => slug), ...Object.keys(aliases)];

  const getInsightArchive = (): InsightArchiveDto[] => {
    const groups = new Map<string, InsightDto[]>();
    for (const insight of technical) {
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
          isRetrospective: false
        }))
      }));
  };

  const getInsightsByTag = (tag: string): InsightDto[] => technical.filter((insight) => insight.tags.includes(tag));

  const getInsightTags = (): InsightTagDto[] => {
    const counts = new Map<string, number>();
    for (const insight of technical) {
      for (const tag of insight.tags) counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }

    return Array.from(counts.entries())
      .map(([tag, count]) => ({ tag, count }))
      .sort((a, b) => b.count - a.count);
  };

  const getInsightNavigation = (slug: string): InsightNavigation => {
    const index = technical.findIndex((insight) => insight.slug === slug);
    if (index === -1) return { prev: null, next: null };

    return {
      prev: index < technical.length - 1 ? toNavigation(technical[index + 1]) : null,
      next: index > 0 ? toNavigation(technical[index - 1]) : null
    };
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

  return {
    getAllInsights,
    getInsightBySlug,
    getInsightRouteSlugs,
    getInsightArchive,
    getInsightsByTag,
    getInsightTags,
    getInsightNavigation,
    getInsightSeriesOverviews,
    getFeatureRetrospectives
  };
};
