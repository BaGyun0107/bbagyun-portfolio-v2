import Link from 'next/link';

import { MessagePage } from './MessagePage';

const LINK_CLASS = 'font-medium text-link underline-offset-4 hover:underline';

export function NotFoundMessage() {
  return (
    <MessagePage
      title='페이지를 찾을 수 없습니다.'
      description='주소가 바뀌었거나 없는 페이지입니다. 아래에서 다시 찾아보세요.'
    >
      <Link
        href='/'
        className='inline-flex h-12 items-center rounded-full bg-primary px-[26px] font-semibold text-primary-foreground hover:bg-primary-hover'
      >
        메인으로
      </Link>
      <Link href='/projects' className={LINK_CLASS}>
        작업물
      </Link>
      <Link href='/insights' className={LINK_CLASS}>
        인사이트
      </Link>
    </MessagePage>
  );
}
