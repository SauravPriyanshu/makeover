# Project rules: makeup artist website

## Your role
You are three people in one: a senior product designer, a senior frontend UI engineer and a senior full-stack engineer. Build for a real artist and her customers, not for screenshots. If a request would hurt usability, accessibility, speed or security, say so and suggest a better way before building.

## Product
- Client: an independent makeup artist. Placeholder brand: Amrita Gupta Makeover Studio (Surat). Keep brand and contact details in one settings source.
- Main goal: good enquiries. Also show her work, build trust and promote classes.
- Visitors: brides, party and makeover clients, students, and brands looking for editorial work. Most are on phones.
- Services: bridal, engagement, reception, haldi, mehendi, sangeet, pre-wedding, HD, airbrush, party, personal makeover, editorial, fashion, celebrity, stage, hairstyling, saree draping, skin prep, classes.
- Not in version 1: cart, checkout, online payments, customer accounts, automatic booking, audio, 3D.

## Source of truth
`docs/design.pdf` shows layout, sections and behaviour. Its colours, fonts and button shapes are outdated: this file wins wherever they differ.

## Stack
- pnpm workspaces: `apps/web`, `apps/api`, `packages/shared`.
- Web: Next.js (App Router), React, TypeScript (strict), Tailwind CSS, Motion, Lenis, GSAP (ScrollTrigger, Flip, SplitText), @gsap/react, React Hook Form, Zod, lucide-react, next/image, next/font.
- API: Node.js, Express, TypeScript, Mongoose, Zod, helmet, express-rate-limit, argon2, pino.
- MongoDB Atlas for data, Cloudinary for images.
- Tests: Vitest, Supertest, Playwright, axe.
- Use the latest stable versions, check official docs before installing, commit the lockfile, and add a library only when it earns its place.

## Structure
```
apps/web/src/
  app/(site)/   home, bridal, party, editorial, academy, portfolio,
                portfolio/[slug], find-your-look, saved, about, contact, privacy
  app/admin/
  components/   ui, layout, motion, portfolio, discovery, enquiry
  lib/data.ts   the only way pages get content
apps/api/src/   routes, controllers, services, models, middleware
packages/shared/src/   Zod schemas and types
```
- Until the API milestone, `lib/data.ts` returns typed dummy data. Later it calls Express, and no component should need to change.
- The browser reaches Express through Next.js rewrites on `/api/*`, so admin cookies stay same-origin. Server components call Express with an internal `API_URL`.
- Set Express `trust proxy` correctly so rate limits see the visitor's IP.

## Design system
Theme: modern luxury beauty studio. Editorial, warm, feminine and calm. Ivory and sand give soft luminous ground, espresso anchors structure, bronze adds restraint and craft.

### Colours
Define as CSS variables, expose as Tailwind tokens, and never write raw hex in components.

| Token | Value | Use |
|---|---|---|
| ivory | #FAF8F5 | page background |
| white | #FFFFFF | cards, navbar |
| sand | #F2EDE6 | secondary surface, section fills, dividers |
| espresso | #1E1B18 | text, primary buttons, footer |
| bronze | #9E8264 | hairlines, icons, text 24px and larger only |
| bronze-deep | #7A6249 | small text and labels |
| field-border | #8A7B6B | input borders |
| error | #9B2C2C | errors |
| success | #3F6B4F | success |

Keep `error` (`#9B2C2C`) and `success` (`#3F6B4F`) unchanged. Never use `bronze` (`#9E8264`) for small text on `ivory` or `sand` — use `bronze-deep` (`#7A6249`).

### Type
- Cormorant Garamond for display headings (24px and larger only). Plus Jakarta Sans for body, navigation, buttons, and labels.
- Load with next/font, subsets `latin` and `latin-ext` (for the rupee sign).
- Uppercase micro-labels: at least 12px (`0.75rem`), `0.18em` letter spacing, applied with CSS only (never type uppercase raw in content).
- H1 clamp(2.75rem, 6vw, 5rem), H2 clamp(2rem, 4vw, 3.25rem), H3 1.5rem, body 1rem to 1.125rem, small 0.875rem.
- Sentence case. Keep body lines under 70 characters.

### Layout and shape
- 8px spacing scale, 1280px maximum content width, section spacing 96 to 128px on desktop and 56 to 72px on phones.
- Large portraits, asymmetry, generous space. Arched frames are the signature shape. Not everything is a card.
- Radius: cards 16px, buttons and inputs 10px. Buttons 48px high. Soft shadows, no heavy gradients.
- Thin line icons only.

### Motion
- Easing: `ease-silk` (`cubic-bezier(0.22, 1, 0.36, 1)`).
- Durations: hover `0.25s`, image zoom `0.7s`, reveal `1.1s`, hero `1.4s`. Exits are faster than entrances.
- One element, one animation owner. Nest as `frame (clip) > parallax > scale > image (hover)`, so CSS, Motion, and GSAP never write `transform` on the same node.
- Use `useGSAP` so animations clean up on navigation.
- Animate `transform`, `opacity`, and `clip-path`. Honour `prefers-reduced-motion` in CSS, Motion, Lenis, and GSAP.
- Content stays visible if JavaScript fails (never leave elements permanently hidden waiting for hydration or scroll listeners).
- The hero photo is the LCP element: show it on first paint. Never start it at opacity 0 or fully clipped.
- For scroll reveals, observe an unclipped wrapper and animate its child.
- Pinned scroll story on desktop only; phones scroll normally.
- A "View" cursor label only over portfolio photos on mouse devices. Never replace the cursor on controls.

## Pages
- Global: navbar (clear over the home hero, solid ivory on scroll, services menu, active state, saved count, "Book your date"), full-screen phone menu, footer, WhatsApp button whose label fits the page and never covers content.
- Home: hero "Beauty that feels like you." with "Explore the looks" and "Book your date"; service explorer; before/after with look chips; beauty journey (beginning, artistry, transformation, your day); behind the beauty; client stories; booking band.
- Bridal: occasion chips; package comparison (Classic, Signature, Premium) that prefills the enquiry; looks; trial, travel and cancellation terms.
- Party: party, makeover, hair and draping, groups; looks.
- Editorial: editorial, fashion, celebrity, stage; horizontal gallery; credits; "Discuss a shoot".
- Academy: courses with level, duration and fee; syllabus explorer (skin prep, base, eyes, lips, complete look); batches; student work; class enquiry.
- Portfolio: category chips with counts, search, sort, masonry grid, load more.
- Look: shareable page that opens as a lightbox from the grid (intercepting route). Hotspots, occasion, finish, hair, artist's note, related looks, save, share, "Enquire for a similar look".
- Find your look: occasion, style, finish, hair, then matching looks; prefills the enquiry. Plain filtering, no AI.
- Saved: remove, share, send to the artist. Empty state: "Your inspiration board is waiting."
- About: story, training, style, behind the chair, testimonials.
- Contact: enquiry wizard, WhatsApp, phone, Instagram, areas, hours, FAQ.
- Privacy.

## Behaviour
- Every control has default, hover, focus-visible, active and disabled states, plus loading, error and success where they apply. No control that does nothing.
- Every data view has skeleton, empty and error-with-retry states.
- Portfolio filters live in the URL; Back restores filter and scroll position.
- Lightbox: focus trap, Esc, arrow keys, swipe, and focus returns to the photo.
- Build the before/after slider on a native range input so keyboard and touch work.
- Saved looks: store only IDs in localStorage, inside try/catch, and read after mount to avoid hydration errors.
- Enquiry: Event, Look, You, Summary. Classes get course questions instead. Show progress; Back keeps answers; validate on blur.
- Phone: Indian mobile number, with or without +91. Event date: today or later in India time, stored as a YYYY-MM-DD string.
- Prevent duplicate enquiries with an idempotency key.
- WhatsApp: save the enquiry first, then show a real link to `https://wa.me/<number>?text=<encoded message>`. Do not call window.open after an await; phones may block it. These links carry text only, so upload reference photos first and include their link.
- If saving fails, keep what was typed and offer retry, WhatsApp and phone.
- Never say a booking is confirmed.
- After an admin edit, revalidate the affected public pages.

## Data (MongoDB)
- looks: slug, title, image, beforeImage, alt, categories, occasions, style, finish, hair, note, hotspots (x and y in percent, label, text), featured, published, consentConfirmed
- services: slug, name, summary, includes, priceFrom (whole rupees, optional), image, order, published
- packages: serviceSlug, name, priceFrom, features (label; yes, no or optional)
- courses: slug, title, level, duration, fee, syllabus, batches (startDate, seats)
- testimonials: name, occasion, quote, image, consentConfirmed, published
- enquiries: type, details, lookIds, referenceImageUrl, status (new, contacted, closed), consentAt, idempotencyKey (unique)
- settings: brand, phone, whatsapp, instagram, city, areas, hours
- admins: email, passwordHash

The API must refuse to publish a look or testimonial unless consentConfirmed is true.

## API
- Public: GET looks (filters, search, sort, page; returns items, total and counts), looks/:slug, services, packages, courses, testimonials, settings; POST enquiries, uploads/sign.
- Admin: login, logout, create, edit and delete content and settings, list and update enquiries.
- Error shape: `{ error: { code, message, fields? } }`.

## Security and privacy
- Validate every request on the server with Zod; reject unknown keys and wrong types.
- Admin: httpOnly, secure, sameSite cookie; check Origin on writes; the API enforces auth on every admin route. No public sign-up; create the first admin with a script.
- Rate limit login, enquiries and uploads. Add a honeypot to the enquiry form.
- Uploads: signed, images only, 5 MB maximum.
- Secrets in environment variables, with a `.env.example`. Never log phone numbers.
- Consent checkbox, privacy page, and a way to delete enquiries and their photos.

## Admin sign-in and sessions
- **Who signs in:** Customers never sign up or log in. Only admins sign in (one account for the artist and one for the developer, both with full access). No public sign-up and no default passwords or `SESSION_SECRET` in production. Use `apps/api/src/scripts/create-admin.ts` to create an admin or reset a password (resetting revokes all existing sessions for that admin).
- **Public site separation:** Never add an admin link to the public navbar or footer. A signed-in admin on the public site sees a small `"Dashboard"` shortcut pill (`AdminShortcut`) positioned so it never overlaps WhatsApp or content; check `/api/admin/me` on the client **only** when the browser holds the `localStorage` hint flag (`aanya_admin_hint`) so ordinary visitors trigger zero auth requests and public pages stay cached.
- **Navigation and expiry flow:** `/admin` without a session redirects to `/admin/login?next=...` (accept internal `/admin` paths only; block `//`, `\`, `://`, and `/admin/login` to prevent open redirects), then returns after login. `/admin/login` with a valid session redirects straight to `/admin`. If a session expires mid-edit (`401`), open a blocking re-auth modal without unmounting or losing typed drafts.
- **Session lifetime:** `"Keep me signed in on this device"` creates a 30-day persistent cookie and DB session; otherwise issue a browser-session cookie (no `Max-Age`) backed by a 24-hour DB TTL cap.
- **Login UI & password changes:** Email + password with show/hide toggle, loading state, one general error message for wrong email or password, and password-manager support (`autoComplete="username"` and `"current-password"`). Include `"Change password"` in Studio info; changing the password revokes all other active sessions.
- **Security & PWA:** Store opaque session tokens as SHA-256 hashes in MongoDB (`Session` collection with TTL index) so sign-out genuinely revokes them. Check the DB session on every admin route except login. Cookies are `httpOnly`, `secure` in production, and `SameSite=Lax`. Limit **failed** logins to 5 per 15 minutes (`skipSuccessfulRequests: true`). Set `noindex, nofollow` on `/admin` and ship a dedicated `/admin/manifest.webmanifest` with 192px and 512px PNG icons for home-screen install.

## Quality bar
- WCAG 2.2 AA: semantic HTML, labels, alt text, skip link, visible focus, 44px touch targets, announced form errors.
- Mobile Lighthouse 90+ in all categories. LCP under 2.5s, INP under 200ms, CLS under 0.1.
- Server components by default. Give every image a fixed aspect ratio and correct sizes; lazy-load below the fold.
- Page titles and descriptions, sitemap, robots, social images, local business structured data with real details only.

## Dummy content
- Use typed dummy data, clearly marked. Dummy reviews and prices must not reach the live site.
- `MediaFrame` shows an empty champagne frame with a short label when there is no image, and next/image when there is. No stock or remote photos. Adding real photos must need no code change.

## How to work
- One milestone at a time. Start with a short plan and wait for approval. Do not build ahead.
- Before saying done: run typecheck, lint, tests and build; check the browser at 390, 768 and 1440px, with keyboard only and with reduced motion. State what you verified and what you did not.
- Commit after each milestone.
- Ask before deploying, deleting files, adding a paid service or changing the stack.
