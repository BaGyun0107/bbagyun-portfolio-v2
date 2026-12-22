import type { ReactNode } from 'react';

import { TableOfContents, type TableOfContentsItem } from './TableOfContents';

interface ReadingLayoutProps {
  tocLabel: string;
  sections: TableOfContentsItem[];
  className?: string;
  children: ReactNode;
}

/** 왼쪽 목차와 720px 본문 열. 좁은 화면에서는 본문만 남는다. */
export function ReadingLayout({ tocLabel, sections, className, children }: ReadingLayoutProps) {
  return (
    <div
      className={`wrap grid grid-cols-[minmax(0,720px)] pb-10 desktop:grid-cols-[200px_minmax(0,720px)] desktop:gap-20 ${className ?? ''}`}
    >
      {sections.length > 0 ? (
        <TableOfContents label={tocLabel} items={sections} />
      ) : (
        <div className='hidden desktop:block' />
      )}
      <div className='min-w-0'>{children}</div>
    </div>
  );
}
