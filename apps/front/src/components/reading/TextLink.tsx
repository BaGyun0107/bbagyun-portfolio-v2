import Link from 'next/link';
import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

/** 두 줄로 꺾여도 가운데를 누를 수 있도록 한 덩어리로 두는 글 링크다. */
export function TextLink({ className, ...props }: ComponentProps<typeof Link>) {
  return (
    <Link
      {...props}
      className={cn('inline-block text-link underline underline-offset-3 hover:text-link-hover', className)}
    />
  );
}
