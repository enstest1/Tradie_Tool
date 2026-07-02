'use client';
import { useState } from 'react';
import QuoteCard from '@/components/QuoteCard';
import type { QuoteRequest, QuoteStatus } from '@/types';

type Tab = 'all' | QuoteStatus;
const TABS: Tab[] = ['all', 'pending', 'reviewed', 'approved', 'declined'];

export default function QuotesFilter({ quotes }: { quotes: QuoteRequest[] }) {
  const [active, setActive] = useState<Tab>('all');
  const visible = active === 'all' ? quotes : quotes.filter((q) => q.status === active);

  return (
    <>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.5rem' }}>
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setActive(t)}
            style={{
              background: active === t ? 'var(--color-cedar)' : 'white',
              color: active === t ? 'white' : 'var(--color-bark)',
              border: '1px solid ' + (active === t ? 'var(--color-cedar)' : 'var(--color-border)'),
              padding: '0.4rem 0.85rem',
              borderRadius: '999px',
              fontSize: '0.85rem',
              fontWeight: 600,
              cursor: 'pointer',
              textTransform: 'capitalize',
            }}
          >
            {t}
          </button>
        ))}
      </div>
      {visible.length === 0 ? (
        <p style={{ color: 'var(--color-muted)' }}>No quotes match this filter.</p>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1rem' }}>
          {visible.map((q) => (
            <QuoteCard key={q.id} quote={q} />
          ))}
        </div>
      )}
    </>
  );
}
