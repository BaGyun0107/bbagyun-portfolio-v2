import Link from 'next/link';

export interface ProgressItem {
  href: string;
  /** 막대마다 읽어 주는 이름. 막대에는 글자가 없다 */
  label: string;
}

interface ProgressNavigationProps {
  /** nav의 이름. 예: `작업물 이동` */
  label: string;
  list: { href: string; label: string };
  items: ProgressItem[];
  /** 1부터 세는 지금 위치 */
  position: number;
  prev: (ProgressItem & { text: string }) | null;
  next: (ProgressItem & { text: string }) | null;
}

export function ProgressNavigation({ label, list, items, position, prev, next }: ProgressNavigationProps) {
  return (
    <nav aria-label={label} className='wrap flex h-16 items-center gap-3 tablet:gap-7'>
      <Link href={list.href} className='whitespace-nowrap text-sm font-semibold hover:text-link'>
        {list.label}
        <span className='ml-2.5 font-mono text-[13px] font-normal text-muted-foreground'>
          {position} / {items.length}
        </span>
      </Link>

      <ol className='hidden flex-1 gap-1.5 tablet:flex'>
        {items.map((item, index) => (
          <li key={item.href} className='flex-1'>
            <Link
              href={item.href}
              aria-label={item.label}
              aria-current={index + 1 === position ? 'page' : undefined}
              className='group flex h-6 items-center'
            >
              <span className='h-[3px] w-full rounded-sm bg-border group-hover:bg-muted-foreground group-aria-[current]:bg-link' />
            </Link>
          </li>
        ))}
      </ol>

      <div className='ml-auto flex gap-5 text-sm font-medium text-muted-foreground tablet:ml-0'>
        {[prev, next].map((step) =>
          step ? (
            <Link
              key={step.text}
              href={step.href}
              aria-label={`${step.text}: ${step.label}`}
              className='whitespace-nowrap py-1.5 hover:text-foreground'
            >
              {step.text}
            </Link>
          ) : null
        )}
      </div>
    </nav>
  );
}
