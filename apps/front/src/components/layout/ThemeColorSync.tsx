'use client';

import { useEffect } from 'react';

import { useTheme } from 'next-themes';

const THEME_COLORS = { light: '#ffffff', dark: '#0f1214' } as const;

/** 서버가 넣은 `theme-color`는 시스템 설정만 따르므로, 버튼으로 고른 테마를 브라우저 표시줄에도 맞춘다. */
export function ThemeColorSync() {
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    if (resolvedTheme !== 'light' && resolvedTheme !== 'dark') return;

    document
      .querySelectorAll('meta[name="theme-color"]')
      .forEach((meta) => meta.setAttribute('content', THEME_COLORS[resolvedTheme]));
  }, [resolvedTheme]);

  return null;
}
