import Link from 'next/link';

import { FeatureBlueprint } from '@/components/illustrations/Illustration';
import { Avatar } from '@/components/layout/Avatar';
import type { FeatureDto } from '@/data/portfolio';
import { getFeatureDisplay } from '@/data/portfolio/feature-display';
import { AUTHOR_NAME, getAuthorIntroduction } from '@/lib/author';

interface AuthorAsideProps {
  /** 최근 글에 나오는 작업물 */
  features: FeatureDto[];
}

export function AuthorAside({ features }: AuthorAsideProps) {
  return (
    <aside aria-label='글쓴이' className='sticky top-[89px] hidden justify-items-start gap-3 desktop:grid'>
      <Avatar alt='' className='size-[72px]' />
      <p className='mt-1 text-xl font-bold tracking-[-0.02em]'>{AUTHOR_NAME}</p>
      <p className='text-[15px] leading-[1.7] text-muted-foreground'>{getAuthorIntroduction()}</p>
      <Link href='/about' className='font-medium text-link underline-offset-4 hover:underline'>
        소개 읽기
      </Link>
      {features.length > 0 ? (
        <ul aria-label='글에 나오는 작업물' className='mt-[22px] grid w-full gap-3.5 border-t pt-[22px]'>
          {features.map(({ slug, title }) => (
            <li key={slug}>
              <Link
                href={`/projects/${slug}`}
                className='grid grid-cols-[96px_1fr] items-center gap-3 text-sm font-medium leading-[1.45] hover:text-link'
              >
                <FeatureBlueprint slug={slug} className='rounded-lg' />
                {getFeatureDisplay(slug)?.shortTitle ?? title}
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </aside>
  );
}
