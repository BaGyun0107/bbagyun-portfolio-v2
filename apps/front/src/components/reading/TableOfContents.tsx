'use client';

import { useEffect, useState } from 'react';

import { HashLink } from './HashLink';

export interface TableOfContentsItem {
  id: string;
  label: string;
}

interface TableOfContentsProps {
  label: string;
  items: TableOfContentsItem[];
}

export function TableOfContents({ label, items }: TableOfContentsProps) {
  const [currentId, setCurrentId] = useState<string | null>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const entered = entries.find(({ isIntersecting }) => isIntersecting);
        if (entered) setCurrentId(entered.target.id);
      },
      // 화면 위쪽 20~30% 띠에 걸린 절 하나만 지금 읽는 절로 본다.
      { rootMargin: '-20% 0px -70% 0px' }
    );

    for (const { id } of items) {
      const target = document.getElementById(id);
      if (target) observer.observe(target);
    }
    return () => observer.disconnect();
  }, [items]);

  return (
    <nav aria-label={label} className='sticky top-[89px] hidden self-start desktop:block'>
      <ol className='grid gap-0.5 border-l'>
        {items.map(({ id, label: itemLabel }) => (
          <li key={id}>
            <HashLink
              href={`#${id}`}
              aria-current={currentId === id ? 'true' : undefined}
              className='-ml-px block border-l-2 border-transparent py-1.5 pl-4 text-sm text-muted-foreground hover:text-foreground aria-[current]:border-link aria-[current]:text-foreground'
            >
              {itemLabel}
            </HashLink>
          </li>
        ))}
      </ol>
    </nav>
  );
}
