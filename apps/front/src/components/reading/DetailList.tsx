import type { ReactNode } from 'react';

interface DetailListProps {
  /** `content`가 비어 있으면 줄을 만들지 않는다 */
  items: { term: string; content: ReactNode }[];
}

/** 긴 글 끝의 기술, 태그, 관련 기록 묶음이다. */
export function DetailList({ items }: DetailListProps) {
  const filled = items.filter(({ content }) => (Array.isArray(content) ? content.length > 0 : Boolean(content)));
  if (filled.length === 0) return null;

  return (
    <dl className='mt-10 grid gap-[18px] border-t pt-6 text-[15px] leading-[1.7]'>
      {filled.map(({ term, content }) => (
        <div key={term}>
          <dt className='text-[13px] text-muted-foreground'>{term}</dt>
          <dd className='mt-1 grid justify-items-start gap-1'>{content}</dd>
        </div>
      ))}
    </dl>
  );
}
