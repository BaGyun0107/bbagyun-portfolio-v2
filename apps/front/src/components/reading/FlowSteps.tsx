import { cn } from '@/lib/utils';

interface FlowStep {
  id: string;
  label: string;
  description: string;
  /** 늘 거치지는 않는 단계에만 적는다 */
  condition?: string;
}

interface FlowStepsProps {
  /** 한 묶음에 여럿이면 그중 하나로 갈라지는 자리다 */
  steps: FlowStep[][];
}

/** 이보다 많으면 한 칸이 한글 다섯 자 안팎으로 좁아져 가로로 두지 않는다. */
const MAX_HORIZONTAL_STEPS = 6;

export function FlowSteps({ steps }: FlowStepsProps) {
  const isHorizontal = steps.length <= MAX_HORIZONTAL_STEPS;

  return (
    <ol
      data-flow-steps
      className={cn('mt-6 grid', isHorizontal && 'tablet:auto-cols-[minmax(0,1fr)] tablet:grid-flow-col')}
    >
      {steps.map((branches) => (
        <li
          key={branches[0].id}
          className={cn(
            'relative grid content-start gap-1.5 border-l-2 pb-5 pl-6 last:pb-0',
            'before:absolute before:-left-[7px] before:top-1.5 before:size-3 before:rounded-full before:border-2 before:border-muted-foreground before:bg-background',
            isHorizontal &&
              'tablet:border-l-0 tablet:border-t-2 tablet:pb-0 tablet:pl-0 tablet:pr-3.5 tablet:pt-[22px] tablet:before:-top-[7px] tablet:before:left-0'
          )}
        >
          {branches.map(({ id, label, description, condition }) => (
            <span key={id} className='grid gap-1.5 not-first:mt-3'>
              {condition ? (
                <span className='text-xs leading-[1.4] text-muted-foreground'>조건: {condition}</span>
              ) : null}
              <span className='text-[15px] font-semibold leading-[1.4] [overflow-wrap:anywhere]'>{label}</span>
              <span className='text-[13px] leading-[1.55] text-muted-foreground [overflow-wrap:anywhere]'>
                {description}
              </span>
            </span>
          ))}
        </li>
      ))}
    </ol>
  );
}
