import React from 'react';
import { getPrimaryNavLinks, getServiceNavItems, getStudioSettings } from '@/lib/data';
import { AdminShortcut, Footer, SiteShell, WhatsAppButton } from '@/components/layout';
import { ScrollProgress, SmoothScrollProvider } from '@/components/motion';

export default async function SiteLayout({
  children,
  modal,
}: {
  children: React.ReactNode;
  modal: React.ReactNode;
}) {
  const settings = await getStudioSettings();
  const serviceItems = getServiceNavItems();
  const navLinks = getPrimaryNavLinks();

  return (
    <SmoothScrollProvider>
      <div className="flex min-h-screen flex-col">
        <ScrollProgress />
        <SiteShell settings={settings} serviceItems={serviceItems} navLinks={navLinks}>
          {children}
        </SiteShell>
        {modal}
        <Footer settings={settings} serviceItems={serviceItems} navLinks={navLinks} />
        <WhatsAppButton
          whatsapp={settings.whatsapp}
          label="Chat on WhatsApp"
          message={`Hello ${settings.brand}, I would like to ask about availability.`}
        />
        <AdminShortcut />
      </div>
    </SmoothScrollProvider>
  );
}
