import Link from 'next/link';
import type { CSSProperties } from 'react';

import {
  Illustration,
  getFeatureArtKey,
  hasObjectIllustration,
  type FeatureArtKey
} from '@/components/illustrations/Illustration';
import { HashLink } from '@/components/reading/HashLink';
import { getAllFeatures } from '@/data/portfolio';
import { getFeatureLabel } from '@/data/portfolio/feature-display';
import { AUTHOR_NAME, getAuthorIntroduction } from '@/lib/author';

/** 무대에 떠오르는 차례이자 Tab 순서다. 가운데 하네스는 대표 그림이라 처음부터 보인다. */
const STAGE_ORDER: FeatureArtKey[] = ['harness', 'hotel', 'flower', 'search', 'sso', 'event', 'golf', 'resort'];

const withOrder = (order: number) => ({ '--order': order }) as CSSProperties;

export function HomeHero() {
  const stageFeatures = getAllFeatures()
    .flatMap((feature) => {
      const key = getFeatureArtKey(feature.slug);

      return key && hasObjectIllustration(key) ? [{ feature, key }] : [];
    })
    .sort((a, b) => STAGE_ORDER.indexOf(a.key) - STAGE_ORDER.indexOf(b.key));

  return (
    <section
      aria-labelledby='hero-title'
      className='scene-hero wrap grid items-center gap-12 py-12 tablet:py-18 desktop:min-h-[calc(100svh-var(--header-height))] desktop:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]'
    >
      <div data-scene-text>
        <h1 id='hero-title' className='text-[clamp(2.25rem,3.9vw,3.5rem)] font-bold leading-[1.12] tracking-[-0.035em]'>
          방향을 정하고 깊이를 더하는 개발자, <span className='whitespace-nowrap'>{AUTHOR_NAME}입니다.</span>
        </h1>
        <p className='mt-6 text-base leading-[1.7] text-muted-foreground tablet:text-[17px]'>
          {getAuthorIntroduction()
            .split(' ')
            .map((word, index) => (
              <span key={`${index}-${word}`}>
                {index > 0 ? ' ' : null}
                <span className='hero-word' style={withOrder(index)}>
                  {word}
                </span>
              </span>
            ))}
        </p>
        <div className='mt-6 flex flex-wrap items-center gap-x-6 gap-y-3.5'>
          <HashLink
            href='#works'
            className='inline-flex h-12 items-center rounded-full bg-primary px-[26px] font-semibold text-primary-foreground hover:bg-primary-hover'
          >
            작업물 보기
          </HashLink>
          <HashLink href='#contact' className='font-medium text-link underline-offset-4 hover:underline'>
            문의하기
          </HashLink>
        </div>
        <p className='mt-[18px] text-[13px] leading-normal text-muted-foreground'>
          서울 · 코디웍스 2023년 4월부터 · 새로운 기회 탐색 중
        </p>
      </div>

      <ul aria-label='작업물 그림' className='stage'>
        {stageFeatures.map(({ feature, key }, index) => (
          <li key={feature.slug} data-object={key} className='stage-object' style={withOrder(index - 1)}>
            <span data-object-art className='block'>
              <Illustration name={`iso2-${key}`} />
            </span>
            <Link href={`/projects/${feature.slug}`} aria-label={feature.title} className='stage-object-link'>
              <span aria-hidden='true' className='stage-object-label'>
                {getFeatureLabel(feature)}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
