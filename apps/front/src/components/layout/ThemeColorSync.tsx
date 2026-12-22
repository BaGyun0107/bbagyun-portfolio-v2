'use client';

import { useEffect } from 'react';

import { useTheme } from 'next-themes';

const THEME_COLORS = { light: '#ffffff', dark: '#0f1214' } as const;

/** 서버가 넣은 `theme-color`는 시스템 설정만 따르므로, 버튼으로 고른 테마를 브라우저 표시줄에도 맞춘다. */
export function ThemeColorSync() {
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    if (resolvedTheme !== 'light' && resolvedTheme !== 'dark') return;
    const color = THEME_COLORS[resolvedTheme];

    const sync = () => {
      for (const meta of document.querySelectorAll('meta[name="theme-color"]')) {
        if (meta.getAttribute('content') !== color) meta.setAttribute('content', color);
      }
    };
    sync();

    // 다른 화면으로 옮기면 Next.js가 이 태그를 서버의 값으로 다시 넣는다.
    const observer = new MutationObserver(sync);
    observer.observe(document.head, { childList: true, subtree: true, attributeFilter: ['content'] });
    return () => observer.disconnect();
  }, [resolvedTheme]);

  return null;
}
