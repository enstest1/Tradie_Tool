import Link from 'next/link';
import { createServiceClient } from '@/lib/supabase/server';
import SiteNav from '@/components/SiteNav';
import SiteFooter from '@/components/SiteFooter';
import TrustBar from '@/components/TrustBar';
import BeforeAfterSlider from '@/components/BeforeAfterSlider';
import PortfolioFilter from './PortfolioFilter';
import type { PortfolioItem } from '@/types';

async function getPortfolio(): Promise<PortfolioItem[]> {
  try {
    const supabase = createServiceClient();
    const { data } = await supabase
      .from('portfolio_items')
      .select('*')
      .order('sort_order', { ascending: true });
    return (data as PortfolioItem[]) ?? [];
  } catch {
    return [];
  }
}

export default async function PortfolioPage() {
  const items = await getPortfolio();
  const categories = Array.from(new Set(items.map((i) => i.category))).sort();

  return (
    <>
      <SiteNav />
      <main style={{ maxWidth: 1200, margin: '0 auto', padding: '3rem 1.5rem' }}>
        <h1
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '2.5rem',
            color: 'var(--color-forest)',
            marginBottom: '0.5rem',
          }}
        >
          Our Portfolio
        </h1>
        <p style={{ color: 'var(--color-muted)', marginBottom: '2rem' }}>
          Every job finished to the standard of a master craftsman.
        </p>

        {items.length === 0 ? (
          <p
            style={{
              textAlign: 'center',
              color: 'var(--color-muted)',
              fontStyle: 'italic',
              padding: '3rem 0',
            }}
          >
            Portfolio coming soon — check back after our first completed jobs!
          </p>
        ) : (
          <PortfolioFilter items={items} categories={categories}>
            {(visibleItems) => (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
                  gap: '2rem',
                }}
              >
                {visibleItems.map((p) => (
                  <article key={p.id} style={{ background: 'white', borderRadius: '12px', overflow: 'hidden', boxShadow: 'var(--shadow-card)' }}>
                    <BeforeAfterSlider beforeUrl={p.before_photo_url} afterUrl={p.after_photo_url} title={p.title} />
                    <div style={{ padding: '1rem 1.25rem 1.25rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', color: 'var(--color-forest)', margin: 0 }}>{p.title}</h2>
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
                      {p.description && (
                        <p style={{ color: 'var(--color-bark)', fontSize: '0.9rem', lineHeight: 1.55, margin: '0 0 0.85rem' }}>{p.description}</p>
                      )}
                      {(p.challenge || p.solution || p.result || p.time_required) && (
                        <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                          {p.challenge && (
                            <div>
                              <span style={{ fontWeight: 700, color: 'var(--color-cedar)', fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.4px' }}>Challenge</span>
                              <p style={{ margin: '0.15rem 0 0', fontSize: '0.9rem', color: 'var(--color-bark)' }}>{p.challenge}</p>
                            </div>
                          )}
                          {p.solution && (
                            <div>
                              <span style={{ fontWeight: 700, color: 'var(--color-cedar)', fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.4px' }}>Solution</span>
                              <p style={{ margin: '0.15rem 0 0', fontSize: '0.9rem', color: 'var(--color-bark)' }}>{p.solution}</p>
                            </div>
                          )}
                          {p.result && (
                            <div>
                              <span style={{ fontWeight: 700, color: 'var(--color-cedar)', fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.4px' }}>Result</span>
                              <p style={{ margin: '0.15rem 0 0', fontSize: '0.9rem', color: 'var(--color-bark)' }}>{p.result}</p>
                            </div>
                          )}
                          {p.time_required && (
                            <div>
                              <span style={{ fontWeight: 700, color: 'var(--color-cedar)', fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.4px' }}>Time Required</span>
                              <p style={{ margin: '0.15rem 0 0', fontSize: '0.9rem', color: 'var(--color-bark)' }}>{p.time_required}</p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </PortfolioFilter>
        )}
      </main>

      {/* Ending CTA — never let the portfolio just stop */}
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
            Impressed by what you see?
          </h2>
          <p style={{ color: 'var(--color-stone)', marginBottom: '1.5rem', lineHeight: 1.55 }}>
            Every job gets this level of care and attention to detail.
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
