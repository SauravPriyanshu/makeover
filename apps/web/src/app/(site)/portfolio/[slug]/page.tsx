import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getAllPublishedLooks, getLookBySlug } from '@/lib/data';
import { PageTransition } from '@/components/motion';
import { LookDetailView } from '@/components/portfolio';

export async function generateStaticParams() {
  try {
    const looks = await getAllPublishedLooks();
    return looks.map((look) => ({ slug: look.slug }));
  } catch {
    // Allow on-demand rendering when the API is unavailable during build time.
    return [];
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const detail = await getLookBySlug(slug);
  if (!detail) {
    return { title: 'Look not found' };
  }
  return {
    title: detail.look.title,
    description: `${detail.look.occasions.join(', ')} · ${detail.look.finish} · ${detail.look.note}`,
  };
}

export default async function LookDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const detail = await getLookBySlug(slug);
  if (!detail) notFound();

  return (
    <PageTransition>
      <section className="section-studio">
      <div className="container-studio">
        <LookDetailView
          look={detail.look}
          related={detail.related}
          prevSlug={detail.prevSlug}
          nextSlug={detail.nextSlug}
          mode="page"
        />
      </div>
      </section>
    </PageTransition>
  );
}
