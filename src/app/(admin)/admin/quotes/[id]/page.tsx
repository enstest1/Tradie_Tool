import Link from 'next/link';
import { notFound } from 'next/navigation';
import { createServiceClient } from '@/lib/supabase/server';
import QuoteDetailClient from './QuoteDetailClient';
import EstimateEditor from '@/components/EstimateEditor';
import type { QuoteRequest } from '@/types';

async function getQuote(id: string): Promise<QuoteRequest | null> {
  const supabase = createServiceClient();
  const { data } = await supabase.from('quote_requests').select('*').eq('id', id).single();
  return (data as QuoteRequest) ?? null;
}

export default async function AdminQuoteDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const quote = await getQuote(id);
  if (!quote) notFound();

  const assessmentRows = [
    { label: 'Likely Scope', value: quote.ai_likely_scope },
    { label: 'Materials Needed', value: quote.ai_materials_needed },
    { label: 'Potential Concerns', value: quote.ai_potential_concerns },
    { label: 'Estimated Labour', value: quote.ai_estimated_labour },
    { label: 'Recommended Next Step', value: quote.ai_recommended_next_step },
  ];

  return (
    <div style={{ maxWidth: 920, margin: '0 auto', padding: '2rem 1.25rem' }}>
      <Link href="/admin/quotes" style={{ color: 'var(--color-cedar)', textDecoration: 'none', fontSize: '0.9rem' }}>
        ← All Quotes
      </Link>

      <h1
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: '1.85rem',
          color: 'var(--color-forest)',
          marginTop: '1rem',
        }}
      >
        {quote.customer_name}
        {quote.is_urgent && (
          <span
            style={{
              marginLeft: '0.75rem',
              background: 'var(--color-emergency)',
              color: 'white',
              padding: '0.2rem 0.7rem',
              borderRadius: '999px',
              fontSize: '0.75rem',
              fontWeight: 700,
              verticalAlign: 'middle',
            }}
          >
            🚨 URGENT
          </span>
        )}
      </h1>

      <p style={{ color: 'var(--color-muted)', marginBottom: '1rem' }}>
        Submitted {new Date(quote.created_at).toLocaleString()}
      </p>

      <div
        style={{
          background: 'white',
          border: '1px solid var(--color-border)',
          borderRadius: '10px',
          padding: '1.25rem',
          marginBottom: '1.5rem',
        }}
      >
        <p style={{ margin: 0 }}>
          <strong>Email:</strong>{' '}
          <a href={`mailto:${quote.customer_email}`}>{quote.customer_email}</a>
        </p>
        {quote.customer_phone && (
          <p style={{ margin: '0.4rem 0 0' }}>
            <strong>Phone:</strong>{' '}
            <a href={`tel:${quote.customer_phone}`}>{quote.customer_phone}</a>
          </p>
        )}
        <p style={{ marginTop: '0.85rem', whiteSpace: 'pre-wrap' }}>
          <strong>Job Description:</strong>
          <br />
          {quote.job_description}
        </p>
      </div>

      {(quote.photo_urls?.length ?? 0) > 0 && (
        <section style={{ marginBottom: '1.5rem' }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', color: 'var(--color-forest)' }}>
            Photos
          </h2>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
              gap: '0.6rem',
              marginTop: '0.5rem',
            }}
          >
            {quote.photo_urls!.map((url) => (
              <a key={url} href={url} target="_blank" rel="noopener noreferrer">
                {}
                <img
                  src={url}
                  alt="Quote photo"
                  style={{
                    width: '100%',
                    height: '120px',
                    objectFit: 'cover',
                    borderRadius: '8px',
                    border: '1px solid var(--color-border)',
                  }}
                />
              </a>
            ))}
          </div>
        </section>
      )}

      <section
        style={{
          background: 'var(--color-sky)',
          border: '1px solid var(--color-border)',
          borderRadius: '10px',
          padding: '1.25rem',
          marginBottom: '1.5rem',
        }}
      >
        <h2
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '1.2rem',
            color: 'var(--color-forest)',
            marginTop: 0,
          }}
        >
          ✦ AI Assessment
        </h2>
        {quote.ai_likely_scope ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {assessmentRows.map((r) => (
              <div key={r.label}>
                <div
                  style={{
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    color: 'var(--color-cedar)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                    marginBottom: '0.2rem',
                  }}
                >
                  {r.label}
                </div>
                <div style={{ fontSize: '0.95rem', color: 'var(--color-bark)', lineHeight: 1.5 }}>
                  {r.value ?? '—'}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p style={{ color: 'var(--color-muted)', margin: 0 }}>
            No AI assessment available — review photos manually.
          </p>
        )}
      </section>

      <EstimateEditor quote={quote} />

      <QuoteDetailClient quote={quote} />
    </div>
  );
}
