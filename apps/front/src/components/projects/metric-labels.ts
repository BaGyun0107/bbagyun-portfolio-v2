import type { FeatureMetric, FeatureMetricKind } from '@/data/portfolio';
import { formatKoreanPeriod } from '@/lib/format-date';

const METRIC_KIND_LABEL: Record<FeatureMetricKind, string> = {
  measured: '측정값',
  reported: '사용자 보고값',
  estimated: '공개 가격 추정값'
};

export const METRIC_SCOPE_LABEL: Record<FeatureMetricKind, string> = {
  measured: '측정 범위',
  reported: '관찰 범위',
  estimated: '산정 범위'
};

/** 값 옆에 늘 함께 보이는 종류와 기준 시점. 예: `측정값 · 2023년 10월` */
export const getMetricNote = ({ kind, asOf }: Pick<FeatureMetric, 'kind' | 'asOf'>): string =>
  `${METRIC_KIND_LABEL[kind]} · ${formatKoreanPeriod(asOf)}`;
