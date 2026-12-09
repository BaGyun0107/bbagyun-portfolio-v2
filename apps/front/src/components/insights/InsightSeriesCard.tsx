import Link from 'next/link';

import type { InsightSeriesOverview } from '@/data/portfolio';
import { RETROSPECTIVE_BADGE_LABEL } from '@/data/portfolio/insight-editorial-labels';

import { RetrospectiveTimeline } from './RetrospectiveTimeline';

interface InsightSeriesCardProps {
  series: InsightSeriesOverview;
}

export function InsightSeriesCard({ series }: InsightSeriesCardProps) {
  const headingId = `insight-series-${series.id}`;

  return (
    <section
      aria-labelledby={headingId}
      className='min-w-0 rounded-xl border border-primary/20 bg-primary/5 p-6 md:p-8'
    >
      <p className='text-sm font-semibold text-primary'>{RETROSPECTIVE_BADGE_LABEL} 연재</p>
      <h2 id={headingId} className='mt-2 text-2xl font-bold [overflow-wrap:anywhere]'>
        {series.title}
      </h2>
      <p className='mt-2 leading-relaxed text-muted-foreground [overflow-wrap:anywhere]'>{series.summary}</p>
      <div className='mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm'>
        <span className='text-muted-foreground'>총 {series.episodeCount}편</span>
        <Link
          href={`/insights/${series.firstEpisodeSlug}`}
          aria-label={`${series.title} 처음부터 읽기`}
          className='font-medium text-primary underline-offset-4 hover:underline'
        >
          처음부터 읽기
        </Link>
      </div>
      {/* 닫아 두어야 편이 늘어도 아래 기술 글 목록이 밀리지 않는다. */}
      <details className='mt-6 border-t border-primary/20 pt-4'>
        <summary className='w-fit cursor-pointer text-sm font-medium transition-colors hover:text-primary'>
          연표 보기
        </summary>
        <div className='mt-4'>
          <RetrospectiveTimeline episodes={series.episodes} showFeature />
        </div>
      </details>
    </section>
  );
}
