# TradeSite — Sales Tactics & Pricing Playbook

> Internal doc. Use this for sales calls, outreach, and pricing decisions.
> Product today: single-tenant trades website + admin panel (Vancouver handyman demo).
> Roadmap: multi-tenant SaaS — see `docs/SAAS_ARCHITECTURE.md`.

---

## 1. What we're selling (one sentence)

**A professional website that captures leads, texts you when jobs come in, books appointments, and asks for Google reviews — for less than one hour of your labour rate per month.**

---

## 2. Who it's for

- Solo handymen, small trade crews (1–3 people)
- Already running — have a name, phone, and jobs; need more leads and less admin
- Canada-first (Vancouver / BC / Lower Mainland positioning today)
- Not for: large field-service ops (Jobber/ServiceTitan territory), greenfield startups with no trade experience

---

## 3. Core value props (lead with outcomes, not features)

| They care about | We say |
|---|---|
| More jobs | Local SEO pages + pro site = found on Google |
| Less phone tag | Instant text when a lead comes in, with AI scope inline |
| Look legit | Portfolio, reviews, before/after, 40-year craft story |
| Save time | AI reads customer photos so you know the job before you call back |
| Get paid | Invoices with line items, hours, GST/PST, Stripe or Interac |
| Reviews | Auto-text customers after jobs to leave a Google review |

**Frame every price conversation:** *"One extra small job per month pays for this."*
- $400 fence repair → covers a year at $99/mo
- Half-day handyman call → covers 3+ months

---

## 4. Pricing structure (recommended)

### Phase 1 — Now (manual onboarding, high-touch)

| Item | Price | Notes |
|---|---|---|
| **Launch fee** | **$399** one-time | Site config, branding, going live, training |
| **Monthly** | **$99/mo** | Site, leads, SMS, admin, AI, hosting |
| **Alternative** | $99/mo × 3-month minimum | If they resist setup fee ($297 commitment) |

**Default offer:** **$399 setup + $99/mo**

### Phase 2 — Self-serve SaaS (when onboarding is automated)

| Tier | Price | Best for |
|---|---|---|
| **Starter** | $69/mo | Solo, side hustle, light SMS |
| **Pro** ⭐ | $99/mo | Active 1–2 person crew (default sell) |
| **Growth** | $149/mo | Busy shop, calendar sync, SMS inbox |

### Annual billing (offer from day one)

| Plan | Monthly | Annual |
|---|---|---|
| Pro | $99/mo | **$990/yr** (~2 months free) |
| Growth | $149/mo | **$1,490/yr** |

### Add-ons

| Add-on | Price |
|---|---|
| Extra SMS bundle (500+) | +$15–25/mo |
| Custom domain setup | +$99 one-time |
| Copy polish ("we write it") | +$199–399 one-time |
| Extra city SEO pages | +$29/mo or $99 one-time |
| Priority phone/text support | +$29/mo |

### What's included in base ($99/mo)

- Marketing site + local SEO pages
- Quote form + photo upload + AI assessment + price range draft
- Emergency alerts (email + SMS)
- Appointment booking + `.ics` calendar invite to customer
- SMS reminders + review requests (cap ~200–300 SMS/mo)
- Admin dashboard
- Basic invoicing (line items, hours, GST/PST, Stripe or Interac)
- On-site AI chat assistant
- Hosting + updates

---

## 5. Pitch scripts

### 30-second elevator

> "We build trades businesses a website that actually works — captures leads with photos, texts you instantly when someone requests a quote, books appointments, and automatically asks for Google reviews after every job. It's $99 a month. One extra job pays for the year."

### 2-minute sales call

> "Most trades guys either have no website, or a Wix page that never brings in jobs. We give you a real site built for trades — SEO pages for your city and services, a quote form where customers upload photos, and AI that scopes the job before you even call them back.
>
> When a lead comes in, you get a text immediately with what they need. You manage everything from a simple dashboard on your phone — quotes, bookings, invoices.
>
> After a job, we automatically text the customer asking for a Google review. That's huge for local search.
>
> Setup is $399, you're live in about a week, and it's $99 a month after that. Less than one hour of your rate. Want me to show you the demo site?"

### Cold text / DM (trades Facebook groups, local)

> "Hey — do you get most of your work from referrals/word of mouth? We help trades guys in [city] get found on Google with a site that texts you when leads come in. $99/mo, one job pays for it. Happy to show you a 5-min demo if you're curious."

### Follow-up after demo

> "Based on what you told me — [deck work / fence repair / general handyman] in [area] — the SEO pages alone would target people searching '[service] [city]' every day. The instant text alert means you beat the other guys to the callback. Want to go live next week?"

---

## 6. Tier positioning (one-liners)

| Tier | One-liner |
|---|---|
| **Starter ($69)** | "Professional website that captures leads while you're on a job." |
| **Pro ($99)** | "Website + instant lead texts + booking + automatic review requests." |
| **Growth ($149)** | "Run scheduling and customer texts from your phone — less phone tag." |

---

## 7. Competitive positioning

| vs. | We win because |
|---|---|
| **Wix / Squarespace ($15–40/mo)** | No lead SMS, no AI photo scope, no review autopilot, no trade-specific SEO |
| **Jobber / Housecall Pro ($150–300+/mo)** | Simpler, cheaper, built for solo/small crews — not dispatch software |
| **Agency custom site ($2k–5k + $100/mo)** | Same outcome, fraction of the cost, trades-specific out of the box |
| **Thumbtack / Angi** | You own the lead — no per-lead fees, builds YOUR brand and reviews |

---

## 8. Objection handling

| Objection | Response |
|---|---|
| "I get enough work from referrals" | "This protects you when referrals slow down — and the review autopilot makes referrals easier because your Google rating keeps climbing." |
| "I don't need a website" | "It's not just a website — it texts you when someone wants a quote. You can run the whole thing from your phone." |
| "$99 is too much" | "What's one hour of your rate? One missed lead because you didn't call back fast enough costs more than a year of this." |
| "I already have a website" | "Does it text you when leads come in? Does it scope jobs from photos? Does it auto-ask for reviews? That's the difference." |
| "I'm not tech-savvy" | "You don't touch the tech. We set it up. You get texts and use a simple dashboard — or just reply from your phone." |
| "What about the setup fee?" | "That covers us building your site, your SEO pages, and your city — you're live and taking leads, not DIY-ing a template." |

---

## 9. What NOT to do

1. **Subscription only, no launch fee** — while setup is manual, you lose money per client
2. **$29/mo** — reads cheap; attracts tire-kickers, not serious trades
3. **Unlimited SMS** — one heavy user can burn $50+ in Twilio; cap and charge overage
4. **Free trial with full SMS** — abuse risk; trial with email-only or card on file first
5. **Sell as "software"** — sell jobs, time saved, and Google reviews
6. **Oversell Google Calendar sync** — not built yet; booking + `.ics` invite IS built

---

## 10. Go-to-market phases

### Phase 1 — Now (5–10 paying clients)
- Price: **$399 + $99/mo**
- Channel: personal network, local trades Facebook groups, door-knock supply houses
- Goal: prove ROI with real lead numbers and testimonials

### Phase 2 — Self-serve (10–50 clients)
- Price: **$99/mo Pro** default; optional $99–199 setup
- Channel: trade-specific landing pages, Google Ads ("handyman website Vancouver")
- Goal: reduce your per-client setup time with AI content engine

### Phase 3 — Scale (50+ clients)
- Tiers: Starter / Pro / Growth
- Channel: partner referrals (10–20% rev share to accountants, suppliers)
- Annual plans, case studies, review display on marketing site

---

## 11. Demo flow (5-minute walkthrough)

1. **Homepage** — trust, services, testimonials, map, CTAs
2. **/quote** — submit a fake quote with a photo → show owner would get text + email
3. **/emergency** — urgent form → instant owner alert
4. **/admin** — dashboard, quote with AI assessment + price range, appointments, invoices
5. **Close** — "This could be live for your business next week. $399 setup, $99/mo."

---

## 12. Internal cost awareness (margin guardrails)

Rough per-customer monthly cost: **$15–35** (hosting, Supabase, Twilio, email, AI).

| Price | Margin | Notes |
|---|---|---|
| $49/mo | Thin / negative with heavy SMS | Avoid as default |
| $69/mo | OK for light users | Starter tier only |
| $99/mo | Healthy | Default target |
| $149/mo | Strong | Growth tier with more features |

---

## 13. Success metrics to track per client

- Leads per month (quote + emergency forms)
- Average response time (lead → owner callback)
- Google reviews gained per quarter
- Invoices sent / paid
- Churn reason (if they cancel)

Use these for case studies: *"Joe got 12 leads in month 1 and 3 new Google reviews."*

---

*Last updated: July 2026*
