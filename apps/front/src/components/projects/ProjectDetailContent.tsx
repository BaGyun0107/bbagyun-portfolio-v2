import type { ReactNode } from 'react';

import { DetailList } from '@/components/reading/DetailList';
import { ReadingLayout } from '@/components/reading/ReadingLayout';
import { TextLink } from '@/components/reading/TextLink';
import type { FeatureDetailDto, FeatureRetrospectiveGroup } from '@/data/portfolio';

import { ProjectDemoLink } from './ProjectDemoLink';
import { ProjectEvidenceTable } from './ProjectEvidenceTable';
import { ProjectMarkdown } from './ProjectMarkdown';
import { ProjectRelationshipDiagram } from './ProjectRelationshipDiagram';
import { PROJECT_RETROSPECTIVES_SECTION, ProjectRetrospectives } from './ProjectRetrospectives';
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
    <ReadingLayout
      tocLabel='이 작업의 목차'
      sections={[
        ...sections.map(({ id, label }) => ({ id, label })),
        ...(retrospectives.length > 0 ? [PROJECT_RETROSPECTIVES_SECTION] : [])
      ]}
      className='pt-12 tablet:pt-18'
    >
      <article>
        {sections.map(({ id, label, content }) => (
          <ProjectSection key={id} id={id} title={label}>
            {content}
          </ProjectSection>
        ))}
        <ProjectRetrospectives groups={retrospectives} />
        <DetailList
          items={[
            { term: '기술', content: techStack.join(' · ') },
            {
              term: '관련 인사이트',
              content: relatedInsights.map(({ slug, title }) => (
                <TextLink key={slug} href={`/insights/${slug}`}>
                  {title}
                </TextLink>
              ))
            }
          ]}
        />
      </article>
    </ReadingLayout>
  );
}
