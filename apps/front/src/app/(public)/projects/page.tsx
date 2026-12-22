import Link from 'next/link';

import { FeatureBlueprint } from '@/components/illustrations/Illustration';
import { ContactBand } from '@/components/layout/ContactBand';
import { PageHeader } from '@/components/layout/PageHeader';
import { InlineMarkdown } from '@/components/ui/InlineMarkdown';
import { getAllFeatures } from '@/data/portfolio';
import { formatKoreanPeriod } from '@/lib/format-date';
import { createPageMetadata } from '@/lib/site';

const LEAD = '단순한 기능 구현을 넘어, 견고한 아키텍처로 비즈니스 문제를 해결한 실무 프로젝트 기록입니다.';

export const metadata = createPageMetadata({ title: '작업물', description: LEAD, path: '/projects' });

export default function ProjectsPage() {
  const features = getAllFeatures();

  return (
    <>
      <PageHeader
        title={
          <>
            작업물 <span className='font-medium text-muted-foreground'>{features.length}건</span>
          </>
        }
        lead={LEAD}
      />
      <ul className='wrap grid pt-4 gap-x-12 gap-y-14 pb-20 tablet:grid-cols-2 tablet:gap-y-18 tablet:pb-28'>
        {features.map(({ slug, title, description, period, team, techStack }) => (
          <li key={slug} className='min-w-0'>
            <Link href={`/projects/${slug}`} className='group grid gap-[18px] tablet:gap-[22px]'>
              <FeatureBlueprint
                slug={slug}
                className='border motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover:-translate-y-[3px]'
              />
              <span className='grid min-w-0 gap-2'>
                <span className='text-balance text-[19px] font-bold leading-[1.35] tracking-[-0.02em] group-hover:text-link tablet:text-[22px]'>
                  {title}
                </span>
                <span className='text-[13px] leading-normal text-muted-foreground'>
                  {[period && formatKoreanPeriod(period), team].filter(Boolean).join(' · ')}
                </span>
                <InlineMarkdown
                  content={description}
                  className='mt-1 text-[15px] leading-[1.75] text-muted-foreground tablet:text-base'
                />
                <span className='mt-1 font-mono text-[12.5px] leading-[1.7] text-muted-foreground'>
                  {techStack.join(' · ')}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <ContactBand />
    </>
  );
}
