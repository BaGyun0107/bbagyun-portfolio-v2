import Link from 'next/link';

import { ContactSection } from '@/components/layout/ContactSection';
import { getAllFeatures } from '@/data/portfolio';
import { createPageMetadata } from '@/lib/site';

const LINK_CLASS = 'text-foreground underline underline-offset-3 hover:text-link';

export const metadata = createPageMetadata({
  title: '문의',
  description: '함께 만들고 싶은 것이 있다면 메일로 들려주세요.',
  path: '/contact'
});

export default function ContactPage() {
  return (
    // 머리말과 바닥글을 뺀 화면 높이를 채운다.
    <ContactSection headingLevel={1} className='min-h-[calc(100svh-var(--header-height)-129px)] py-24 tablet:py-24'>
      <p className='mt-12 text-[15px] text-muted-foreground'>
        먼저 살펴보시려면{' '}
        <Link href='/projects' className={LINK_CLASS}>
          작업물 {getAllFeatures().length}건
        </Link>
        이나{' '}
        <Link href='/about' className={LINK_CLASS}>
          소개
        </Link>
        를 읽어 주세요.
      </p>
    </ContactSection>
  );
}
