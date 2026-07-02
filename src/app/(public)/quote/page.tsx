'use client';
import SiteNav from '@/components/SiteNav';
import SiteFooter from '@/components/SiteFooter';
import TrustBar from '@/components/TrustBar';
import MultiStepQuoteForm from '@/components/MultiStepQuoteForm';
import BookingCalendar from '@/components/BookingCalendar';

export default function QuotePage() {
  return (
    <>
      <SiteNav />
      <main
        style={{
          maxWidth: 1100,
          margin: '0 auto',
          padding: '3rem 1.5rem',
        }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1.5fr)',
            gap: '3rem',
            alignItems: 'start',
          }}
          className="quote-grid"
        >
          {/* LEFT — context */}
          <aside
            style={{
              position: 'sticky',
              top: '90px',
              alignSelf: 'start',
            }}
            className="quote-aside"
          >
            <TrustBar variant="light" reviewCount={0} />
            <span className="eyebrow" style={{ marginTop: '1.25rem' }}>
              Free Estimate
            </span>
            <h1
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '2.6rem',
                color: 'var(--color-forest)',
                margin: '0 0 0.85rem',
                lineHeight: 1.1,
              }}
            >
              Get a Free Quote
            </h1>
            <p
              style={{
                color: 'var(--color-bark)',
                fontSize: '1.05rem',
                lineHeight: 1.65,
                marginBottom: '1.75rem',
              }}
            >
              Upload photos of your project for the fastest response. We review them before we
              call, so we already have a head start on your estimate.
            </p>
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '1rem',
                marginBottom: '1.75rem',
              }}
            >
              {[
                'Describe the job and add photos',
                'We review and assess same day',
                'You get a call with a clear estimate',
              ].map((step, i) => (
                <div key={step} style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                  <span
                    className="mono"
                    style={{
                      flex: '0 0 auto',
                      width: '1.9rem',
                      height: '1.9rem',
                      borderRadius: '50%',
                      background: 'var(--color-sky)',
                      color: 'var(--color-forest)',
                      border: '1px solid var(--color-border)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.82rem',
                      fontWeight: 700,
                    }}
                  >
                    {i + 1}
                  </span>
                  <span style={{ color: 'var(--color-bark)', fontSize: '0.98rem' }}>{step}</span>
                </div>
              ))}
            </div>
            <BookingCalendar />
          </aside>

          {/* RIGHT — form */}
          <div>
            <MultiStepQuoteForm />
          </div>
        </div>
      </main>
      <style>{`
        @media (max-width: 768px) {
          .quote-grid { grid-template-columns: 1fr !important; gap: 1.5rem !important; }
          .quote-aside { position: static !important; }
        }
      `}</style>
      <SiteFooter />
    </>
  );
}
