import Link from 'next/link';
import { site } from '@/lib/site';

const SERVICE_LINKS = [
  { href: '/handyman-vancouver-bc', label: 'Handyman Vancouver, BC' },
  { href: '/deck-repair-vancouver', label: 'Deck Repair' },
  { href: '/fence-repair-vancouver', label: 'Fence Repair' },
  { href: '/carpentry-vancouver', label: 'Carpentry' },
  { href: '/furniture-assembly-vancouver', label: 'Furniture Assembly' },
];

const AREA_LINKS = [
  { href: '/handyman-vancouver-bc', label: 'Vancouver' },
  { href: '/handyman-burnaby', label: 'Burnaby' },
  { href: '/handyman-surrey', label: 'Surrey' },
  { href: '/handyman-richmond', label: 'Richmond' },
];

const QUICK_LINKS = [
  { href: '/quote', label: 'Get a Quote' },
  { href: '/book', label: 'Book Appointment' },
  { href: '/emergency', label: 'Emergency Request' },
  { href: '/review', label: 'Leave a Review' },
  { href: '/blog', label: 'Blog' },
  { href: '/portfolio', label: 'Portfolio' },
];

const linkStyle: React.CSSProperties = {
  color: 'rgba(255,255,255,0.82)',
  textDecoration: 'none',
  fontFamily: 'var(--font-ui)',
  fontSize: '0.82rem',
  letterSpacing: '0.01em',
  display: 'block',
  padding: '0.22rem 0',
};

const colHeading: React.CSSProperties = {
  fontFamily: 'var(--font-ui)',
  fontSize: '0.72rem',
  fontWeight: 600,
  letterSpacing: '0.16em',
  textTransform: 'uppercase',
  marginBottom: '0.9rem',
  color: 'rgba(255,255,255,0.6)',
};

export default function SiteFooter() {
  return (
    <footer
      style={{
        background: 'var(--color-forest)',
        color: 'white',
        padding: '3rem 1.5rem 1.5rem',
      }}
    >
      <div
        style={{
          maxWidth: 1200,
          margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '2rem',
        }}
      >
        <div>
          <div
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '1.35rem',
              marginBottom: '0.4rem',
            }}
          >
            {process.env.NEXT_PUBLIC_BUSINESS_NAME}
          </div>
          <p
            style={{
              fontSize: '0.9rem',
              color: 'rgba(255,255,255,0.8)',
              margin: '0 0 0.75rem',
            }}
          >
            {site.tagline}
          </p>
          <a
            href={`tel:${process.env.NEXT_PUBLIC_BUSINESS_PHONE}`}
            style={{ ...linkStyle, fontWeight: 600 }}
          >
            📞 {process.env.NEXT_PUBLIC_BUSINESS_PHONE}
          </a>
          <span style={{ ...linkStyle, opacity: 0.7 }}>
            📍 {process.env.NEXT_PUBLIC_BUSINESS_LOCATION}
          </span>
        </div>

        <div>
          <div style={colHeading}>Services</div>
          {SERVICE_LINKS.map((l) => (
            <Link key={l.href} href={l.href} style={linkStyle}>
              {l.label}
            </Link>
          ))}
        </div>

        <div>
          <div style={colHeading}>Areas Served</div>
          {AREA_LINKS.map((l) => (
            <Link key={l.href} href={l.href} style={linkStyle}>
              {l.label}
            </Link>
          ))}
        </div>

        <div>
          <div style={colHeading}>Quick Links</div>
          {QUICK_LINKS.map((l) => (
            <Link key={l.href} href={l.href} style={linkStyle}>
              {l.label}
            </Link>
          ))}
        </div>
      </div>

      <div
        style={{
          maxWidth: 1200,
          margin: '2rem auto 0',
          paddingTop: '1.5rem',
          borderTop: '1px solid rgba(255,255,255,0.15)',
          fontFamily: 'var(--font-ui)',
          fontSize: '0.75rem',
          letterSpacing: '0.01em',
          color: 'rgba(255,255,255,0.55)',
          display: 'flex',
          flexWrap: 'wrap',
          gap: '0.5rem',
          justifyContent: 'space-between',
        }}
      >
        <span>
          © {new Date().getFullYear()} {process.env.NEXT_PUBLIC_BUSINESS_NAME}
        </span>
        <span>Serving {site.regionLong}</span>
      </div>
    </footer>
  );
}
