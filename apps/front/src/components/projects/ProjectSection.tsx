import type { ReactNode } from 'react';

interface ProjectSectionProps {
  /** 목차가 가리키는 주소 */
  id: string;
  title: string;
  children: ReactNode;
}

export function ProjectSection({ id, title, children }: ProjectSectionProps) {
  return (
    // 제목만으로 이동할 수 있어, 절마다 화면 낭독기의 영역을 만들지 않도록 section을 쓰지 않는다.
    <div id={id} className='mt-14 scroll-mt-20 first:mt-0 tablet:mt-18'>
      <h2 className='text-[clamp(1.5rem,2.2vw,1.875rem)] font-bold leading-[1.3] tracking-[-0.025em]'>{title}</h2>
      <div className='mt-4 space-y-[18px]'>{children}</div>
    </div>
  );
}
