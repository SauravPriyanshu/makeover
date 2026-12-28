import { getHomeContent } from '@/lib/data';
import { HeroSection } from '@/components/home/HeroSection';
import { PageTransition } from '@/components/motion';

export default async function HomePage() {
  const content = await getHomeContent();

  return (
    <PageTransition>
      <HeroSection hero={content.hero} />
    </PageTransition>
  );
}
