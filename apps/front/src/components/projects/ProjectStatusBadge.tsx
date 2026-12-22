import type { FeatureStatus } from '@/data/portfolio';

interface ProjectStatusBadgeProps {
  status: FeatureStatus;
}

const STATUS_SLUGS: Record<FeatureStatus, string> = {
  Production: 'production',
  Beta: 'beta',
  Archived: 'archived',
  'In Progress': 'in-progress',
  'On Hold': 'on-hold'
};

export function ProjectStatusBadge({ status }: ProjectStatusBadgeProps) {
  return (
    <span data-project-status={STATUS_SLUGS[status]}>
      <span className='sr-only'>프로젝트 상태: </span>
      {status}
    </span>
  );
}
