import { PageHeader } from '@/components/layout/PageHeader';
import { DetailList } from '@/components/reading/DetailList';
import { ReadingLayout } from '@/components/reading/ReadingLayout';
import { TextLink } from '@/components/reading/TextLink';
import { MarkdownViewer } from '@/components/ui/MarkdownViewer';
import type { FeatureDto, InsightDto, InsightNavigationDto, StudyDto } from '@/data/portfolio';
import { formatKoreanDate, formatReadTime } from '@/lib/format-date';
import { extractMarkdownHeadings } from '@/lib/markdown-headings';

import { InsightVisual } from './InsightVisual';
import { getInsightKindLabel } from './to-insight-record';

interface TechnicalArticleProps {
  insight: InsightDto;
  feature: FeatureDto | null;
  study: StudyDto | null;
  prev: InsightNavigationDto | null;
  next: InsightNavigationDto | null;
}

const VISUAL_SECTION_ID = 'visual';

export function TechnicalArticle({ insight, feature, study, prev, next }: TechnicalArticleProps) {
  const kindLabel = getInsightKindLabel(insight);
  const sections = [
    ...(insight.visual ? [{ id: VISUAL_SECTION_ID, label: insight.visual.title }] : []),
    ...extractMarkdownHeadings(insight.content)
  ];
  const toInsightLink = (target: InsightNavigationDto | null) =>
    target ? <TextLink href={`/insights/${target.slug}`}>{target.title}</TextLink> : null;

  return (
    <article>
      <PageHeader
        title={insight.title}
        lead={insight.excerpt}
        meta={
          <>
            <time dateTime={new Date(insight.date).toISOString().slice(0, 10)}>{formatKoreanDate(insight.date)}</time> ·{' '}
            {formatReadTime(insight.readTime)}
            {kindLabel ? (
              <>
                {' '}
                · <span>{kindLabel}</span>
              </>
            ) : null}
          </>
        }
        className='pb-0 tablet:pb-0'
      />
      <ReadingLayout tocLabel='이 글의 목차' sections={sections} className='pt-10 tablet:pt-14'>
        {insight.visual ? (
          <div id={VISUAL_SECTION_ID} className='mb-14 scroll-mt-20 tablet:mb-18'>
            <InsightVisual visual={insight.visual} />
          </div>
        ) : null}
        <MarkdownViewer content={insight.content} />
        <DetailList
          items={[
            { term: '태그', content: <span>{insight.tags.join(' · ')}</span> },
            {
              term: '관련 작업물',
              content: feature ? <TextLink href={`/projects/${feature.slug}`}>{feature.title}</TextLink> : null
            },
            {
              term: '관련 공부 기록',
              content: study ? <TextLink href={`/study/${study.slug}`}>{study.title}</TextLink> : null
            },
            { term: '이전글', content: toInsightLink(prev) },
            { term: '다음글', content: toInsightLink(next) }
          ]}
        />
      </ReadingLayout>
    </article>
  );
}
