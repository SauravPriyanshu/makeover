import type { Metadata } from 'next';
import { getStudioSettings } from '@/lib/data';
import { Card } from '@/components/ui';
import { PageTransition } from '@/components/motion';

export const metadata: Metadata = {
  title: 'Privacy policy',
  description: 'How Amrita Gupta Makeover Studio handles enquiries, consent, and saved looks.',
};

export default async function PrivacyPage() {
  const settings = await getStudioSettings();

  return (
    <PageTransition>
      <section className="section-studio">
      <div className="container-studio max-w-3xl space-y-8">
        <header className="space-y-3">
          <p className="text-sm font-medium tracking-[0.1em] uppercase text-bronze-deep">Privacy</p>
          <h1>Privacy policy</h1>
          <p className="text-base text-espresso-muted">
            How {settings.brand} collects, uses, and deletes your enquiry information.
          </p>
        </header>

        <Card tone="white" padding="lg" className="space-y-6 text-base text-espresso-muted">
          <div className="space-y-2">
            <h2 className="font-serif text-2xl text-espresso">Enquiry information</h2>
            <p>
              When you submit an enquiry, we collect only the details needed to check availability
              and respond (your name, mobile number, optional email, event or class details, and any
              reference notes or photos you choose to attach).
            </p>
          </div>
          <div className="space-y-2">
            <h2 className="font-serif text-2xl text-espresso">Saved looks</h2>
            <p>
              Your inspiration board stores only look IDs locally in your browser. Nothing is synced
              to a user account.
            </p>
          </div>
          <div className="space-y-2">
            <h2 className="font-serif text-2xl text-espresso">Consent &amp; removal</h2>
            <p>
              Client photographs and testimonials are published only with explicit consent. To
              request deletion of an enquiry or reference image, contact us directly at{' '}
              <span className="font-medium text-espresso">{settings.phone}</span>.
            </p>
          </div>
        </Card>
      </div>
      </section>
    </PageTransition>
  );
}
