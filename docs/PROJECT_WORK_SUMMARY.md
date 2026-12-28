# Amrita Gupta Makeover Studio — Project Work Summary

Complete record of architecture, design system, pages, API, database, admin panel, tests, audits, and commits built across Milestones 1–8 and the strict QA pass.

> **Deployment status:** Not deployed yet. See [`docs/DEPLOYMENT.md`](./DEPLOYMENT.md) for deployment steps and running costs.

---

## 1. Git Commit History

| Commit | Summary |
| --- | --- |
| `ca0d556` | Milestone 1: pnpm monorepo, design system tokens, fonts, UI/layout primitives, `/styleguide` |
| `b287be6` | Milestone 2 (Hero) & Milestone 3: Home hero, `/portfolio`, intercepting lightbox, `/portfolio/[slug]`, `/saved` |
| `6d3466d` | Milestone 4: `/find-your-look`, 4-step bridal/class enquiry wizard (`/contact`), `/privacy`, Playwright tests |
| `2c89643` | Milestone 5: `/bridal`, `/party`, `/editorial` (GSAP horizontal gallery), `/academy`, `/about` |
| `92a537b` | Milestone 6: Express 5 API, Mongoose/MongoDB models, rate limits, signed uploads, seed script, Supertest tests, `lib/data.ts` API wiring |
| `8ed5ee3` | Milestone 7: `/admin` panel (phone-friendly), `httpOnly` cookie auth, CSRF Origin check, CRUD routes, `/internal/revalidate` |
| `bb98688` | Milestone 8: SEO metadata, `sitemap.ts`, `robots.ts`, OG image, favicon, guarded `BeautySalon` JSON-LD, axe + Lighthouse fixes, deployment guide |
| `b95e285` | Strict QA audit fixes: admin mutation `try/catch`, photo delete confirmation modal, 24px serif floor, `Services` dropdown `Escape` focus return, 44px mobile touch targets |

---

## 2. Monorepo Structure & Stack

- **Package manager:** `pnpm@12.31.0` workspaces (`pnpm-workspace.yaml`, lockfile committed).
- **Web (`apps/web`):** Next.js `16.5.3` (App Router, Turbopack), React `19.3.1`, TypeScript strict (`~6.0.3`), Tailwind CSS `4.3.5`, Motion `15.0.3`, GSAP `3.15.1` (ScrollTrigger horizontal gallery only), React Hook Form `7.94.0`, `@hookform/resolvers` `7.0.34`, Zod `4.6.7`, `lucide-react` `1.96.0`.
- **API (`apps/api`):** Express `5.3.0`, TypeScript, Mongoose `9.13.6`, Zod `4.6.7`, Helmet `9.0.0`, `express-rate-limit` `8.7.6`, `argon2` `0.45.3`, Cloudinary `2.12.1`, Pino `10.4.0` (with PII redaction for phone/email/password/cookies).
- **Shared (`packages/shared`):** Strict Zod schemas, TypeScript types, and helpers (`indianMobileSchema`, `isoDateSchema`, `getTodayInIndia`, `buildWhatsAppUrl`, `enquiryFormSchema`, `formatEnquiryWhatsAppMessage`).
- **Testing & QA:** Vitest `5.1.2`, Supertest `7.3.2`, Playwright `1.66.1`, `@axe-core/playwright` `4.14.1`, mobile Lighthouse.
- **Tooling:** ESLint 9 flat config (includes a custom rule blocking raw hex colours in components), Prettier, `.env.example`, `.gitignore`.
- **Single command dev:** `pnpm dev` builds `@makeover/shared` and starts both API (`:4000`) and Web (`:3000`).

---

## 3. Design System (`apps/web/src/app/globals.css`)

- **Palette tokens** (CSS custom properties exposed to Tailwind v4, zero raw hex in components):
  - `ivory` `#F8F1EA`, `white` `#FFFFFF`, `nude` `#E9DDD3`, `champagne` `#DDBBB3`, `dusty-rose` `#A66E68`, `rose-deep` `#85524C`, `espresso` `#49372F`, `gold` `#C6A477`, `field-border` `#8C7568`, `error` `#9B2C2C`, `success` `#3F6B4F`.
- **Typography:** `Cormorant Garamond` (headings strictly `>= 24px` / `1.5rem`) and `Manrope` (body, buttons, forms, navigation) loaded via `next/font/google` (`latin` + `latin-ext`; verified `₹` glyph rendering in both fonts).
- **Shape & motion:** Arched portrait signature frame (`.frame-arch`), card radius `16px`, control radius `10px`, `48px` buttons, `44px` minimum interactive touch targets, thin line icons, and global `prefers-reduced-motion` support in CSS, Motion (`<MotionConfig reducedMotion="user">`), and GSAP (`gsap.matchMedia()`).

---

## 4. UI & Layout Components

- **Primitives (`apps/web/src/components/ui/`):**
  - `Button`, `TextLink`, `Chip`, `Card`, `FormField` (input, textarea, select with `aria-invalid` / `aria-describedby` / `role="alert"`), `MediaFrame` (empty champagne placeholder frame with label when no `src`, `next/image` when `src` is provided), `Accordion`, `Modal` (portal, focus trap, Escape, focus restore), `Toast` (`role="region"`, `aria-live`), `Skeleton`, `EmptyState`.
- **Global layout (`apps/web/src/components/layout/`):**
  - `Navbar` (transparent over home hero, solid ivory on scroll, keyboard-accessible `Services` dropdown restoring focus on `Escape`, active route state, hydration-safe `useSyncExternalStore` saved count, `Book your date`).
  - `SiteShell` (route-aware navbar transparency and main padding).
  - `PhoneMenu` (full-screen mobile dialog, focus trap, Escape, scroll lock, focuses Close button on open).
  - `Footer` (espresso + gold, driven by single `settings` source, `44px` mobile link targets).
  - `WhatsAppButton` (contextual label, real `https://wa.me/...` link, safe-area offset, subtle gold hairline on dark bands).

---

## 5. Pages & Routes Built (`apps/web/src/app/`)

| Route | Purpose |
| --- | --- |
| `/` | Home hero (`Beauty that feels like you.`, `Book your date`, `Explore the looks`, LCP-safe arched `MediaFrame`, CLS `0`) |
| `/bridal` | Warm ceremonial layout, occasion filter chips, Classic/Signature/Premium comparison cards + matrix table (prefills enquiry), bridal looks, trial/travel/booking/cancellation terms |
| `/party` | Airy white editorial layout covering party glam, personal makeover, hairstyling & saree draping, family/group bookings, party looks |
| `/editorial` | Dramatic espresso + gold layout covering editorial, fashion, celebrity, stage, **GSAP ScrollTrigger** pinned horizontal gallery (desktop; native horizontal swipe on phone), credits ledger, `Discuss a shoot` |
| `/academy` | Courses (level, duration, sample `₹` fees, upcoming batches & seats), interactive 5-module syllabus explorer (`Skin prep`, `Base`, `Eyes`, `Lips`, `Complete look`), student work, class enquiry prefill |
| `/portfolio` | URL-synced category chips with live counts, debounced search, sort, masonry grid with fine-pointer-only `"View"` cursor label, Load more, loading skeleton, empty state, error boundary |
| `/portfolio/[slug]` | Standalone shareable SSG look detail page (hotspots, before/after toggle, metadata, artist's note, Save, Share, related looks, `Enquire for a similar look`) |
| `@modal/(.)portfolio/[slug]` | Intercepting-route lightbox (focus trap, Escape closing in one press, ArrowLeft/ArrowRight, touch swipe ignoring range slider/hotspots, returns focus to originating card, keeps filter & scroll) |
| `/find-your-look` | Plain filtering by occasion, style mood, skin finish, and hair direction with closest-match fallback and prefill into `/contact` |
| `/saved` | `localStorage` ID-only inspiration board (hydration-safe via `useSyncExternalStore`), Remove, Share board, Clear all modal, `Send to the artist`, empty state `"Your inspiration board is waiting."` |
| `/contact` | 4-step React Hook Form + Zod enquiry wizard (`Event / Look / You / Summary` for events; `Course / Goals / You / Summary` for `academy`), validates on blur, Indian mobile (`±91`), `Asia/Kolkata` today-or-later `YYYY-MM-DD` date, honeypot, `idempotencyKey` dedupe, consent checkbox linking to `/privacy`, loading/error-with-retry-and-WhatsApp-and-phone/success states, real `wa.me` handoff (never calls `window.open` after `await`, never says booking is confirmed), plus studio info & FAQ |
| `/privacy` | Privacy, enquiry data, local-only saved looks, consent & deletion contact |
| `/admin` | `noindex` phone-friendly admin panel: Login, Enquiries (`new / contacted / closed` + call/WhatsApp + delete modal), Photos (`+ Add photo` with upload/URL + mandatory consent checkbox + Publish/Hide + delete modal), Services & prices, Classes & batches, Reviews (mandatory consent checkbox), Studio info |
| `/styleguide` | `noindex` Milestone 1 showcase of all tokens, typography + `₹` check, and UI/layout components across states |
| `/sitemap.xml`, `/robots.txt`, `/opengraph-image`, `/icon` | SEO & branding assets (`BeautySalon` JSON-LD guarded by `!settings.isPlaceholder`) |
| `/internal/revalidate` | Secret-protected webhook called by Express after admin edits (kept off `/api/*` rewrite) |

---

## 6. Express API & MongoDB (`apps/api/src/`)

- **Models (`src/models/`):**
  - `looks` & `testimonials` enforce database-level `pre('validate')` consent guards (refuse `published: true` unless `consentConfirmed: true`).
  - `services`, `packages`, `courses`, `enquiries` (unique `idempotencyKey`, `referenceImagePublicId`, `consentAt`), `settings` (singleton), `admins` (`passwordHash` excluded by default).
- **Public endpoints (`/api/*`):**
  - `GET /api/health`
  - `GET /api/looks` (filters, search, sort, page → `{ items, total, page, pageSize, hasMore, counts }`)
  - `GET /api/looks/:slug`
  - `GET /api/services`, `GET /api/packages`, `GET /api/courses`, `GET /api/testimonials` (published & consented only), `GET /api/settings`
  - `POST /api/enquiries` (rate-limited, Zod strict, honeypot, `idempotencyKey` dedupe)
  - `POST /api/uploads/sign` (rate-limited, image MIME types only, `<= 5 MB`, restricted folder; returns `503` cleanly if Cloudinary keys are unset)
- **Admin endpoints (`/api/admin/*`):**
  - `Origin` CSRF guard on state-changing requests + `requireAdmin` on all routes except `/login` & `/logout`.
  - `POST /login` (rate-limited, `argon2id`), `POST /logout`, `GET /me`, `POST /uploads/sign`.
  - CRUD for `looks`, `services`, `packages`, `courses`, `testimonials`, `enquiries` (deletes Cloudinary asset if present), and `settings`.
  - Best-effort Next.js cache revalidation via `POST /internal/revalidate`.
- **Standard error format:** `{ error: { code, message, fields? } }` for `AppError`, Zod, Mongoose validation, duplicate keys (`409`), rate limit (`429`), `404`, and `500`.
- **CLI scripts:**
  - `pnpm --filter @makeover/api seed` (idempotent seed: 1 settings, 19 services, 3 bridal packages, 3 courses, 12 looks, 3 unpublished unconsented testimonials).
  - `pnpm --filter @makeover/api create-admin` (creates/updates admin via `ADMIN_EMAIL` / `ADMIN_PASSWORD` with `argon2id`; no public sign-up).
- **Data access switching (`apps/web/src/lib/data.ts`):**
  - Set `NEXT_PUBLIC_DATA_SOURCE=api` and `API_URL=http://127.0.0.1:4000` to fetch from Express with zero component changes (browser calls same-origin `/api/*` rewrite; server components call `API_URL`).

---

## 7. Key Bugs Caught & Fixed During QA

1. **React button reuse auto-submit (`EnquiryWizard.tsx`):** `Continue` (`type="button"`) and `Submit enquiry` (`type="submit"`) reused the same DOM button between Step 2 and Step 3, causing clicks on `Continue` to occasionally submit immediately. Fixed with distinct React keys.
2. **Escape hijacked by default hotspot (`LookHotspots.tsx`):** Pressing `Escape` inside the lightbox closed the default-open hotspot note instead of closing the lightbox. Fixed by only intercepting `Escape` when focus is inside the hotspot container.
3. **Lightbox focus restore after `ArrowRight` (`LookLightbox.tsx`):** Switching looks via `router.replace` reset the ref holding the originating card slug. Fixed by persisting the clicked slug in `sessionStorage`.
4. **Before/After placeholder clipping & toast overlap:** Repositioned empty before/after labels to left/right corners away from the drag handle; raised toast stack to `sm:bottom-24` above the floating WhatsApp button.
5. **Axe & Lighthouse fixes:** Added `role="region"` to toast container (`aria-prohibited-attr`), removed `/75` opacity on bridal package feature text (`color-contrast`), added `tabIndex={0}` / `role="region"` to editorial horizontal gallery (`scrollable-region-focusable`), added `icon.tsx` (eliminating `/favicon.ico` 404), and fixed navbar saved count accessible name (`label-content-name-mismatch`).
6. **Strict QA audit fixes:** Wrapped all 9 unguarded mutations in `AdminDashboard.tsx` in `try/catch`, added a photo-delete confirmation modal, bumped admin look title from `20px` to `24px`, restored focus to `Services` on dropdown `Escape`, and raised all header/footer mobile links to `44px`.

---

## 8. Test & Audit Results

- **ESLint, TypeScript (`typecheck`), and Production Build:** Passed across `packages/shared`, `apps/api`, and `apps/web` (`32/32` routes, 0 errors/warnings).
- **Vitest + Supertest (`apps/api/src/__tests__/`):** **`14 / 14` passed** against real local MongoDB 8.2 (public routes, consent guards, validation, honeypot, idempotency, upload signing, admin auth cookie, CSRF Origin check, CRUD).
- **Playwright + axe (`e2e/`):** **`13 / 13` passed** (invalid phone, past date, Back keeping answers, double submit, failed save + retry, class path, Find Your Look prefill, all 11 routes HTTP 200 & zero broken links, zero 390px/1440px overflow, bridal package & academy course prefills, **0 critical / 0 serious WCAG 2.2 AA violations across all 13 routes at 1440px and 390px**).
- **Live E2E DB proofs:**
  - Website enquiry submitted via `/contact` → Next.js `/api/*` rewrite → Express → confirmed directly in MongoDB.
  - Admin created via script → signed in on `390px` phone → added `"Mysore Silk Muhurtham"` with consent checked → verified visible live on `/portfolio` (`All looks 13`, `Bridal 5`) without touching code.
- **Mobile Lighthouse (final run):**
  - `/`: Performance **`100`**, Accessibility **`100`**, Best Practices **`100`**, SEO **`100`** (`LCP 0.8 s`, `TBT 80 ms`, `CLS 0`).
  - `/portfolio`: Performance **`98`**, Accessibility **`100`**, Best Practices **`100`**, SEO **`100`** (`LCP 1.0 s`, `TBT 160 ms`, `CLS 0`).
- **Strict QA checks:** Keyboard-only skip link and dropdown focus return, empty states, `404` on invalid look slug, slow 3G throttling (`743 ms`), `0` undersized header/footer targets at `390px`.

---

## 9. How to Run Locally

```powershell
# 1. Start both web (:3000) and API (:4000) with mock data (default)
pnpm dev

# 2. Optional: switch to live MongoDB + Express API
pnpm --filter @makeover/api seed
$env:ADMIN_EMAIL="you@studio.com"
$env:ADMIN_PASSWORD="strong-password"
pnpm --filter @makeover/api create-admin
# Set NEXT_PUBLIC_DATA_SOURCE=api and API_URL=http://127.0.0.1:4000 in apps/web/.env.local
# Stop any running dev server, clear apps/web/.next if needed, then run pnpm dev
```

*(If `pnpm` is not found in an existing PowerShell window, run `$env:PATH = "$env:APPDATA\npm;$env:PATH"` first.)*

---

## 10. Open / Not-Yet-Done Items Before Launch

- **Design reference:** `docs/design.pdf` and root `AGENTS.md` are still not in the repo, so visual layout parity against the PDF could not be checked directly.
- **Home page lower sections:** Service explorer, before/after section, beauty journey (desktop GSAP scroll story), behind the beauty, client stories, and booking band were not built because milestones jumped from the Hero to Milestones 3–8.
- **Real production assets & credentials:** Replace placeholder studio details, dummy prices, dummy testimonials, and empty champagne `MediaFrame` placeholders via `/admin`, and configure MongoDB Atlas + Cloudinary env vars before deploying.
- **Minor UX polish left open:** Arrow-key roving focus on `SyllabusExplorer` and `LookDetailView` tablists, and inline editing of existing looks in `/admin` (currently Add, Publish/Hide, Delete).
