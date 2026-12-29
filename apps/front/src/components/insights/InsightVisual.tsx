import { FlowSteps } from '@/components/reading/FlowSteps';
import type { InsightVisual as InsightVisualData } from '@/data/portfolio';
import { groupFlowBranches } from '@/lib/flow-groups';

interface InsightVisualProps {
  visual: InsightVisualData;
}

function InsightVisualSummary({ visual }: InsightVisualProps) {
  if (visual.variant === 'data-flow') {
    const steps = visual.nodes.map(({ id, label, detail }) => ({ id, label, description: detail }));

    return (
      <FlowSteps
        steps={groupFlowBranches(
          steps,
          visual.edges.filter(({ outcome }) => outcome !== 'retry')
        )}
      />
    );
  }

  return (
    <dl className='mt-6 grid gap-6 border-t pt-5 tablet:grid-cols-2 tablet:gap-8'>
      {visual.panels.map(({ id, title, summary }) => (
        <div key={id}>
          <dt className='text-[15px] font-semibold'>{title}</dt>
          <dd className='mt-1.5 text-[15px] leading-[1.7] text-muted-foreground'>{summary}</dd>
        </div>
      ))}
    </dl>
  );
}

export function InsightVisual({ visual }: InsightVisualProps) {
  return (
    <div data-insight-visual-summary={visual.variant} className='min-w-0'>
      <h2 className='text-[clamp(1.5rem,2.2vw,1.875rem)] font-bold leading-[1.3] tracking-[-0.025em] [overflow-wrap:anywhere]'>
        {visual.title}
      </h2>
      <div className='mt-4 space-y-[18px] text-base leading-[1.85] tablet:text-[17px]'>
        <p>{visual.question}</p>
        <p>{visual.textAlternative}</p>
      </div>
      <InsightVisualSummary visual={visual} />
    </div>
  );
}
