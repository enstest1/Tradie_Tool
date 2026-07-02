import { site } from '@/lib/site';

/**
 * FAQ accordion (native <details> — zero client JS) + FAQPage JSON-LD so the
 * questions can surface as rich results in Google.
 */
export default function FaqSection() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: site.faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };

  return (
    <section className="section">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div style={{ maxWidth: 760, margin: '0 auto' }}>
        <div className="eyebrow" style={{ display: 'block', textAlign: 'center' }}>
          Straight Answers
        </div>
        <h2
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '2rem',
            color: 'var(--color-forest)',
            textAlign: 'center',
            marginBottom: '2rem',
          }}
        >
          Questions People Actually Ask
        </h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {site.faqs.map((f) => (
            <details
              key={f.q}
              style={{
                background: 'white',
                border: '1px solid var(--color-border)',
                borderRadius: '10px',
                padding: '1rem 1.25rem',
              }}
            >
              <summary
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '1.05rem',
                  color: 'var(--color-forest)',
                  fontWeight: 600,
                  cursor: 'pointer',
                  listStylePosition: 'inside',
                }}
              >
                {f.q}
              </summary>
              <p
                style={{
                  margin: '0.75rem 0 0.25rem',
                  color: 'var(--color-bark)',
                  lineHeight: 1.65,
                  fontSize: '0.95rem',
                }}
              >
                {f.a}
              </p>
            </details>
          ))}
        </div>
        <p style={{ textAlign: 'center', color: 'var(--color-muted)', fontSize: '0.9rem', marginTop: '1.5rem' }}>
          Something else on your mind? Call{' '}
          <a href={`tel:${site.phone}`} style={{ color: 'var(--color-cedar)', fontWeight: 600 }}>
            {site.phone}
          </a>{' '}
          or use the chat in the corner.
        </p>
      </div>
    </section>
  );
}
