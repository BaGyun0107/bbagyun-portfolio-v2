import Link from 'next/link';

import { InlineMarkdown } from '@/components/ui/InlineMarkdown';
import { cn } from '@/lib/utils';

export interface MonthlyRecord {
  href: string;
  title: string;
  description: string;
  /** 제목 아래 한 줄. 태그, 읽는 시간, 유형처럼 짧은 정보 */
  details: string[];
  /** 묶음 제목. 예: `2026년 9월` */
  month: string;
  /** 달 안의 날짜. 날짜가 없는 기록은 비운다 */
  day?: { label: string; dateTime: string };
}

interface MonthlyRecordListProps {
  /** 최신순 */
  records: MonthlyRecord[];
}

/** 고정폭 서체는 영문 기술 이름에만 쓴다. */
const HANGUL_PATTERN = /[가-힣]/;

const groupByMonth = (records: MonthlyRecord[]): [string, MonthlyRecord[]][] => {
  const groups = new Map<string, MonthlyRecord[]>();
  for (const record of records) groups.set(record.month, [...(groups.get(record.month) ?? []), record]);

  return [...groups];
};

export function MonthlyRecordList({ records }: MonthlyRecordListProps) {
  return (
    <div className='grid gap-12'>
      {groupByMonth(records).map(([month, items]) => (
        <div key={month} className='grid gap-5 border-t pt-7 tablet:grid-cols-[120px_minmax(0,1fr)] tablet:gap-8'>
          <h2 className='text-[15px] font-semibold leading-normal'>{month}</h2>
          <ol className='grid gap-9'>
            {items.map(({ href, title, description, details, day }) => (
              <li key={href} className='min-w-0'>
                <Link
                  href={href}
                  className={
                    day
                      ? 'group grid gap-1 tablet:grid-cols-[44px_minmax(0,1fr)] tablet:gap-4'
                      : 'group grid max-w-[760px]'
                  }
                >
                  {day ? (
                    <time dateTime={day.dateTime} className='text-[13px] leading-[1.9] text-muted-foreground'>
                      {day.label}
                    </time>
                  ) : null}
                  <span className='grid min-w-0 gap-2'>
                    <h3 className='text-lg font-semibold leading-[1.45] tracking-[-0.015em] [overflow-wrap:anywhere] group-hover:text-link tablet:text-xl'>
                      {title}
                    </h3>
                    <InlineMarkdown
                      content={description}
                      className='text-[15px] leading-[1.75] text-muted-foreground'
                    />
                    <span className='text-xs leading-[1.7] text-muted-foreground'>
                      {details.map((detail, index) => (
                        <span key={detail}>
                          {index > 0 ? ' · ' : null}
                          <span className={cn('whitespace-nowrap', !HANGUL_PATTERN.test(detail) && 'font-mono')}>
                            {detail}
                          </span>
                        </span>
                      ))}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      ))}
    </div>
  );
}
