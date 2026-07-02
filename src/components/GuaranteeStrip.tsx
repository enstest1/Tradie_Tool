import { ShieldCheck, BadgeDollarSign, CalendarCheck, Hammer } from 'lucide-react';
import { site } from '@/lib/site';

const ICONS = [BadgeDollarSign, Hammer, CalendarCheck, ShieldCheck];

/**
 * Risk-reversal strip — the four promises that remove the reasons people
 * hesitate to book a tradesperson. Placed right before the main quote CTA.
 */
export default function GuaranteeStrip() {
  return (
    <section className="section">
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        <div className="eyebrow" style={{ display: 'block', textAlign: 'center' }}>
          Our Promise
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
          Hiring a Stranger for Your Home Is a Risk. We Remove It.
        </h2>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
            gap: '1.25rem',
          }}
        >
          {site.guarantees.map((g, i) => {
            const Icon = ICONS[i % ICONS.length];
            return (
              <div
                key={g.title}
                style={{
                  background: 'white',
                  border: '1px solid var(--color-border)',
                  borderTop: '3px solid var(--color-gold)',
                  borderRadius: '10px',
                  padding: '1.35rem',
                }}
              >
                <Icon size={26} color="var(--color-cedar)" />
                <h3
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: '1.1rem',
                    color: 'var(--color-forest)',
                    margin: '0.5rem 0',
                  }}
                >
                  {g.title}
                </h3>
                <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--color-muted)', lineHeight: 1.55 }}>
                  {g.body}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
