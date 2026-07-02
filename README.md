# TradeSite — Handyman / Trades Booking Platform

A production-grade **Next.js (App Router)** website + lightweight back-office for a local trades
business. It captures leads with AI photo assessment, books appointments, sends SMS/email
notifications, generates Stripe invoices, and runs an owner admin panel — currently configured for a
**Metro Vancouver handyman** (`BC Handyman Services`, 604).

> **For the AI agent reading this:** this document is self-contained. Follow §3 (Quick Start) top-to-
> bottom to stand the project up from nothing. §5 is the complete env var contract, §6 sets up the
> database, §7 is the full site map, §8 explains every feature, and §9 traces every end-to-end
> workflow with the exact request/response shapes. Nothing here assumes prior knowledge of the repo.

> **Roadmap note:** the long-term plan is to turn this single-tenant site into a multi-tenant SaaS for
> many trades. That design lives in [`docs/SAAS_ARCHITECTURE.md`](docs/SAAS_ARCHITECTURE.md). **This
> README documents what is built and runnable today** (single business).

---

## 1. What it does (at a glance)

| Capability | How |
|---|---|
| Marketing site + local SEO pages | Static App-Router pages per service + per city |
| Lead capture with photos | Multi-step quote form → Supabase + Supabase Storage |
| AI quoting | Claude vision → job category/severity/confidence → cost-table **price range** + editable line-item draft (owner-only). See §13 Phase 1 |
| Appointment booking | Booking API → `appointments` table |
| Emergency requests | Dedicated form → owner email + SMS alert |
| Owner notifications | Email (Resend) + SMS (Twilio) |
| Invoices + payments | Owner builds invoice → Stripe payment link → webhook marks paid |
| Review autopilot | Daily cron texts review requests after completed jobs |
| Owner admin panel | Supabase-auth-gated dashboard at `/admin` |
| On-site AI chat | Claude-powered assistant widget |

---

## 2. Tech stack

- **Framework:** Next.js `16.2.9` (App Router, RSC) · React `19.2.4` · TypeScript
  - ⚠️ **This is a customized Next.js build.** See `AGENTS.md`: read the relevant guide in
    `node_modules/next/dist/docs/` before changing routing/fonts/config — APIs may differ from
    upstream.
- **Styling:** Tailwind CSS v4 (`@import "tailwindcss"` in `globals.css`) · shadcn (`base-nova` style) · `tw-animate-css`
- **Fonts (self-hosted via `next/font`):** Playfair Display (headings), Inter (body), **CommitMono** (UI/labels — local woff2 in `src/app/fonts/`)
- **Database / Auth / Storage:** Supabase (Postgres + RLS, Auth, Storage buckets)
- **AI:** Anthropic SDK (`@anthropic-ai/sdk`), model `claude-sonnet-4-6`
- **Payments:** Stripe (Payment Links + webhook)
- **SMS / Voice:** Twilio
- **Email:** Resend
- **Rate limiting:** Upstash Redis (`@upstash/ratelimit`)
- **Input validation:** zod — every API route parses its body through `src/lib/validation.ts`
- **Maps:** Leaflet / react-leaflet (OpenStreetMap tiles)
- **Misc:** `browser-image-compression`, `react-markdown`, `lucide-react`, `@vercel/analytics`
- **Hosting:** Vercel (cron configured in `vercel.json`)

---

## 3. Quick Start

### 3a. Just want to LOOK at the site? (no accounts, 2 commands)

```bash
npm install
npm run dev        # → http://localhost:3000
```

The entire design renders with the placeholder env values — home page, quote flow, services,
portfolio, SEO pages, admin UI (`/admin`). What **won't** work without real keys: form
submissions (DB), AI photo assessment/chat, SMS, email, payments, and admin login.

### 3b. Full live setup (in this order)

1. **Install:** `npm install`
2. **Accounts:** create the 7 accounts in §4 and collect their keys.
3. **Env:** replace every `REPLACE_ME` in `.env.local` with real values (§5 documents each one).
4. **Database (Supabase, §6):**
   - Run all three migrations in order: `001_initial_schema.sql`, `002_ai_quoting.sql`, `003_invoicing.sql`.
   - Create your owner user (Supabase Auth dashboard), copy its UUID, and replace every
     `OWNER_UUID_HERE` in the migration policies (§6.2) — admin writes fail silently until you do.
   - Create the two **public** storage buckets: `quote-photos`, `portfolio-photos` (§6.3).
5. **Run:** `npm run dev` → submit a test quote at `/quote` and confirm you get the owner email + SMS.
6. **Deploy (§11):** Vercel + env vars + Stripe webhook + Resend domain + Twilio A2P.

Scripts (from `package.json`):
- `npm run dev` — Next dev server
- `npm run build` — production build (also typechecks)
- `npm run start` — serve the production build
- `npm run lint` — ESLint

> **Re-skinning for a new client (clone-per-client):** edit `src/lib/site.ts` (identity, service
> area, AI prompts, guarantees/FAQ copy, invoice defaults), tune `src/lib/costTables.ts` pricing,
> set the `NEXT_PUBLIC_BUSINESS_*` env vars, and update the SEO page folders for the new city.
> No other code changes needed.

---

## 4. Accounts you need

Create these and collect their keys (mapped to env vars in §5):
1. **Supabase** project — URL, anon key, service-role key.
2. **Anthropic** API key.
3. **Stripe** account — secret key + a webhook signing secret.
4. **Twilio** account — Account SID, Auth Token, an SMS-capable "from" number (+ A2P 10DLC registration for production).
5. **Resend** account — API key + a verified sending domain.
6. **Upstash Redis** — REST URL + token.
7. **Google Business Profile** review link (for the review CTAs).

---

## 5. Environment variables (`.env.local`)

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://<project>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon-key>
SUPABASE_SERVICE_ROLE_KEY=<service-role-key>   # server only — bypasses RLS, never expose to client

# Anthropic (AI photo assessment + chat). Verified model string: claude-sonnet-4-6
ANTHROPIC_API_KEY=<key>

# Twilio (SMS reminders, review requests, urgent owner alerts)
TWILIO_ACCOUNT_SID=<sid>
TWILIO_AUTH_TOKEN=<token>
TWILIO_FROM_NUMBER=+1...        # your SMS-capable Twilio number
OWNER_PHONE=+1...              # where urgent-job SMS alerts go

# Resend (transactional email)
RESEND_API_KEY=<key>
OWNER_EMAIL=<owner@example.com> # where owner notifications go
RESEND_FROM_ADDRESS=noreply@yourdomain.com   # must be on a verified Resend domain

# Stripe (invoice payment links + webhook). Webhook listens for checkout.session.completed
STRIPE_SECRET_KEY=<sk_...>
STRIPE_WEBHOOK_SECRET=<whsec_...>

# Upstash Redis (rate limiting on public forms + chat)
UPSTASH_REDIS_REST_URL=<url>
UPSTASH_REDIS_REST_TOKEN=<token>

# Google review link (used by review CTAs + review-request SMS)
NEXT_PUBLIC_GOOGLE_REVIEW_URL=https://g.page/r/<id>/review

# Business config (drives nav/footer/metadata + lib/site.ts fallbacks)
NEXT_PUBLIC_BUSINESS_NAME="BC Handyman Services"
NEXT_PUBLIC_BUSINESS_PHONE="604-322-5009"
NEXT_PUBLIC_BUSINESS_LOCATION="Vancouver, BC"
NEXT_PUBLIC_SITE_URL=http://localhost:3000      # used in email links; set to prod URL when deployed

# Cron security (generate: openssl rand -hex 32)
CRON_SECRET=<random-string>
```

`NEXT_PUBLIC_*` vars are exposed to the browser (safe to be public). Everything else is server-only.

---

## 6. Database & storage setup (Supabase)

### 6.1 Run the schema
Apply all migrations in order — `001_initial_schema.sql`, `002_ai_quoting.sql`,
`003_invoicing.sql` (via the Supabase SQL editor or CLI). `001` creates
five tables — `quote_requests`, `appointments`, `invoices`, `portfolio_items`, `blog_articles` — and
enables Row-Level Security with public-insert / public-read-where-appropriate policies plus
owner-only full-access policies.

### 6.2 Set the owner UUID (critical for admin access)
The migration's owner policies contain a placeholder. After creating your owner login:
1. Sign in once (Supabase Dashboard → Authentication → Users) and copy the user UUID.
2. Replace **every** `OWNER_UUID_HERE` in the SQL with that UUID and re-run those policy statements:
```sql
CREATE POLICY "Owner: quotes" ON quote_requests FOR ALL USING (auth.uid() = '<your-uuid>'::uuid);
-- ...repeat for appointments, invoices, portfolio_items, blog_articles
```

### 6.3 Create Storage buckets (public)
The photo uploader writes to two **public** buckets — create both:
- `quote-photos` — customer quote uploads (`MultiStepQuoteForm`)
- `portfolio-photos` — admin portfolio before/after images

`PhotoUploader` compresses client-side, uploads, then calls `getPublicUrl` — so the buckets must be
public-read.

### 6.4 Auth
Admin uses Supabase email/password (or magic link) auth. Create your owner user in the Supabase
Auth dashboard. There is **no public sign-up** — the owner account is provisioned manually.

---

## 7. Project structure & site map

```
src/
├── app/
│   ├── layout.tsx              # root layout: fonts (Playfair/Inter/CommitMono), metadata, analytics
│   ├── globals.css             # Tailwind v4 + brand tokens + font roles (.eyebrow/.mono/.btn-*)
│   ├── (public)/               # customer-facing site
│   │   ├── page.tsx            # HOME (hero, services, timeline, portfolio, testimonials, map, CTAs)
│   │   ├── quote/page.tsx      # multi-step quote form + booking calendar
│   │   ├── book/page.tsx       # appointment booking
│   │   ├── emergency/page.tsx  # urgent request form
│   │   ├── services/page.tsx   # services overview
│   │   ├── portfolio/page.tsx  # before/after gallery (+ PortfolioFilter)
│   │   ├── review/page.tsx     # Google review CTA
│   │   ├── blog/                # blog index + [slug]
│   │   └── (seo-pages)/         # local SEO landing pages (see below)
│   ├── (admin)/admin/          # owner back-office (auth-gated by admin/layout.tsx)
│   └── api/                    # route handlers (see §9)
├── components/                 # SiteNav, SiteFooter, TrustBar, MultiStepQuoteForm, PhotoUploader,
│                               # BookingCalendar, ServiceAreaMap(Client), ExperienceTimeline,
│                               # BeforeAfterSlider, TestimonialCard, ChatWidget, StickyMobileCTA,
│                               # RootClientWidgets, SeoPageLayout, QuoteCard, AppointmentRow,
│                               # InvoiceForm, BlogArticleForm, ui/* (shadcn)
├── lib/                        # site.ts (brand/area config), claude.ts, resend.ts, twilio.ts,
│                               # stripe.ts, ratelimit.ts, utils.ts, supabase/{client,server}.ts
└── types/index.ts              # all shared TS types (QuoteRequest, Appointment, Invoice, ...)
supabase/migrations/001_initial_schema.sql
docs/SAAS_ARCHITECTURE.md       # future multi-tenant SaaS design
vercel.json                     # cron schedule
```

### Public routes
| Path | Purpose |
|---|---|
| `/` | Home |
| `/quote` | Multi-step quote form (+ AI assessment, booking calendar) |
| `/book` | Book an appointment |
| `/emergency` | Urgent request |
| `/services` | Services overview |
| `/portfolio` | Before/after gallery |
| `/review` | Leave a Google review |
| `/blog`, `/blog/[slug]` | Blog |
| `/handyman-vancouver-bc` | SEO: Vancouver (primary) |
| `/handyman-burnaby`, `/handyman-surrey`, `/handyman-richmond` | SEO: city pages |
| `/deck-repair-vancouver`, `/fence-repair-vancouver`, `/carpentry-vancouver`, `/furniture-assembly-vancouver` | SEO: service pages |

### Admin routes (auth required)
| Path | Purpose |
|---|---|
| `/admin` | Dashboard (stats, urgent jobs, recent quotes) |
| `/admin/login` | Owner login |
| `/admin/quotes`, `/admin/quotes/[id]` | Review/triage quotes + AI assessment |
| `/admin/appointments` | Booked jobs |
| `/admin/invoices`, `/admin/invoices/new` | Create/track invoices |
| `/admin/portfolio`, `/admin/portfolio/new` | Manage portfolio |
| `/admin/blog`, `/admin/blog/new`, `/admin/blog/[id]` | Blog CMS |
| `/admin/emergency` | Emergency queue |

---

## 8. Feature reference (what each feature is + how to use it)

- **Quote form (`/quote`):** customer describes the job, uploads photos, leaves contact info. Photos
  compress in-browser and upload to the `quote-photos` bucket. On submit it calls `/api/quote-request`.
- **AI photo assessment + quoting:** if photos are present, Claude returns a 5-field scope (likely
  scope, materials, concerns, estimated labour, next step) **plus** a job `category`, `severity`, and
  `confidence`. The cost table (`src/lib/costTables.ts`) turns those into an internal **price range**
  and an editable line-item draft the owner adjusts in `/admin/quotes/[id]`. Unclear/unusual jobs are
  confidence-gated (no range → "call to quote"). Stored on the quote row, shown to the **owner only**.
  (Customer-facing copy intentionally does not advertise "AI" or show a price.) See §13 Phase 1.
- **Booking calendar (`BookingCalendar`):** shows availability; the soonest open weekday is
  highlighted (~18 days out, skipping weekends). Used on `/quote`.
- **Appointment booking (`/book`):** writes a confirmed appointment via `/api/book-appointment`,
  then fires owner email + owner SMS + a customer confirmation email carrying a **universal `.ics`
  calendar invite** (`src/lib/ics.ts`) that adds the job to any phone calendar in one tap.
- **Home page conversion sections:** 3-step "How It Works" strip, a risk-reversal guarantee strip,
  and an FAQ accordion with **FAQPage JSON-LD** for Google rich results. All content is data in
  `site.ts` (`howItWorks`, `guarantees`, `faqs`) — re-skinnable per operator without touching JSX.
- **Speed-to-lead SMS:** every new quote also texts the owner instantly, with the AI category /
  severity / internal estimate range inlined when available (`sendOwnerNewLeadAlert`).
- **Emergency requests (`/emergency`):** high-priority lead → owner email + SMS alert immediately.
- **Owner notifications:** new quote → owner email (with AI table) + customer confirmation email;
  urgent job → owner email + SMS; invoice paid → owner email.
- **Invoices (`/admin/invoices/new`):** owner builds line items — regular items (qty × price) and
  **labour lines (hours × rate)** — with **GST/PST toggles** (rates in `site.invoiceDefaults`), a
  "how to pay" note (Interac e-Transfer / cash / cheque), an optional **Stripe payment link**, and
  optional **email-the-invoice-to-the-customer** (Resend). All money math is server-side. Stripe
  failure no longer 500s — the invoice survives as a manual-payment invoice. Customer pays online →
  webhook flips it to `paid` (idempotent); pays by e-Transfer → owner taps **Mark Paid** in
  `/admin/invoices` (works for `draft` and `sent`).
- **Review autopilot:** daily cron sends review-request SMS for jobs whose `review_request_send_at`
  is due, and appointment reminders for the next day.
- **On-site chat (`ChatWidget`):** Claude assistant with the business's services/area baked into the
  system prompt; rate-limited.
- **Service-area map:** Leaflet map centered on Metro Vancouver with markers from `lib/site.ts`.

---

## 9. End-to-end workflows (with contracts)

### 9.1 Quote → AI assessment → owner
```
Customer (/quote) ──POST /api/quote-request──▶ rate-limit (Upstash) ──▶ zod validate ──▶ insert quote_requests
   └─ if photos (must be our Supabase storage URLs): Claude assessJobPhotos() ──▶ update row with AI fields
   └─ Twilio: speed-to-lead SMS to owner (AI category + estimate range inlined)
   └─ Resend: email owner (+ AI table) AND email customer a receipt
   └─ returns { success, quote_id, assessment }
Owner reviews at /admin/quotes/[id]
```
Request body:
```jsonc
{ "customer_name": "Jane D", "customer_email": "jane@x.com", "customer_phone": "604...",
  "job_description": "deck boards rotting ~200 sqft", "photo_urls": ["https://.../a.jpg"] }
```

### 9.2 Emergency → instant alerts
```
Customer (/emergency) ──POST /api/emergency-request──▶ insert quote_requests (is_urgent=true)
   └─ Resend email to owner  +  Twilio SMS to OWNER_PHONE
```

### 9.3 Booking
```
Customer (/book) ──POST /api/book-appointment──▶ rate-limit ──▶ zod validate ──▶ insert appointments ('confirmed')
   └─ Resend: owner email + customer confirmation email
   └─ Twilio: owner booking SMS
   └─ returns { success, appointment_id }
```

### 9.4 Invoice → payment (Stripe or manual)
```
Owner (/admin/invoices/new) ──POST /api/create-invoice (auth required)──▶ zod validate
   └─ server computes subtotal + GST/PST + total ──▶ insert invoice (draft, pay_instructions)
   └─ if collect_online: Stripe createPaymentLink() (non-fatal on failure)
   └─ if send_email:     Resend emails the invoice (line items, taxes, pay note, pay-online button)
   └─ status='sent' once a link exists or the email went out
Customer pays on Stripe ──▶ POST /api/webhooks/stripe (checkout.session.completed)
   └─ verify signature ──▶ idempotency check ──▶ status='paid' ──▶ "payment received" email to owner
Customer pays by e-Transfer/cash ──▶ owner taps "Mark Paid" in /admin/invoices
```
`line_items` are `{ description, kind: 'item'|'labour', quantity, unit_price }` with
**unit_price in cents** — labour lines store hours in `quantity` and the hourly rate in `unit_price`.

### 9.5 Daily cron (reminders + reviews)
`vercel.json` runs `GET /api/cron/daily-jobs` daily at `0 16 * * *` (16:00 UTC). It is protected:
```bash
curl -H "Authorization: Bearer $CRON_SECRET" https://<site>/api/cron/daily-jobs
```
- Task 1: SMS reminders for tomorrow's `confirmed` appointments where `reminder_sent=false`.
- Task 2: SMS review requests where `review_request_send_at <= now` and `review_request_sent=false`.
- Task 3: **owner daily summary SMS** — today's confirmed jobs (in time order) + new-lead count
  since yesterday. Skipped when there's nothing to say.

### 9.6 Chat
```
Visitor (ChatWidget) ──POST /api/chat { messages:[...] }──▶ rate-limit ──▶ Claude getChatResponse()
   └─ returns { reply }   (history capped to last 10 messages)
```

### API summary
All POST bodies are zod-validated (`src/lib/validation.ts`); quote/assess photo URLs must point
at our own Supabase storage bucket.

| Route | Method | Auth | Purpose |
|---|---|---|---|
| `/api/quote-request` | POST | public (rate-limited 3/hr) | submit quote + AI + speed-to-lead SMS + emails |
| `/api/emergency-request` | POST | public (rate-limited 3/hr) | urgent lead + alerts |
| `/api/book-appointment` | POST | public (rate-limited 5/hr) | create appointment + confirmations |
| `/api/assess-photos` | POST | **owner (Supabase session)** | standalone photo assessment (paid AI — gated) |
| `/api/chat` | POST | public (rate-limited 20/hr) | AI chat reply |
| `/api/create-invoice` | POST | **owner (Supabase session)** | invoice + optional Stripe link + optional email |
| `/api/webhooks/stripe` | POST | Stripe signature | mark invoice paid (idempotent) |
| `/api/cron/daily-jobs` | GET | `Bearer CRON_SECRET` (timing-safe) | reminders + review SMS |
| `/api/send-reminder`, `/api/send-review-request` | POST | **owner (Supabase session)** | manual SMS triggers |

---

## 10. Configuration & branding

- **Business identity:** `src/lib/site.ts` is the single source of truth for name, phone, region,
  service-area list, the **map center/markers**, and now also the **trade identity for AI prompts**
  (`site.trade`, `servicesOffered`, `servicesNotOffered`, `notServing`), the **currency**
  (`site.currency` — display + Stripe code), the **brand color** used in emails, and **invoice
  defaults** (GST/PST rates + the "how to pay" note). Re-skinning for a new operator/trade/region =
  edit this file + `src/lib/costTables.ts` pricing (+ the `NEXT_PUBLIC_BUSINESS_*` env vars). Update
  the SEO route folders + their copy to match a new city. No business specifics remain in
  `claude.ts` / `resend.ts` / `stripe.ts`.
- **Fonts:** declared in `src/app/layout.tsx` via `next/font` (Playfair Display + Inter from Google,
  CommitMono from local `src/app/fonts/*.woff2`). They expose CSS vars `--font-display`, `--font-body`,
  `--font-mono`; `globals.css` adds the `--font-ui` (CommitMono) role used by `.eyebrow`, `.mono`, and
  `.btn-*`.
- **Theme tokens:** colors/spacing/shadows are CSS custom properties in `globals.css`
  (`--color-forest`, `--color-cedar`, `--color-stone`, `--color-gold`, etc.).

---

## 11. Deployment (Vercel)

1. Push to a Git repo and import into Vercel.
2. Add **all** env vars from §5 to the Vercel project (set `NEXT_PUBLIC_SITE_URL` to the prod URL).
3. Cron is auto-registered from `vercel.json` (`/api/cron/daily-jobs`, `0 16 * * *`). Ensure
   `CRON_SECRET` is set so the handler authorizes the call.
4. **Stripe webhook:** add an endpoint `https://<site>/api/webhooks/stripe` listening for
   `checkout.session.completed`; put its signing secret in `STRIPE_WEBHOOK_SECRET`.
5. **Resend:** verify your sending domain so `RESEND_FROM_ADDRESS` can send.
6. **Twilio:** complete A2P 10DLC registration before sending production SMS.

---

## 12. Notes & gotchas

- **Modified Next.js:** per `AGENTS.md`, consult `node_modules/next/dist/docs/` before editing
  routing/fonts/config. Don't assume upstream Next behavior.
- **Service-role key** (`createServiceClient`) bypasses RLS — only import it in server code / API
  routes, never in a `'use client'` file.
- **Leaflet** touches `window`; the map is loaded via a client-only dynamic import
  (`ServiceAreaMapClient`).
- **Owner UUID** must be set in the RLS policies (§6.2) or admin DB writes will be denied.
- **Placeholders:** out of the box every secret is `REPLACE_ME`; the build succeeds but runtime
  integrations no-op/fail until real keys are provided.
- **Region/time:** cron `0 16 * * *` is **UTC** (≈ 8–9 AM Pacific depending on DST).

---

## 13. Implementation status & roadmap

The end-state vision (self-serve, multi-tenant SaaS for many trades) is specified in
[`docs/SAAS_ARCHITECTURE.md`](docs/SAAS_ARCHITECTURE.md). This section tracks **what is actually built
vs. what remains**, feature by feature, so an agent can pick up mid-stream.

**Legend:** ✅ built & build-verified · 🟡 partial/exists-in-basic-form · ⬜ not started · 🔌 requires a
live external service (Twilio number + inbound webhooks / Google OAuth / domain registrar / Stripe)
so it can be coded but **not fully verified** in this environment · 🏗️ large architectural refactor.

> "Build-verified" means `npm run build` (typecheck + compile) passes. It does **not** mean runtime-
> tested — the environment has no live API keys (all `REPLACE_ME`), so no feature has been exercised
> against real Supabase/Anthropic/Stripe/Twilio/Resend.

### Foundation — built before the phased work (baseline app)
| Area | Status | Notes |
|---|---|---|
| Marketing site, home, services, portfolio, blog | ✅ | `src/app/(public)/` |
| Local SEO pages (4 city + 4 service) | ✅ | Vancouver/Burnaby/Surrey/Richmond + deck/fence/carpentry/furniture |
| Quote form + in-browser photo compression + upload | ✅ | `MultiStepQuoteForm`, `PhotoUploader` → `quote-photos` bucket |
| Booking calendar (availability display) | ✅ | `BookingCalendar` (client soft-request UI) |
| Appointment booking API | ✅ | `/api/book-appointment` |
| Emergency request + owner email/SMS alert | ✅ | `/api/emergency-request` |
| Owner email (new quote / urgent / paid) + customer receipt | ✅ | `src/lib/resend.ts` |
| SMS reminders + review-request autopilot (daily cron) | ✅ | `/api/cron/daily-jobs`, `vercel.json` |
| Invoices + Stripe payment link + paid webhook | ✅ | `/api/create-invoice`, `/api/webhooks/stripe` |
| On-site AI chat assistant | ✅ | `ChatWidget`, `/api/chat` |
| Admin panel (dashboard, quotes, appts, invoices, portfolio, blog, emergency) | ✅ | `/admin/*`, Supabase-auth gated |
| Rate limiting on **all** public POST routes | ✅ | Upstash (`src/lib/ratelimit.ts`) — quote 3/hr, chat 20/hr, emergency 3/hr, booking 5/hr |
| Security hardening pass | ✅ | zod on every route (`src/lib/validation.ts`), owner-gated `assess-photos`, photo-URL storage allowlist, server-side invoice math, Stripe webhook idempotency, timing-safe cron auth, HTML-escaped email fields |
| Branding pass (Vancouver/604, CommitMono UI font, typography/spacing) | ✅ | `src/lib/site.ts`, `globals.css`, `layout.tsx` |

### ✅ Phase 1 — AI Quoting (DONE, build-verified)
| Sub-feature | Status | Where |
|---|---|---|
| Vision classification: `job_category` / `severity` / `confidence` | ✅ | `src/lib/claude.ts` |
| Owner-maintained cost tables (BC, per category) | ✅ | `src/lib/costTables.ts` |
| Price **range** (not a single number) via `buildEstimate` | ✅ | `costTables.ts` |
| Confidence gating (unclear/unusual → "call to quote", no range) | ✅ | `costTables.ts` + `claude.ts` |
| Editable line-item draft (±hrs, edit materials/fee, live total) | ✅ | `src/components/EstimateEditor.tsx` |
| "Correction screen is the quote screen" (save adjusted draft) | ✅ | `EstimateEditor` → `estimate_line_items` |
| Correction logging (AI estimate vs real final invoice) | ✅ | `quote_corrections` table + `EstimateEditor` |
| Estimate-accuracy stat ("within $50 on X of last Y") | ✅ | `src/app/(admin)/admin/page.tsx` |
| AI-estimate disclaimer ("estimate only, not binding") | ✅ | `EstimateEditor` + owner email |
| Estimate range + confidence in owner email | ✅ | `src/lib/resend.ts` |
| DB migration (additive) | ✅ | `supabase/migrations/002_ai_quoting.sql` |

**To activate Phase 1 live:** run migration `002`, set the owner UUID in its RLS policy (README §6.2),
and tune the baseline numbers in `costTables.ts` as `quote_corrections` accumulate. Estimates are
**owner-internal** — never shown to customers.

### 🟡 Phase 2 — Invoicing enhancements (core DONE, build-verified)
| Sub-feature | Status | Notes |
|---|---|---|
| Editable line-item invoice with **hours×rate labour lines** | ✅ | `InvoiceForm` (Item / Labour line kinds), server-side math |
| GST/PST tax toggle (BC) | ✅ | Toggles in form; rates in `site.invoiceDefaults`; computed server-side; migration `003` |
| "Mark paid manually" (Interac e-Transfer) path | ✅ | Stripe link now optional; `pay_instructions` on invoice; Mark Paid for draft+sent |
| HTML invoice email send | ✅ | `sendCustomerInvoice` (Resend) — line items, taxes, pay note, pay-online button |
| Branded PDF attachment | ⬜ | HTML email done; PDF generation still open |
| Job-costing / margin view (quoted vs materials) | ⬜ | Retention hook; needs cost capture per job |
| Build-from-quote prefill (uses Phase 1 line items) | ✅ | `/admin/quotes/[id]` → "Invoice from Estimate" → `/admin/invoices/new?quote=<id>` prefills customer + AI estimate lines |

### ⬜ Phase 3 — Booking (owner-confirmed) + calendar
| Sub-feature | Status | Notes |
|---|---|---|
| Booking confirmations (owner email+SMS, customer email) | ✅ | `/api/book-appointment` now notifies all parties |
| Client soft "request a date" | 🟡 | Calendar UI exists; needs `requested_date` + status `requested` |
| Owner one-tap confirm → SMS to client + owner | ⬜ | New confirm action + notifications |
| Universal `.ics` calendar invite to client | ✅ | `src/lib/ics.ts`, attached to the booking confirmation email |
| Google Calendar two-way sync + double-booking block | 🔌 | Needs per-owner Google OAuth |
| Recurring/seasonal rebooking prompts | ⬜ | Scheduled SMS N months after a job |

### ⬜ Phase 4 — Content engine / SEO + AI visibility
| Sub-feature | Status | Notes |
|---|---|---|
| Structured data (LocalBusiness) on SEO pages | 🟡 | `SeoPageLayout` emits LocalBusiness JSON-LD; home page now emits **FAQPage** JSON-LD; extend to Service/Review + all pages |
| AI-drafted site copy at signup | ⬜ | Needs multi-tenant (Phase 6) + generation pipeline |
| Auto-generated city×service SEO pages from data | ⬜ | Currently hand-authored files; move to data-driven |
| Photo-to-portfolio by text + AI caption | 🔌 | Needs Twilio inbound MMS webhook |
| Seasonal blog auto-drafts (owner approves) | ⬜ | Scheduled generation → review queue |
| AI visibility report (ChatGPT/Perplexity/Gemini mentions) | 🔌 | Needs external LLM query harness; upsell |
| Review autopilot | ✅ | Already built (cron) |
| Non-manipulative chat assistant | ✅ | `ChatWidget` (could surface portfolio/reviews more) |

### 🔌 Phase 5 — Phone-first operations (needs Twilio number + inbound webhooks)
| Sub-feature | Status | Notes |
|---|---|---|
| Speed-to-lead: instant new-lead SMS to owner (AI scope inlined) | ✅ | `sendOwnerNewLeadAlert` fired from `/api/quote-request` |
| Two-way SMS inbox (web + phone) | 🔌 | Inbound SMS webhook + `messages` table + inbox UI |
| Reply-by-text quoting (parse "$450 tomorrow 2pm") | 🔌 | Inbound parser → formatted quote + booking link |
| Daily summary text | ✅ | Cron Task 3 — today's jobs + new-lead count (runtime verify needs Twilio) |
| Missed-call text-back | 🔌 | Twilio voice no-answer webhook |
| Voice-to-text job notes | 🔌 | Recording + transcription service |

### 🏗️ Phase 6 — Multi-tenant platform (large refactor; unblocks a sellable product)
| Sub-feature | Status | Notes |
|---|---|---|
| `businesses` + `members` + `business_id` on all tables + RLS | ⬜ | Schema in SAAS doc §18 |
| Host→tenant middleware (subdomains, custom domains) | ⬜ | Resolve tenant per request |
| Self-serve signup (phone OTP → trade → live) | ⬜ | Onboarding wizard |
| Auto-provisioning (subdomain, number, email sender) | 🔌 | Vercel Domains + Twilio + Resend APIs |
| Platform admin (all tenants, usage, billing) | ⬜ | Super-admin console |
| Convert current site into "Tenant #1" | ⬜ | Migration/backfill |

### 🟡 Phase 7 — Business / legal wrapper
| Sub-feature | Status | Notes |
|---|---|---|
| AI-estimate disclaimer in UI | ✅ | Done in Phase 1 |
| STOP/HELP SMS compliance | 🟡 | Outbound texts include "Reply STOP"; add inbound STOP handling |
| A2P 10DLC registration per tenant | 🔌 | Twilio; must start early (slow) |
| Offboarding (cancel, export data, release number) | ⬜ | Depends on Phase 6 |
| Domain management add-on (registrar API) | 🔌 | Register/point domains for tenants |

### ⬜ Phase 8 — Trust & growth loop
| Sub-feature | Status | Notes |
|---|---|---|
| Case-study auto-generator (per-tenant stats) | ⬜ | Pull dashboard data → marketing copy |
| Referral / reference program | ⬜ | Discount-for-review/testimonial flow |

### Live-activation checklist (independent of feature work)
Even fully-built features stay dormant until:
1. Real values replace every `REPLACE_ME` in `.env.local` (see §5).
2. Migrations `001`, `002` **and** `003` are applied, with the owner UUID set in all RLS owner policies (§6.2).
3. Storage buckets `quote-photos` and `portfolio-photos` exist and are public (§6.3).
4. Stripe webhook endpoint + Resend verified domain + Twilio A2P registration are configured (§11).
