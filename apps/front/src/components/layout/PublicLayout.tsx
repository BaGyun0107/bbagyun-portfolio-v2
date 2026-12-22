import { HydrationSafeSlot } from './HydrationSafeSlot';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className='flex min-h-screen flex-col'>
      <a
        href='#main'
        className='skip-link absolute left-3 top-[-60px] z-50 rounded-lg border bg-background px-3.5 py-2.5 focus:top-3'
      >
        본문으로 건너뛰기
      </a>
      <SiteHeader />
      <main id='main' tabIndex={-1} className='flex-1 outline-none'>
        <HydrationSafeSlot>{children}</HydrationSafeSlot>
      </main>
      <SiteFooter />
    </div>
  );
}
