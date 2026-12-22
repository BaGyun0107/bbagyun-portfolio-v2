import { CONTACT_EMAIL } from '@/lib/site';

/** 문의를 뺀 모든 서브페이지 끝에 두는 문의 띠다. */
export function ContactBand() {
  return (
    <section aria-label='문의' className='bg-muted'>
      <div className='wrap py-16 tablet:py-24'>
        <p className='max-w-[26em] text-[clamp(1.125rem,1.6vw,1.375rem)] font-medium leading-normal text-muted-foreground'>
          함께 만들고 싶은 것이 있다면 메일로 들려주세요.
        </p>
        <a
          href={`mailto:${CONTACT_EMAIL}`}
          className='mt-4 block w-fit max-w-full border-b-2 border-link pb-[.08em] font-mono text-[clamp(1.25rem,2vw,1.75rem)] font-medium leading-[1.3] tracking-[-0.01em] [overflow-wrap:anywhere] hover:text-link'
        >
          {CONTACT_EMAIL}
        </a>
      </div>
    </section>
  );
}
