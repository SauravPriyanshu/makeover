# Deployment & Running Costs Guide

> **Important:** Nothing has been deployed yet. Follow this guide only when you are ready to launch.

---

## 1. Architecture overview

- **Web (`apps/web`)**: Next.js 16 App Router (frontend + `/api/*` same-origin rewrite + `/internal/revalidate` webhook).
- **API (`apps/api`)**: Node.js 22+ / Express 5 REST API (rate limits, Zod validation, `argon2id` admin login, signed Cloudinary uploads).
- **Database**: MongoDB Atlas (M0 free tier to start).
- **Images**: Cloudinary (signed browser uploads, image-only, 5 MB max).

```text
Visitor / Artist Phone
        │
        ▼
  Next.js Web (Vercel / Netlify)
   ├── /api/* rewrite ──────────► Express API (Render / Railway / Fly.io)
   └── /internal/revalidate ◄──── Express POST after admin edits
                                       ├── MongoDB Atlas
                                       └── Cloudinary API (sign & destroy)
```

---

## 2. MongoDB Atlas setup

1. Create a free **M0** cluster close to your visitors (e.g., **Mumbai — `ap-south-1`**).
2. Create a database user with a strong generated password (read/write to the `makeover` database only).
3. Configure **Network Access** to allow your API host's outbound IPs (or restrict properly on paid tiers; avoid leaving `0.0.0.0/0` open permanently once your API has static IPs).
4. Copy the connection string into `MONGODB_URI`:
   ```env
   MONGODB_URI=mongodb+srv://<user>:<pass>@<cluster>.mongodb.net/makeover?retryWrites=true&w=majority
   ```

---

## 3. Cloudinary setup

1. Create a Cloudinary account (free tier is plenty to start).
2. Copy **Cloud Name**, **API Key**, and **API Secret** into the API environment variables.
3. Set `CLOUDINARY_UPLOAD_FOLDER=amrita-gupta-studio/enquiries` (or your studio name).
4. Optional but recommended: configure an auto-delete / lifecycle tag rule for abandoned enquiry uploads older than 30 days.
5. Note: `POST /api/uploads/sign` enforces `image/jpeg`, `image/png`, `image/webp`, `image/avif` and `≤ 5 MB` max.

---

## 4. Deploy Express API (`apps/api`)

Recommended hosts: **Render**, **Railway**, or **Fly.io** (must run a persistent Node.js 22+ process).

- **Build command:**
  ```bash
  pnpm install --frozen-lockfile && pnpm --filter @makeover/shared build && pnpm --filter @makeover/api build
  ```
- **Start command:**
  ```bash
  node apps/api/dist/index.js
  ```
- **Health check path:** `/api/health`
- **Required environment variables:**
  ```env
  NODE_ENV=production
  PORT=4000
  LOG_LEVEL=info
  TRUST_PROXY=1
  MONGODB_URI=<your-atlas-uri>
  ALLOWED_ORIGINS=https://yourstudio.com,https://www.yourstudio.com
  SESSION_SECRET=<32+ random bytes>
  REVALIDATE_SECRET=<32+ random bytes>
  WEB_INTERNAL_URL=https://yourstudio.com
  CLOUDINARY_CLOUD_NAME=<cloud-name>
  CLOUDINARY_API_KEY=<api-key>
  CLOUDINARY_API_SECRET=<api-secret>
  CLOUDINARY_UPLOAD_FOLDER=amrita-gupta-studio/enquiries
  ```

> **Security check:** Always set `TRUST_PROXY=1` (exact hop count behind your host's single reverse proxy) — never `true`, so visitors cannot spoof `X-Forwarded-For` to bypass rate limits.

---

## 5. Deploy Next.js Web (`apps/web`)

Recommended hosts: **Vercel** or **Netlify**.

- **Root directory:** repo root (with pnpm workspace enabled)
- **Build command:**
  ```bash
  pnpm --filter @makeover/shared build && pnpm --filter @makeover/web build
  ```
- **Required environment variables:**
  ```env
  NEXT_PUBLIC_DATA_SOURCE=api
  API_URL=https://api.yourstudio.com
  NEXT_PUBLIC_SITE_URL=https://yourstudio.com
  REVALIDATE_SECRET=<EXACT same secret as API>
  ```

---

## 6. First-time database & admin setup

Run these **once** from a trusted terminal with production `MONGODB_URI` loaded (never hardcode passwords in git):

1. **Create the first admin account** (no public sign-up exists):
   ```powershell
   $env:MONGODB_URI="<atlas-uri>"
   $env:ADMIN_EMAIL="you@yourstudio.com"
   $env:ADMIN_PASSWORD="<strong-unique-password>"
   pnpm --filter @makeover/api create-admin
   ```
2. *(Optional)* **Seed starter structure** (services, packages, courses, studio settings):
   ```powershell
   pnpm --filter @makeover/api seed
   ```
   > **Before going live:** Sign into `/admin`, replace all placeholder contact info in **Studio info**, replace dummy prices in **Services & prices** and **Classes**, remove placeholder looks, and confirm **client consent** before publishing any real photo or review.

---

## 7. Pre-launch verification checklist

- [ ] Real studio phone, WhatsApp digits, Instagram URL, hours, and service areas saved in `/admin` (`isPlaceholder` flips to `false`, enabling `LocalBusiness` JSON-LD).
- [ ] Dummy prices and placeholder reviews removed or replaced.
- [ ] SSL/HTTPS enabled on both web and API so `secure` admin cookies work.
- [ ] `https://yourstudio.com/sitemap.xml` and `robots.txt` load cleanly (`/admin`, `/styleguide`, and `/internal/` are disallowed).
- [ ] Test one real bridal enquiry on a phone — confirm it saves in `/admin`, opens the WhatsApp link cleanly, and can be deleted.
- [ ] Test uploading one real photo with consent checkbox checked on `/admin` and verify it appears live on `/portfolio`.

---

## 8. Running costs to check

Prices change regularly — confirm current pricing on each provider's pricing page before upgrading:

| Service | Free / Starter tier | Typical paid upgrade trigger | Approximate paid tier to check |
| --- | --- | --- | --- |
| **Web (Vercel / Netlify)** | Hobby / Free (personal/low traffic; check commercial terms on Vercel Hobby!) | Commercial client site SLA, team seats, or higher bandwidth | **~\$19–\$20 / month** (Vercel Pro / Netlify Pro) |
| **API (Render / Railway / Fly.io)** | Free / minimal trial (free tiers often sleep after inactivity!) | Always-on API with zero cold-start delays for brides & `/admin` | **~\$5–\$7 / month** (always-on starter container) |
| **MongoDB Atlas** | **M0 Free** (512 MB storage — thousands of enquiries & look metadata) | Daily automated backups, dedicated RAM, or higher storage | **~\$9–\$25+ / month** (Flex / M10) |
| **Cloudinary** | **Free** (generous credits for image optimization & small studios) | Heavy monthly image bandwidth or large raw archives | **~\$89 / month** (Plus plan — check credit usage first) |
| **Custom domain** | — | Required for professional brand & cookies (`.com` / `.in`) | **~\$10–\$18 / year** |
| **WhatsApp (`wa.me` links)** | **Free** (standard WhatsApp / WhatsApp Business app) | Only costs money if you later add the WhatsApp Business API | **\$0 / month** for v1 |

> **Biggest real-world cost tip:** Keep **one** always-on ~\$5–\$7/month API instance (so enquiries never fail or stall on a sleeping free container) while staying comfortably on free tiers for **MongoDB Atlas M0** and **Cloudinary** until traffic grows. Always check Vercel's Hobby commercial-use terms before launching a paid client business on Hobby.
