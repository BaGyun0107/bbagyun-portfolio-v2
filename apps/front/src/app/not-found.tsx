import type { Metadata } from 'next';

import { NotFoundMessage } from '@/components/layout/NotFoundMessage';
import PublicLayout from '@/components/layout/PublicLayout';

export const metadata: Metadata = { title: '페이지를 찾을 수 없습니다' };

/** 어느 경로에도 맞지 않는 주소. 공개 레이아웃 밖에서 그려지므로 머리말과 바닥글을 직접 붙인다. */
export default function RootNotFound() {
  return (
    <PublicLayout>
      <NotFoundMessage />
    </PublicLayout>
  );
}
