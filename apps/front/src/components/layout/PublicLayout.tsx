import { HashLink } from '@/components/reading/HashLink';

import { HashScrollRestoration } from './HashScrollRestoration';
import { HydrationSafeSlot } from './HydrationSafeSlot';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className='flex min-h-screen flex-col'>
      <HashLink
        href='#main'
        className='skip-link absolute left-3 top-[-60px] z-50 rounded-lg border bg-background px-3.5 py-2.5 focus:top-3'
      >
        본문으로 건너뛰기
      </HashLink>
      <SiteHeader />
      <main id='main' tabIndex={-1} className='flex-1 outline-none'>
        <HydrationSafeSlot>{children}</HydrationSafeSlot>
      </main>
      <SiteFooter />
      {/* 메인의 장면이 자리를 잡은 뒤에 되돌려야 하므로 본문보다 뒤에 둔다. */}
      <HashScrollRestoration />
    </div>
  );
}
