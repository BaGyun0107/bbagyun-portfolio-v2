import { MODU_STARTUP_RETROSPECTIVES, MODU_STARTUP_SERIES } from './modu-startup-retrospectives';

import type { InsightRetrospectiveMetadata, InsightSeriesDto } from './types/insight.dto';

export type SeedInsightSeries = InsightSeriesDto;

/**
 * 회고형 글의 seed다. 공부 기록 연결, 독립 유지 이유, 도식 필요성 판정과 구조화 도식을 둘 자리가 없다.
 */
export type SeedRetrospective = {
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  /** 쓴 날(공개일). 돌아보는 시기는 `retrospective.period`에 따로 적는다 */
  date: Date;
  tags: string[];
  readTime: string;
  /** 존재하는 작업물 정확히 하나 */
  featureSlug: string;
  retrospective: InsightRetrospectiveMetadata;
};

// 운영자가 문안을 승인한 연재와 글만 넣는다. 파일에 들어간 글과 이미지가 곧 공개다.
export const REAL_INSIGHT_SERIES: SeedInsightSeries[] = [MODU_STARTUP_SERIES];

export const REAL_RETROSPECTIVES: SeedRetrospective[] = MODU_STARTUP_RETROSPECTIVES;
