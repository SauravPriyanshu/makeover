import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Calendar, Check, Users } from 'lucide-react';
import { getAcademyPageData } from '@/lib/data';
import { Card, Chip } from '@/components/ui';
import {
  HairlineRule,
  HeadingReveal,
  ImageFrame,
  PageTransition,
  Reveal,
} from '@/components/motion';
import { SyllabusExplorer } from '@/components/discovery/SyllabusExplorer';

export const metadata: Metadata = {
  title: 'Makeup academy & classes',
  description:
    'Small-batch self-grooming workshops, pro bridal foundations, and working-artist masterclasses in Surat.',
};

export default async function AcademyPage() {
  const data = await getAcademyPageData();

  return (
    <PageTransition>
      <div>
      {/* Calm structured studio classroom hero */}
      <section className="section-studio bg-white">
        <div className="container-studio grid items-center gap-10 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <p className="text-sm font-medium tracking-[0.12em] uppercase text-bronze-deep">
              Studio academy
            </p>
            <h1>Learn skin-first artistry in small, hands-on batches</h1>
            <HairlineRule />
            <p className="max-w-[54ch] text-base text-espresso-muted sm:text-lg">
              Practical training built around Indian undertones, natural light judgement, hygiene,
              and calm client pacing — never rushed auditorium demos.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link
                href="/contact?type=academy"
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-[var(--radius-control)] bg-espresso px-7 text-sm font-medium text-ivory transition-colors hover:bg-espresso-hover focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-espresso sm:w-auto"
              >
                <span>Enquire about classes</span>
                <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
              </Link>
              <a
                href="#syllabus"
                className="inline-flex h-12 w-full items-center justify-center rounded-[var(--radius-control)] border border-espresso px-6 text-sm font-medium text-espresso transition-colors hover:bg-sand/50 sm:w-auto"
              >
                Explore syllabus
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <Reveal>
              <ImageFrame
                src="/images/academy-class.png"
                alt="Small-batch hands-on makeup academy class in the studio"
                label="Academy classroom session"
                aspect="portrait"
                arched
                priority
                sizes="(max-width: 1024px) 100vw, 440px"
                className="mx-auto max-w-[420px] shadow-[var(--shadow-soft)]"
              />
            </Reveal>
          </div>
        </div>
      </section>

      {/* Courses & batches */}
      <section aria-labelledby="academy-courses-heading" className="section-studio">
        <div className="container-studio space-y-10">
          <div className="max-w-2xl space-y-2">
            <p className="text-sm font-medium tracking-[0.1em] uppercase text-bronze-deep">Courses</p>
            <h2 id="academy-courses-heading">Choose your learning path</h2>
            <p className="text-base text-espresso-muted">
              Sample fees shown below are placeholders for preview and are not live pricing.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {data.courses.map((course) => (
              <Card
                key={course.slug}
                tone="white"
                padding="lg"
                elevated
                className="flex flex-col justify-between gap-6"
              >
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <Chip interactive={false} tone="subtle">
                      {course.level}
                    </Chip>
                    <span className="text-xs text-espresso-muted">{course.duration}</span>
                  </div>

                  <div className="space-y-1">
                    <h3 className="font-serif text-[1.85rem] leading-tight text-espresso">
                      {course.title}
                    </h3>
                    <p className="font-serif text-2xl text-bronze-deep tabular-nums">
                      ₹ {course.fee.toLocaleString('en-IN')}{' '}
                      <span className="font-sans text-xs font-normal text-espresso-muted">
                        (sample fee)
                      </span>
                    </p>
                  </div>

                  <p className="text-sm text-espresso-muted">{course.summary}</p>

                  <ul className="space-y-2 border-t border-sand pt-4 text-sm text-espresso">
                    {course.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2">
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-bronze"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Upcoming batches */}
                  <div className="space-y-2 border-t border-sand pt-4">
                    <p className="text-xs font-semibold tracking-[0.08em] uppercase text-espresso">
                      Upcoming batches
                    </p>
                    <ul className="space-y-2 text-xs text-espresso-muted">
                      {course.batches.map((batch) => (
                        <li
                          key={batch.id}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-control)] bg-ivory px-3 py-2"
                        >
                          <span className="inline-flex items-center gap-1.5 font-medium text-espresso">
                            <Calendar className="h-3.5 w-3.5 text-bronze" strokeWidth={1.5} aria-hidden="true" />
                            {batch.startDate}
                          </span>
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <Users className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                            {batch.seats} seats
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <Link
                  href={`/contact?type=academy&course=${encodeURIComponent(course.slug)}`}
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-[var(--radius-control)] bg-espresso px-5 text-sm font-medium text-ivory transition-colors hover:bg-espresso-hover focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-espresso"
                >
                  <span>Enquire for this course</span>
                  <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                </Link>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Syllabus explorer */}
      <section id="syllabus" aria-labelledby="academy-syllabus-heading" className="section-studio bg-sand/50">
        <div className="container-studio space-y-8">
          <div className="max-w-2xl space-y-2">
            <p className="text-sm font-medium tracking-[0.1em] uppercase text-bronze-deep">
              Syllabus explorer
            </p>
            <HeadingReveal id="academy-syllabus-heading">Five modules from prep to complete look</HeadingReveal>
          </div>

          <SyllabusExplorer modules={data.syllabus} />
        </div>
      </section>

      {/* Student work */}
      <section aria-labelledby="student-work-heading" className="section-studio bg-white">
        <div className="container-studio space-y-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-2">
              <p className="text-sm font-medium tracking-[0.1em] uppercase text-bronze-deep">
                Student outcomes
              </p>
              <HeadingReveal id="student-work-heading">Practice from recent batches</HeadingReveal>
            </div>
            <Link
              href="/contact?type=academy"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-[var(--radius-control)] border border-espresso px-6 text-sm font-medium text-espresso transition-colors hover:bg-espresso hover:text-ivory"
            >
              <span>Request batch details</span>
              <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
            </Link>
          </div>

          <div className="grid gap-8 md:grid-cols-12 md:items-start">
            {data.studentWork.map((item, idx) => (
              <figure
                key={item.id}
                className={`space-y-3 ${idx === 1 ? 'md:col-span-4 md:mt-10' : 'md:col-span-4'}`}
              >
                <Reveal delay={idx * 0.08}>
                  <ImageFrame
                    src={item.image}
                    alt={item.alt}
                    label={item.imageLabel}
                    aspect="portrait"
                    sizes="(max-width: 768px) 100vw, 33vw"
                  />
                </Reveal>
                <figcaption className="space-y-1">
                  <p className="font-serif text-2xl text-espresso">{item.title}</p>
                  <p className="text-sm text-espresso-muted">{item.caption}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>
      </div>
    </PageTransition>
  );
}
