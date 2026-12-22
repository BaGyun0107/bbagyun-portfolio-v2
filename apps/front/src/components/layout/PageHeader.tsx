import type { ReactNode } from 'react';

import { InlineMarkdown } from '@/components/ui/InlineMarkdown';
import { cn } from '@/lib/utils';

interface PageHeaderProps {
  title: ReactNode;
  lead?: string;
  /** 날짜, 읽는 시간 같은 한 줄 정보 */
  meta?: ReactNode;
  className?: string;
  children?: ReactNode;
}

export function PageHeader({ title, lead, meta, className, children }: PageHeaderProps) {
  return (
    <header className={cn('wrap pb-16 pt-14 tablet:pt-20', className)}>
      <h1 className='max-w-[20em] text-[clamp(2.25rem,4vw,3.5rem)] font-bold leading-[1.15] tracking-[-0.03em] [overflow-wrap:anywhere]'>
        {title}
      </h1>
      {lead ? (
        <InlineMarkdown
          content={lead}
          className='mt-5 block max-w-[36em] text-base leading-[1.75] text-muted-foreground tablet:text-lg'
        />
      ) : null}
      {meta ? <p className='mt-5 text-[13px] leading-normal text-muted-foreground'>{meta}</p> : null}
      {children}
    </header>
  );
}
