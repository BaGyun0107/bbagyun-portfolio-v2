'use client';

import Link from 'next/link';

import { MessagePage } from '@/components/layout/MessagePage';

export default function PublicError({ reset }: { reset: () => void }) {
  return (
    <MessagePage
      title='화면을 불러오지 못했습니다.'
      description='잠시 뒤 다시 시도해 주세요. 계속되면 메일로 알려 주시면 확인하겠습니다.'
    >
      <button
        type='button'
        onClick={reset}
        className='inline-flex h-12 cursor-pointer items-center rounded-full bg-primary px-[26px] font-semibold text-primary-foreground hover:bg-primary-hover'
      >
        다시 시도
      </button>
      <Link href='/' className='font-medium text-link underline-offset-4 hover:underline'>
        메인으로
      </Link>
    </MessagePage>
  );
}
