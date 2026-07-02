import SiteNav from '@/components/SiteNav';
import SiteFooter from '@/components/SiteFooter';

export default function ReviewPage() {
  return (
    <>
      <SiteNav />
      <main style={{ maxWidth: 640, margin: '0 auto', padding: '4rem 1.5rem', textAlign: 'center' }}>
        <div
          style={{
            color: 'var(--color-gold)',
            fontSize: '3rem',
            letterSpacing: '4px',
            marginBottom: '1rem',
          }}
        >
          ⭐⭐⭐⭐⭐
        </div>
        <h1
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '2.25rem',
            color: 'var(--color-forest)',
            marginBottom: '1rem',
          }}
        >
          You&rsquo;d Really Help Us Out
        </h1>
        <p style={{ color: 'var(--color-bark)', lineHeight: 1.7, marginBottom: '1rem' }}>
          Google reviews are how small local businesses get found by the next neighbour who needs
          a hand. They&rsquo;re also a huge boost to a one-person shop with no marketing budget.
        </p>
        <p style={{ color: 'var(--color-bark)', lineHeight: 1.7, marginBottom: '2rem' }}>
          Two minutes of your time genuinely makes a difference.
        </p>
        <a
          href={process.env.NEXT_PUBLIC_GOOGLE_REVIEW_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-primary"
          style={{ fontSize: '1.05rem' }}
        >
          Write a Google Review
        </a>
        <p style={{ marginTop: '0.85rem', fontSize: '0.85rem', color: 'var(--color-muted)' }}>
          Takes about 2 minutes. Thank you from the bottom of our hearts.
        </p>
      </main>
      <SiteFooter />
    </>
  );
}
