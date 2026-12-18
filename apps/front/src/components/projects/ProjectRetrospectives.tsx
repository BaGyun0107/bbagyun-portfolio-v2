import { RetrospectiveTimeline } from '@/components/insights/RetrospectiveTimeline';
import type { FeatureRetrospectiveGroup } from '@/data/portfolio';

interface ProjectRetrospectivesProps {
  /** 이 작업물에 연결된 회고 편을 연재별로 묶은 것. 비어 있으면 영역 자체를 그리지 않는다 */
  groups: FeatureRetrospectiveGroup[];
}

const HEADING_ID = 'project-retrospectives-title';

export function ProjectRetrospectives({ groups }: ProjectRetrospectivesProps) {
  if (groups.length === 0) return null;

  return (
    <section aria-labelledby={HEADING_ID} className='min-w-0 space-y-6'>
      <h2 id={HEADING_ID} className='border-b pb-2 text-2xl font-semibold'>
        이 프로젝트의 회고
      </h2>
      {groups.map(({ series, episodes }) => (
        <div key={series.id} className='min-w-0 space-y-4'>
          <h3 className='text-lg font-semibold [overflow-wrap:anywhere]'>{series.title}</h3>
          <RetrospectiveTimeline episodes={episodes} />
        </div>
      ))}
    </section>
  );
}
