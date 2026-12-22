import Link from 'next/link';
import type { CSSProperties } from 'react';

import { InlineMarkdown } from '@/components/ui/InlineMarkdown';
import { getAllInsights, getFeatureBySlug, getInsightSeriesOverviews, type InsightDto } from '@/data/portfolio';
import { getFeatureLabel } from '@/data/portfolio/feature-display';
import { formatKoreanDate, formatReadTime } from '@/lib/format-date';
import { cn } from '@/lib/utils';

const RECENT_LIMIT = 5;
const LINK_CLASS = 'font-medium text-link underline-offset-4 hover:underline';

const getInsightMeta = ({ date, readTime, featureSlug }: InsightDto): string => {
  const feature = featureSlug ? getFeatureBySlug(featureSlug) : null;

  return [formatKoreanDate(date), formatReadTime(readTime), feature && getFeatureLabel(feature)]
    .filter(Boolean)
    .join(' · ');
};

export function HomeInsights() {
  const insights = getAllInsights();
  const episodeCount = getInsightSeriesOverviews().reduce((total, series) => total + series.episodeCount, 0);

  return (
    <section id='insights' aria-labelledby='insights-title' data-snap className='bg-muted'>
      <div className='wrap grid items-start gap-10 py-20 tablet:py-[88px] desktop:min-h-svh desktop:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] desktop:content-center desktop:gap-16 desktop:py-28'>
        <div className='grid justify-items-start gap-[22px] desktop:sticky desktop:top-24'>
          <h2 id='insights-title' className='text-[clamp(2rem,4vw,3.5rem)] font-bold leading-[1.1] tracking-[-0.035em]'>
            <span className='line-mask' data-line=''>
              <span>인사이트</span>
            </span>
          </h2>
          <p className='leading-[1.7] text-muted-foreground'>
            ‘어떻게’보다 ‘왜’에 집중하며, 아키텍처 설계 과정의 트레이드오프를 조율한 기술 회고입니다.
          </p>
          <p className='flex flex-wrap gap-x-6 gap-y-2'>
            <Link href='/insights' className={LINK_CLASS}>
              기술 글 {insights.length}편 모두 보기
            </Link>
            {episodeCount > 0 ? (
              <Link href='/insights#series' className={LINK_CLASS}>
                회고 연재 {episodeCount}편
              </Link>
            ) : null}
          </p>
        </div>

        <ul>
          {insights.slice(0, RECENT_LIMIT).map((insight, index) => {
            const isLead = index === 0;

            return (
              <li
                key={insight.slug}
                data-reveal=''
                className='min-w-0'
                style={{ '--reveal-delay': `${(index % 4) * 0.1}s` } as CSSProperties}
              >
                <Link
                  href={`/insights/${insight.slug}`}
                  className={cn('group grid gap-1.5', isLead ? 'gap-2.5 pb-8' : 'border-t py-5')}
                >
                  <span className='text-[13px] leading-normal text-muted-foreground'>{getInsightMeta(insight)}</span>
                  <h3
                    className={cn(
                      'font-semibold [overflow-wrap:anywhere] group-hover:text-link',
                      isLead
                        ? 'text-[clamp(1.3125rem,2.4vw,2.1rem)] leading-[1.35] tracking-[-0.025em]'
                        : 'text-lg leading-[1.45] tracking-[-0.015em] tablet:text-[19px]'
                    )}
                  >
                    {insight.title}
                  </h3>
                  {isLead ? (
                    <InlineMarkdown
                      content={insight.excerpt}
                      className='max-w-[40em] text-[15px] leading-[1.7] text-muted-foreground'
                    />
                  ) : null}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
