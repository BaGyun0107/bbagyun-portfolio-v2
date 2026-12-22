import Link from 'next/link';

import { AuthorAside } from '@/components/insights/AuthorAside';
import { InsightSeriesSection } from '@/components/insights/InsightSeriesSection';
import { InsightTabs } from '@/components/insights/InsightTabs';
import { toInsightRecord } from '@/components/insights/to-insight-record';
import { ContactBand } from '@/components/layout/ContactBand';
import { PageHeader } from '@/components/layout/PageHeader';
import { MonthlyRecordList } from '@/components/reading/MonthlyRecordList';
import { getAllInsights, getFeatureBySlug, getInsightSeriesOverviews } from '@/data/portfolio';
import { createPageMetadata } from '@/lib/site';

const LEAD = '‘어떻게’보다 ‘왜’에 집중하며, 아키텍처 설계 과정의 트레이드오프를 조율한 기술 회고입니다.';
const ASIDE_FEATURE_LIMIT = 3;
const LINK_CLASS = 'font-medium text-link underline-offset-4 hover:underline';

export const metadata = createPageMetadata({ title: '인사이트', description: LEAD, path: '/insights' });

export default function InsightsPage() {
  const insights = getAllInsights();
  const seriesOverviews = getInsightSeriesOverviews();
  const recentFeatures = [...new Set(insights.flatMap(({ featureSlug }) => featureSlug ?? []))]
    .slice(0, ASIDE_FEATURE_LIMIT)
    .flatMap((slug) => getFeatureBySlug(slug) ?? []);

  const posts = (
    <div className='wrap grid items-start gap-20 pb-20 pt-12 tablet:pb-28 desktop:grid-cols-[minmax(0,8fr)_minmax(0,3fr)]'>
      <MonthlyRecordList records={insights.map(toInsightRecord)} />
      <AuthorAside features={recentFeatures} />
    </div>
  );

  return (
    <>
      <PageHeader title='인사이트' lead={LEAD} className='pb-10'>
        <p className='mt-6 flex gap-5 text-[15px]'>
          <Link href='/insights/archive' className={LINK_CLASS}>
            아카이브
          </Link>
          <Link href='/insights/tags' className={LINK_CLASS}>
            태그
          </Link>
        </p>
      </PageHeader>
      {seriesOverviews.length > 0 ? (
        <InsightTabs
          label='인사이트 묶음'
          tabs={[
            { id: 'posts', label: '기술 글', count: insights.length, panel: posts },
            {
              id: 'series',
              label: '회고 연재',
              count: seriesOverviews.reduce((total, { episodeCount }) => total + episodeCount, 0),
              panel: seriesOverviews.map((series) => <InsightSeriesSection key={series.id} series={series} />)
            }
          ]}
        />
      ) : (
        posts
      )}
      <ContactBand />
    </>
  );
}
