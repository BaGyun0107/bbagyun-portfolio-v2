import Link from 'next/link';
import type { ReactNode } from 'react';

import { InlineMarkdown } from '@/components/ui/InlineMarkdown';
import { cn } from '@/lib/utils';

interface NextCardProps {
  /** section의 이름. 예: `다음 작업` */
  label: string;
  /** 이름 옆에 붙는 위치와 시기. 예: `(2/10)` */
  meta: string;
  href: string;
  title: string;
  description: string;
  art?: ReactNode;
}

export function NextCard({ label, meta, href, title, description, art }: NextCardProps) {
  return (
    <section aria-label={label} className='wrap pb-24 pt-14'>
      <Link
        href={href}
        className={cn(
          'group grid items-center gap-6 border-t pt-10 desktop:gap-14',
          art && 'desktop:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]'
        )}
      >
        <span className='grid max-w-[720px] gap-2.5'>
          <span className='text-[13px] leading-normal text-muted-foreground'>
            {label} {meta}
          </span>
          <span className='text-balance text-[clamp(1.5rem,2.4vw,2rem)] font-bold leading-[1.3] tracking-[-0.025em] group-hover:text-link'>
            {title}
          </span>
          <InlineMarkdown content={description} className='text-base leading-[1.7] text-muted-foreground' />
        </span>
        {art ? (
          <span className='opacity-55 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none'>
            {art}
          </span>
        ) : null}
      </Link>
    </section>
  );
}
