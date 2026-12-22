import Link from 'next/link';

import type { FeatureRetrospectiveGroup } from '@/data/portfolio';
import { formatKoreanPeriod } from '@/lib/format-date';

interface ProjectRetrospectivesProps {
  /** 이 작업물에 연결된 회고 편을 연재별로 묶은 것. 비어 있으면 영역 자체를 그리지 않는다 */
  groups: FeatureRetrospectiveGroup[];
}

export const PROJECT_RETROSPECTIVES_SECTION = { id: 'project-retrospectives', label: '이 작업의 회고' } as const;

const HEADING_ID = 'project-retrospectives-title';
const LINK_CLASS = 'inline-block text-link underline underline-offset-3 hover:text-link-hover';

export function ProjectRetrospectives({ groups }: ProjectRetrospectivesProps) {
  if (groups.length === 0) return null;

  return (
    <section
      id={PROJECT_RETROSPECTIVES_SECTION.id}
      aria-labelledby={HEADING_ID}
      className='mt-14 min-w-0 scroll-mt-20 tablet:mt-18'
    >
      <h2 id={HEADING_ID} className='text-[clamp(1.5rem,2.2vw,1.875rem)] font-bold leading-[1.3] tracking-[-0.025em]'>
        {PROJECT_RETROSPECTIVES_SECTION.label}
      </h2>
      {groups.map(({ series, episodes }) => (
        <div key={series.id} className='mt-4 min-w-0'>
          <h3 className='text-[19px] font-semibold [overflow-wrap:anywhere]'>{series.title}</h3>
          <ol className='mt-3 grid gap-3'>
            {episodes.map(({ slug, title, episode, periodLabel }) => (
              <li key={slug} className='min-w-0'>
                <Link href={`/insights/${slug}`} className={`${LINK_CLASS} [overflow-wrap:anywhere]`}>
                  {episode}편 · {title}
                </Link>
                <p className='text-[13px] text-muted-foreground'>회고 대상 시기 {formatKoreanPeriod(periodLabel)}</p>
              </li>
            ))}
          </ol>
        </div>
      ))}
      <p className='mt-6'>
        <Link href='/insights#series' className={LINK_CLASS}>
          연재 전체 보기
        </Link>
      </p>
    </section>
  );
}
