import Link from 'next/link';

import { GITHUB_URL } from '@/lib/site';

const FOOTER_LINKS = [
  { label: '작업물', path: '/projects' },
  { label: '인사이트', path: '/insights' },
  { label: '공부', path: '/study' },
  { label: '소개', path: '/about' },
  { label: '문의', path: '/contact' }
] as const;

export function SiteFooter() {
  return (
    <footer className='border-t'>
      <div className='wrap flex flex-wrap items-center justify-between gap-4 pb-12 pt-10'>
        <nav aria-label='사이트 링크' className='flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground'>
          {FOOTER_LINKS.map(({ label, path }) => (
            <Link key={path} href={path} className='hover:text-foreground'>
              {label}
            </Link>
          ))}
          <a href={GITHUB_URL} className='hover:text-foreground'>
            GitHub
          </a>
        </nav>
        <p className='text-[13px] text-muted-foreground'>© 2026 박윤신</p>
      </div>
    </footer>
  );
}
