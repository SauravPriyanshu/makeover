'use client';

import React, { useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  Calendar,
  Heart,
  Mail,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { StudioSettings } from '@makeover/shared';
import type { NavLinkItem, NavServiceItem } from '@/lib/data';
import {
  Accordion,
  Button,
  Card,
  Chip,
  EmptyState,
  FormField,
  MediaFrame,
  Modal,
  Skeleton,
  TextLink,
  ToastView,
  useToast,
} from '@/components/ui';
import { Navbar, WhatsAppButton } from '@/components/layout';
import { BeforeAfterSlider } from '@/components/portfolio';

const CHIP_CATEGORIES = [
  { id: 'all', label: 'All looks', count: 48 },
  { id: 'bridal', label: 'Bridal', count: 22 },
  { id: 'reception', label: 'Reception', count: 9 },
  { id: 'haldi', label: 'Haldi & mehendi', count: 7 },
  { id: 'editorial', label: 'Editorial', count: 10 },
];

export function StyleguideClient({
  settings,
  serviceItems,
  navLinks,
}: {
  settings: StudioSettings;
  serviceItems: readonly NavServiceItem[];
  navLinks: readonly NavLinkItem[];
}) {
  const { showToast } = useToast();
  const [selectedChip, setSelectedChip] = useState('bridal');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSavingDemo, setIsSavingDemo] = useState(false);
  const [navbarMode, setNavbarMode] = useState<'solid' | 'hero-espresso' | 'hero-light'>('solid');
  const [livePhone, setLivePhone] = useState('');
  const [phoneError, setPhoneError] = useState<string | undefined>(undefined);

  function handlePhoneBlur() {
    const cleaned = livePhone.replace(/[\s-]/g, '');
    if (!cleaned) {
      setPhoneError(undefined);
      return;
    }
    if (!/^(?:\+91|91)?[6-9]\d{9}$/.test(cleaned)) {
      setPhoneError('Enter a valid 10-digit Indian mobile number (with or without +91).');
    } else {
      setPhoneError(undefined);
    }
  }

  function simulateSave() {
    setIsSavingDemo(true);
    window.setTimeout(() => {
      setIsSavingDemo(false);
      showToast({
        title: 'Preference saved',
        description: 'Your look note is ready for the enquiry wizard.',
        tone: 'success',
      });
    }, 900);
  }

  return (
    <div className="space-y-16 md:space-y-24">
      {/* Buttons */}
      <section aria-labelledby="sg-buttons" className="space-y-6">
        <div className="space-y-2">
          <h2 id="sg-buttons">Buttons</h2>
          <p className="text-base text-espresso-muted">
            48px minimum height, 10px radius, Manrope medium, 150ms press feedback, 250ms hover,
            and visible keyboard focus rings.
          </p>
        </div>

        <Card tone="white" padding="lg" className="space-y-8">
          <div className="space-y-3">
            <p className="text-sm font-semibold text-espresso">Variants (default &amp; interactive)</p>
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="primary">Book your date</Button>
              <Button variant="secondary">Explore packages</Button>
              <Button variant="outline">View portfolio</Button>
              <Button variant="ghost">Reset filters</Button>
              <Button variant="destructive" leftIcon={<Trash2 className="h-4 w-4" strokeWidth={1.5} />}>
                Remove enquiry
              </Button>
            </div>
          </div>

          <div className="space-y-3 border-t border-sand pt-6">
            <p className="text-sm font-semibold text-espresso">Sizes, icons, loading &amp; disabled</p>
            <div className="flex flex-wrap items-center gap-3">
              <Button
                variant="primary"
                size="lg"
                rightIcon={<ArrowRight className="h-4 w-4" strokeWidth={1.5} />}
              >
                Start enquiry
              </Button>
              <Button
                variant="outline"
                leftIcon={<Calendar className="h-4 w-4" strokeWidth={1.5} />}
              >
                Check date
              </Button>
              <Button variant="outline" size="icon" aria-label="Save look">
                <Bookmark className="h-4 w-4" strokeWidth={1.5} />
              </Button>
              <Button variant="primary" loading={isSavingDemo} onClick={simulateSave}>
                {isSavingDemo ? 'Saving...' : 'Click for loading demo'}
              </Button>
              <Button variant="primary" loading>
                Loading state
              </Button>
              <Button variant="primary" disabled>
                Disabled primary
              </Button>
              <Button variant="outline" disabled>
                Disabled outline
              </Button>
            </div>
          </div>
        </Card>
      </section>

      {/* TextLinks */}
      <section aria-labelledby="sg-links" className="space-y-6">
        <div className="space-y-2">
          <h2 id="sg-links">Text links</h2>
          <p className="text-base text-espresso-muted">
            Accessible contrast pairings only. Gold links are used exclusively on espresso surfaces.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card tone="white" padding="lg" className="flex flex-wrap items-center gap-6">
            <TextLink href="/portfolio">Explore portfolio</TextLink>
            <TextLink href="/bridal" variant="rose">
              Bridal packages
            </TextLink>
            <TextLink href="/privacy" variant="muted" underline="hover">
              Privacy policy
            </TextLink>
            <TextLink href="https://instagram.com/amritagupta.studio" external>
              Instagram
            </TextLink>
          </Card>

          <div className="flex flex-wrap items-center gap-6 rounded-[var(--radius-card)] bg-espresso p-6 md:p-8">
            <TextLink href="/contact" variant="onDark">
              Book your date
            </TextLink>
            <TextLink href="https://instagram.com/amritagupta.studio" variant="onDark" external>
              Follow studio
            </TextLink>
          </div>
        </div>
      </section>

      {/* Chips */}
      <section aria-labelledby="sg-chips" className="space-y-6">
        <div className="space-y-2">
          <h2 id="sg-chips">Chips</h2>
          <p className="text-base text-espresso-muted">
            Interactive filter chips meet the 44px minimum touch target with pressed states and
            tabular counts.
          </p>
        </div>

        <Card tone="white" padding="lg" className="space-y-6">
          <div className="flex flex-wrap gap-2.5" role="group" aria-label="Filter chip demo">
            {CHIP_CATEGORIES.map((chip) => (
              <Chip
                key={chip.id}
                count={chip.count}
                selected={selectedChip === chip.id}
                onClick={() => setSelectedChip(chip.id)}
              >
                {chip.label}
              </Chip>
            ))}
            <Chip disabled count={0}>
              Sold out
            </Chip>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 border-t border-sand pt-5">
            <Chip interactive={false} tone="subtle">
              HD finish
            </Chip>
            <Chip interactive={false} tone="subtle">
              Soft glam
            </Chip>
            <Chip interactive={false} tone="subtle">
              Airbrush
            </Chip>
            <span className="ml-2 text-xs text-espresso-muted">
              Selected filter: <strong>{selectedChip}</strong>
            </span>
          </div>

          <div className="flex flex-wrap gap-2.5 rounded-[var(--radius-card)] bg-espresso p-5">
            <Chip tone="onDark" selected>
              Bridal
            </Chip>
            <Chip tone="onDark" count={12}>
              Reception
            </Chip>
            <Chip tone="onDark">Academy</Chip>
          </div>
        </Card>
      </section>

      {/* Cards */}
      <section aria-labelledby="sg-cards" className="space-y-6">
        <div className="space-y-2">
          <h2 id="sg-cards">Cards</h2>
          <p className="text-base text-espresso-muted">
            16px radius, soft hairline or calm elevation. Not every section uses cards—keep spacing
            generous.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <Card tone="white" elevated className="space-y-2">
            <h3>White elevated</h3>
            <p className="text-sm text-espresso-muted">Primary editorial card over ivory.</p>
          </Card>
          <Card tone="ivory" className="space-y-2">
            <h3>Ivory</h3>
            <p className="text-sm text-espresso-muted">Gentle nesting inside white surfaces.</p>
          </Card>
          <Card tone="nude" className="space-y-2">
            <h3>Nude fill</h3>
            <p className="text-sm text-espresso-muted">Warm calm callout or quote band.</p>
          </Card>
          <Card tone="outlined" interactive className="space-y-2">
            <h3>Outlined hover</h3>
            <p className="text-sm text-espresso-muted">Light structural border with hover lift.</p>
          </Card>
        </div>
      </section>

      {/* FormFields */}
      <section aria-labelledby="sg-forms" className="space-y-6">
        <div className="space-y-2">
          <h2 id="sg-forms">Form fields</h2>
          <p className="text-base text-espresso-muted">
            10px radius, 48px single-line height, accessible labels, <code>field-border</code>{' '}
            strokes, and live announced error states.
          </p>
        </div>

        <Card tone="white" padding="lg">
          <form
            className="grid gap-6 md:grid-cols-2"
            onSubmit={(e) => {
              e.preventDefault();
              showToast({
                title: 'Sample validation checked',
                description: 'No data was sent from the styleguide.',
                tone: 'info',
              });
            }}
          >
            <FormField
              label="Full name"
              placeholder="e.g. Meera Nair"
              hint="As you would like us to address you."
              required
            />
            <FormField
              label="Mobile number (blur to validate)"
              type="tel"
              placeholder="+91 98765 43210"
              value={livePhone}
              onChange={(e) => setLivePhone(e.target.value)}
              onBlur={handlePhoneBlur}
              error={phoneError}
              hint={!phoneError ? 'Indian mobile number with or without +91.' : undefined}
              required
            />
            <FormField
              label="Email (error example)"
              type="email"
              defaultValue="meera@"
              error="Enter a valid email address so we can send your summary."
            />
            <FormField
              label="Preferred date (success example)"
              type="date"
              defaultValue="2027-02-14"
              success="Date format looks valid (checked against India time on submit)."
            />
            <FormField
              as="select"
              label="Occasion"
              placeholder="Select an occasion"
              defaultValue=""
              required
              options={[
                { value: 'bridal', label: 'Bridal makeup' },
                { value: 'reception', label: 'Reception' },
                { value: 'party', label: 'Party / makeover' },
                { value: 'editorial', label: 'Editorial shoot' },
                { value: 'academy', label: 'Academy class' },
              ]}
            />
            <FormField
              label="Studio city (disabled)"
              defaultValue="Surat"
              disabled
              hint="Managed in studio settings."
            />
            <FormField
              as="textarea"
              label="Tell us about your look"
              placeholder="Share outfit colours, finish preference, or timing notes..."
              containerClassName="md:col-span-2"
            />
          </form>
        </Card>
      </section>

      {/* MediaFrame */}
      <section aria-labelledby="sg-media" className="space-y-6">
        <div className="space-y-2">
          <h2 id="sg-media">MediaFrame</h2>
          <p className="text-base text-espresso-muted">
            Fixed aspect ratios prevent layout shift (CLS). Without an image URL, a calm champagne
            frame renders with an espresso label—no stock or remote placeholder photos.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-2">
            <MediaFrame
              alt="Placeholder frame for signature arched bridal portrait"
              label="Arched bridal portrait (3:4)"
              aspect="portrait"
              arched
            />
            <p className="text-sm text-espresso-muted">Signature arch · 3:4</p>
          </div>
          <div className="space-y-2">
            <MediaFrame
              alt="Placeholder frame for editorial portrait"
              label="Editorial look (4:5)"
              aspect="editorial"
            />
            <p className="text-sm text-espresso-muted">Editorial card · 4:5</p>
          </div>
          <div className="space-y-2">
            <MediaFrame
              alt="Placeholder frame for studio scene"
              label="Behind the chair (4:3)"
              aspect="landscape"
            />
            <p className="text-sm text-espresso-muted">Landscape · 4:3</p>
          </div>
          <div className="space-y-2">
            <MediaFrame
              alt="Placeholder frame for detail swatch"
              label="Detail frame (1:1)"
              aspect="square"
            />
            <p className="text-sm text-espresso-muted">Square · 1:1</p>
          </div>
        </div>
      </section>

      {/* Before / After slider preview */}
      <section aria-labelledby="sg-ba" className="space-y-6">
        <div className="space-y-2">
          <h2 id="sg-ba">Before &amp; after slider</h2>
          <p className="text-base text-espresso-muted">
            4:5 clip-path comparison driven by a CSS variable with pointer drag, touch-action:
            pan-y, visually hidden native range input, and one-shot reveal hint.
          </p>
        </div>
        <div className="max-w-md">
          <BeforeAfterSlider
            title="Bridal transformation preview"
            beforeImage="/images/before-bridal-1.png"
            afterImage="/images/after-bridal-1.png"
            beforeAlt="Bare prepped skin before bridal makeup"
            afterAlt="Finished soft bridal makeup look"
            aspect="editorial"
          />
        </div>
      </section>

      {/* Accordion */}
      <section aria-labelledby="sg-accordion" className="space-y-6">
        <div className="space-y-2">
          <h2 id="sg-accordion">Accordion</h2>
          <p className="text-base text-espresso-muted">
            Keyboard-accessible FAQ disclosure with smooth reduced-motion-aware height transitions.
          </p>
        </div>

        <Card tone="white" padding="lg">
          <Accordion
            defaultOpenIds={['trials']}
            items={[
              {
                id: 'trials',
                title: 'How far ahead should I enquire for bridal dates?',
                content:
                  'Most brides reach out 3 to 8 months before the wedding. Submitting an enquiry checks availability—a booking is only confirmed once the artist speaks with you directly.',
              },
              {
                id: 'travel',
                title: 'Do you travel to venues and destination weddings?',
                content:
                  'Yes, on-location coverage is available across Surat and for destination weddings. Travel and accommodation terms are shared transparently in your custom quote.',
              },
              {
                id: 'skin-prep',
                title: 'Is skin preparation included before makeup?',
                content:
                  'Every appointment begins with calm skin prep tailored to your texture and climate so HD or airbrush finishes feel comfortable all day.',
              },
            ]}
          />
        </Card>
      </section>

      {/* Modal & Toast */}
      <section aria-labelledby="sg-overlays" className="space-y-6">
        <div className="space-y-2">
          <h2 id="sg-overlays">Modal &amp; toast</h2>
          <p className="text-base text-espresso-muted">
            Modal traps focus, closes with Escape, and returns focus to its trigger. Toasts announce
            updates through accessible live regions.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card tone="white" padding="lg" className="space-y-4">
            <h3>Interactive triggers</h3>
            <p className="text-sm text-espresso-muted">
              Try opening the dialog and pressing Tab, Shift+Tab, and Escape to verify focus trap
              and restoration.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button variant="primary" onClick={() => setIsModalOpen(true)}>
                Open sample modal
              </Button>
              <Button
                variant="outline"
                onClick={() =>
                  showToast({
                    title: 'Saved to inspiration board',
                    description: 'Soft rose bridal look added locally.',
                    tone: 'success',
                  })
                }
              >
                Success toast
              </Button>
              <Button
                variant="outline"
                onClick={() =>
                  showToast({
                    title: 'Could not reach server',
                    description: 'Your draft is safe. Retry or message us on WhatsApp.',
                    tone: 'error',
                  })
                }
              >
                Error toast
              </Button>
              <Button
                variant="ghost"
                onClick={() =>
                  showToast({
                    title: 'Availability noted',
                    description: 'Enquiries are answered within 24 hours.',
                    tone: 'info',
                  })
                }
              >
                Info toast
              </Button>
            </div>
          </Card>

          <Card tone="ivory" padding="lg" className="space-y-3">
            <h3>Toast variants (static preview)</h3>
            <ToastView
              toast={{
                id: 'preview-info',
                title: 'Studio hours updated',
                description: 'Appointments run Tue–Sun, 9:00 AM – 7:00 PM IST.',
                tone: 'info',
              }}
            />
            <ToastView
              toast={{
                id: 'preview-success',
                title: 'Enquiry received',
                description: 'We will review your date and follow up shortly.',
                tone: 'success',
              }}
            />
            <ToastView
              toast={{
                id: 'preview-error',
                title: 'Upload failed',
                description: 'Please choose an image smaller than 5 MB.',
                tone: 'error',
              }}
            />
          </Card>
        </div>

        <Modal
          open={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title="Sample enquiry summary"
          description="Keyboard focus stays trapped inside this dialog until closed."
          footer={
            <>
              <Button variant="ghost" onClick={() => setIsModalOpen(false)}>
                Close
              </Button>
              <Button
                variant="primary"
                onClick={() => {
                  setIsModalOpen(false);
                  showToast({
                    title: 'Dialog closed cleanly',
                    description: 'Focus returned to the trigger button.',
                    tone: 'success',
                  });
                }}
              >
                Done
              </Button>
            </>
          }
        >
          <div className="space-y-4">
            <p className="text-base text-espresso-muted">
              This modal renders through a portal, locks body scrolling while open, honours{' '}
              <code>prefers-reduced-motion</code>, and returns keyboard focus to the button that
              opened it.
            </p>
            <FormField label="Optional note" placeholder="Write a quick note to test focus order" />
          </div>
        </Modal>
      </section>

      {/* Skeleton & EmptyState */}
      <section aria-labelledby="sg-states" className="space-y-6">
        <div className="space-y-2">
          <h2 id="sg-states">Skeleton &amp; empty state</h2>
          <p className="text-base text-espresso-muted">
            Every data view pairs a layout-matched loading skeleton with a calm empty state.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card tone="white" padding="lg" className="space-y-5" aria-busy="true" aria-label="Loading preview">
            <div className="flex items-center gap-3">
              <Skeleton variant="circle" />
              <div className="flex-1 space-y-2">
                <Skeleton variant="heading" className="h-5 w-1/2" />
                <Skeleton variant="line" className="h-3.5 w-3/4" />
              </div>
            </div>
            <Skeleton variant="block" className="aspect-[16/9]" />
            <div className="flex gap-2">
              <Skeleton variant="pill" />
              <Skeleton variant="pill" className="w-24" />
            </div>
          </Card>

          <EmptyState
            icon={<Heart className="h-6 w-6" strokeWidth={1.5} />}
            title="Your inspiration board is waiting."
            description="Save looks from the portfolio as you browse, then share your shortlist with the artist in one enquiry."
            action={
              <Button variant="primary" leftIcon={<Sparkles className="h-4 w-4" strokeWidth={1.5} />}>
                Explore looks
              </Button>
            }
            secondaryAction={<Button variant="outline">Find your look</Button>}
          />
        </div>
      </section>

      {/* Navbar & WhatsApp inline previews */}
      <section aria-labelledby="sg-layout" className="space-y-6">
        <div className="space-y-2">
          <h2 id="sg-layout">Navbar &amp; WhatsApp variants</h2>
          <p className="text-base text-espresso-muted">
            The navbar clears over the hero and turns solid ivory on scroll. Use the toggle below to
            inspect all three contrast states.
          </p>
        </div>

        <Card tone="white" padding="md" className="space-y-4 overflow-hidden">
          <div className="flex flex-wrap gap-2">
            <Chip selected={navbarMode === 'solid'} onClick={() => setNavbarMode('solid')}>
              Solid ivory
            </Chip>
            <Chip
              selected={navbarMode === 'hero-espresso'}
              onClick={() => setNavbarMode('hero-espresso')}
            >
              Transparent (espresso ink)
            </Chip>
            <Chip
              selected={navbarMode === 'hero-light'}
              onClick={() => setNavbarMode('hero-light')}
            >
              Transparent (light ink + scrim)
            </Chip>
          </div>

          <div
            className={
              navbarMode === 'hero-light'
                ? 'overflow-hidden rounded-[var(--radius-card)] border border-sand bg-espresso pb-16'
                : navbarMode === 'hero-espresso'
                  ? 'overflow-hidden rounded-[var(--radius-card)] border border-sand bg-sand pb-16'
                  : 'overflow-hidden rounded-[var(--radius-card)] border border-sand bg-ivory pb-8'
            }
          >
            <Navbar
              settings={settings}
              serviceItems={serviceItems}
              navLinks={navLinks}
              preview
              transparentOverHero={navbarMode !== 'solid'}
              forceSolid={navbarMode === 'solid'}
              heroTone={navbarMode === 'hero-light' ? 'light' : 'espresso'}
            />
          </div>
        </Card>

        <Card tone="white" padding="lg" className="space-y-4">
          <div className="flex items-center gap-2">
            <Mail className="h-4 w-4 text-bronze" strokeWidth={1.5} aria-hidden="true" />
            <p className="text-sm font-semibold text-espresso">
              Page-aware WhatsApp button labels (inline preview)
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <WhatsAppButton whatsapp={settings.whatsapp} label="Chat on WhatsApp" placement="inline" />
            <WhatsAppButton
              whatsapp={settings.whatsapp}
              label="Ask about bridal dates"
              placement="inline"
            />
            <WhatsAppButton
              whatsapp={settings.whatsapp}
              label="Enquire about classes"
              placement="inline"
            />
          </div>
        </Card>
      </section>
    </div>
  );
}
