import type { FeatureMetric } from '@/data/portfolio';
import { formatKoreanPeriod } from '@/lib/format-date';

import { METRIC_SCOPE_LABEL, getMetricNote } from './metric-labels';

interface ProjectEvidenceTableProps {
  highlights: FeatureMetric[];
}

/** 좁은 화면에서는 줄마다 쌓인다. 표의 뜻이 사라지지 않도록 display가 바뀌는 칸에 역할을 직접 적는다. */
export function ProjectEvidenceTable({ highlights }: ProjectEvidenceTableProps) {
  if (highlights.length === 0) return null;

  return (
    <table
      role='table'
      aria-label='지표와 근거'
      className='mt-6 block w-full border-collapse text-sm leading-[1.6] tablet:table'
    >
      <thead role='rowgroup' className='hidden text-xs text-muted-foreground tablet:table-header-group'>
        <tr role='row' className='border-b'>
          {['지표', '값', '근거'].map((label) => (
            <th key={label} role='columnheader' scope='col' className='py-3.5 pr-4 text-left font-medium'>
              {label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody role='rowgroup' className='block tablet:table-row-group'>
        {highlights.map((metric) => (
          <tr
            key={metric.id}
            role='row'
            data-metric-kind={metric.kind}
            className='block border-b py-3.5 align-top tablet:table-row tablet:py-0'
          >
            <th
              role='rowheader'
              scope='row'
              className='block py-0.5 text-left font-semibold tablet:table-cell tablet:min-w-[8em] tablet:py-3.5 tablet:pr-4'
            >
              {metric.label}
            </th>
            <td
              role='cell'
              className='block py-0.5 font-medium tabular-nums tablet:table-cell tablet:min-w-[9em] tablet:py-3.5 tablet:pr-4'
            >
              {formatKoreanPeriod(metric.value)}
            </td>
            <td role='cell' className='block py-0.5 text-muted-foreground tablet:table-cell tablet:py-3.5'>
              {getMetricNote(metric)} · {formatKoreanPeriod(metric.evidence)}
              {metric.caveat ? (
                <span className='mt-1.5 block'>
                  {METRIC_SCOPE_LABEL[metric.kind]}: {formatKoreanPeriod(metric.caveat)}
                </span>
              ) : null}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
