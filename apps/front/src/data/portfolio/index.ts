import { getFeatureDetailBySlug, validateFeatureDetail } from './feature-details';
import { REAL_FEATURES } from './features';
import { createInsightCatalog, retrospectiveSeedToDto } from './insight-catalog';
import { REAL_INSIGHTS } from './insights';
import { REAL_INSIGHT_SERIES, REAL_RETROSPECTIVES } from './retrospectives';
import { REAL_STUDIES } from './studies';

import type { SeedFeature } from './features';
import type { SeedInsight } from './insights';
import type { SeedStudy } from './studies';
import type { FeatureDto } from './types/feature.dto';
import type { InsightDto } from './types/insight.dto';
import type { StudyCategory, StudyDto, StudyStatus } from './types/study.dto';

export type { FeatureDto, FeatureCategory, FeatureStatus } from './types/feature.dto';
export type {
  FeatureDemo,
  FeatureDetailDto,
  FeatureArchifyUrl,
  FeatureMetric,
  FeatureMetricKind,
  FeatureRelationship,
  FeatureRelationshipArchifyEmbed,
  FeatureRelationshipArchifyUrl,
  FeatureRelationshipDiagram,
  FeatureRelationshipEntity,
  FeatureRelationshipEntityRole,
  FeatureSwimlane,
  FeatureSwimlaneAnchor,
  FeatureSwimlaneEdge,
  FeatureSwimlaneException,
  FeatureSwimlaneLane,
  FeatureSwimlaneNodeShape,
  FeatureSwimlanePoint,
  FeatureSwimlaneStep
} from './types/feature-detail.dto';
export type {
  InsightDto,
  InsightArchiveDto,
  InsightTagDto,
  InsightNavigationDto,
  InsightType,
  InsightVisualKind,
  InsightVisualAssessment,
  InsightEditorialMetadata,
  InsightVisual,
  InsightDataFlowVisual,
  InsightBeforeAfterVisual,
  InsightDataFlowNode,
  InsightDataFlowEdge,
  InsightDataFlowNodeRole,
  InsightDataFlowEdgeOutcome,
  InsightArchitecturePanel,
  InsightArchitectureActor,
  InsightArchitectureConnection,
  InsightSeriesDto,
  InsightImageSourceKind,
  InsightImageDisclosure,
  InsightRetrospectiveMetadata
} from './types/insight.dto';
export type { SeedInsightSeries, SeedRetrospective } from './retrospectives';
export type { StudyDto, StudyCategory, StudyStatus } from './types/study.dto';
export {
  FEATURE_RELATIONSHIP_ARCHIFY_TARGETS,
  FEATURE_RELATIONSHIP_ARCHIFY_URLS,
  isFeatureRelationshipArchifyTarget,
  isFeatureRelationshipArchifyUrlForDiagram,
  isFeatureSwimlaneArchifyTarget,
  isFeatureSwimlaneArchifyUrlForSwimlane
} from './types/feature-detail.dto';

const BUILD_TIME = new Date().toISOString();

const featureToDto = (f: SeedFeature): FeatureDto => ({
  id: `feature-${f.slug}`,
  slug: f.slug,
  order: f.order,
  title: f.title,
  description: f.description,
  iconName: f.iconName,
  category: f.category,
  techStack: f.techStack,
  status: f.status,
  overview: f.overview,
  period: f.period ?? undefined,
  team: f.team ?? undefined,
  content: f.content ?? undefined,
  createdAt: BUILD_TIME,
  updatedAt: BUILD_TIME
});

const studyToDto = (s: SeedStudy): StudyDto => ({
  id: `study-${s.slug}`,
  slug: s.slug,
  title: s.title,
  description: s.description,
  iconName: s.iconName,
  category: s.category as StudyCategory,
  techStack: s.techStack,
  status: s.status as StudyStatus,
  overview: s.overview,
  period: s.period ?? undefined,
  content: s.content ?? undefined,
  createdAt: BUILD_TIME,
  updatedAt: BUILD_TIME
});

const insightToDto = (i: SeedInsight): InsightDto => ({
  id: `insight-${i.slug}`,
  slug: i.slug,
  title: i.title,
  excerpt: i.excerpt,
  content: i.content,
  date: i.date.toISOString(),
  tags: i.tags,
  readTime: i.readTime,
  featureSlug: i.featureSlug ?? null,
  studySlug: i.studySlug ?? null,
  editorial: i.editorial
    ? {
        ...i.editorial,
        visualAssessment: { ...i.editorial.visualAssessment }
      }
    : null,
  visual: i.visual
    ? i.visual.variant === 'data-flow'
      ? {
          ...i.visual,
          nodes: i.visual.nodes.map((node) => ({ ...node })),
          edges: i.visual.edges.map((edge) => ({ ...edge }))
        }
      : {
          ...i.visual,
          panels: i.visual.panels.map((panel) => ({
            ...panel,
            actors: panel.actors.map((actor) => ({ ...actor })),
            connections: panel.connections.map((connection) => ({ ...connection }))
          })) as typeof i.visual.panels
        }
    : null,
  createdAt: BUILD_TIME,
  updatedAt: BUILD_TIME
});

const FEATURES: FeatureDto[] = REAL_FEATURES.map(featureToDto).sort((a, b) => a.order - b.order);
const STUDIES: StudyDto[] = REAL_STUDIES.map(studyToDto);
const INSIGHTS: InsightDto[] = REAL_INSIGHTS.map(insightToDto).sort(
  (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
);

export const INSIGHT_ALIASES: Readonly<Record<string, string>> = Object.freeze({
  'enterprise-bff-architecture-and-cors': 'nextjs-nestjs-domain-separation-and-bff'
});

export const validateInsightAliases = (
  aliases: Readonly<Record<string, string>>,
  canonicalSlugs: ReadonlySet<string>
): string[] => {
  const aliasSlugs = new Set(Object.keys(aliases));
  const errors: string[] = [];

  for (const [alias, target] of Object.entries(aliases)) {
    if (alias === target) {
      errors.push(`alias-self-reference:${alias}`);
      continue;
    }
    if (aliasSlugs.has(target)) {
      errors.push(`alias-target-is-alias:${alias}`);
      continue;
    }
    if (!canonicalSlugs.has(target)) errors.push(`alias-unknown-target:${alias}`);
  }

  return errors;
};

export const resolveInsightAlias = (slug: string): string | null => INSIGHT_ALIASES[slug] ?? null;

export const getAllFeatures = (): FeatureDto[] => FEATURES;

export const getFeatureBySlug = (slug: string): FeatureDto | null => FEATURES.find((f) => f.slug === slug) ?? null;

export type FeatureNavigation = {
  /** 1부터 세는 위치 */
  position: number;
  total: number;
  prev: FeatureDto;
  next: FeatureDto;
};

/** 작업물 상세의 진행 위치와 앞뒤 작업물. 처음과 끝은 서로 이어진다. 없는 slug면 `null`이다. */
export const getFeatureNavigation = (slug: string): FeatureNavigation | null => {
  const index = FEATURES.findIndex((feature) => feature.slug === slug);
  if (index === -1) return null;

  const total = FEATURES.length;

  return {
    position: index + 1,
    total,
    prev: FEATURES[(index - 1 + total) % total],
    next: FEATURES[(index + 1) % total]
  };
};

export { getFeatureDetailBySlug, validateFeatureDetail };

export const getAllStudies = (): StudyDto[] => STUDIES;

export const getStudyBySlug = (slug: string): StudyDto | null => STUDIES.find((s) => s.slug === slug) ?? null;

const INSIGHT_CATALOG = createInsightCatalog({
  technical: INSIGHTS,
  retrospectives: REAL_RETROSPECTIVES.map((seed) => retrospectiveSeedToDto(seed, BUILD_TIME)),
  series: REAL_INSIGHT_SERIES,
  features: FEATURES,
  aliases: INSIGHT_ALIASES
});

export const {
  getAllInsights,
  getInsightBySlug,
  getInsightRouteSlugs,
  getInsightArchive,
  getInsightsByTag,
  getInsightTags,
  getInsightNavigation,
  getInsightSeriesOverviews,
  getFeatureRetrospectives,
  getRetrospectiveContext
} = INSIGHT_CATALOG;

export type {
  FeatureRetrospectiveGroup,
  InsightSeriesOverview,
  RetrospectiveContext,
  RetrospectiveEpisodeSummary
} from './insight-catalog';
