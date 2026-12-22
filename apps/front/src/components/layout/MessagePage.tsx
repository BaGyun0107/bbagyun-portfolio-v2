import type { ReactNode } from 'react';

interface MessagePageProps {
  title: string;
  description: string;
  children: ReactNode;
}

/** 404와 오류처럼 문장 하나와 다음 행동만 보이는 화면이다. */
export function MessagePage({ title, description, children }: MessagePageProps) {
  return (
    <div className='wrap flex min-h-[calc(100svh-var(--header-height)-129px)] flex-col justify-center py-24'>
      <h1 className='text-[clamp(2.25rem,4vw,3.5rem)] font-bold leading-[1.15] tracking-[-0.03em]'>{title}</h1>
      <p className='mt-5 max-w-[36em] text-base leading-[1.75] text-muted-foreground tablet:text-lg'>{description}</p>
      <div className='mt-8 flex flex-wrap items-center gap-x-6 gap-y-3.5'>{children}</div>
    </div>
  );
}
