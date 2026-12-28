import { getHomeContent } from '@/lib/data';
import { HeroSection } from '@/components/home/HeroSection';

export default async function HomePage() {
  const content = await getHomeContent();

  return <HeroSection hero={content.hero} />;
}
