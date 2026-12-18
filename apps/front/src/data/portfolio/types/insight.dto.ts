/**
 * 인사이트 정보에 대한 DTO 인터페이스
 */
export type InsightType = 'project-case' | 'technical-exploration' | 'retrospective';

export type InsightVisualKind =
  | 'swimlane'
  | 'sequence'
  | 'erd'
  | 'architecture'
  | 'data-flow'
  | 'state-transition'
  | 'decision-matrix'
  | 'timeline';

export type InsightVisualAssessment =
  | {
      decision: 'not-needed';
      rationale: string;
    }
  | {
      decision: 'recommended';
      kind: InsightVisualKind;
      rationale: string;
    }
  | {
      decision: 'provided';
      kind: InsightVisualKind;
      rationale: string;
      question: string;
      textAlternative: string;
      nonDuplicationReason: string;
    };

export type InsightEditorialMetadata =
  | {
      type: 'project-case';
      visualAssessment: InsightVisualAssessment;
    }
  | {
      type: 'technical-exploration';
      independentReason?: string;
      visualAssessment: InsightVisualAssessment;
    };

export type InsightDataFlowNodeRole = 'state' | 'data' | 'action' | 'terminal';
export type InsightDataFlowEdgeOutcome = 'normal' | 'success' | 'failure' | 'retry';

export interface InsightDataFlowNode {
  id: string;
  label: string;
  detail: string;
  role: InsightDataFlowNodeRole;
}

export interface InsightDataFlowEdge {
  id: string;
  from: string;
  to: string;
  label: string;
  outcome: InsightDataFlowEdgeOutcome;
}

export type InsightArchitectureActorRole =
  | 'server'
  | 'room'
  | 'recipient'
  | 'unrelated'
  | 'source'
  | 'relay'
  | 'boundary'
  | 'consumer';

export interface InsightArchitectureActor {
  id: string;
  label: string;
  role: InsightArchitectureActorRole;
}

export type InsightArchitectureConnectionScope = 'intended' | 'overbroad' | 'indirect' | 'direct';

export interface InsightArchitectureConnection {
  id: string;
  from: string;
  to: string;
  label: string;
  scope: InsightArchitectureConnectionScope;
}

export interface InsightArchitecturePanel {
  id: 'before' | 'after';
  title: string;
  summary: string;
  actors: InsightArchitectureActor[];
  connections: InsightArchitectureConnection[];
}

interface InsightVisualBase {
  id: string;
  title: string;
  question: string;
  textAlternative: string;
}

export interface InsightDataFlowVisual extends InsightVisualBase {
  variant: 'data-flow';
  nodes: InsightDataFlowNode[];
  edges: InsightDataFlowEdge[];
}

export interface InsightBeforeAfterVisual extends InsightVisualBase {
  variant: 'before-after';
  showActorRoleLabels?: boolean;
  panels: [InsightArchitecturePanel, InsightArchitecturePanel];
}

export type InsightVisual = InsightDataFlowVisual | InsightBeforeAfterVisual;

/**
 * 회고형 글을 편 번호 순서로 묶는 연재다.
 * `id`는 영문 소문자·숫자·하이픈이고 연재 사이에서 유일하다.
 */
export interface InsightSeriesDto {
  id: string;
  title: string;
  summary: string;
}

export type InsightImageSourceKind = 'app-screen' | 'user-flow' | 'document' | 'figjam' | 'photo';

/**
 * 회고형 본문 이미지 한 장의 공개 확인 기록이다.
 * 공개 여부 필드를 따로 두지 않으므로 데이터 파일에 있는 기록의 `ownerApproved`는 늘 `true`여야 한다.
 */
export interface InsightImageDisclosure {
  /** `/retrospectives/<featureSlug>/<file>` 형태의 공개 경로 */
  src: string;
  /** 본문 Markdown 이미지의 대체 텍스트와 같아야 한다 */
  alt: string;
  sourceKind: InsightImageSourceKind;
  ownerApproved: boolean;
}

export interface InsightRetrospectiveMetadata {
  seriesId: string;
  /** 연재 안에서 1부터 빈틈과 중복 없이 이어지는 편 번호 */
  episode: number;
  /** 글이 돌아보는 기간. `YYYY-MM`이고 한 달이면 시작과 끝이 같다. 쓴 날(`date`)과 구분된다 */
  period: { start: string; end: string };
  /** 이미지가 없으면 빈 배열 */
  images: InsightImageDisclosure[];
}

export interface InsightDto {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  date: Date | string;
  /**
   * 참고: Prisma SQLite에서는 JSON 문자열로 저장되지만,
   * DTO에서는 배열 형태로 표현 및 반환됩니다.
   */
  tags: string[];
  readTime: string;
  featureSlug?: string | null;
  studySlug?: string | null;
  editorial?: InsightEditorialMetadata | null;
  visual?: InsightVisual | null;
  /** 회고형 글에만 있다. 있으면 `editorial`, `visual`, `studySlug`는 비어 있다 */
  retrospective?: InsightRetrospectiveMetadata | null;
  createdAt: Date | string;
  updatedAt: Date | string;
}

/**
 * 새로운 인사이트 생성을 위한 DTO
 */
export type CreateInsightDto = Omit<InsightDto, 'id' | 'createdAt' | 'updatedAt'>;

/**
 * 기존 인사이트 수정을 위한 DTO
 */
export type UpdateInsightDto = Partial<CreateInsightDto>;

/**
 * 인사이트 이전글, 다음글 네비게이션을 위한 DTO
 */
export interface InsightNavigationDto {
  slug: string;
  title: string;
  /** 회고형 편 사이의 이동일 때만 있다 */
  episode?: number;
}

/**
 * 인사이트 연도별 아카이브 데이터를 위한 DTO
 */
export interface InsightArchiveDto {
  year: string;
  insights: (Pick<InsightDto, 'id' | 'slug' | 'title' | 'date' | 'tags'> & { isRetrospective: boolean })[];
}

/**
 * 인사이트 태그 클라우드를 위한 DTO
 */
export interface InsightTagDto {
  tag: string;
  count: number;
}
