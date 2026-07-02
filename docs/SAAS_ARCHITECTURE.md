# TradeSite — Self-Serve SaaS Architecture

> A platform where an **already-running trades business** gets a live website that
> **gets them jobs, books appointments, and keeps them updated by text** — with as
> little setup work as possible. The current Vancouver handyman site becomes
> *one tenant* on this platform.

Status: **DESIGN v2 — not yet built.** Blueprint we'll code against.

### v2 scope decisions (locked with you)
- **Audience:** existing trades businesses (not greenfield). They already have a name, jobs, and photos.
- **Core value:** (1) get leads/jobs, (2) book appointments, (3) phone/SMS updates. **Payments are deferred** — no Stripe Connect, no deposits, no in-app billing for now.
- **The real problem to solve:** *your* per-business setup labor (writing copy + placing images for each new client). The architecture's job is to make spinning up a new business **minutes, not hours** — via trade templates, **AI-generated copy**, and **photo-by-text**. See §9 (Content Engine) and §16 (Pricing).
- **SMS day-one:** email/site instant; dedicated text number activates in the background.
- **Region:** Canada-first assumed (matches current build); revisit if expanding.

---

## 1. Principles (every decision serves these)

1. **Phone-first.** A tradesperson must be able to run the whole business from SMS — read a lead, send a quote, take a deposit — without ever opening a dashboard. The dashboard is a bonus, not a requirement.
2. **Zero-config onboarding.** They type a phone + email. We do the rest (number, site, payments, content). No coordinates, no API keys, no env files.
3. **Live in minutes, perfect over time.** The site and email work *instantly*; slower-to-provision pieces (dedicated SMS number, payouts) light up in the background and the owner is texted when ready.
4. **Plain language.** "New jobs / Booked / Done / Paid." Never "pending/reviewed/approved."
5. **Smart defaults by trade.** Picking "Plumber" pre-loads services, FAQs, emergency rules, and the AI's knowledge.

---

## 2. The three layers

| Layer | Who | What |
|---|---|---|
| **A. Per-trade booking site + phone ops** | The tradesperson (tenant operator) | Marketing site that captures leads → instant text alert → book appointment → SMS reminders + updates → review autopilot. Runs over SMS. |
| **B. Content engine** | You (platform owner) + AI | Spins up each business's site copy/photos in minutes instead of hours. The thing that makes onboarding scalable. See §9. |
| **C. Multi-tenant platform** | The platform (us) | Tenant isolation, onboarding, provisioning, your platform admin. |

They share one codebase and database. **Payments are intentionally out of scope for v2.**

---

## 3. Tenancy model — **shared database, row-level isolation (RLS)**

**Decision: single Postgres (Supabase), every business-owned row carries a `business_id`, isolated by Row-Level Security.**

Why not schema-per-tenant or db-per-tenant: at the scale of "many small trades," thousands of schemas/DBs is an operational nightmare (migrations × N, connection limits). Shared-table + RLS is the standard SaaS approach, cheap and simple, and Supabase RLS enforces it at the database layer so a bug in app code can't leak Tenant A's leads to Tenant B.

```
business (tenant)
  └── members (owner + staff → auth.users)
  └── quote_requests, appointments, invoices, customers,
      portfolio_items, blog_articles, messages   (all FK business_id)
```

Every query is automatically scoped: RLS policy = `business_id IN (select business_id from members where user_id = auth.uid())`. Public site reads (a tenant's marketing pages) go through a **service-role** server query scoped by the resolved tenant — never client-side.

---

## 4. Routing & domains — how each trade's site is served

A request's **hostname** identifies the tenant. Resolved once in **Middleware** (Vercel Routing Middleware / Next middleware), which looks up the `business` by domain and passes `business_id` down via a request header.

Three address tiers, shipped in this order:

1. **Path (internal/dev only):** `app.tradesite.com/dashboard` — the operator console (shared host).
2. **Subdomain (launch default):** `joes-handyman.tradesite.com` — auto-issued at signup, instant, free, wildcard TLS.
3. **Custom domain (upgrade):** `joeshandyman.ca` — added later via Vercel Domains API; we store it on the `business` row and the middleware matches it.

```
Request host ──▶ Middleware ──▶ lookup domains table ──▶ attach x-business-id header
                                   │
              ┌────────────────────┴───────────────────────┐
        marketing site (tenant public pages)         operator console (/dashboard, auth-gated)
```

---

## 5. Data model (new + changed)

**New tables**
- `businesses` — tenant root: name, trade_type, slug/subdomain, custom_domain, service_area (postal codes + geojson), timezone, brand (logo/colors), business hours, status (`trialing|active|past_due|canceled`).
- `members` — (business_id, user_id, role `owner|staff`). Maps Supabase `auth.users` → tenant.
- `customers` — the trade's client list (name, phone, email, tags, last_job_at) → enables rebooking campaigns.
- `messages` — every inbound/outbound SMS (business_id, customer_id, direction, body, twilio_sid, intent) → the phone-first audit log + the "reply-by-text" state machine.
- `subscriptions` — platform billing: plan, status, trial_ends_at, stripe_customer_id, stripe_subscription_id.
- `provisioning_jobs` — async tasks (buy number, create Connect account, seed content) with status, so onboarding can be "instant UI, finish in background."

**Changed tables** (add `business_id uuid not null` + index + RLS): `quote_requests`, `appointments`, `invoices`, `portfolio_items`, `blog_articles`.

**Folded in:** the per-business notification settings we scoped earlier (notify phone/email + toggles) become columns on `businesses` — no separate settings table needed.

---

## 6. Onboarding — the "enter number + email, done" flow

```
1. Landing → "Start free"               (no credit card)
2. Enter mobile + email
3. Verify mobile via 6-digit SMS code    (proves the number, doubles as login)
4. Pick your trade  [Handyman][Plumber][Electrician][Landscaper][Painter][...]
5. Enter your service-area postal code   (e.g. V5K 0A1)  + business name
6. 🎉 "Your site is live"  →  joes-handyman.tradesite.com
       (shown instantly; provisioning continues in background)
7. Background: SMS texts them
       "✅ Your business line is ready: (604) 555-0199"
       "✅ Payments connected — deposits go to your bank"
```

- **Auth = phone OTP** (Supabase Auth supports phone/OTP). Lowest barrier — no passwords. Email captured for receipts/login fallback.
- **Trade pick → presets:** seeds `services`, FAQ, emergency rules, and the AI system prompt from a `trade_templates` config (handyman/plumber/etc.).
- **Postal code → service area:** geocode (e.g. Google/Mapbox/Geoapify) to lat/lng + a radius polygon → powers the map + "do you serve me?" logic. Replaces today's hand-coded `src/lib/site.ts`.
- **Instant-gratification rule:** steps 1–6 take <2 minutes and the marketing site + email work immediately. Step 7 (dedicated number, payouts) completes async — see §7 and §11.

---

## 7. Provisioning automation (the "backend does the rest")

Triggered after signup, run as background jobs (Vercel Queues / a `provisioning_jobs` worker) so the UI never blocks:

| Job | Service | Result |
|---|---|---|
| Issue subdomain + TLS | Vercel Domains API | `slug.tradesite.com` live |
| Buy/assign SMS number | Twilio (subaccount or Messaging Service per tenant) | dedicated business line |
| Register A2P 10DLC brand/campaign | Twilio | **legally required** for business SMS in US/CA — see §12 |
| Create payments account | **Stripe Connect (Express)** | deposits/invoices pay out to *their* bank |
| Seed content | DB | services, FAQ, sample portfolio, default hours from trade template |
| Geocode service area | Maps API | map + coverage polygon |

**The "right away" gap:** A2P 10DLC registration is **not instant** (hours–days). To stay usable on day one, until the dedicated number is approved we fall back to **email alerts + a shared/hosted platform number for outbound**, and/or "tap to text from your own cell." When 10DLC clears, we flip the tenant to their dedicated number and text them. This is the single biggest real-world constraint and the design plans around it rather than pretending it's instant.

---

## 8. Phone-first operations layer (the powerhouse features)

All inbound SMS hits one webhook → resolved to a tenant by the **destination** Twilio number → routed to a small **command/intent parser**:

- **Speed-to-lead:** new quote (web form) → instant SMS to owner *with the AI photo assessment inlined*.
- **Reply-by-text quoting:** owner replies `$450` (or `$450 tomorrow 2pm`) to a lead thread → platform texts the customer the quote **+ a Stripe deposit link**, and logs it. State tracked in `messages` (which lead the reply refers to).
- **Missed-call text-back:** Twilio "no-answer" callback → auto-text *"Sorry we missed you — text what you need and we'll send a quote."*
- **Customer inbound:** customer texts the business line → threaded, owner notified, AI can draft a reply for one-tap send.
- **Review autopilot** (already built): job marked done → scheduled review-request SMS.
- **Compliance:** every outbound respects `STOP/HELP/START`; consent captured at lead time.

## 8b. Booking flow — owner-confirmed (the client only *requests*)

The owner owns the schedule; the website never auto-commits a job. This matches how trades actually work.

```
1. Client picks a preferred date on the site        → saved as a soft REQUEST (not booked)
2. Owner reviews photos / has a call / checks site
3. Owner taps the date in the calendar → CONFIRM     → this is the real booking
4. On confirm, automatically:
     • SMS to client   "✅ Booked: Thu Jul 9, 2:00pm — see you then!"
     • SMS to owner     added to his thread/day
     • Calendar invite lands on BOTH phones
```

**How the calendar lands on phones (the important detail):**
- **Client → universal .ics invite.** The confirmation email carries a standard calendar attachment, so it adds to *any* phone calendar — Gmail, Apple, or Outlook. The client sets up nothing.
- **Owner → Google Calendar (connected once).** The owner signs in with Google during setup; confirmed jobs are written to *his* Google Calendar (so they appear on his phone), and we **read his calendar to prevent double-booking** when offering slots. Two-way.

This means "request → confirm → notify + calendar" with no dependency on the client using Gmail, and real double-booking protection for the owner. The public availability calendar we already built becomes the "request a date" step.

---

## 9. Content Engine — how to NOT hand-build every site

**This is the core of v2.** Today, launching a business means you manually rewrite copy and place images (exactly the Oliver→Vancouver work we did by hand). That doesn't scale past a handful of clients. The fix: the site renders **entirely from data**, and we generate that data automatically.

**a) Everything is data, nothing is hardcoded.** No business-specific text or image lives in code. Each `business` row + child tables (`services`, `portfolio_items`, `testimonials`, `faqs`) fully drive the site. Re-skinning a tenant = editing rows, never code. (This is the natural extension of the `src/lib/site.ts` config we already built — it moves into the DB.)

**b) AI generates the first draft of all copy.** From a few inputs the trade gives at signup — business name, trade, years in business, city/area, a sentence on what they're known for — an AI pass writes the hero, about, the per-service blurbs, and the local SEO pages (the same artifacts we wrote by hand for Vancouver). You/they review and tweak; you never start from a blank page.

```
inputs (name, trade, years, area, "known for")
        │
        ▼
  trade template  ──▶  AI copy generation  ──▶  draft rows in DB  ──▶  one-screen review/edit  ──▶  live
 (services, FAQ,                                                         (approve or regenerate)
  tone, SEO targets)
```

**c) Photos come in by text — zero image work for you.** The trade texts job photos to their business number; inbound-SMS media lands straight in their `portfolio_items` (before/after) and gallery. No file handling, no FTP, no you-in-the-loop. This single feature removes most of your manual labor.

**d) Trade templates** ship the structure (default services, FAQs, emergency rules, SEO page set, tone) per trade type, so AI only fills in the specifics.

**Net effect:** onboarding a new business goes from *hours of your hand-editing* to *minutes of review* — which is what makes both the pricing and the business model work (§16).

> **Invoicing vs payments — the important distinction:** a **basic invoice the owner can build, edit, and email is in scope for v2**, because it's just a document + an email — no payment processing, no Stripe account, no PCI. What stays deferred is *online card processing*. See §9b.
>
> When you do want online payments later, the clean add is **Stripe Connect Express** (deposits pay out to the trade's bank, optional platform fee) — but nothing in v2 depends on it.

## 9b. Basic invoicing (in scope — no payment processing)

The owner wants to bill a finished job easily and email it out. We give them a simple, editable invoice — the kind a solo trade actually uses — without building a payment system.

- **Build from a job in one tap.** Prefills the customer name/email and job summary from the `lead`.
- **Editable line items, including hours.** Each line = description + qty *or* hours × rate → auto-totals. A "Labour — 6 hrs × $85" line and a "Materials — $120" line, add/remove/reorder freely.
- **BC taxes built in.** GST (5%) and optional PST (7%) toggles, or a custom rate; auto-calculated. Editable.
- **Send by email** (Resend) as a clean branded HTML invoice + a **PDF attachment**. Owner can also copy a link.
- **Status the owner controls:** Draft → Sent → **Paid** (they mark it paid themselves, since there's no processing).
- **Canada-friendly "how to pay" note:** show their **Interac e-Transfer** email and/or "cheque/cash on completion" right on the invoice — this is how most BC trades actually get paid, and it needs zero integration.
- **History:** all invoices listed per business, filter by Draft/Sent/Paid, re-send or duplicate.

This reuses the existing `invoices` table + `InvoiceForm` + create-invoice route — we just **drop the Stripe payment-link step** (make it optional/later) and add hours, tax toggles, PDF, and email-send. Easy for the owner, nothing to process.

---

## 10. AI layer

- **Per-trade prompts:** photo assessment + chat use the trade template's system prompt (a plumber's scope ≠ a painter's).
- **Reply drafting:** suggest a quote range / customer reply for one-tap owner approval.
- **Routing & cost:** go through **Vercel AI Gateway** (provider fallback, spend caps, observability) rather than a hardcoded provider; keep latest Claude models as default. Cap tokens per request; cache trade-template prompts.

---

## 11. Notifications

- **SMS:** Twilio, per-tenant number, templated.
- **Email:** Resend, per-tenant from-address (platform subdomain initially; custom domain later via verified sending domain).
- Both read destinations from the `businesses` row (the settings we already scoped) + per-event toggles.

---

## 12. Security & compliance (must-haves, not optional)

- **Tenant isolation:** Postgres RLS on every tenant table; service-role only in server code; never expose service key to client.
- **SMS law:** **A2P 10DLC** brand/campaign registration per tenant (US/CA carriers require it); honor STOP/HELP; capture consent. Plan onboarding around the approval delay (§7).
- **Privacy:** Canadian **PIPEDA** (customer PII, SMS content) — data retention policy, deletion on tenant offboard, privacy policy per site.
- **Payments:** PCI handled by Stripe (we never touch cards); Connect for payouts.
- **Abuse:** rate-limit public forms (Upstash, already in place) per-tenant; bot protection (Vercel BotID) on signup.
- **Auth:** phone OTP + email; staff invites scoped to one business.

---

## 13. Stack & infrastructure

- **Framework:** Next.js (App Router, this repo's version) on **Vercel** (Fluid Compute).
- **DB / Auth / Storage:** Supabase (Postgres + RLS, phone-OTP Auth, photo storage buckets per tenant).
- **Background work:** Vercel Queues (or a Supabase-backed worker) for provisioning + outbound SMS bursts; **Vercel Cron** for daily reminders/review requests/rebooking campaigns (already used).
- **Telephony:** Twilio (numbers, SMS, voice no-answer webhook, A2P).
- **Calendar:** **Google Calendar API** (per-owner OAuth, two-way sync + double-booking read) for the owner; **.ics generation** for universal client invites by email. (§8b)
- **Invoicing:** HTML + **PDF** invoice emailed via Resend — no payment processing. Online card payments deferred (Stripe Connect is the later add).
- **AI:** Vercel AI Gateway → Claude.
- **Maps/geo:** a geocoding provider for postal-code → service area.
- **Config:** tenant config lives in the DB, not env. Platform secrets in Vercel env (`vercel.ts`/dashboard).

---

## 14. Phasing — launch fast, layer power

**Phase 0 — Multi-tenant foundation** *(unblocks everything)*
- `businesses` + `members` + `business_id` on existing tables + RLS.
- Host→tenant middleware; subdomains; convert the current hardcoded site into "Tenant #1."

**Phase 1 — Self-serve onboarding**
- Phone-OTP signup, trade picker + presets, postal-code service area, instant subdomain, seeded content. Email works immediately.

**Phase 2 — Content engine** *(the labor-saver — §9)*
- Site renders fully from DB (services/portfolio/testimonials/FAQs as rows); AI copy generation from signup inputs; one-screen review/edit.

**Phase 3 — Phone-first ops + invoicing**
- Inbound SMS routing, speed-to-lead alert text, **photo-by-text → portfolio**, booking + reminder/update texts, daily summary text, message log. *(Reply-by-text quoting can come here too.)*
- **Basic invoicing** (§9b): build from a job, edit line items + hours, GST/PST, email PDF, mark Paid. No payment dependency.

**Phase 4 — Provisioning automation & A2P**
- Automated Twilio number purchase + 10DLC registration; background provisioning jobs that text the owner when ready.

**Phase 5 — Growth/retention & custom domains**
- Rebooking/seasonal campaigns, customer list, review autopilot polish, custom-domain upgrade, staff seats.

*(Payments — Stripe Connect — slot in as a later phase only if/when you want them.)*

Each phase is shippable; a trade gets real value from Phase 2 onward.

---

## 15. Open decisions (still need your input)

Resolved: payments deferred ✓ · email-now/texts-later ✓ · Canada-first ✓ · upfront fee ✓ (see §16) · **content model = self-serve** ✓ (trade reviews the AI draft themselves; optional "I'll polish it" paid upgrade).

Still open:
1. **Launch trades:** which 3–4 templates first? (Handyman, Plumber, Electrician, Landscaper, Painter, Roofer…)
2. **Custom domains at launch or later?** (Subdomains only is simplest for MVP.)
3. **Brand:** platform name/domain (`tradesite.com` is a placeholder).

---

## 16. Pricing — my recommendation

You said "a fee up front" and flagged the setup labor. Here's my honest take:

**Charge both a one-time setup fee *and* a monthly — not upfront-only.** A pure one-time fee is a trap: your costs (hosting, SMS, phone number, AI) **recur every month**, so a one-time payment slowly loses you money on every active client. A small recurring fee is what makes this a real business instead of a series of one-off projects.

Suggested shape (Canada, adjust to taste):
- **Setup fee: ~$250–500 one-time** — covers the launch (your review of AI-generated content + getting them live). This is where the §9 content engine pays off: the more automated it is, the less this fee needs to cover, and the more it's pure margin.
- **Monthly: ~$49–99/mo** — covers hosting, the business phone number, SMS, and the ongoing lead-gen value. Frame it to the trade as "one extra job a month more than pays for it" — which is true.

**The strategic point:** your margin is a direct function of how little manual work each client takes. So **invest in the content engine (§9) first** — every hour of automation there turns the setup fee into profit and lets you onboard 10× the clients without 10× the work. Pricing and the content engine are the same lever.

> Billing itself stays **manual/external for v2** (you invoice them directly). No in-app subscription billing to build yet.

---

## 17. Wireframes (low-fi, for review)

**Onboarding — 3 short steps (target: under 2 minutes)**
```
STEP 1 of 3 ───────────────────────────────
  Get your site
  Mobile  [ 604 ___ ____ ]   Email [ ________ ]
  → we text you a 6-digit code to verify
                                   [ Continue ]

STEP 2 of 3 ───────────────────────────────
  Your trade   ( • Handyman )( Plumber )( Electrician )...
  Business name [ ____________________ ]
  Service area  postal code [ V5K 0A1 ]   (we draw your map)
                                   [ Continue ]

STEP 3 of 3 ───────────────────────────────
  What are you known for? (one or two lines — we write the rest)
  [ 40 years, decks & fences, never miss a callback...      ]
                                   [ Build my site → ]

DONE ──────────────────────────────────────
  🎉 joes-handyman.tradesite.com is LIVE
  We'll text you when your business number + texting are ready.
  [ See my site ]   [ Edit my content ]
```

**Operator console — home (plain language, phone-friendly)**
```
┌ JOES HANDYMAN ───────────── [Site] [Settings] [Sign out] ┐
│  Today:  2 jobs booked   ·   3 new leads                  │
│                                                           │
│  NEW LEADS                                                │
│   • Jane D — "deck boards rotting"   Surrey  · 2 photos   │
│       requested: Thu Jul 9 (preferred)                    │
│       [ Text quote ]  [ Confirm date ▾ ]  [ Mark done ]   │
│   • Mike T — "fence leaning"         Burnaby · 1 photo    │
│                                                           │
│  UPCOMING (confirmed)                                     │
│   • Thu 2:00pm — Jane D — deck look                       │
└───────────────────────────────────────────────────────────┘

  Tapping [Confirm date] → pick time → texts Jane + owner,
  drops an invite on both phones (owner: Google Cal · client: .ics).
```

**Content editor — one screen, AI-drafted, editable**
```
┌ YOUR SITE CONTENT ───────────────────────────────────────┐
│  Headline   [ 40 Years of Craft. One Call Away.    ] (AI) │
│  About      [ ....................................  ] (AI) │
│  Services   [+ Deck repair][+ Fences][+ Carpentry] ...    │
│  Photos     text them to (604) 555-0199  ▸ 6 added        │
│             [ regenerate copy ]        [ Save & publish ] │
└───────────────────────────────────────────────────────────┘
```

**Phone-first (what the trade actually sees on their phone)**
```
SMS → owner:  "🔔 New lead: Jane D, Surrey — 'deck boards
               rotting, ~200 sqft'. Photos attached.
               Reply with a price to send a quote."
owner → SMS:  "$650, can come Thursday"
SMS → owner:  "✅ Sent to Jane + offered Thursday 2pm."

owner texts a photo of finished deck →
SMS → owner:  "📷 Added to your portfolio."
```

---

## 18. Database schema (v2 sketch — no payment tables)

```sql
-- TENANT ROOT
create table businesses (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz default now(),
  name text not null,
  trade_type text not null,                 -- handyman | plumber | ...
  slug text unique not null,                -- joes-handyman → subdomain
  custom_domain text unique,                -- later upgrade
  city text, service_area_postal text,
  service_area_geojson jsonb,               -- drawn from postal code
  timezone text default 'America/Vancouver',
  -- brand
  logo_url text, color_primary text,
  -- notifications (the settings we scoped, folded in)
  notify_phone text, notify_email text,
  sms_on_new_lead boolean default true,
  email_on_new_lead boolean default true,
  -- telephony / provisioning
  twilio_number text, twilio_status text default 'pending',
  status text default 'active'             -- active | paused
);

create table members (                      -- who can manage a business
  business_id uuid references businesses(id) on delete cascade,
  user_id uuid references auth.users(id),
  role text default 'owner',
  primary key (business_id, user_id)
);

-- CONTENT (drives the public site — §9)
create table services (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  title text not null, blurb text, icon text, sort_order int default 0
);
create table faqs (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  question text not null, answer text not null, sort_order int default 0
);
create table testimonials (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  quote text not null, author text, location text, service text
);
-- portfolio_items / blog_articles: existing tables + add business_id

-- LEADS / JOBS / BOOKINGS
create table leads (                         -- was quote_requests, now tenant-scoped
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  created_at timestamptz default now(),
  customer_name text not null, customer_phone text, customer_email text,
  job_description text, photo_urls text[],
  is_urgent boolean default false,
  status text default 'new',                 -- new | quoted | booked | done | lost
  ai_scope text, ai_materials text, ai_concerns text,
  ai_labour text, ai_next_step text, owner_notes text
);
create table appointments (                  -- + business_id, FK leads
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  lead_id uuid references leads(id),
  customer_name text, customer_phone text, customer_email text,
  requested_date date,                       -- client's soft pick from the site ("for show")
  appointment_at timestamptz,                -- null until the OWNER confirms a real time
  status text default 'requested',           -- requested | booked | done | cancelled
  gcal_event_id text,                        -- owner's Google Calendar event (two-way sync)
  reminder_sent boolean default false,
  review_request_sent boolean default false
);
create table customers (                     -- for rebooking/retention
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  name text, phone text, email text, tags text[], last_job_at timestamptz
);

create table invoices (                      -- basic, editable, emailable (no card processing)
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  created_at timestamptz default now(),
  lead_id uuid references leads(id),
  customer_name text not null, customer_email text,
  line_items jsonb not null,                 -- [{description, qty|hours, unit_price|rate, kind:'item'|'labour'}]
  gst_cents int default 0, pst_cents int default 0,
  subtotal_cents int not null, total_cents int not null,
  pay_instructions text,                     -- e.g. "Interac e-Transfer to joe@email.com"
  status text default 'draft',               -- draft | sent | paid
  sent_at timestamptz, paid_at timestamptz,
  pdf_url text
  -- (optional later) stripe_payment_link_url text
);

-- PHONE-FIRST LOG (inbound/outbound SMS, reply-by-text state)
create table messages (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  created_at timestamptz default now(),
  lead_id uuid references leads(id),
  direction text not null,                   -- in | out
  body text, media_urls text[], twilio_sid text, intent text
);

-- Every tenant table: enable RLS, policy = member-of-business.
-- alter table <t> enable row level security;
-- create policy tenant_isolation on <t> using (
--   business_id in (select business_id from members where user_id = auth.uid())
-- );
```

> Migration path from today's single-site schema: add `business_id` to existing tables, backfill with Tenant #1's id, then add the new tables. The `quote_requests`→`leads` rename + status simplification (`new/quoted/booked/done/lost`) is the plain-language model from §14's relabel work, now baked into the schema.

---

## 19. Toolset — every tool a tradesperson needs for "easy use"

Organized by the trade's actual day. **Status:** ✅ already built · 🟡 designed/partial · 🆕 new. **Priority:** ⭐ must-have for launch · ➕ should-have · 🔭 later.

### Get found
- ✅⭐ Marketing site with local SEO pages (per service + per city) — drives Google traffic.
- 🆕➕ **Review display** — pull their Google rating/reviews onto the site automatically (trust = more calls).
- 🟡➕ Service-area checker — "Do you cover my postal code?" instant yes/no.
- 🆕🔭 Social auto-post — push a new before/after to Facebook/Instagram in one tap.

### Capture leads
- ✅⭐ Quote form with photo upload.
- ✅⭐ AI photo assessment (internal — pre-scopes the job).
- ✅⭐ Click-to-call / click-to-text buttons everywhere.
- 🆕➕ **Missed-call text-back** — auto-text when they can't pick up (trades miss calls constantly).
- 🟡➕ Lead-source tag — where each lead came from (so they know what's working).

### Communicate (the core of "easy use")
- 🆕⭐ **Two-way SMS inbox** — text threads with each customer, readable/replyable from phone *or* dashboard. The single most-used screen.
- 🆕⭐ **Instant new-lead alert text** (with the AI scope inlined).
- 🆕➕ **Reply-by-text quoting** — owner texts a price → customer gets the quote.
- 🆕➕ **Daily summary text** — "You have 2 jobs tomorrow: 9am Jane (deck), 1pm Mike (fence)."
- 🆕➕ Quick-reply templates / AI-drafted replies — one-tap responses.
- ✅➕ On-site AI chat assistant (answers FAQs, captures the lead).

### Book & schedule (owner-confirmed — §8b)
- ✅⭐ Availability calendar (built) — client picks a **preferred date (a soft request, "for show")**.
- 🆕⭐ **Owner confirm-in-calendar** — owner taps the real date → that's the booking → auto-SMS to client + owner + calendar invite to both phones.
- 🆕⭐ **Owner Google Calendar (connect once)** — confirmed jobs sync to his phone; we read it to **prevent double-booking**.
- 🆕⭐ **Universal .ics invite for the client** — adds to any phone calendar (Gmail/Apple/Outlook); client sets up nothing.
- ✅⭐ Automated appointment reminder texts.
- 🆕➕ "Today's run" view — the day's jobs in order, with addresses/click-to-navigate.

### Review jobs & customers
- 🟡⭐ Jobs board — New / Booked / Done (plain language).
- ✅➕ Job detail — photos, notes, AI scope, status.
- 🆕➕ **Customer list (CRM-lite)** — history, tags, notes per customer.
- 🆕⭐ **Basic invoicing** — build from a job, editable line items **+ hours × rate**, GST/PST, email as branded PDF, mark Paid, Interac e-Transfer "how to pay" note. No card processing. (§9b)
- 🆕➕ Written **estimate/quote sender** — same builder, sent as a quote before the job.

### Get reviews & grow (the flywheel)
- ✅⭐ **Google review autopilot** — auto-text after a finished job (built).
- 🆕➕ **Rebooking / seasonal campaigns** — bulk text past customers ("booking spring deck work now").
- 🆕🔭 Referral asks — "know someone who needs us?" after a 5-star.

### Manage / platform ease
- 🆕⭐ **Installable mobile app feel (PWA)** — "Add to Home Screen," works like a real app, push-style alerts. No app-store hassle.
- 🆕➕ Lite analytics — leads this month, jobs booked, response time, top lead source.
- 🟡⭐ Settings (phone/email + notification toggles).
- 🆕🔭 Staff seats — add a helper who sees jobs/messages.

### My pick: the must-build "easy-use" tools beyond what exists
If we build only five new tools, build these — they're what makes a non-technical trade *love* it:
1. **Two-way SMS inbox** (read/reply from the phone).
2. **Customer self-booking + Google Calendar sync** (kills phone tag and double-bookings).
3. **Missed-call text-back** (recovers lost leads automatically).
4. **Daily summary + reminder texts** (their whole day, by text).
5. **PWA install** (feels like a real app, not a website).
6. **Basic invoicing** (§9b) — owner-requested: editable line items + hours, email a PDF, mark paid. No card processing.

Google review send-out, jobs board, and lead capture are already in place — they just move into the multi-tenant frame.
