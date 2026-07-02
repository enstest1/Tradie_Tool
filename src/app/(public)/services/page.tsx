import Link from 'next/link';
import { Hammer, Wrench, Sparkles, Wrench as Tool, Droplets, Zap } from 'lucide-react';
import SiteNav from '@/components/SiteNav';
import SiteFooter from '@/components/SiteFooter';
import TrustBar from '@/components/TrustBar';

const SERVICES = [
  {
    Icon: Hammer,
    title: 'Deck Replacement & Repair',
    body: 'Full deck rebuilds, individual board replacement, joist reinforcement, staining and sealing. We work with pressure-treated, cedar, and composite — choosing the right material for your conditions and budget.',
  },
  {
    Icon: Wrench,
    title: 'Fence Installation & Repair',
    body: 'New fences in wood, vinyl, or chain-link. Post replacement after storms, sagging gate repair, and full perimeter rebuilds. We install posts to the correct depth so they last decades, not seasons.',
  },
  {
    Icon: Sparkles,
    title: 'Cabinetry & Carpentry',
    body: 'Built-in shelving, trim and moulding, kitchen upgrades, custom storage, and finish carpentry. Forty years of experience means the cuts are clean, the joints are tight, and the work looks effortless.',
  },
  {
    Icon: Tool,
    title: 'Furniture Assembly',
    body: 'IKEA, flat-pack, and custom assembly. Common-sense things often missed: wall anchoring for tall pieces, verifying drawer slides run true, levelling on uneven floors.',
  },
  {
    Icon: Droplets,
    title: 'Light Plumbing',
    body: 'Faucet replacement, fixture upgrades, shut-off valve repair, drain unclogs, and leak fixes under sinks and behind toilets. We don’t take on major re-pipes or hot water tank replacements.',
  },
  {
    Icon: Zap,
    title: 'Light Electrical',
    body: 'Outlet replacement, switch upgrades, light fixture installation, and ceiling fan installs. Panel work, new circuits, and rewiring are outside our scope — those require a licensed electrician.',
  },
];

export default function ServicesPage() {
  return (
    <>
      <SiteNav />
      <main style={{ maxWidth: 900, margin: '0 auto', padding: '3rem 1.5rem' }}>
        <TrustBar variant="light" reviewCount={0} />
        <h1
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '2.5rem',
            color: 'var(--color-forest)',
            marginTop: '1rem',
            marginBottom: '0.5rem',
          }}
        >
          Our Services
        </h1>
        <p style={{ color: 'var(--color-muted)', marginBottom: '2.5rem' }}>
          A handyman with a master craftsman&rsquo;s standards. Here&rsquo;s what we do.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {SERVICES.map(({ Icon, title, body }) => (
            <div
              key={title}
              style={{
                background: 'white',
                border: '1px solid var(--color-border)',
                borderRadius: '10px',
                padding: '1.5rem',
                display: 'flex',
                gap: '1.25rem',
                alignItems: 'flex-start',
              }}
            >
              <Icon size={28} color="var(--color-cedar)" style={{ flexShrink: 0, marginTop: '0.25rem' }} />
              <div>
                <h2
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: '1.35rem',
                    color: 'var(--color-forest)',
                    margin: '0 0 0.5rem',
                  }}
                >
                  {title}
                </h2>
                <p style={{ color: 'var(--color-bark)', lineHeight: 1.6, marginBottom: '0.75rem' }}>
                  {body}
                </p>
                <Link
                  href="/quote"
                  style={{ color: 'var(--color-cedar)', fontWeight: 600, textDecoration: 'none' }}
                >
                  Get a quote for this →
                </Link>
              </div>
            </div>
          ))}
        </div>
      </main>

      <section className="section-dark" style={{ textAlign: 'center' }}>
        <div style={{ maxWidth: 640, margin: '0 auto' }}>
          <h2
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '2rem',
              color: 'white',
              marginBottom: '1rem',
            }}
          >
            Ready to start?
          </h2>
          <p style={{ color: 'var(--color-stone)', marginBottom: '1.5rem', lineHeight: 1.55 }}>
            Upload a few photos and get an estimate the same day.
          </p>
          <Link href="/quote" className="btn-primary">
            Get a Free Quote
          </Link>
          <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'center' }}>
            <TrustBar variant="dark" reviewCount={0} />
          </div>
        </div>
      </section>

      <SiteFooter />
    </>
  );
}
