import { HomeHero } from '@/components/home/HomeHero';
import { HomeInsights } from '@/components/home/HomeInsights';
import { HomeScene } from '@/components/home/HomeScene';
import { HomeWorks } from '@/components/home/HomeWorks';
import { RevealOnScroll } from '@/components/home/RevealOnScroll';
import { ContactSection } from '@/components/layout/ContactSection';

export default function HomePage() {
  return (
    <>
      <HomeScene hero={<HomeHero />} works={<HomeWorks />} />
      <HomeInsights />
      <ContactSection id='contact' headingLevel={2} snap />
      <RevealOnScroll />
    </>
  );
}
