import type { Metadata } from 'next';
import { Cormorant_Garamond, Plus_Jakarta_Sans } from 'next/font/google';
import { MotionConfig } from 'motion/react';
import { getStudioSettings } from '@/lib/data';
import { ToastProvider } from '@/components/ui';
import './globals.css';

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000').replace(/\/$/, '');

const cormorantGaramond = Cormorant_Garamond({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600'],
  variable: '--font-cormorant',
  display: 'swap',
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getStudioSettings();
  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: settings.brand,
      template: `%s | ${settings.brand}`,
    },
    description: settings.tagline,
    openGraph: {
      type: 'website',
      locale: 'en_IN',
      siteName: settings.brand,
      title: settings.brand,
      description: settings.tagline,
      url: SITE_URL,
    },
    twitter: {
      card: 'summary_large_image',
      title: settings.brand,
      description: settings.tagline,
    },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const settings = await getStudioSettings();

  // Only emit LocalBusiness structured data once real contact details replace placeholders.
  const jsonLd = !settings.isPlaceholder
    ? {
        '@context': 'https://schema.org',
        '@type': 'BeautySalon',
        name: settings.brand,
        description: settings.tagline,
        url: SITE_URL,
        telephone: settings.phone,
        areaServed: settings.areas,
        address: {
          '@type': 'PostalAddress',
          addressLocality: settings.city,
          addressCountry: 'IN',
        },
        sameAs: [settings.instagramUrl],
      }
    : null;

  return (
    <html lang="en" className={`${cormorantGaramond.variable} ${plusJakartaSans.variable}`}>
      <body className="min-h-screen bg-ivory font-sans text-espresso antialiased">
        <a href="#main-content" className="skip-link">
          Skip to content
        </a>
        {jsonLd && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
          />
        )}
        <MotionConfig reducedMotion="user">
          <ToastProvider>{children}</ToastProvider>
        </MotionConfig>
      </body>
    </html>
  );
}
