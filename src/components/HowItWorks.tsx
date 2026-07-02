import Link from 'next/link';
import { site } from '@/lib/site';

/**
 * 3-step "how it works" strip — turns "getting a quote" from an unknown
 * commitment into a 2-minute task. Numbered steps + a single CTA.
 */
export default function HowItWorks() {
  return (
    <section className="section-alt">
      <div style={{ maxWidth: 1000, margin: '0 auto' }}>
        <div className="eyebrow" style={{ display: 'block', textAlign: 'center' }}>
          Dead Simple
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
          From Photo to Fixed in Three Steps
        </h2>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: '1.5rem',
          }}
        >
          {site.howItWorks.map((step, i) => (
            <div
              key={step.title}
              style={{
                background: 'white',
                border: '1px solid var(--color-border)',
                borderRadius: '10px',
                padding: '1.5rem',
                position: 'relative',
              }}
            >
              <div
                className="mono"
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '50%',
                  background: 'var(--color-forest)',
                  color: 'var(--color-gold)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 700,
                  fontSize: '1.05rem',
                  marginBottom: '0.85rem',
                }}
              >
                {i + 1}
              </div>
              <h3
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '1.15rem',
                  color: 'var(--color-forest)',
                  margin: '0 0 0.5rem',
                }}
              >
                {step.title}
              </h3>
              <p style={{ margin: 0, fontSize: '0.92rem', color: 'var(--color-muted)', lineHeight: 1.6 }}>
                {step.body}
              </p>
            </div>
          ))}
        </div>
        <div style={{ textAlign: 'center', marginTop: '2rem' }}>
          <Link href="/quote" className="btn-primary">
            Start With Step 1 — Send Photos →
          </Link>
          <p className="mono" style={{ color: 'var(--color-muted)', fontSize: '0.78rem', marginTop: '0.7rem' }}>
            Free estimate · Same-day response · No obligation
          </p>
        </div>
      </div>
    </section>
  );
}
