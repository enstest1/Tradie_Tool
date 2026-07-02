'use client';
import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { QuoteRequest, QuoteStatus } from '@/types';

const STATUSES: QuoteStatus[] = ['pending', 'reviewed', 'approved', 'declined'];

export default function EmergencyListClient({ items: initial }: { items: QuoteRequest[] }) {
  const [items, setItems] = useState(initial);

  const updateStatus = async (id: string, status: QuoteStatus) => {
    const supabase = createClient();
    const { error } = await supabase.from('quote_requests').update({ status }).eq('id', id);
    if (!error) {
      setItems((prev) => prev.map((q) => (q.id === id ? { ...q, status } : q)));
    }
  };

  if (items.length === 0) {
    return (
      <p style={{ color: 'var(--color-muted)', textAlign: 'center', padding: '2rem 0' }}>
        No urgent requests right now. Quiet days are good days.
      </p>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
      {items.map((q) => (
        <article
          key={q.id}
          style={{
            background: 'white',
            border: '1px solid #FECACA',
            borderLeft: '4px solid var(--color-emergency)',
            borderRadius: '10px',
            padding: '1.25rem',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <h2 style={{ fontFamily: 'var(--font-display)', color: 'var(--color-forest)', margin: 0, fontSize: '1.2rem' }}>
              {q.customer_name}
            </h2>
            <span style={{ color: 'var(--color-muted)', fontSize: '0.8rem' }}>
              {new Date(q.created_at).toLocaleString()}
            </span>
          </div>
          {q.customer_phone && (
            <p style={{ margin: '0 0 0.4rem' }}>
              <a
                href={`tel:${q.customer_phone}`}
                style={{ color: 'var(--color-cedar)', fontWeight: 600, textDecoration: 'none' }}
              >
                📞 {q.customer_phone}
              </a>
            </p>
          )}
          <p style={{ margin: '0 0 0.85rem', whiteSpace: 'pre-wrap', fontSize: '0.92rem' }}>
            {q.job_description}
          </p>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Status:</label>
            <select
              value={q.status}
              onChange={(e) => updateStatus(q.id, e.target.value as QuoteStatus)}
              style={{
                padding: '0.35rem 0.6rem',
                border: '1.5px solid var(--color-border)',
                borderRadius: '6px',
                background: 'white',
                color: 'var(--color-bark)',
                fontSize: '0.85rem',
                textTransform: 'capitalize',
              }}
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </article>
      ))}
    </div>
  );
}
