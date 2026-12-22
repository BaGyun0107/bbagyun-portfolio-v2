import Link from 'next/link';

import { PageHeader } from '@/components/layout/PageHeader';
import { NextCard } from '@/components/reading/NextCard';
import { ProgressNavigation } from '@/components/reading/ProgressNavigation';
import { MarkdownViewer } from '@/components/ui/MarkdownViewer';
import type {
  InsightDto,
  InsightNavigationDto,
  RetrospectiveContext,
  RetrospectiveEpisodeSummary
} from '@/data/portfolio';
import { getFeatureLabel } from '@/data/portfolio/feature-display';
import { formatKoreanDate, formatKoreanPeriod, formatReadTime } from '@/lib/format-date';

interface RetrospectiveArticleProps {
  insight: InsightDto;
  context: RetrospectiveContext;
  /** 같은 연재의 모든 공개 편. 편 번호 오름차순 */
  episodes: RetrospectiveEpisodeSummary[];
  prev: InsightNavigationDto | null;
  next: (InsightNavigationDto & { excerpt: string }) | null;
}

const toEpisodeItem = ({ slug, title, episode }: InsightNavigationDto) => ({
  href: `/insights/${slug}`,
  label: episode ? `${episode}편 ${title}` : title
});

export function RetrospectiveArticle({ insight, context, episodes, prev, next }: RetrospectiveArticleProps) {
  const { series, episode, episodeCount, periodLabel, feature } = context;
  const nextEpisode = episodes.find(({ slug }) => slug === next?.slug);

  return (
    <>
      <ProgressNavigation
        label={`${series.title} 연재 이동`}
        list={{ href: '/insights#series', label: '회고 연재' }}
        items={episodes.map(toEpisodeItem)}
        position={episode}
        prev={prev ? { ...toEpisodeItem(prev), text: '이전 편' } : null}
        next={next ? { ...toEpisodeItem(next), text: '다음 편' } : null}
      />
      <article>
        <PageHeader
          title={insight.title}
          // 이어지는 조각을 span으로 나눠 줄이 바뀌어도 한 정보가 중간에서 끊기지 않게 한다.
          meta={
            <>
              <span className='inline-block'>
                {series.title} {episode}편
              </span>{' '}
              · <span className='inline-block'>회고 대상 시기 {formatKoreanPeriod(periodLabel)}</span> ·{' '}
              <span className='inline-block'>쓴 날 {formatKoreanDate(insight.date)}</span> ·{' '}
              <span className='inline-block'>{formatReadTime(insight.readTime)}</span> ·{' '}
              <span className='inline-block'>
                작업물{' '}
                <Link
                  href={`/projects/${feature.slug}`}
                  aria-label={`작업물: ${feature.title}`}
                  className='text-foreground underline underline-offset-3 hover:text-link'
                >
                  {getFeatureLabel(feature)}
                </Link>
              </span>
            </>
          }
          className='pb-10 tablet:pb-14'
        />
        <div className='wrap pb-8'>
          <MarkdownViewer content={insight.content} className='reading-essay max-w-[680px]' />
        </div>
      </article>
      {next && nextEpisode ? (
        <NextCard
          label='다음 편'
          meta={`${nextEpisode.episode} / ${episodeCount} · ${formatKoreanPeriod(nextEpisode.periodLabel)}`}
          href={`/insights/${next.slug}`}
          title={next.title}
          description={next.excerpt}
        />
      ) : null}
    </>
  );
}
