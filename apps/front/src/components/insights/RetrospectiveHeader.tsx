import Link from 'next/link';

import { Clock } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import type { RetrospectiveContext } from '@/data/portfolio';
import { RETROSPECTIVE_BADGE_LABEL } from '@/data/portfolio/insight-editorial-labels';
import { formatRetrospectiveWrittenDate } from '@/data/portfolio/insight-retrospective';

interface RetrospectiveHeaderProps {
  context: RetrospectiveContext;
  /** 쓴 날(공개일). 돌아보는 시기와 따로 보여 지난 날짜로 쓴 글처럼 읽히지 않게 한다 */
  date: Date | string;
  readTime: string;
}

export function RetrospectiveHeader({ context, date, readTime }: RetrospectiveHeaderProps) {
  const { series, episode, episodeCount, periodLabel, feature } = context;

  return (
    <div className='min-w-0 space-y-3 border-b pb-8 text-sm text-muted-foreground'>
      <div className='flex flex-wrap items-center gap-x-4 gap-y-2'>
        <Badge variant='outline'>{RETROSPECTIVE_BADGE_LABEL}</Badge>
        <span className='font-semibold text-foreground'>
          {episode}/{episodeCount}편
        </span>
        <span>회고 대상 시기 {periodLabel}</span>
        <span>쓴 날 {formatRetrospectiveWrittenDate(date)}</span>
        <span className='flex items-center gap-1'>
          <Clock className='h-4 w-4' />
          {readTime}
        </span>
      </div>
      <p className='flex flex-wrap gap-x-4 gap-y-1 [overflow-wrap:anywhere]'>
        <span className='font-medium text-foreground'>{series.title}</span>
        <Link href={`/projects/${feature.slug}`} className='text-primary underline-offset-4 hover:underline'>
          작업물: {feature.title}
        </Link>
      </p>
    </div>
  );
}
