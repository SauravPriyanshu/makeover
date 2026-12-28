import type { Metadata } from 'next';
import { getPrimaryNavLinks, getServiceNavItems, getStudioSettings } from '@/lib/data';
import { Card } from '@/components/ui';
import { StyleguideClient } from '@/components/styleguide/StyleguideClient';

export const metadata: Metadata = {
  title: 'Styleguide',
  description: 'Design tokens, typography, and Milestone 1 foundation components.',
  robots: {
    index: false,
    follow: false,
  },
};

/* eslint-disable no-restricted-syntax */
const COLOUR_TOKENS = [
  {
    name: 'Ivory',
    token: '--color-ivory',
    hex: '#FAF8F5',
    swatchClass: 'bg-ivory border border-sand',
    use: 'Page background',
  },
  {
    name: 'White',
    token: '--color-white',
    hex: '#FFFFFF',
    swatchClass: 'bg-white border border-sand',
    use: 'Cards, navbar',
  },
  {
    name: 'Sand',
    token: '--color-sand',
    hex: '#F2EDE6',
    swatchClass: 'bg-sand border border-field-border/20',
    use: 'Secondary surface, section fills, dividers, empty image frames',
  },
  {
    name: 'Espresso',
    token: '--color-espresso',
    hex: '#1E1B18',
    swatchClass: 'bg-espresso',
    use: 'Text, primary buttons, footer',
  },
  {
    name: 'Bronze',
    token: '--color-bronze',
    hex: '#9E8264',
    swatchClass: 'bg-bronze',
    use: 'Hairlines, icons, text 24px+ only (text on espresso safe)',
  },
  {
    name: 'Bronze deep',
    token: '--color-bronze-deep',
    hex: '#7A6249',
    swatchClass: 'bg-bronze-deep',
    use: 'Small text and labels on ivory or sand',
  },
  {
    name: 'Field border',
    token: '--color-field-border',
    hex: '#8A7B6B',
    swatchClass: 'bg-field-border',
    use: 'Input borders',
  },
  {
    name: 'Error',
    token: '--color-error',
    hex: '#9B2C2C',
    swatchClass: 'bg-error',
    use: 'Error messages and invalid field borders',
  },
  {
    name: 'Success',
    token: '--color-success',
    hex: '#3F6B4F',
    swatchClass: 'bg-success',
    use: 'Success states and confirmation feedback',
  },
] as const;
/* eslint-enable no-restricted-syntax */

export default async function StyleguidePage() {
  const settings = await getStudioSettings();
  const serviceItems = getServiceNavItems();
  const navLinks = getPrimaryNavLinks();

  return (
    <div className="section-studio">
      <div className="container-studio space-y-16 md:space-y-24">
        {/* Intro */}
        <header className="space-y-4 border-b border-sand pb-10">
          <p className="text-sm font-medium tracking-[0.08em] uppercase text-bronze-deep">
            Internal QA · noindex
          </p>
          <h1>Studio styleguide</h1>
          <p className="text-lg text-espresso-muted">
            Milestone 1 foundation for {settings.brand}. Every token, font pairing, UI primitive,
            and layout control shown across its interactive and edge states.
          </p>
        </header>

        {/* Palette */}
        <section aria-labelledby="sg-palette" className="space-y-6">
          <div className="space-y-2">
            <h2 id="sg-palette">Colour tokens</h2>
            <p className="text-base text-espresso-muted">
              Exposed via CSS custom properties and Tailwind tokens. Raw hex values are blocked in
              component files by ESLint.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {COLOUR_TOKENS.map((item) => (
              <Card key={item.token} tone="white" padding="sm" className="flex items-start gap-4">
                <div
                  className={`h-14 w-14 shrink-0 rounded-[var(--radius-control)] ${item.swatchClass}`}
                  aria-hidden="true"
                />
                <div className="min-w-0 space-y-0.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-sans text-sm font-semibold text-espresso">
                      {item.name}
                    </span>
                    <code className="font-mono text-xs text-espresso-muted">{item.hex}</code>
                  </div>
                  <p className="text-xs text-bronze-deep">{item.token}</p>
                  <p className="text-xs leading-relaxed text-espresso-muted">{item.use}</p>
                </div>
              </Card>
            ))}
          </div>
        </section>

        {/* Typography */}
        <section aria-labelledby="sg-type" className="space-y-6">
          <div className="space-y-2">
            <h2 id="sg-type">Typography &amp; rupee check</h2>
            <p className="text-base text-espresso-muted">
              Cormorant Garamond is reserved for headings 24px and larger. Plus Jakarta Sans handles
              body, buttons, forms, and navigation. Both load with latin and latin-ext subsets.
            </p>
          </div>

          <Card tone="white" padding="lg" className="space-y-6">
            <div className="space-y-1 border-b border-sand pb-5">
              <p className="text-xs font-medium tracking-[0.06em] uppercase text-espresso-muted">
                H1 · Cormorant Garamond · clamp(2.75rem, 1.5rem + 5.5vw, 6.5rem)
              </p>
              <h1 className="m-0">Beauty that feels like you.</h1>
            </div>

            <div className="space-y-1 border-b border-sand pb-5">
              <p className="text-xs font-medium tracking-[0.06em] uppercase text-espresso-muted">
                H2 · Cormorant Garamond · clamp(2rem, 1.2rem + 3vw, 4rem)
              </p>
              <h2>Calm artistry for your day · ₹ 45,000</h2>
            </div>

            <div className="space-y-1 border-b border-sand pb-5">
              <p className="text-xs font-medium tracking-[0.06em] uppercase text-espresso-muted">
                H3 · Cormorant Garamond · 1.5rem (24px floor)
              </p>
              <h3>Signature bridal look · ₹ 25,000</h3>
            </div>

            <div className="space-y-1 border-b border-sand pb-5">
              <p className="text-xs font-medium tracking-[0.06em] uppercase text-espresso-muted">
                Body · Plus Jakarta Sans · clamp(1rem, 0.95rem + 0.25vw, 1.125rem)
              </p>
              <p className="text-lg text-espresso">
                From soft morning haldi skin to luminous reception looks, every appointment starts
                with skin prep and unhurried conversation. Sample starting fee: ₹ 12,000.
              </p>
            </div>

            <div className="space-y-1">
              <p className="text-xs font-medium tracking-[0.06em] uppercase text-espresso-muted">
                Small · Plus Jakarta Sans · 0.875rem
              </p>
              <p className="text-sm text-espresso-muted">
                Dummy values only. Real prices and client stories are published only after consent
                is confirmed.
              </p>
            </div>
          </Card>
        </section>

        {/* Interactive component showcase */}
        <StyleguideClient
          settings={settings}
          serviceItems={serviceItems}
          navLinks={navLinks}
        />
      </div>
    </div>
  );
}
