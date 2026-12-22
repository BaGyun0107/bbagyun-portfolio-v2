import Link from 'next/link';

import type { InsightSeriesOverview, RetrospectiveEpisodeSummary } from '@/data/portfolio';
import { getFeatureLabel } from '@/data/portfolio/feature-display';
import { formatKoreanPeriod } from '@/lib/format-date';

interface InsightSeriesSectionProps {
  series: InsightSeriesOverview;
}

interface FeatureRange {
  feature: RetrospectiveEpisodeSummary['feature'];
  start: number;
  end: number;
}

/** 이어지는 편을 작업물별로 묶는다. 예: `pickEat 1~5편 · 다시장 6~11편` */
const getFeatureRanges = (episodes: RetrospectiveEpisodeSummary[]): FeatureRange[] =>
  episodes.reduce<FeatureRange[]>((ranges, { feature, episode }) => {
    const last = ranges.at(-1);
    if (last?.feature.slug === feature.slug) return [...ranges.slice(0, -1), { ...last, end: episode }];

    return [...ranges, { feature, start: episode, end: episode }];
  }, []);

export function InsightSeriesSection({ series }: InsightSeriesSectionProps) {
  const headingId = `insight-series-${series.id}`;

  return (
    <section
      aria-labelledby={headingId}
      className='wrap grid items-start gap-10 pb-28 pt-14 desktop:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] desktop:gap-16 desktop:pt-20'
    >
      <div className='grid justify-items-start gap-3.5 desktop:sticky desktop:top-[89px]'>
        <h2
          id={headingId}
          className='text-[clamp(1.75rem,2.6vw,2.25rem)] font-bold leading-[1.25] tracking-[-0.03em] [overflow-wrap:anywhere]'
        >
          {series.title}
        </h2>
        <p className='text-base leading-[1.75] text-muted-foreground'>{series.summary}</p>
        <Link
          href={`/insights/${series.firstEpisodeSlug}`}
          aria-label={`${series.title} 처음부터 읽기`}
          className='mt-2 inline-flex h-12 items-center rounded-full bg-primary px-[26px] font-semibold text-primary-foreground hover:bg-primary-hover'
        >
          처음부터 읽기
        </Link>
      </div>

      <div className='min-w-0'>
        <ol className='-mt-3'>
          {series.episodes.map(({ slug, title, episode, periodLabel, feature, readTimeLabel }) => (
            <li key={slug}>
              <Link
                href={`/insights/${slug}`}
                className='group grid grid-cols-[40px_minmax(0,1fr)] items-baseline gap-5 border-b py-[18px] tablet:grid-cols-[48px_minmax(0,1fr)]'
              >
                <span className='text-[13px] text-muted-foreground'>{episode}편</span>
                <span className='grid min-w-0 gap-1'>
                  <span className='text-base font-semibold leading-[1.45] tracking-[-0.01em] [overflow-wrap:anywhere] group-hover:text-link tablet:text-lg'>
                    {title}
                  </span>
                  <span className='text-[13px] text-muted-foreground'>
                    <span className='sr-only'>회고 대상 시기 </span>
                    {[formatKoreanPeriod(periodLabel), getFeatureLabel(feature), readTimeLabel].join(' · ')}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
        <p className='mt-4 text-[13px] text-muted-foreground'>
          {getFeatureRanges(series.episodes).map(({ feature, start, end }, index) => (
            <span key={`${feature.slug}-${start}`}>
              {index > 0 ? ' · ' : null}
              <Link
                href={`/projects/${feature.slug}`}
                className='text-foreground underline underline-offset-3 hover:text-link'
              >
                {getFeatureLabel(feature)}
              </Link>{' '}
              {start === end ? `${start}편` : `${start}~${end}편`}
            </span>
          ))}
        </p>
      </div>
    </section>
  );
}
