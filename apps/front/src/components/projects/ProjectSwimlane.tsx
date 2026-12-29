'use client';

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
import {
  isFeatureSwimlaneArchifyUrlForSwimlane,
  type FeatureSwimlane,
  type FeatureSwimlaneEdge,
  type FeatureSwimlaneStep
} from '@/data/portfolio';
import { groupFlowBranches } from '@/lib/flow-groups';

import { ArchifySwimlaneEmbed } from './ArchifySwimlaneEmbed';
import { ResponsiveSwimlaneDiagram } from './ResponsiveSwimlaneDiagram';

interface ProjectSwimlaneProps {
  swimlane: FeatureSwimlane;
}

interface SwimlaneVisualProps {
  swimlane: FeatureSwimlane;
  describedBy: string;
}

type MainFlowStep = FeatureSwimlaneStep & { condition?: string };

/** 시작 단계에서 선을 따라 닿는 단계를 모은다. `skippedId`를 주면 그 단계를 거치지 않고 닿는 것만 남는다. */
const getReachedIds = (steps: FeatureSwimlaneStep[], edges: FeatureSwimlaneEdge[], skippedId?: string): Set<string> => {
  const reached = new Set(steps.filter(({ id, shape }) => shape === 'start' && id !== skippedId).map(({ id }) => id));

  // Set은 순회하는 동안 더해진 항목도 이어서 돌므로 닿는 단계를 끝까지 따라간다.
  for (const id of reached) {
    for (const { from, to } of edges) if (from === id && to !== skippedId) reached.add(to);
  }

  return reached;
};

/**
 * 시작 단계에서 정상 진행 선만 따라 닿는 단계를 행 순서로 돌려준다. 한 단계에서 갈라진 것은 한 묶음이다.
 * 중단·복구 단계를 순서에 섞으면 늘 거치는 단계처럼 읽히므로 예외 설명과 전체 그림에만 남긴다.
 * 정상 진행이어도 건너뛸 수 있는 단계에는 들어가는 선에 적힌 조건을 붙인다.
 */
export const getMainFlowSteps = ({ steps, edges }: Pick<FeatureSwimlane, 'steps' | 'edges'>): MainFlowStep[][] => {
  const normalEdges = edges.filter(({ kind }) => kind === 'normal');
  const reached = getReachedIds(steps, normalEdges);
  const mainSteps = steps.filter(({ id }) => reached.has(id)).sort((a, b) => a.row - b.row);
  const lastSteps = mainSteps.filter(({ id }) => !normalEdges.some(({ from }) => from === id));
  const conditions = new Map<string, string>();

  return groupFlowBranches(mainSteps, normalEdges).map((group) => {
    const [step, ...siblings] = group;
    if (siblings.length > 0) return group;

    const reachedWithout = getReachedIds(steps, normalEdges, step.id);
    const incoming = normalEdges.filter(({ to }) => to === step.id);
    const condition = incoming.length === 1 ? (incoming[0].label ?? conditions.get(incoming[0].from)) : undefined;
    if (!condition || !lastSteps.some(({ id }) => reachedWithout.has(id))) return group;

    conditions.set(step.id, condition);
    return [{ ...step, condition }];
  });
};

function ArchifySwimlaneLegend({ title }: { title: string }) {
  return (
    <aside data-swimlane-line-legend aria-label={`${title} 선 의미`} className='border-t px-3 py-2.5 sm:px-4'>
      <ul className='flex flex-wrap gap-x-5 gap-y-2 text-xs leading-5 text-muted-foreground'>
        <li data-swimlane-line-legend-item='normal' className='flex items-center gap-2'>
          <span aria-hidden='true' className='w-8 shrink-0 border-t-2 border-foreground' />
          <span>일반 진행과 검증 통과</span>
        </li>
        <li data-swimlane-line-legend-item='exception' className='flex items-center gap-2'>
          <span aria-hidden='true' className='w-8 shrink-0 border-t-2 border-dashed border-destructive' />
          <span>예외 발견, 복구 및 재검증</span>
        </li>
      </ul>
    </aside>
  );
}

export function SwimlaneVisual({ swimlane, describedBy }: SwimlaneVisualProps) {
  const fallback = <ResponsiveSwimlaneDiagram swimlane={swimlane} describedBy={describedBy} instanceKey='dialog' />;

  if (!swimlane.archify || !isFeatureSwimlaneArchifyUrlForSwimlane(swimlane.id, swimlane.archify.url)) return fallback;

  return (
    <div data-archify-swimlane-visual className='min-w-0'>
      <ArchifySwimlaneEmbed
        url={swimlane.archify.url}
        mode='dialog'
        title={swimlane.title}
        describedBy={describedBy}
        fallback={fallback}
      />
      <ArchifySwimlaneLegend title={swimlane.title} />
    </div>
  );
}

export function SwimlaneDialogTranscript({ swimlane }: ProjectSwimlaneProps) {
  const stepLabels = new Map(swimlane.steps.map((step) => [step.id, step.label]));
  const labeledEdges = swimlane.edges.filter(
    (edge): edge is typeof edge & { label: string } => typeof edge.label === 'string' && edge.label.length > 0
  );

  return (
    <section
      data-swimlane-mobile-transcript
      aria-label={`${swimlane.title} 단계와 관계 설명`}
      className='space-y-4 rounded-lg border bg-card p-4 lg:hidden'
    >
      <div>
        <h4 className='font-semibold'>단계와 관계 읽기</h4>
        <p className='mt-1 text-sm leading-6 text-muted-foreground'>
          작은 화면에서는 아래 목록으로 세부 흐름을 확인합니다.
        </p>
      </div>

      <div className='space-y-2'>
        <h5 className='text-sm font-semibold'>단계</h5>
        <ol className='space-y-2'>
          {swimlane.steps.map((step, index) => (
            <li
              key={step.id}
              data-swimlane-transcript-step={step.id}
              className='rounded-md bg-muted/40 p-3 text-sm leading-6'
            >
              <p className='font-medium'>
                {index + 1}. {step.label}
              </p>
              <p className='text-muted-foreground'>{step.description}</p>
            </li>
          ))}
        </ol>
      </div>

      <div className='space-y-2'>
        <h5 className='text-sm font-semibold'>의미 있는 관계</h5>
        <ul className='space-y-2'>
          {labeledEdges.map((edge) => (
            <li
              key={edge.id}
              data-swimlane-transcript-edge={edge.id}
              data-swimlane-transcript-edge-kind={edge.kind}
              data-swimlane-transcript-edge-outcome={edge.outcome}
              className='rounded-md border px-3 py-2 text-sm leading-6'
            >
              <p className='font-medium'>
                {stepLabels.get(edge.from)} → {stepLabels.get(edge.to)}
              </p>
              <p className='mt-1 flex flex-wrap items-center gap-2'>
                {edge.kind === 'exception' ? (
                  <span className='rounded-full border border-destructive/40 px-2 py-0.5 text-xs font-medium text-destructive'>
                    {edge.outcome === 'recover' ? '예외와 복구 흐름' : '예외와 중단 흐름'}
                  </span>
                ) : null}
                <span className={edge.kind === 'exception' ? 'text-destructive' : 'text-muted-foreground'}>
                  {edge.label}
                </span>
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function ProjectSwimlane({ swimlane }: ProjectSwimlaneProps) {
  const titleId = `${swimlane.id}-title`;
  const dialogSummaryId = `${swimlane.id}-dialog-summary`;
  const hasArchifyEmbed =
    swimlane.archify !== undefined && isFeatureSwimlaneArchifyUrlForSwimlane(swimlane.id, swimlane.archify.url);

  return (
    <article data-swimlane-card aria-labelledby={titleId} className='mt-10 min-w-0 first:mt-0'>
      <header className='flex flex-wrap items-center justify-between gap-x-4 gap-y-6'>
        <h3 id={titleId} className='text-[19px] font-semibold leading-[1.45]'>
          {swimlane.title}
        </h3>

        <Dialog>
          <DialogTrigger asChild>
            <Button
              data-swimlane-expand
              type='button'
              variant='outline'
              size='sm'
              aria-label={`${swimlane.title} 크게 보기`}
            >
              크게 보기
            </Button>
          </DialogTrigger>
          <DialogContent
            data-swimlane-dialog
            className='max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] max-w-[calc(100vw-2rem)] overflow-y-auto p-4 sm:max-w-[calc(100vw-2rem)] sm:p-6 2xl:max-w-[96rem]'
          >
            <DialogHeader className='pr-10'>
              <DialogTitle>{`${swimlane.title} 크게 보기`}</DialogTitle>
              <DialogDescription>{swimlane.purpose}</DialogDescription>
            </DialogHeader>

            <figure className='min-w-0 space-y-4'>
              <div className='min-w-0 max-w-full rounded-lg border bg-muted/20'>
                <SwimlaneVisual swimlane={swimlane} describedBy={dialogSummaryId} />
              </div>
              {hasArchifyEmbed ? <SwimlaneDialogTranscript swimlane={swimlane} /> : null}
              <figcaption
                id={dialogSummaryId}
                className='rounded-lg bg-muted/40 p-4 text-sm leading-6 text-muted-foreground'
              >
                {swimlane.summary}
              </figcaption>
            </figure>
          </DialogContent>
        </Dialog>
      </header>

      <p className='mt-4 text-base leading-[1.85] tablet:text-[17px]'>{swimlane.summary}</p>
      <FlowSteps steps={getMainFlowSteps(swimlane)} />

      {swimlane.exceptions.length > 0 ? (
        <div className='mt-7'>
          <h4 className='text-base font-semibold'>예외 상황과 대응</h4>
          <ul className='mt-3 grid list-disc gap-2.5 pl-5 text-base leading-[1.7] text-muted-foreground'>
            {swimlane.exceptions.map(({ id, trigger, response }) => (
              <li key={id}>
                <span className='text-foreground'>{trigger}</span> <span>{response}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </article>
  );
}
