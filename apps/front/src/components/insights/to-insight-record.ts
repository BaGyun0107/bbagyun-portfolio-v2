import type { MonthlyRecord } from '@/components/reading/MonthlyRecordList';
import type { InsightDto } from '@/data/portfolio';
import { INSIGHT_TYPE_LABELS, RETROSPECTIVE_BADGE_LABEL } from '@/data/portfolio/insight-editorial-labels';
import { formatKoreanMonth, formatReadTime } from '@/lib/format-date';

/** 유형이 없는 예전 글은 `null`이다. */
export const getInsightKindLabel = ({
  editorial,
  retrospective
}: Pick<InsightDto, 'editorial' | 'retrospective'>): string | null => {
  if (retrospective) return RETROSPECTIVE_BADGE_LABEL;

  return editorial ? INSIGHT_TYPE_LABELS[editorial.type] : null;
};

export const toInsightRecord = (insight: InsightDto): MonthlyRecord => {
  const date = new Date(insight.date);
  const kindLabel = getInsightKindLabel(insight);

  return {
    href: `/insights/${insight.slug}`,
    title: insight.title,
    description: insight.excerpt,
    tags: insight.tags,
    details: [formatReadTime(insight.readTime), ...(kindLabel ? [kindLabel] : [])],
    month: formatKoreanMonth(date),
    day: { label: `${date.getUTCDate()}일`, dateTime: date.toISOString().slice(0, 10) }
  };
};
