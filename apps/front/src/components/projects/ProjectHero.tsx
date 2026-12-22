import { FeatureBlueprint } from '@/components/illustrations/Illustration';
import { InlineMarkdown } from '@/components/ui/InlineMarkdown';
import type { FeatureDto, FeatureMetric } from '@/data/portfolio';
import { getFeatureDisplay } from '@/data/portfolio/feature-display';
import { formatKoreanPeriod } from '@/lib/format-date';

import { getMetricNote } from './metric-labels';

interface ProjectHeroProps {
  feature: Pick<FeatureDto, 'slug' | 'title' | 'description' | 'period' | 'team' | 'status'>;
  highlights: FeatureMetric[];
}

export function ProjectHero({ feature, highlights }: ProjectHeroProps) {
  const display = getFeatureDisplay(feature.slug);
  const metrics = (display?.heroMetrics ?? []).flatMap(({ id, value, note }) => {
    const metric = highlights.find((highlight) => highlight.id === id);
    if (!metric) return [];

    return [
      {
        id,
        label: metric.label,
        value: formatKoreanPeriod(value ?? metric.value),
        note: [getMetricNote(metric), note].filter(Boolean).join(' · ')
      }
    ];
  });
  const facts = [
    feature.period && formatKoreanPeriod(feature.period),
    feature.team,
    display?.statusLabel ?? feature.status
  ].filter(Boolean);

  return (
    <section
      data-project-hero
      aria-labelledby='project-title'
      className='wrap grid items-center gap-10 py-14 tablet:py-18 desktop:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] desktop:gap-14 desktop:py-24'
    >
      <div className='min-w-0'>
        <h1
          id='project-title'
          className='text-[clamp(2.25rem,4vw,3.5rem)] font-bold leading-[1.12] tracking-[-0.03em] [overflow-wrap:anywhere]'
        >
          {feature.title}
        </h1>
        <InlineMarkdown
          content={feature.description}
          className='mt-5 block max-w-[32em] text-base leading-[1.75] text-muted-foreground tablet:text-[17px]'
        />
        {metrics.length > 0 ? (
          <dl className='mt-8 grid grid-cols-2 gap-5 border-t pt-[22px]'>
            {metrics.map(({ id, label, value, note }) => (
              <div key={id}>
                <dt className='text-[13px] text-muted-foreground'>{label}</dt>
                <dd className='mt-1.5 grid gap-0.5'>
                  <span className='text-balance text-[clamp(18px,1.5vw,21px)] font-semibold leading-[1.3] tracking-[-0.02em] tabular-nums text-link'>
                    {value}
                  </span>
                  <span className='text-xs text-muted-foreground'>{note}</span>
                </dd>
              </div>
            ))}
          </dl>
        ) : null}
        <p data-project-facts className='mt-7 text-[13px] leading-normal text-muted-foreground'>
          {facts.join(' · ')}
        </p>
      </div>

      <figure className='min-w-0'>
        <FeatureBlueprint slug={feature.slug} className='border' />
        {display ? (
          <figcaption className='mt-2.5 text-[13px] leading-normal text-muted-foreground'>
            {display.blueprintCaption}
          </figcaption>
        ) : null}
      </figure>
    </section>
  );
}
