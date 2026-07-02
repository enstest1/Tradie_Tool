interface TestimonialCardProps {
  quote: string; // Full specific review text — must be detailed, not generic
  author: string; // First name + last initial only (e.g. "Sandra K.")
  location: string; // Town (e.g. "Vancouver, BC")
  service: string; // What was done (e.g. "Deck Replacement")
}

export default function TestimonialCard({ quote, author, location, service }: TestimonialCardProps) {
  return (
    <div
      style={{
        background: 'white',
        borderRadius: '10px',
        padding: '1.75rem',
        boxShadow: 'var(--shadow-card)',
        borderLeft: '4px solid var(--color-cedar)',
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem',
        height: '100%',
      }}
    >
      <div style={{ color: 'var(--color-gold)', fontSize: '1rem', letterSpacing: '2px' }}>
        ★★★★★
      </div>
      <blockquote
        style={{
          margin: 0,
          fontSize: '0.975rem',
          lineHeight: '1.65',
          color: 'var(--color-bark)',
          fontStyle: 'italic',
          flex: 1,
        }}
      >
        &ldquo;{quote}&rdquo;
      </blockquote>
      <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: '0.75rem' }}>
        <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--color-bark)' }}>
          {author}
        </div>
        <div style={{ fontSize: '0.8rem', color: 'var(--color-muted)' }}>
          {location} · {service}
        </div>
      </div>
    </div>
  );
}
