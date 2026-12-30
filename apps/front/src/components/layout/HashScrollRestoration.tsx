'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';

/** TypeScript의 DOM 타입에 아직 없는 Navigation API 가운데 쓰는 것만 적는다. */
type Navigation = EventTarget & { currentEntry: { key: string } | null };

/**
 * 주소에 #이 있으면 브라우저는 뒤로 왔을 때 읽던 곳이 아니라 #이 가리키는 곳으로 간다.
 * 방문 기록마다 마지막 위치를 적어 두었다가, 다른 화면에서 돌아와 그 화면이 다시 그려지면 되돌린다.
 */
export function HashScrollRestoration() {
  const pathname = usePathname();
  const positions = useRef(new Map<string, number>());
  const pending = useRef<number | undefined>(undefined);

  useEffect(() => {
    const { navigation } = window as Window & { navigation?: Navigation };
    if (!navigation) return;
    const controller = new AbortController();
    const { signal } = controller;

    const handleScroll = () => {
      if (navigation.currentEntry) positions.current.set(navigation.currentEntry.key, window.scrollY);
    };
    const handleEntryChange = (event: Event) => {
      const { navigationType } = event as Event & { navigationType: string | null };
      // Next.js는 돌아온 화면을 그리면서 같은 기록을 한 번 더 고쳐 쓴다. 이때 지우면 되돌릴 위치를 잃는다.
      if (navigationType === 'replace') return;
      // 같은 화면 안의 이동은 브라우저가 제자리로 보낸다.
      const isReturning = navigationType === 'traverse' && window.location.pathname !== pathname;
      const key = navigation.currentEntry?.key;
      pending.current = isReturning && window.location.hash && key ? positions.current.get(key) : undefined;
    };
    window.addEventListener('scroll', handleScroll, { passive: true, signal });
    // popstate는 등록한 순서대로 오고, 먼저 등록한 Next.js가 그 자리에서 화면을 바꿔 버려 늦다.
    navigation.addEventListener('currententrychange', handleEntryChange, { signal });

    return () => controller.abort();
  }, [pathname]);

  useEffect(() => {
    const top = pending.current;
    if (top === undefined) return;
    pending.current = undefined;
    // 브라우저는 새 화면이 그려진 뒤에 #으로 옮기므로, 그다음이면서 화면에 보이기 전인 때에 되돌린다.
    const frameId = window.requestAnimationFrame(() => window.scrollTo({ top }));

    return () => window.cancelAnimationFrame(frameId);
  }, [pathname]);

  return null;
}
