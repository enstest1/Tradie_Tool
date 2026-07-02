import Link from 'next/link';
import SiteNav from '@/components/SiteNav';
import SiteFooter from '@/components/SiteFooter';
import TrustBar from '@/components/TrustBar';
import { site } from '@/lib/site';

interface SeoPageLayoutProps {
  h1: string;
  description: string;
  children: React.ReactNode;
}

export default function SeoPageLayout({ h1, description, children }: SeoPageLayoutProps) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'LocalBusiness',
            name: process.env.NEXT_PUBLIC_BUSINESS_NAME,
            telephone: process.env.NEXT_PUBLIC_BUSINESS_PHONE,
            address: {
              '@type': 'PostalAddress',
              addressLocality: 'Vancouver',
              addressRegion: 'BC',
              addressCountry: 'CA',
            },
            areaServed: site.areas.map((a) => a.name),
            description,
          }),
        }}
      />
      <SiteNav />
      <main style={{ maxWidth: 820, margin: '0 auto', padding: '3rem 1.5rem' }}>
        <TrustBar variant="light" reviewCount={0} />
        <h1
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '2.5rem',
            color: 'var(--color-forest)',
            marginTop: '1rem',
            marginBottom: '1.5rem',
            lineHeight: 1.15,
          }}
        >
          {h1}
        </h1>
        <div
          style={{
            color: 'var(--color-bark)',
            lineHeight: 1.75,
            fontSize: '1.05rem',
          }}
        >
          {children}
        </div>
        <div style={{ marginTop: '2rem' }}>
          <Link href="/quote" className="btn-primary">
            Get a Free Quote →
          </Link>
          <p
            className="mono"
            style={{ marginTop: '0.75rem', fontSize: '0.78rem', color: 'var(--color-muted)' }}
          >
            Same-day response · No obligation · 40+ years experience
          </p>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
