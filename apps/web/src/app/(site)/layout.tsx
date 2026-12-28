import React from 'react';
import { getPrimaryNavLinks, getServiceNavItems, getStudioSettings } from '@/lib/data';
import { Footer, Navbar, WhatsAppButton } from '@/components/layout';

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const settings = await getStudioSettings();
  const serviceItems = getServiceNavItems();
  const navLinks = getPrimaryNavLinks();

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar settings={settings} serviceItems={serviceItems} navLinks={navLinks} />
      <main id="main-content" className="flex-1 pt-[72px] pb-20 sm:pb-0">
        {children}
      </main>
      <Footer settings={settings} serviceItems={serviceItems} navLinks={navLinks} />
      <WhatsAppButton
        whatsapp={settings.whatsapp}
        label="Chat on WhatsApp"
        message={`Hello ${settings.brand}, I would like to ask about availability.`}
      />
    </div>
  );
}
