'use client';
import { useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import type { QuoteRequest, QuoteStatus } from '@/types';

export default function QuoteDetailClient({ quote }: { quote: QuoteRequest }) {
  const [notes, setNotes] = useState(quote.owner_notes ?? '');
  const [status, setStatus] = useState<QuoteStatus>(quote.status);
  const [saving, setSaving] = useState(false);

  const saveNotes = async () => {
    const supabase = createClient();
    const { error } = await supabase
      .from('quote_requests')
      .update({ owner_notes: notes })
      .eq('id', quote.id);
    if (error) console.error('[QuoteDetail] save notes:', error);
  };

  const updateStatus = async (s: QuoteStatus) => {
    setSaving(true);
    const supabase = createClient();
    const { error } = await supabase.from('quote_requests').update({ status: s }).eq('id', quote.id);
    if (!error) setStatus(s);
    setSaving(false);
  };

  const bookHref = `/book?name=${encodeURIComponent(quote.customer_name)}&email=${encodeURIComponent(quote.customer_email)}`;

  return (
    <>
      <section style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', color: 'var(--color-forest)' }}>
          Owner Notes
        </h2>
        <textarea
          rows={4}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          onBlur={saveNotes}
          placeholder="Internal notes — auto-saves on blur"
          style={{
            width: '100%',
            padding: '0.75rem',
            border: '1.5px solid var(--color-border)',
            borderRadius: '8px',
            fontFamily: 'var(--font-body)',
            fontSize: '0.95rem',
            background: 'white',
            color: 'var(--color-bark)',
            boxSizing: 'border-box',
            resize: 'vertical',
          }}
        />
      </section>

      <section style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
        <button
          onClick={() => updateStatus('approved')}
          disabled={saving || status === 'approved'}
          style={{
            background: status === 'approved' ? 'var(--color-success)' : 'var(--color-forest)',
            color: 'white',
            border: 'none',
            padding: '0.6rem 1rem',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: 600,
            opacity: saving ? 0.6 : 1,
            minHeight: '48px',
          }}
        >
          {status === 'approved' ? '✓ Approved' : 'Approve'}
        </button>
        <button
          onClick={() => updateStatus('declined')}
          disabled={saving || status === 'declined'}
          style={{
            background: 'transparent',
            color: 'var(--color-emergency)',
            border: '1.5px solid var(--color-emergency)',
            padding: '0.6rem 1rem',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: 600,
            opacity: saving ? 0.6 : 1,
            minHeight: '48px',
          }}
        >
          {status === 'declined' ? '✓ Declined' : 'Decline'}
        </button>
        <button
          onClick={() => updateStatus('reviewed')}
          disabled={saving || status === 'reviewed'}
          style={{
            background: 'transparent',
            color: 'var(--color-bark)',
            border: '1.5px solid var(--color-border)',
            padding: '0.6rem 1rem',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: 600,
            opacity: saving ? 0.6 : 1,
            minHeight: '48px',
          }}
        >
          Mark Reviewed
        </button>
        <Link
          href={bookHref}
          className="btn-primary"
          style={{ textDecoration: 'none' }}
        >
          Book Appointment →
        </Link>
        <Link
          href={`/admin/invoices/new?quote=${quote.id}`}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            background: 'transparent',
            color: 'var(--color-cedar)',
            border: '1.5px solid var(--color-cedar)',
            padding: '0.6rem 1rem',
            borderRadius: '6px',
            textDecoration: 'none',
            fontWeight: 600,
            minHeight: '48px',
            boxSizing: 'border-box',
          }}
        >
          {quote.estimate_line_items?.length ? 'Invoice from Estimate →' : 'Create Invoice →'}
        </Link>
      </section>
    </>
  );
}
