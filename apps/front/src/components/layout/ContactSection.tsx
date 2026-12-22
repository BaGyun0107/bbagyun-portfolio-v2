import type { ReactNode } from 'react';

import { CONTACT_EMAIL, GITHUB_URL } from '@/lib/site';
import { cn } from '@/lib/utils';

interface ContactSectionProps {
  /** 문의 페이지에서는 이 문장이 페이지 제목이다 */
  headingLevel: 1 | 2;
  id?: string;
  /** 메인에서 스크롤이 멈출 자리로 쓴다 */
  snap?: boolean;
  className?: string;
  children?: ReactNode;
}

/** 메인의 문의 영역과 문의 페이지가 함께 쓴다. */
export function ContactSection({ headingLevel, id, snap, className, children }: ContactSectionProps) {
  const Heading = headingLevel === 1 ? 'h1' : 'h2';

  return (
    <section
      id={id}
      data-snap={snap ? '' : undefined}
      aria-labelledby='contact-title'
      className={cn('wrap flex flex-col justify-center py-20 tablet:py-32', className)}
    >
      <Heading
        id='contact-title'
        className='max-w-[26em] text-[clamp(1.125rem,1.6vw,1.375rem)] font-medium leading-normal text-muted-foreground'
      >
        함께 만들고 싶은 것이 있다면 메일로 들려주세요.
      </Heading>
      <a
        href={`mailto:${CONTACT_EMAIL}`}
        className='mt-6 block w-fit max-w-full border-b-2 border-link pb-[.08em] font-mono text-[clamp(1.5rem,2.8vw,2.5rem)] font-medium leading-[1.2] tracking-[-0.02em] [overflow-wrap:anywhere] hover:text-link'
      >
        {CONTACT_EMAIL}
      </a>
      <div className='mt-10 flex flex-wrap gap-x-8 gap-y-2 border-t pt-5 text-[15px] text-muted-foreground'>
        <p>보통 하루 안에 회신드립니다.</p>
        <p>새로운 기회 탐색 중</p>
        <a href={GITHUB_URL} className='text-foreground underline underline-offset-3 hover:text-link'>
          GitHub
        </a>
      </div>
      {children}
    </section>
  );
}
