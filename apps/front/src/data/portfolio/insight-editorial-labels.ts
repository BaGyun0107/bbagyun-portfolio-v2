import type { InsightType } from './types/insight.dto';

export const INSIGHT_TYPE_LABELS = {
  'project-case': '프로젝트 사례형',
  'technical-exploration': '기술 탐구형',
  retrospective: '회고형'
} as const satisfies Readonly<Record<InsightType, string>>;

/** 글 머리·보관함·태그에서 회고형을 구분하는 짧은 표시다. 유형 이름은 `INSIGHT_TYPE_LABELS.retrospective`를 쓴다. */
export const RETROSPECTIVE_BADGE_LABEL = '회고';
