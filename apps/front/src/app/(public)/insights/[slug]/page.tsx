import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';

import { RetrospectiveArticle } from '@/components/insights/RetrospectiveArticle';
import { TechnicalArticle } from '@/components/insights/TechnicalArticle';
import { ContactBand } from '@/components/layout/ContactBand';
import {
  getFeatureBySlug,
  getInsightBySlug,
  getInsightNavigation,
  getInsightRouteSlugs,
  getInsightSeriesOverviews,
  getRetrospectiveContext,
  getStudyBySlug,
  resolveInsightAlias
} from '@/data/portfolio';
import { createPageMetadata } from '@/lib/site';

interface InsightDetailPageProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return getInsightRouteSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: InsightDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const insight = getInsightBySlug(slug);
  if (!insight) return {};

  return createPageMetadata({ title: insight.title, description: insight.excerpt, path: `/insights/${slug}` });
}

export default async function InsightDetailPage({ params }: InsightDetailPageProps) {
  const { slug } = await params;
  const canonicalSlug = resolveInsightAlias(slug);
  if (canonicalSlug) permanentRedirect(`/insights/${canonicalSlug}`);

  const insight = getInsightBySlug(slug);
  if (!insight) notFound();

  const { prev, next } = getInsightNavigation(slug);
  const context = getRetrospectiveContext(slug);

  return (
    <>
      {context ? (
        <RetrospectiveArticle
          insight={insight}
          context={context}
          episodes={getInsightSeriesOverviews().find(({ id }) => id === context.series.id)?.episodes ?? []}
          prev={prev}
          next={next && { ...next, excerpt: getInsightBySlug(next.slug)?.excerpt ?? '' }}
        />
      ) : (
        <TechnicalArticle
          insight={insight}
          feature={insight.featureSlug ? getFeatureBySlug(insight.featureSlug) : null}
          study={insight.studySlug ? getStudyBySlug(insight.studySlug) : null}
          prev={prev}
          next={next}
        />
      )}
      <ContactBand />
    </>
  );
}
