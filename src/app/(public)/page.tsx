import Link from 'next/link';
import { Hammer, Wrench, Sparkles, Wrench as Tool, Droplets, Zap } from 'lucide-react';
import { createServiceClient } from '@/lib/supabase/server';
import SiteNav from '@/components/SiteNav';
import SiteFooter from '@/components/SiteFooter';
import TrustBar from '@/components/TrustBar';
import TestimonialCard from '@/components/TestimonialCard';
import ExperienceTimeline from '@/components/ExperienceTimeline';
import BeforeAfterSlider from '@/components/BeforeAfterSlider';
import ServiceAreaMapClient from '@/components/ServiceAreaMapClient';
import HowItWorks from '@/components/HowItWorks';
import GuaranteeStrip from '@/components/GuaranteeStrip';
import FaqSection from '@/components/FaqSection';
import { site } from '@/lib/site';
import type { PortfolioItem } from '@/types';

const SERVICES = [
  {
    Icon: Hammer,
    title: 'Deck Replacement',
    body: 'Rebuilds, board replacement, sealing and staining — built to last decades.',
    href: '/deck-repair-vancouver',
  },
  {
    Icon: Wrench,
    title: 'Fence Installation',
    body: 'New fences, post replacement, gate repair — wood, vinyl, and chain-link.',
    href: '/fence-repair-vancouver',
  },
  {
    Icon: Sparkles,
    title: 'Cabinetry & Carpentry',
    body: 'Built-ins, trim, shelving, kitchen upgrades — finish-carpenter quality.',
    href: '/carpentry-vancouver',
  },
  {
    Icon: Tool,
    title: 'Furniture Assembly',
    body: 'IKEA, flat-pack, custom — assembled correctly the first time.',
    href: '/furniture-assembly-vancouver',
  },
  {
    Icon: Droplets,
    title: 'Light Plumbing',
    body: 'Faucets, fixtures, shut-offs, leak fixes — not major re-pipes.',
    href: '/handyman-vancouver-bc',
  },
  {
    Icon: Zap,
    title: 'Light Electrical',
    body: 'Outlets, switches, fixture swaps — not panel work.',
    href: '/handyman-vancouver-bc',
  },
];

const TESTIMONIALS = [
  {
    quote:
      "Hired him to rebuild our back deck. He showed up exactly when he said he would, both days. The craftsmanship is beautiful — neighbours have already asked who did it. Highly recommend to anyone in Vancouver.",
    author: 'Sandra K.',
    location: 'Vancouver, BC',
    service: 'Deck Replacement',
  },
  {
    quote:
      "Our fence was leaning badly after the wind storm. He came out the next day, replaced three posts and reinforced the panels. Two winters later and it hasn't moved. Fair price, no surprises.",
    author: 'Mike T.',
    location: 'Burnaby, BC',
    service: 'Fence Repair',
  },
  {
    quote:
      "We had a door that wouldn't close and a leaky kitchen faucet. He fixed both in one visit, explained what he was doing, and charged exactly what he quoted. Refreshing to find someone honest.",
    author: 'Linda H.',
    location: 'Surrey, BC',
    service: 'General Handyman',
  },
];

async function getTopPortfolio(): Promise<PortfolioItem[]> {
  try {
    const supabase = createServiceClient();
    const { data } = await supabase
      .from('portfolio_items')
      .select('*')
      .order('sort_order', { ascending: true })
      .limit(3);
    return (data as PortfolioItem[]) ?? [];
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const portfolio = await getTopPortfolio();

  return (
    <>
      <SiteNav />

      {/* HERO */}
      <section
        style={{
          background: 'var(--color-forest)',
          color: 'white',
          padding: 'var(--hero-padding)',
          minHeight: '85vh',
          display: 'flex',
          alignItems: 'center',
        }}
      >
        <div
          style={{
            maxWidth: 700,
            margin: '0',
            paddingLeft: 'clamp(0px, 5vw, 4rem)',
            width: '100%',
          }}
        >
          <TrustBar variant="dark" reviewCount={0} />
          <div className="eyebrow on-dark" style={{ marginTop: '1.5rem', marginBottom: 0 }}>
            Licensed &amp; Insured · {site.region}
          </div>
          <h1
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(2.5rem, 5vw, 3.5rem)',
              fontWeight: 700,
              color: 'white',
              marginTop: '0.5rem',
              marginBottom: '1rem',
              lineHeight: 1.1,
            }}
          >
            40 Years of Craft.
            <br />
            One Call Away.
          </h1>
          <p
            style={{
              fontSize: '1.1rem',
              color: 'var(--color-stone)',
              maxWidth: 540,
              marginBottom: '1.75rem',
              lineHeight: 1.55,
            }}
          >
            Professional handyman services across Vancouver, Burnaby, Surrey and the Lower
            Mainland — decks, fences, cabinetry, plumbing, electrical, and more.
          </p>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <Link href="/quote" className="btn-primary">
              Get a Free Quote →
            </Link>
            <Link href="/portfolio" className="btn-secondary">
              View Our Work
            </Link>
          </div>
          <p
            className="mono"
            style={{
              color: 'rgba(255,255,255,0.6)',
              fontSize: '0.78rem',
              marginTop: '1.1rem',
            }}
          >
            No obligation · Same-day response · 40+ years experience
          </p>
        </div>
      </section>

      {/* SERVICES GRID */}
      <section className="section">
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div className="eyebrow" style={{ display: 'block', textAlign: 'center' }}>
            Our Services
          </div>
          <h2
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '2rem',
              color: 'var(--color-forest)',
              textAlign: 'center',
              marginBottom: '2.5rem',
            }}
          >
            What We Do
          </h2>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '1.25rem',
            }}
          >
            {SERVICES.map(({ Icon, title, body, href }) => (
              <Link
                key={title}
                href={href}
                className="service-card"
                style={{
                  background: 'white',
                  border: '1px solid var(--color-border)',
                  borderLeft: '4px solid transparent',
                  borderRadius: '10px',
                  padding: '1.5rem',
                  textDecoration: 'none',
                  color: 'var(--color-bark)',
                  transition: 'border-color 0.2s, transform 0.15s',
                  display: 'block',
                }}
              >
                <Icon size={28} color="var(--color-cedar)" />
                <h3
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: '1.2rem',
                    color: 'var(--color-forest)',
                    margin: '0.5rem 0',
                  }}
                >
                  {title}
                </h3>
                <p style={{ margin: 0, fontSize: '0.92rem', color: 'var(--color-muted)', lineHeight: 1.55 }}>
                  {body}
                </p>
              </Link>
            ))}
          </div>
          <style>{`.service-card:hover { border-left-color: var(--color-cedar) !important; transform: translateY(-2px); }`}</style>
        </div>
      </section>

      {/* HOW IT WORKS — kill friction right after services */}
      <HowItWorks />

      {/* EXPERIENCE TIMELINE */}
      <section className="section-alt">
        <div style={{ maxWidth: 900, margin: '0 auto' }}>
          <h2
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '2rem',
              color: 'var(--color-forest)',
              textAlign: 'center',
              marginBottom: '2.5rem',
            }}
          >
            <span
              className="eyebrow"
              style={{ display: 'block', textAlign: 'center', fontSize: '0.72rem' }}
            >
              Four Decades In
            </span>
            A Career Built on Craft
          </h2>
          <ExperienceTimeline />
        </div>
      </section>

      {/* PORTFOLIO TEASER */}
      <section className="section">
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <h2
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '2rem',
              color: 'var(--color-forest)',
              textAlign: 'center',
              marginBottom: '0.5rem',
            }}
          >
            Recent Work
          </h2>
          <p
            style={{
              textAlign: 'center',
              color: 'var(--color-muted)',
              marginBottom: '2rem',
            }}
          >
            Every job finished to the standard of a master craftsman.
          </p>
          {portfolio.length === 0 ? (
            <p
              style={{
                textAlign: 'center',
                color: 'var(--color-muted)',
                fontStyle: 'italic',
              }}
            >
              Portfolio coming soon — check back after our first completed jobs.
            </p>
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                gap: '1.5rem',
              }}
            >
              {portfolio.map((p) => (
                <div key={p.id}>
                  <BeforeAfterSlider beforeUrl={p.before_photo_url} afterUrl={p.after_photo_url} title={p.title} />
                  <div style={{ marginTop: '0.6rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', color: 'var(--color-forest)', margin: 0 }}>
                        {p.title}
                      </h3>
                      <span
                        style={{
                          background: 'var(--color-sky)',
                          color: 'var(--color-forest)',
                          padding: '0.15rem 0.6rem',
                          borderRadius: '999px',
                          fontSize: '0.7rem',
                          fontWeight: 600,
                        }}
                      >
                        {p.category}
                      </span>
                    </div>
                    {p.time_required && (
                      <p style={{ fontSize: '0.78rem', color: 'var(--color-muted)', margin: '0.25rem 0 0' }}>
                        ⏱ {p.time_required}
                      </p>
                    )}
                    {(p.challenge || p.solution || p.result) && (
                      <p style={{ fontSize: '0.85rem', color: 'var(--color-bark)', marginTop: '0.4rem', lineHeight: 1.45 }}>
                        {p.result ?? p.solution ?? p.challenge}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
          <div style={{ textAlign: 'center', marginTop: '2rem' }}>
            <Link
              href="/portfolio"
              style={{ color: 'var(--color-cedar)', fontWeight: 600, textDecoration: 'none' }}
            >
              See All Our Work →
            </Link>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="section-alt">
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <h2
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '2rem',
              color: 'var(--color-forest)',
              textAlign: 'center',
              marginBottom: '2rem',
            }}
          >
            What Our Customers Say
          </h2>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: '1.25rem',
            }}
          >
            {TESTIMONIALS.map((t) => (
              <TestimonialCard key={t.author} {...t} />
            ))}
          </div>
          <div style={{ textAlign: 'center', marginTop: '1.75rem' }}>
            <a
              href={process.env.NEXT_PUBLIC_GOOGLE_REVIEW_URL}
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: 'var(--color-muted)', fontSize: '0.9rem', textDecoration: 'underline' }}
            >
              See all reviews on Google
            </a>
          </div>
        </div>
      </section>

      {/* GUARANTEES — risk reversal right before the main CTA */}
      <GuaranteeStrip />

      {/* QUOTE CTA STRIP */}
      <section className="section-dark">
        <div style={{ maxWidth: 760, margin: '0 auto', textAlign: 'left' }}>
          <h2
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '2rem',
              color: 'white',
              marginBottom: '0.75rem',
            }}
          >
            Got Photos? Get a Same-Day Estimate.
          </h2>
          <p
            style={{
              maxWidth: 500,
              color: 'var(--color-stone)',
              marginBottom: '1.25rem',
              lineHeight: 1.55,
            }}
          >
            Upload photos of your project and we&rsquo;ll assess the scope before we even call
            you. Most estimates are ready the same afternoon.
          </p>
          <div style={{ marginBottom: '1rem' }}>
            <TrustBar variant="dark" reviewCount={0} />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            <Link href="/quote" className="btn-primary">
              Upload Photos & Get a Quote
            </Link>
            <span style={{ color: 'rgba(255,255,255,0.75)', fontSize: '0.9rem' }}>
              Or call us:{' '}
              <a
                href={`tel:${process.env.NEXT_PUBLIC_BUSINESS_PHONE}`}
                className="mono"
                style={{ color: 'var(--color-gold)', textDecoration: 'none', fontWeight: 700 }}
              >
                {process.env.NEXT_PUBLIC_BUSINESS_PHONE}
              </a>
            </span>
          </div>
        </div>
      </section>

      {/* SERVICE AREA MAP */}
      <section className="section">
        <div style={{ maxWidth: 1000, margin: '0 auto' }}>
          <div className="eyebrow" style={{ display: 'block', textAlign: 'center' }}>
            Service Area
          </div>
          <h2
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '2rem',
              color: 'var(--color-forest)',
              textAlign: 'center',
              marginBottom: '0.5rem',
            }}
          >
            We Come to You
          </h2>
          <p style={{ textAlign: 'center', color: 'var(--color-muted)', marginBottom: '1.5rem' }}>
            Serving Vancouver, Burnaby, Surrey, Richmond and the surrounding Lower Mainland.
          </p>
          <ServiceAreaMapClient />
          <p style={{ textAlign: 'center', color: 'var(--color-muted)', fontSize: '0.85rem', marginTop: '1rem' }}>
            Not sure if we cover your area? Just ask — call or send a message.
          </p>
        </div>
      </section>

      {/* ABOUT */}
      <section className="section-alt">
        <div
          style={{
            maxWidth: 1000,
            margin: '0 auto',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '2.5rem',
            alignItems: 'center',
          }}
        >
          <div
            style={{
              background: 'var(--color-sky)',
              borderRadius: '12px',
              minHeight: '260px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--color-muted)',
              fontStyle: 'italic',
              fontSize: '0.9rem',
              border: '1px solid var(--color-border)',
            }}
          >
            [Owner photo placeholder — see operator setup notes]
          </div>
          <div>
            <h2
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '2rem',
                color: 'var(--color-forest)',
                marginBottom: '1rem',
              }}
            >
              A True Craftsman.
            </h2>
            <p style={{ color: 'var(--color-bark)', lineHeight: 1.7, marginBottom: '1rem' }}>
              Forty years in the trades — from millwright work in industrial shops to commercial
              carpentry, custom home builds across BC, and a fully off-grid home built
              by hand from foundation to finish.
            </p>
            <p style={{ color: 'var(--color-bark)', lineHeight: 1.7 }}>
              What that experience means for you: the real problem gets diagnosed on the first
              visit, not the third. Materials get specified correctly. There is no guesswork —
              just steady, careful work that holds up to seasons.
            </p>
          </div>
        </div>
      </section>

      {/* FAQ — objection handling + FAQPage rich results */}
      <FaqSection />

      {/* EMERGENCY CTA */}
      <section
        className="section"
        style={{
          borderLeft: '4px solid var(--color-emergency)',
          background: '#FFF8F0',
        }}
      >
        <div style={{ maxWidth: 800, margin: '0 auto' }}>
          <h2
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '1.85rem',
              color: 'var(--color-bark)',
              marginBottom: '0.75rem',
            }}
          >
            Need Help Today?
          </h2>
          <p style={{ color: 'var(--color-bark)', marginBottom: '1.25rem', lineHeight: 1.6, maxWidth: 600 }}>
            Broken fence, water leak, door that won&rsquo;t close, storm damage — we accept urgent
            requests and aim to respond within the hour.
          </p>
          <Link href="/emergency" className="btn-emergency">
            Submit Emergency Request
          </Link>
          <p style={{ marginTop: '0.65rem', fontSize: '0.85rem', color: 'var(--color-muted)' }}>
            We&rsquo;ll call you back as soon as possible. Usually within the hour.
          </p>
        </div>
      </section>

      {/* GOOGLE REVIEW CTA */}
      <section className="section-alt" style={{ textAlign: 'center' }}>
        <div style={{ maxWidth: 640, margin: '0 auto' }}>
          <div
            style={{
              color: 'var(--color-gold)',
              fontSize: '2.5rem',
              letterSpacing: '4px',
              marginBottom: '1rem',
            }}
          >
            ★★★★★
          </div>
          <h2
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '2rem',
              color: 'var(--color-forest)',
              marginBottom: '1rem',
            }}
          >
            Happy With Our Work?
          </h2>
          <p
            style={{
              color: 'var(--color-bark)',
              lineHeight: 1.7,
              marginBottom: '1.5rem',
            }}
          >
            A Google review takes 2 minutes and directly helps other Lower Mainland families find
            reliable, trustworthy help. It means more to a small business than you might think.
          </p>
          <a
            href={process.env.NEXT_PUBLIC_GOOGLE_REVIEW_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary"
          >
            Leave a Google Review →
          </a>
          <p style={{ marginTop: '0.65rem', fontSize: '0.85rem', color: 'var(--color-muted)' }}>
            Opens Google in a new tab. Takes about 2 minutes.
          </p>
        </div>
      </section>

      <SiteFooter />
    </>
  );
}
