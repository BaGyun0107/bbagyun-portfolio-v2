import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { ContactBand } from '@/components/layout/ContactBand';
import { PageHeader } from '@/components/layout/PageHeader';
import { DetailList } from '@/components/reading/DetailList';
import { ReadingLayout } from '@/components/reading/ReadingLayout';
import { TextLink } from '@/components/reading/TextLink';
import { MarkdownViewer } from '@/components/ui/MarkdownViewer';
import { getAllInsights, getAllStudies, getStudyBySlug } from '@/data/portfolio';
import { formatKoreanPeriod } from '@/lib/format-date';
import { extractMarkdownHeadings } from '@/lib/markdown-headings';
import { createPageMetadata } from '@/lib/site';

interface StudyDetailPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return getAllStudies().map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: StudyDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const study = getStudyBySlug(slug);
  if (!study) return {};

  return createPageMetadata({ title: study.title, description: study.description, path: `/study/${slug}` });
}

export default async function StudyDetailPage({ params }: StudyDetailPageProps) {
  const { slug } = await params;
  const study = getStudyBySlug(slug);
  if (!study) notFound();

  const content = study.content ?? study.overview;
  const relatedInsights = getAllInsights().filter(({ studySlug }) => studySlug === slug);

  return (
    <>
      <nav aria-label='공부 이동' className='wrap flex h-16 items-center'>
        <Link href='/study' className='text-sm font-semibold hover:text-link'>
          공부 목록
        </Link>
      </nav>
      <article>
        <PageHeader
          title={study.title}
          lead={study.description}
          meta={[study.period && formatKoreanPeriod(study.period), study.category].filter(Boolean).join(' · ')}
          className='pb-0 tablet:pb-0'
        />
        <ReadingLayout
          tocLabel='이 기록의 목차'
          sections={extractMarkdownHeadings(content)}
          className='pt-10 tablet:pt-14'
        >
          <MarkdownViewer content={content} />
          <DetailList
            items={[
              { term: '기술 스택 및 키워드', content: <span>{study.techStack.join(' · ')}</span> },
              {
                term: '관련 인사이트',
                content: relatedInsights.map(({ slug: insightSlug, title }) => (
                  <TextLink key={insightSlug} href={`/insights/${insightSlug}`}>
                    {title}
                  </TextLink>
                ))
              }
            ]}
          />
        </ReadingLayout>
      </article>
      <ContactBand />
    </>
  );
}
