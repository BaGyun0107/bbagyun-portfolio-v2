import Link from 'next/link';

import { ContactBand } from '@/components/layout/ContactBand';
import { PageHeader } from '@/components/layout/PageHeader';
import { TextLink } from '@/components/reading/TextLink';
import { getInsightArchive } from '@/data/portfolio';
import { RETROSPECTIVE_BADGE_LABEL } from '@/data/portfolio/insight-editorial-labels';
import { createPageMetadata } from '@/lib/site';

const LEAD = '기록된 모든 인사이트를 연도별로 확인하세요.';

export const metadata = createPageMetadata({ title: '아카이브', description: LEAD, path: '/insights/archive' });

export default function InsightsArchivePage() {
  return (
    <>
      <PageHeader title='아카이브' lead={LEAD}>
        <p className='mt-6 text-[15px]'>
          <TextLink href='/insights'>인사이트 목록</TextLink>
        </p>
      </PageHeader>
      <div className='wrap grid gap-12 pb-20 tablet:pb-28'>
        {getInsightArchive().map(({ year, insights }) => (
          <div key={year} className='grid gap-5 border-t pt-7 tablet:grid-cols-[120px_minmax(0,1fr)] tablet:gap-8'>
            <h2 className='text-[15px] font-semibold leading-normal'>{year}</h2>
            <ul>
              {insights.map(({ id, slug, title, date, isRetrospective }) => {
                const written = new Date(date);

                return (
                  <li key={id} className='border-b first:-mt-3'>
                    <Link
                      href={`/insights/${slug}`}
                      className='group grid gap-1 py-3 tablet:grid-cols-[88px_minmax(0,1fr)_auto] tablet:items-baseline tablet:gap-4'
                    >
                      <time dateTime={written.toISOString().slice(0, 10)} className='text-[13px] text-muted-foreground'>
                        {written.getUTCMonth() + 1}월 {written.getUTCDate()}일
                      </time>
                      <span className='text-base font-medium leading-normal [overflow-wrap:anywhere] group-hover:text-link'>
                        {title}
                      </span>
                      {isRetrospective ? (
                        <span className='text-[13px] text-muted-foreground'>{RETROSPECTIVE_BADGE_LABEL}</span>
                      ) : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
      <ContactBand />
    </>
  );
}
