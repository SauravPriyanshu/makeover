import type { Metadata } from 'next';
import { Clock, MapPin, MessageCircle, Phone } from 'lucide-react';
import { buildWhatsAppUrl, enquiryTypeSchema, type EnquiryType } from '@makeover/shared';
import {
  getAllPublishedLooks,
  getContactFaqs,
  getCourseOptions,
  getPackageOptions,
  getStudioSettings,
} from '@/lib/data';
import { Accordion, Card } from '@/components/ui';
import { PageTransition } from '@/components/motion';
import { EnquiryWizard } from '@/components/enquiry/EnquiryWizard';

export const metadata: Metadata = {
  title: 'Contact & enquire',
  description:
    'Send a bridal, party, editorial, or academy class enquiry to Amrita Gupta Makeover Studio.',
};

function firstParam(val: string | string[] | undefined): string {
  if (Array.isArray(val)) return val[0] ?? '';
  return val ?? '';
}

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [settings, looks, courses, packages, faqs, resolved] = await Promise.all([
    getStudioSettings(),
    getAllPublishedLooks(),
    getCourseOptions(),
    getPackageOptions(),
    getContactFaqs(),
    searchParams,
  ]);

  const rawType = firstParam(resolved.type);
  const parsedType = enquiryTypeSchema.safeParse(rawType);
  const type: EnquiryType | undefined = parsedType.success ? parsedType.data : undefined;

  const rawLooks = firstParam(resolved.looks);
  const lookIds = rawLooks
    ? rawLooks
        .split(',')
        .map((id) => id.trim())
        .filter(Boolean)
    : [];

  const prefill = {
    type,
    occasion: firstParam(resolved.occasion) || undefined,
    packageName: firstParam(resolved.package) || undefined,
    courseSlug: firstParam(resolved.course) || undefined,
    lookIds,
    style: firstParam(resolved.style) || undefined,
    finish: firstParam(resolved.finish) || undefined,
    hair: firstParam(resolved.hair) || undefined,
    simulateError: firstParam(resolved.simulateError) === '1',
  };

  const whatsappHref = buildWhatsAppUrl(
    settings.whatsapp,
    `Hello ${settings.brand}, I would like to enquire about availability.`,
  );

  return (
    <PageTransition>
      <section className="section-studio">
      <div className="container-studio space-y-14">
        <header className="max-w-2xl space-y-3">
          <p className="text-sm font-medium tracking-[0.1em] uppercase text-bronze-deep">
            Contact &amp; enquiries
          </p>
          <h1>Check availability for your date</h1>
          <p className="text-base text-espresso-muted sm:text-lg">
            Share a few calm details below. Submitting sends an enquiry (not an instant booking),
            followed by a direct WhatsApp option.
          </p>
        </header>

        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <EnquiryWizard
              settings={settings}
              looks={looks}
              courses={courses}
              packages={packages}
              prefill={prefill}
            />
          </div>

          <aside className="space-y-6 lg:col-span-4">
            <Card tone="ivory" padding="lg" className="space-y-5">
              <h2 className="font-serif text-2xl text-espresso">Direct studio contact</h2>
              <ul className="space-y-4 text-sm text-espresso">
                <li>
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 font-medium hover:text-bronze-deep"
                  >
                    <MessageCircle className="h-4 w-4 shrink-0 text-bronze" strokeWidth={1.5} aria-hidden="true" />
                    <span>WhatsApp studio</span>
                  </a>
                </li>
                <li>
                  <a
                    href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                    className="flex items-center gap-3 font-medium hover:text-bronze-deep"
                  >
                    <Phone className="h-4 w-4 shrink-0 text-bronze" strokeWidth={1.5} aria-hidden="true" />
                    <span>{settings.phone}</span>
                  </a>
                </li>
                <li className="flex items-start gap-3 text-espresso-muted">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-bronze" strokeWidth={1.5} aria-hidden="true" />
                  <span>
                    {settings.city} — {settings.areas.join(', ')}
                  </span>
                </li>
                <li className="flex items-start gap-3 text-espresso-muted">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-bronze" strokeWidth={1.5} aria-hidden="true" />
                  <span>{settings.hours}</span>
                </li>
              </ul>
            </Card>

            <Card tone="white" padding="lg" className="space-y-4">
              <h2 className="font-serif text-2xl text-espresso">Quick answers</h2>
              <Accordion
                items={faqs.map((f) => ({
                  id: f.id,
                  title: f.question,
                  content: f.answer,
                }))}
              />
            </Card>
          </aside>
        </div>
      </div>
      </section>
    </PageTransition>
  );
}
