import Link from 'next/link';
import type { CSSProperties } from 'react';

import { FeatureBlueprint, getFeatureArtKey } from '@/components/illustrations/Illustration';
import { getAllFeatures } from '@/data/portfolio';
import { getFeatureDisplay } from '@/data/portfolio/feature-display';
import { formatKoreanPeriod } from '@/lib/format-date';

const REVEAL_COLUMNS = 4;

export function HomeWorks() {
  const features = getAllFeatures();

  return (
    <section
      id='works'
      tabIndex={-1}
      aria-labelledby='works-title'
      className='scene-works wrap flex scroll-mt-(--header-height) flex-col justify-center py-20 tablet:py-28 desktop:min-h-svh'
    >
      <div
        data-works-head
        className='mb-10 grid items-end gap-x-16 gap-y-6 desktop:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]'
      >
        <h2 id='works-title' className='text-[clamp(2rem,4vw,3.5rem)] font-bold leading-[1.1] tracking-[-0.035em]'>
          <span className='line-mask' data-line=''>
            <span>
              작업물 <span className='font-medium text-muted-foreground'>{features.length}건</span>
            </span>
          </span>
        </h2>
        <p className='leading-[1.7] text-muted-foreground'>
          예약, 주문, 인증, 운영 도구까지. 2023년부터 만들고 운영한 시스템입니다.
        </p>
      </div>
      <ul
        data-works-grid
        className='grid grid-cols-2 gap-x-3 gap-y-7 desktop:grid-cols-5 desktop:gap-x-5 desktop:gap-y-10'
      >
        {features.map(({ slug, title, period, team }, index) => {
          const display = getFeatureDisplay(slug);

          return (
            <li
              key={slug}
              data-reveal=''
              className='min-w-0'
              style={{ '--reveal-delay': `${(index % REVEAL_COLUMNS) * 0.1}s` } as CSSProperties}
            >
              <Link href={`/projects/${slug}`} className='group block'>
                <span
                  data-blueprint={getFeatureArtKey(slug)}
                  className='block motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover:-translate-y-[3px]'
                >
                  <FeatureBlueprint slug={slug} className='max-tablet:rounded-xl' />
                </span>
                <span data-work-caption className='mt-3 grid gap-1.5 tablet:mt-4'>
                  <span className='text-[15px] font-semibold leading-[1.4] tracking-[-0.01em] group-hover:text-link tablet:text-[17px]'>
                    {display?.shortTitle ?? title}
                  </span>
                  <span className='text-xs leading-normal text-muted-foreground tablet:text-[13px]'>
                    {period ? <span className='max-tablet:block'>{formatKoreanPeriod(period)}</span> : null}
                    <span className='max-tablet:hidden'> · </span>
                    <span className='max-tablet:block'>{display?.shortTeam ?? team}</span>
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
