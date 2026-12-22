'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

import { GITHUB_URL } from '@/lib/site';
import { cn } from '@/lib/utils';

import { ThemeToggle } from './ThemeToggle';

/**
 * `compact`는 좁은 화면의 머리말에도 남는 메뉴다. 나머지는 메뉴 버튼 안으로 들어간다.
 * `homeHash`가 있으면 메인에서는 다른 페이지 대신 메인의 그 영역으로 간다.
 */
const NAV_ITEMS = [
  { label: '작업물', path: '/projects', homeHash: '#works', compact: true },
  { label: '인사이트', path: '/insights', homeHash: '#insights', compact: true },
  { label: '공부', path: '/study', homeHash: null, compact: false },
  { label: '소개', path: '/about', homeHash: null, compact: false },
  { label: '문의', path: '/contact', homeHash: '#contact', compact: true }
] as const;

const PANEL_ID = 'site-menu-panel';

const getCurrent = (pathname: string, path: string): 'page' | 'true' | undefined => {
  if (pathname === path) return 'page';

  return pathname.startsWith(`${path}/`) ? 'true' : undefined;
};

export function SiteHeader() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setIsOpen(false);
      menuButtonRef.current?.focus();
    };
    const handlePointerDown = (event: PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) setIsOpen(false);
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handlePointerDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [isOpen]);

  const close = () => setIsOpen(false);

  return (
    <header
      ref={headerRef}
      className='sticky top-0 z-40 border-b bg-background/86 backdrop-blur-lg backdrop-saturate-180'
    >
      <div className='wrap flex h-14 items-center justify-between gap-4'>
        <Link href='/' onClick={close} className='text-[19px] font-bold tracking-[-0.02em]'>
          BbaGyun
        </Link>

        <nav
          aria-label='주요 메뉴'
          className='flex items-center gap-2.5 text-sm text-muted-foreground min-[360px]:gap-4 tablet:gap-7'
        >
          {NAV_ITEMS.map(({ label, path, homeHash, compact }) => (
            <Link
              key={path}
              href={pathname === '/' && homeHash ? homeHash : path}
              onClick={close}
              aria-current={getCurrent(pathname, path)}
              className={cn('hover:text-foreground aria-[current]:text-foreground', !compact && 'hidden tablet:inline')}
            >
              {label}
            </Link>
          ))}
          <ThemeToggle className='hidden tablet:inline-block' />
          <button
            ref={menuButtonRef}
            type='button'
            aria-expanded={isOpen}
            aria-controls={PANEL_ID}
            onClick={() => setIsOpen((previous) => !previous)}
            className='cursor-pointer rounded-full border px-3 py-[5px] text-[13px] font-medium leading-normal text-foreground aria-expanded:bg-muted tablet:hidden'
          >
            메뉴
          </button>
        </nav>
      </div>

      <div id={PANEL_ID} hidden={!isOpen} className='border-t tablet:hidden'>
        <div className='wrap grid pb-4 pt-2 text-base font-medium'>
          {NAV_ITEMS.filter(({ compact }) => !compact).map(({ label, path }) => (
            <Link
              key={path}
              href={path}
              onClick={close}
              aria-current={getCurrent(pathname, path)}
              className='border-b py-3 hover:text-link'
            >
              {label}
            </Link>
          ))}
          <a href={GITHUB_URL} className='py-3 hover:text-link'>
            GitHub
          </a>
          <ThemeToggle className='mt-3 justify-self-start' />
        </div>
      </div>
    </header>
  );
}
