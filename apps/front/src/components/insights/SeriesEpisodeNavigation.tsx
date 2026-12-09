import Link from 'next/link';

import { ArrowLeft, ArrowRight } from 'lucide-react';

import type { InsightNavigationDto } from '@/data/portfolio';

interface SeriesEpisodeNavigationProps {
  seriesTitle: string;
  /** 같은 연재의 바로 앞 편. 첫 편이면 `null` */
  prev: InsightNavigationDto | null;
  /** 같은 연재의 바로 뒤 편. 마지막 공개 편이면 `null` */
  next: InsightNavigationDto | null;
}

const LINK_CLASS =
  'group flex min-w-0 flex-1 basis-64 flex-col gap-2 rounded-lg border border-transparent bg-zinc-50 p-4 transition-colors hover:border-zinc-200 hover:bg-zinc-100 dark:bg-zinc-900/50 dark:hover:border-zinc-800 dark:hover:bg-zinc-900';

const LABEL_CLASS =
  'flex items-center text-sm font-medium text-muted-foreground transition-colors group-hover:text-primary';

const toAccessibleName = (direction: string, { episode, title }: InsightNavigationDto): string =>
  episode ? `${direction}: ${episode}편 ${title}` : `${direction}: ${title}`;

export function SeriesEpisodeNavigation({ seriesTitle, prev, next }: SeriesEpisodeNavigationProps) {
  if (!prev && !next) return null;

  // 없는 방향은 자리 채움 요소 없이 생략한다. 다음 편만 있을 때도 오른쪽에 붙도록 ml-auto로 민다.
  return (
    <nav aria-label={`${seriesTitle} 연재 이동`} className='flex flex-wrap gap-4 border-t pt-8'>
      {prev ? (
        <Link
          href={`/insights/${prev.slug}`}
          aria-label={toAccessibleName('이전 편', prev)}
          className={`${LINK_CLASS} items-start`}
        >
          <span className={LABEL_CLASS}>
            <ArrowLeft className='mr-2 h-4 w-4' /> 이전 편
          </span>
          <span className='max-w-full font-semibold [overflow-wrap:anywhere]'>{prev.title}</span>
        </Link>
      ) : null}
      {next ? (
        <Link
          href={`/insights/${next.slug}`}
          aria-label={toAccessibleName('다음 편', next)}
          className={`${LINK_CLASS} ml-auto items-end text-right`}
        >
          <span className={LABEL_CLASS}>
            다음 편 <ArrowRight className='ml-2 h-4 w-4' />
          </span>
          <span className='max-w-full font-semibold [overflow-wrap:anywhere]'>{next.title}</span>
        </Link>
      ) : null}
    </nav>
  );
}
