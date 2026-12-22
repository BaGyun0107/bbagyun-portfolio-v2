import { FlowSteps } from '@/components/reading/FlowSteps';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog';
import type { InsightVisual as InsightVisualData } from '@/data/portfolio';
import { groupFlowBranches } from '@/lib/flow-groups';

import { InsightBeforeAfterDiagram, InsightDataFlowDiagram } from './InsightVisualDiagram';

interface InsightVisualProps {
  visual: InsightVisualData;
}

export function InsightVisualDiagram({ visual }: InsightVisualProps) {
  return visual.variant === 'data-flow' ? (
    <InsightDataFlowDiagram visual={visual} />
  ) : (
    <InsightBeforeAfterDiagram visual={visual} />
  );
}

/** 본문에서 읽는 요약. 관계선까지 있는 전체 그림은 크게 보기에 둔다. */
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
  const titleId = `${visual.id}-title`;

  return (
    <Dialog>
      <section aria-labelledby={titleId} data-insight-visual-summary={visual.variant} className='min-w-0'>
        <div className='flex flex-wrap items-start justify-between gap-x-4 gap-y-3'>
          <h2
            id={titleId}
            className='min-w-0 text-[clamp(1.5rem,2.2vw,1.875rem)] font-bold leading-[1.3] tracking-[-0.025em] [overflow-wrap:anywhere]'
          >
            {visual.title}
          </h2>
          <DialogTrigger asChild>
            <Button type='button' variant='outline' size='sm' aria-label={`${visual.title} 크게 보기`}>
              크게 보기
            </Button>
          </DialogTrigger>
        </div>
        <div className='mt-4 space-y-[18px] text-base leading-[1.85] tablet:text-[17px]'>
          <p>{visual.question}</p>
          <p>{visual.textAlternative}</p>
        </div>
        <InsightVisualSummary visual={visual} />
      </section>

      <DialogContent className='max-h-[90vh] overflow-y-auto sm:max-w-[min(72rem,calc(100%-2rem))]'>
        <DialogHeader className='pr-8'>
          <DialogTitle>{visual.title}</DialogTitle>
          <DialogDescription className='leading-6'>{visual.question}</DialogDescription>
        </DialogHeader>
        <p className='break-words text-sm leading-6 text-muted-foreground'>{visual.textAlternative}</p>
        <div className='min-w-0'>
          <InsightVisualDiagram visual={visual} />
        </div>
      </DialogContent>
    </Dialog>
  );
}
