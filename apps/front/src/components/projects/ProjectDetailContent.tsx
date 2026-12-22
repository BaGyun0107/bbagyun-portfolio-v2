import Link from 'next/link';
import type { ReactNode } from 'react';

import { TableOfContents } from '@/components/reading/TableOfContents';
import type { FeatureDetailDto, FeatureRetrospectiveGroup } from '@/data/portfolio';

import { ProjectDemoLink } from './ProjectDemoLink';
import { ProjectEvidenceTable } from './ProjectEvidenceTable';
import { ProjectMarkdown } from './ProjectMarkdown';
import { ProjectRelationshipDiagram } from './ProjectRelationshipDiagram';
import { ProjectRetrospectives } from './ProjectRetrospectives';
import { ProjectSection } from './ProjectSection';
import { ProjectSwimlane } from './ProjectSwimlane';

interface RelatedInsightSummary {
  slug: string;
  title: string;
  excerpt: string;
}

interface ProjectDetailContentProps {
  overview: string;
  detail: FeatureDetailDto;
  relatedInsights: RelatedInsightSummary[];
  techStack?: string[];
  retrospectives?: FeatureRetrospectiveGroup[];
}

interface DetailSection {
  id: string;
  label: string;
  content: ReactNode;
}

const getSections = (overview: string, detail: FeatureDetailDto): DetailSection[] => {
  const { swimlanes = [], relationshipDiagrams = [] } = detail;

  return [
    {
      id: 'overview',
      label: '개요와 역할',
      content: (
        <>
          <ProjectMarkdown content={overview} />
          <ProjectMarkdown content={detail.role} />
          <ProjectDemoLink demo={detail.demo} />
        </>
      )
    },
    {
      id: 'problem',
      label: '문제와 제약',
      content: (
        <>
          <ProjectMarkdown content={detail.problem} />
          <ProjectMarkdown content={detail.constraints} />
        </>
      )
    },
    { id: 'choice', label: '대안과 선택', content: <ProjectMarkdown content={detail.alternatives} /> },
    ...(swimlanes.length > 0
      ? [
          {
            id: 'flow',
            label: '시스템 흐름',
            content: swimlanes.map((swimlane) => <ProjectSwimlane key={swimlane.id} swimlane={swimlane} />)
          }
        ]
      : []),
    ...(relationshipDiagrams.length > 0
      ? [
          {
            id: 'data',
            label: '핵심 데이터 관계',
            content: relationshipDiagrams.map((diagram) => (
              <ProjectRelationshipDiagram key={diagram.id} diagram={diagram} />
            ))
          }
        ]
      : []),
    { id: 'design', label: '핵심 설계', content: <ProjectMarkdown content={detail.implementation} /> },
    {
      id: 'result',
      label: '결과와 근거',
      content: (
        // 결과 본문이 '위 지표'를 가리키므로 근거 표가 먼저 온다.
        <>
          <ProjectEvidenceTable highlights={detail.highlights} />
          <ProjectMarkdown content={detail.outcomes} />
        </>
      )
    },
    { id: 'retrospective', label: '회고', content: <ProjectMarkdown content={detail.retrospective} /> }
  ];
};

export function ProjectDetailContent({
  overview,
  detail,
  relatedInsights,
  techStack = [],
  retrospectives = []
}: ProjectDetailContentProps) {
  const sections = getSections(overview, detail);

  return (
    <div className='wrap grid grid-cols-[minmax(0,720px)] pb-10 pt-12 tablet:pt-18 desktop:grid-cols-[200px_minmax(0,720px)] desktop:gap-20'>
      <TableOfContents label='이 작업의 목차' items={sections.map(({ id, label }) => ({ id, label }))} />

      <article className='min-w-0'>
        {sections.map(({ id, label, content }) => (
          <ProjectSection key={id} id={id} title={label}>
            {content}
          </ProjectSection>
        ))}

        <ProjectRetrospectives groups={retrospectives} />

        {techStack.length > 0 || relatedInsights.length > 0 ? (
          <dl className='mt-10 grid gap-[18px] border-t pt-6 text-[15px] leading-[1.7]'>
            {techStack.length > 0 ? (
              <div>
                <dt className='text-[13px] text-muted-foreground'>기술</dt>
                <dd className='mt-1'>{techStack.join(' · ')}</dd>
              </div>
            ) : null}
            {relatedInsights.length > 0 ? (
              <div>
                <dt className='text-[13px] text-muted-foreground'>관련 인사이트</dt>
                {relatedInsights.map(({ slug, title }) => (
                  <dd key={slug} className='mt-1'>
                    <Link
                      href={`/insights/${slug}`}
                      className='inline-block text-link underline underline-offset-3 hover:text-link-hover'
                    >
                      {title}
                    </Link>
                  </dd>
                ))}
              </div>
            ) : null}
          </dl>
        ) : null}
      </article>
    </div>
  );
}
