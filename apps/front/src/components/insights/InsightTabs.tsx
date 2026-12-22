'use client';

import { useRef, useSyncExternalStore, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react';

import { cn } from '@/lib/utils';

interface InsightTab {
  /** 주소의 `#` 뒤에 붙는 이름 */
  id: string;
  label: string;
  count: number;
  panel: ReactNode;
}

interface InsightTabsProps {
  label: string;
  /** 첫 탭이 기본으로 열린다 */
  tabs: InsightTab[];
}

/** 메뉴로 `/insights`에 다시 들어오면 화면은 그대로이고 `hashchange`도 오지 않아 주소 기록의 변화까지 듣는다. */
const subscribeToHash = (onChange: () => void) => {
  // Next.js가 화면을 그리는 도중에 주소를 바꾸므로 그 그리기가 끝난 뒤에 알린다.
  const notify = () => queueMicrotask(onChange);
  const { navigation } = window as Window & { navigation?: EventTarget };
  window.addEventListener('hashchange', onChange);
  navigation?.addEventListener('currententrychange', notify);

  return () => {
    window.removeEventListener('hashchange', onChange);
    navigation?.removeEventListener('currententrychange', notify);
  };
};

/** 스크립트가 없을 때의 탭 링크는 `#panel-series`처럼 목록을 바로 가리킨다. */
const getHash = () => window.location.hash.replace(/^#(panel-)?/, '');

export function InsightTabs({ label, tabs }: InsightTabsProps) {
  // 서버는 주소의 #을 모른다. 그때와 스크립트가 없을 때는 모든 목록을 보인다.
  const hash = useSyncExternalStore<string | null>(subscribeToHash, getHash, () => null);
  const selectedId = hash === null ? null : (tabs.find(({ id }) => id === hash)?.id ?? tabs[0].id);
  const barRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef(new Map<string, HTMLAnchorElement>());

  const select = (id: string) => {
    window.history.replaceState(window.history.state, '', `#${id}`);
    window.dispatchEvent(new HashChangeEvent('hashchange'));

    // 긴 목록 아래에서 바꾸면 새 목록의 중간이 보이므로 탭이 머리말 바로 아래에 오게 되돌린다.
    const headerHeight = document.querySelector('header')?.offsetHeight ?? 0;
    const top = barRef.current?.getBoundingClientRect().top ?? headerHeight;
    if (top < headerHeight) window.scrollBy({ top: top - headerHeight });
  };

  const handleClick = (event: MouseEvent, id: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    select(id);
  };

  const handleKeyDown = (event: KeyboardEvent, index: number) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const next = tabs[(index + step + tabs.length) % tabs.length];
    select(next.id);
    tabRefs.current.get(next.id)?.focus();
  };

  const isReady = selectedId !== null;

  return (
    <>
      <div ref={barRef} className='border-b'>
        <div className='wrap flex gap-6 tablet:gap-8' {...(isReady && { role: 'tablist', 'aria-label': label })}>
          {tabs.map(({ id, label: tabLabel, count }, index) => (
            <a
              key={id}
              ref={(element) => {
                if (element) tabRefs.current.set(id, element);
                else tabRefs.current.delete(id);
              }}
              // 복사한 주소로 들어왔을 때 브라우저가 탭을 지나쳐 내려가지 않도록 목록의 id와 다른 주소를 준다.
              href={isReady ? `#${id}` : `#panel-${id}`}
              id={`tab-${id}`}
              onClick={(event) => handleClick(event, id)}
              onKeyDown={(event) => handleKeyDown(event, index)}
              {...(isReady && {
                role: 'tab',
                'aria-controls': `panel-${id}`,
                'aria-selected': selectedId === id,
                tabIndex: selectedId === id ? 0 : -1
              })}
              className='-mb-px inline-flex h-[52px] items-center gap-2 border-b-2 border-transparent text-base font-semibold text-muted-foreground hover:text-foreground aria-selected:border-link aria-selected:text-foreground'
            >
              {tabLabel} <span className='font-mono text-[13px] font-normal'>{count}</span>
            </a>
          ))}
        </div>
      </div>
      {tabs.map(({ id, panel }) => (
        <div
          key={id}
          id={`panel-${id}`}
          hidden={isReady && selectedId !== id}
          {...(isReady && { role: 'tabpanel', 'aria-labelledby': `tab-${id}` })}
          className={cn('scroll-mt-20')}
        >
          {panel}
        </div>
      ))}
    </>
  );
}
