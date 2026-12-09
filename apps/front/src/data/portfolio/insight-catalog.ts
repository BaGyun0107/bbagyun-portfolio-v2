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
export const createInsightCatalog = ({ technical, aliases = {} }: InsightCatalogInput) => {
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

  return {
    getAllInsights,
    getInsightBySlug,
    getInsightRouteSlugs,
    getInsightArchive,
    getInsightsByTag,
    getInsightTags,
    getInsightNavigation
  };
};
