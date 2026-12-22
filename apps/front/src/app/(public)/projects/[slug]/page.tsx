import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { FeatureBlueprint } from '@/components/illustrations/Illustration';
import { ContactBand } from '@/components/layout/ContactBand';
import { ProjectDetailContent } from '@/components/projects/ProjectDetailContent';
import { ProjectHero } from '@/components/projects/ProjectHero';
import { ProjectMarkdown } from '@/components/projects/ProjectMarkdown';
import { ProjectRetrospectives } from '@/components/projects/ProjectRetrospectives';
import { NextCard } from '@/components/reading/NextCard';
import { ProgressNavigation } from '@/components/reading/ProgressNavigation';
import {
  getAllFeatures,
  getAllInsights,
  getFeatureBySlug,
  getFeatureDetailBySlug,
  getFeatureNavigation,
  getFeatureRetrospectives,
  type FeatureDto
} from '@/data/portfolio';
import { getProjectStatusReason } from '@/data/portfolio/features';
import { createPageMetadata } from '@/lib/site';

interface FeatureDetailPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return getAllFeatures().map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: FeatureDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const feature = getFeatureBySlug(slug);
  if (!feature) return {};

  return createPageMetadata({ title: feature.title, description: feature.description, path: `/projects/${slug}` });
}

const toProgressItem = ({ slug, title }: FeatureDto) => ({ href: `/projects/${slug}`, label: title });

export default async function FeatureDetailPage({ params }: FeatureDetailPageProps) {
  const { slug } = await params;
  const feature = getFeatureBySlug(slug);
  if (!feature) notFound();

  const detail = getFeatureDetailBySlug(slug);
  const navigation = getFeatureNavigation(slug);
  const retrospectives = getFeatureRetrospectives(slug);
  const relatedInsights = getAllInsights().filter(({ featureSlug }) => featureSlug === slug);

  return (
    <>
      {navigation ? (
        <ProgressNavigation
          label='작업물 이동'
          list={{ href: '/projects', label: '작업물' }}
          items={getAllFeatures().map(toProgressItem)}
          position={navigation.position}
          prev={{ ...toProgressItem(navigation.prev), text: '이전 작업' }}
          next={{ ...toProgressItem(navigation.next), text: '다음 작업' }}
        />
      ) : null}

      <ProjectHero
        feature={feature}
        highlights={detail?.highlights ?? []}
        statusReason={getProjectStatusReason(feature.slug)}
      />

      {detail ? (
        <ProjectDetailContent
          overview={feature.overview}
          detail={detail}
          techStack={feature.techStack}
          relatedInsights={relatedInsights}
          retrospectives={retrospectives}
        />
      ) : (
        <div className='wrap space-y-[18px] pb-10'>
          <ProjectMarkdown content={feature.overview} />
          {feature.content ? <ProjectMarkdown content={feature.content} /> : null}
          <ProjectRetrospectives groups={retrospectives} />
        </div>
      )}

      {navigation ? (
        <NextCard
          label='다음 작업'
          meta={`${(navigation.position % navigation.total) + 1} / ${navigation.total}`}
          href={`/projects/${navigation.next.slug}`}
          title={navigation.next.title}
          description={navigation.next.description}
          art={<FeatureBlueprint slug={navigation.next.slug} />}
        />
      ) : null}
      <ContactBand />
    </>
  );
}
