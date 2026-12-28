import { notFound } from 'next/navigation';
import { getLookBySlug } from '@/lib/data';
import { LookLightbox } from '@/components/portfolio';

export default async function PortfolioLookModalPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const detail = await getLookBySlug(slug);
  if (!detail) notFound();

  return <LookLightbox detail={detail} />;
}
