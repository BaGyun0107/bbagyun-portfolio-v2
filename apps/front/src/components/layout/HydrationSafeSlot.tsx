'use client';

import type { ReactNode } from 'react';

/**
 * 아직 도착하지 않은 페이지 조각이 HTML 태그의 바로 아래에 있으면, React 19.2가 hydration을 다시 시작할 때
 * 자리를 잃고 화면 전체를 새로 그린다(#418). 느린 회선에서만 나타나며 사이에 컴포넌트가 하나 있으면 생기지 않는다.
 * Suspense로도 막을 수 있지만 큰 페이지의 본문이 스크립트가 돌 때까지 숨겨져 쓰지 않는다.
 */
export function HydrationSafeSlot({ children }: { children: ReactNode }) {
  return children;
}
