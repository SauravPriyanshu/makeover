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
    hex: '#F8F1EA',
    swatchClass: 'bg-ivory border border-nude',
    use: 'Page background',
  },
  {
    name: 'White',
    token: '--color-white',
    hex: '#FFFFFF',
    swatchClass: 'bg-white border border-nude',
    use: 'Cards, navbar',
  },
  {
    name: 'Nude',
    token: '--color-nude',
    hex: '#E9DDD3',
    swatchClass: 'bg-nude border border-field-border/20',
    use: 'Section fills, dividers',
  },
  {
    name: 'Champagne',
    token: '--color-champagne',
    hex: '#DDBBB3',
    swatchClass: 'bg-champagne border border-field-border/20',
    use: 'Soft fills, empty image frames',
  },
  {
    name: 'Dusty rose',
    token: '--color-dusty-rose',
    hex: '#A66E68',
    swatchClass: 'bg-dusty-rose',
    use: 'Icons, decoration, text 24px+ only (3.7:1 on ivory)',
  },
  {
    name: 'Rose deep',
    token: '--color-rose-deep',
    hex: '#85524C',
    swatchClass: 'bg-rose-deep',
    use: 'Small rose text, secondary buttons with white text',
  },
  {
    name: 'Espresso',
    token: '--color-espresso',
    hex: '#49372F',
    swatchClass: 'bg-espresso',
    use: 'Text, primary buttons, footer',
  },
  {
    name: 'Gold',
    token: '--color-gold',
    hex: '#C6A477',
    swatchClass: 'bg-gold',
    use: 'Thin lines & icons; text only on espresso (2.1:1 on ivory)',
  },
  {
    name: 'Field border',
    token: '--color-field-border',
    hex: '#8C7568',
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
        <header className="space-y-4 border-b border-nude pb-10">
          <p className="text-sm font-medium tracking-[0.08em] uppercase text-rose-deep">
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
                  <p className="text-xs text-rose-deep">{item.token}</p>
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
              Cormorant Garamond is reserved for headings 24px and larger. Manrope handles body,
              buttons, forms, and navigation. Both load with latin and latin-ext subsets.
            </p>
          </div>

          <Card tone="white" padding="lg" className="space-y-6">
            <div className="space-y-1 border-b border-nude pb-5">
              <p className="text-xs font-medium tracking-[0.06em] uppercase text-espresso-muted">
                H1 · Cormorant Garamond · clamp(2.75rem, 6vw, 5rem)
              </p>
              <h1 className="m-0">Beauty that feels like you.</h1>
            </div>

            <div className="space-y-1 border-b border-nude pb-5">
              <p className="text-xs font-medium tracking-[0.06em] uppercase text-espresso-muted">
                H2 · Cormorant Garamond · clamp(2rem, 4vw, 3.25rem)
              </p>
              <h2>Calm artistry for your day · ₹ 45,000</h2>
            </div>

            <div className="space-y-1 border-b border-nude pb-5">
              <p className="text-xs font-medium tracking-[0.06em] uppercase text-espresso-muted">
                H3 · Cormorant Garamond · 1.5rem (24px floor)
              </p>
              <h3>Signature bridal look · ₹ 25,000</h3>
            </div>

            <div className="space-y-1 border-b border-nude pb-5">
              <p className="text-xs font-medium tracking-[0.06em] uppercase text-espresso-muted">
                Body · Manrope · 1rem–1.125rem (max 68ch line width)
              </p>
              <p className="text-lg text-espresso">
                From soft morning haldi skin to luminous reception looks, every appointment starts
                with skin prep and unhurried conversation. Sample starting fee: ₹ 12,000.
              </p>
            </div>

            <div className="space-y-1">
              <p className="text-xs font-medium tracking-[0.06em] uppercase text-espresso-muted">
                Small · Manrope · 0.875rem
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
