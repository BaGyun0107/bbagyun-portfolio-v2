'use client';

import { useTheme } from 'next-themes';

import { cn } from '@/lib/utils';

interface ThemeToggleProps {
  className?: string;
}

export function ThemeToggle({ className }: ThemeToggleProps) {
  const { resolvedTheme, setTheme } = useTheme();

  // 서버는 방문자의 테마를 모르므로 두 문구를 모두 보내고 CSS로 하나만 보인다. 그래야 hydration 때 글자가 바뀌지 않는다.
  return (
    <button
      type='button'
      data-theme-toggle
      onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
      className={cn(
        'cursor-pointer rounded-full border px-[11px] py-[5px] text-xs font-medium leading-normal text-muted-foreground hover:text-foreground',
        className
      )}
    >
      <span className='dark:hidden'>
        <span aria-hidden='true'>Dark</span>
        <span className='sr-only'>어두운 화면으로 전환</span>
      </span>
      <span className='hidden dark:inline'>
        <span aria-hidden='true'>Light</span>
        <span className='sr-only'>밝은 화면으로 전환</span>
      </span>
    </button>
  );
}
