import Link from 'next/link';

import type { RetrospectiveEpisodeSummary } from '@/data/portfolio';

interface RetrospectiveTimelineProps {
  /** 편 번호 오름차순 */
  episodes: RetrospectiveEpisodeSummary[];
  /** 한 작업물 안에서 쓸 때는 작업물 이름을 되풀이하지 않는다 */
  showFeature?: boolean;
}

export function RetrospectiveTimeline({ episodes, showFeature = false }: RetrospectiveTimelineProps) {
  return (
    <ol className='space-y-4 border-l-2 border-zinc-200 pl-4 dark:border-zinc-800'>
      {episodes.map((episode) => (
        <li key={episode.slug} className='flex min-w-0 gap-3'>
          <span className='shrink-0 font-mono text-sm font-semibold leading-6 text-primary'>{episode.episode}편</span>
          <div className='min-w-0 space-y-1'>
            <Link
              href={`/insights/${episode.slug}`}
              className='block font-medium underline-offset-4 transition-colors hover:text-primary hover:underline [overflow-wrap:anywhere]'
            >
              {episode.title}
            </Link>
            <p className='text-sm text-muted-foreground [overflow-wrap:anywhere]'>
              <span className='sr-only'>회고 대상 시기 </span>
              {episode.periodLabel}
              {showFeature ? ` · 작업물: ${episode.feature.title}` : null}
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}
