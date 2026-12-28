import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { getAboutPageData, getStudioSettings } from '@/lib/data';
import { Card, MediaFrame } from '@/components/ui';

export const metadata: Metadata = {
  title: 'About',
  description:
    'The story, training, philosophy, and calm studio approach behind Amrita Gupta Makeover Studio.',
};

export default async function AboutPage() {
  const [settings, data] = await Promise.all([getStudioSettings(), getAboutPageData()]);

  return (
    <div>
      {/* Intimate story intro */}
      <section className="section-studio">
        <div className="container-studio grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="mx-auto w-full max-w-[360px] lg:col-span-5 lg:mx-0">
            <MediaFrame
              src="/images/about-artist.png"
              alt={`Artist portrait for ${settings.brand}`}
              label="Artist portrait"
              aspect="portrait"
              arched
              priority
              sizes="(max-width: 1024px) 360px, 440px"
              imgClassName="object-top"
              className="shadow-[var(--shadow-soft)]"
            />
          </div>

          <div className="space-y-6 lg:col-span-7">
            <p className="text-sm font-medium tracking-[0.12em] uppercase text-bronze-deep">
              About the studio
            </p>
            <h1>Unhurried, skin-first artistry rooted in listening</h1>
            <div className="h-px w-16 bg-bronze" aria-hidden="true" />
            <div className="space-y-4 text-base leading-relaxed text-espresso-muted sm:text-lg">
              {data.story.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/portfolio"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-[var(--radius-control)] bg-espresso px-7 text-sm font-medium text-ivory transition-colors hover:bg-espresso-hover"
              >
                <span>Explore the looks</span>
                <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex h-12 items-center justify-center rounded-[var(--radius-control)] border border-espresso px-6 text-sm font-medium text-espresso transition-colors hover:bg-sand/50"
              >
                Book your date
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Training & philosophy */}
      <section className="section-studio bg-white">
        <div className="container-studio grid gap-12 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-6">
            <div className="space-y-2">
              <p className="text-sm font-medium tracking-[0.1em] uppercase text-bronze-deep">
                Training
              </p>
              <h2>Crafted through discipline &amp; daylight</h2>
            </div>

            <ol className="divide-y divide-sand border-y border-sand">
              {data.training.map((step) => (
                <li key={step.title} className="space-y-1 py-5">
                  <p className="text-xs font-semibold tracking-[0.08em] uppercase text-bronze-deep">
                    {step.period}
                  </p>
                  <p className="font-serif text-2xl text-espresso">{step.title}</p>
                  <p className="text-sm text-espresso-muted">{step.detail}</p>
                </li>
              ))}
            </ol>
          </div>

          <div className="space-y-6 lg:col-span-6">
            <div className="space-y-2">
              <p className="text-sm font-medium tracking-[0.1em] uppercase text-bronze-deep">
                Style philosophy
              </p>
              <h2>Three quiet principles</h2>
            </div>

            <div className="space-y-4">
              {data.principles.map((p, idx) => (
                <Card key={p.title} tone="ivory" padding="md" className="space-y-1.5">
                  <p className="text-xs font-medium tracking-[0.08em] uppercase text-bronze-deep tabular-nums">
                    0{idx + 1}
                  </p>
                  <h3 className="font-serif text-2xl text-espresso">{p.title}</h3>
                  <p className="text-sm text-espresso-muted">{p.body}</p>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Behind the chair */}
      <section aria-labelledby="behind-chair-heading" className="section-studio bg-ivory">
        <div className="container-studio space-y-10">
          <div className="max-w-2xl space-y-2">
            <p className="text-sm font-medium tracking-[0.1em] uppercase text-bronze-deep">
              Behind the chair
            </p>
            <h2 id="behind-chair-heading">How every morning feels</h2>
          </div>

          <div className="grid gap-8 md:grid-cols-3 md:items-end">
            {data.behindTheChair.map((frame) => (
              <figure key={frame.id} className="space-y-3">
                <MediaFrame
                  src={frame.image}
                  alt={frame.label}
                  label={frame.label}
                  aspect={frame.aspect}
                  arched={frame.arched}
                  sizes="(max-width: 768px) 100vw, 33vw"
                />
                <figcaption className="text-sm text-espresso-muted">{frame.caption}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Placeholder testimonials */}
      <section aria-labelledby="about-testimonials-heading" className="section-studio bg-sand/50">
        <div className="container-studio space-y-8">
          <div className="space-y-2">
            <p className="text-sm font-medium tracking-[0.1em] uppercase text-bronze-deep">
              Client words (placeholder preview)
            </p>
            <h2 id="about-testimonials-heading">Calm notes from the chair</h2>
            <p className="text-sm text-espresso-muted">
              Sample quotes shown strictly for layout preview. Real reviews are published only
              after explicit client consent.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {data.testimonials.map((t) => (
              <Card key={t.id} tone="white" padding="lg" className="flex flex-col justify-between gap-5">
                <blockquote className="font-serif text-2xl leading-snug text-espresso">
                  “{t.quote}”
                </blockquote>
                <div className="border-t border-sand pt-3 text-sm">
                  <p className="font-semibold text-espresso">{t.name}</p>
                  <p className="text-espresso-muted">{t.occasion}</p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
