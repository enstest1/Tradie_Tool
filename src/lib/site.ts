// ============================================================
// Central site / brand configuration
// ------------------------------------------------------------
// Single source of truth for everything location- and brand-specific.
// To re-skin this template for a different operator or region, edit the
// values here (and the matching NEXT_PUBLIC_BUSINESS_* vars in .env.local).
// Structured data that isn't worth an env var (service areas, map markers,
// SEO landing-page slugs) lives here so the rest of the app stays generic.
// ============================================================

export type ServiceArea = {
  name: string;
  /** [lat, lng] for the service-area map marker */
  coords: [number, number];
  /** true for the home-base / primary market */
  primary?: boolean;
};

export const site = {
  /** Display name — mirrors NEXT_PUBLIC_BUSINESS_NAME */
  name: process.env.NEXT_PUBLIC_BUSINESS_NAME ?? 'BC Handyman Services',
  /** Phone — mirrors NEXT_PUBLIC_BUSINESS_PHONE */
  phone: process.env.NEXT_PUBLIC_BUSINESS_PHONE ?? '604-322-5009',
  /** Home-base city label — mirrors NEXT_PUBLIC_BUSINESS_LOCATION */
  location: process.env.NEXT_PUBLIC_BUSINESS_LOCATION ?? 'Vancouver, BC',

  /** Short region name used in headings and microcopy */
  region: 'Metro Vancouver',
  /** Long-form region phrase for body copy and meta descriptions */
  regionLong: 'Vancouver, Burnaby, Surrey and the surrounding Lower Mainland',

  tagline: '40 years of craft. One call away.',
  yearsExperience: 40,
  responseWindow: '2–4 hours',

  /** Trade identity — used to build the AI prompts (photo assessment + chat) */
  trade: {
    /** e.g. 'handyman service', 'plumbing company' */
    noun: 'handyman service',
    /** who runs it, for the chat assistant's intro */
    craftsmanLine: 'a master craftsman with 40+ years of experience',
    /** who the vision model is assisting, for photo assessments */
    assessorLine: 'a professional handyman with 40+ years of carpentry and trades experience',
  },

  /** Service list fed to the AI chat assistant (one line each) */
  servicesOffered: [
    'Deck repair and replacement (boards, rebuilds, staining, sealing)',
    'Fence installation and repair (wood, vinyl, chain-link, posts, gates)',
    'Cabinetry and carpentry (built-ins, kitchen upgrades, trim, shelving)',
    'Furniture assembly (IKEA, flat-pack, custom)',
    'Light plumbing (faucets, fixtures, shut-offs — NOT major re-pipes)',
    'Light electrical (outlets, fixtures, switches — NOT panel work)',
    'General handyman (doors, drywall patches, caulking, weatherstripping)',
  ],
  servicesNotOffered: 'Major plumbing, major electrical, roofing, HVAC',
  notServing: 'Vancouver Island, the BC Interior, or anywhere outside the Lower Mainland',

  /** Currency for invoices/payments (display code + Stripe lowercase code) */
  currency: { code: 'CAD', stripe: 'cad' },
  /** Brand color used in transactional email buttons */
  brandColor: '#2C3E2D',

  /** "How it works" — 3 steps shown on the home page to kill friction */
  howItWorks: [
    {
      title: 'Send photos',
      body: 'Snap a few pictures of the job and upload them with a short description. Takes 2 minutes, no account needed.',
    },
    {
      title: 'Get your estimate',
      body: 'We review the photos and get back to you the same day with a clear scope and honest pricing — no site-visit fee, no pressure.',
    },
    {
      title: 'Book it & done',
      body: 'Pick a date that works. You get a confirmation and a reminder text — we show up on time and leave the site clean.',
    },
  ],

  /** Risk-reversal promises — shown as a guarantee strip before the main CTA */
  guarantees: [
    {
      title: 'No-surprise pricing',
      body: 'The price we quote is the price you pay. Anything unexpected gets discussed before the work, never after.',
    },
    {
      title: 'Workmanship guaranteed',
      body: "If something we built or fixed doesn't hold up, we come back and make it right.",
    },
    {
      title: 'We show up',
      body: 'Confirmed date, reminder text the day before, and we arrive when we said we would.',
    },
    {
      title: 'Licensed & insured',
      body: 'Fully insured for work on your property, so you never carry the risk.',
    },
  ],

  /** FAQ — objection handling on the home page + FAQPage structured data */
  faqs: [
    {
      q: 'How much do you charge?',
      a: 'Most work is priced per job, not per hour, so you know the full cost before we start. Send photos through the quote form and you’ll get an honest estimate the same day — free, with no obligation.',
    },
    {
      q: 'Do you charge for quotes or site visits?',
      a: 'No. Photo estimates are free, and if a job needs an in-person look before pricing, that visit is free too within our service area.',
    },
    {
      q: 'How soon can you come out?',
      a: 'Typical response is 2–4 hours, and most jobs are booked within a couple of weeks. Urgent problem? Use the emergency form and we aim to call back within the hour.',
    },
    {
      q: 'Are you licensed and insured?',
      a: 'Yes — fully licensed and insured for residential work across the Lower Mainland.',
    },
    {
      q: 'How do I pay?',
      a: 'Whatever is easiest for you: Interac e-Transfer, cash, cheque, or a secure online payment link. You get a written invoice either way, and nothing is due until the work is done to your satisfaction.',
    },
    {
      q: 'What jobs do you NOT take?',
      a: 'Major plumbing re-pipes, electrical panel work, roofing, and HVAC — those need dedicated specialists. For everything from decks and fences to doors, drywall, and cabinetry, you’re in the right place.',
    },
  ],

  /** Invoice defaults (BC): GST 5%, PST 7%, and the "how to pay" note */
  invoiceDefaults: {
    gstPct: 5,
    pstPct: 7,
    payInstructions:
      'Pay by Interac e-Transfer, cash, or cheque on completion. Questions? Call ' +
      (process.env.NEXT_PUBLIC_BUSINESS_PHONE ?? '604-322-5009') +
      '.',
  },

  /** Service-area map: centred on Metro Vancouver */
  map: {
    center: [49.18, -122.95] as [number, number],
    zoom: 10,
  },

  /** Cities shown as map markers + in "areas served" copy */
  areas: [
    { name: 'Vancouver', coords: [49.2827, -123.1207], primary: true },
    { name: 'Burnaby', coords: [49.2488, -122.9805] },
    { name: 'Surrey', coords: [49.1913, -122.849] },
    { name: 'Richmond', coords: [49.1666, -123.1336] },
    { name: 'Coquitlam', coords: [49.2838, -122.7932] },
    { name: 'North Vancouver', coords: [49.32, -123.0724] },
    { name: 'New Westminster', coords: [49.2057, -122.911] },
    { name: 'Delta', coords: [49.0847, -123.0587] },
    { name: 'Langley', coords: [49.1044, -122.6603] },
  ] satisfies ServiceArea[],
} as const;

/** Comma-joined list of served cities for inline copy. */
export const areasServedText = site.areas.map((a) => a.name).join(', ');
