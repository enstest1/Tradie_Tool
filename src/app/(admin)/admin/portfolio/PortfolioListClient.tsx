'use client';
import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { PortfolioItem } from '@/types';

export default function PortfolioListClient({ items: initial }: { items: PortfolioItem[] }) {
  const [items, setItems] = useState(initial);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const remove = async (id: string) => {
    if (!confirm('Delete this portfolio item?')) return;
    setDeletingId(id);
    const supabase = createClient();
    const { error } = await supabase.from('portfolio_items').delete().eq('id', id);
    if (!error) setItems((prev) => prev.filter((i) => i.id !== id));
    setDeletingId(null);
  };

  if (items.length === 0)
    return <p style={{ color: 'var(--color-muted)' }}>No portfolio items yet.</p>;

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '1rem',
      }}
    >
      {items.map((i) => (
        <div
          key={i.id}
          style={{
            background: 'white',
            border: '1px solid var(--color-border)',
            borderRadius: '10px',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <div style={{ display: 'flex' }}>
            {}
            <img src={i.before_photo_url} alt="before" style={{ width: '50%', aspectRatio: '4 / 3', objectFit: 'cover' }} />
            {}
            <img src={i.after_photo_url} alt="after" style={{ width: '50%', aspectRatio: '4 / 3', objectFit: 'cover' }} />
          </div>
          <div style={{ padding: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem', color: 'var(--color-forest)', margin: 0 }}>
                {i.title}
              </h3>
              <span
                style={{
                  background: 'var(--color-sky)',
                  color: 'var(--color-forest)',
                  fontSize: '0.7rem',
                  padding: '0.15rem 0.5rem',
                  borderRadius: '999px',
                  fontWeight: 600,
                }}
              >
                {i.category}
              </span>
            </div>
            <p style={{ fontSize: '0.78rem', color: 'var(--color-muted)', margin: '0.25rem 0 0' }}>
              Sort order: {i.sort_order}
            </p>
            {i.description && (
              <p style={{ fontSize: '0.85rem', color: 'var(--color-bark)', margin: '0.5rem 0 0' }}>{i.description}</p>
            )}
            <button
              disabled={deletingId === i.id}
              onClick={() => remove(i.id)}
              style={{
                marginTop: '0.75rem',
                background: 'transparent',
                color: 'var(--color-emergency)',
                border: '1px solid var(--color-emergency)',
                padding: '0.35rem 0.7rem',
                borderRadius: '6px',
                fontSize: '0.78rem',
                cursor: 'pointer',
                opacity: deletingId === i.id ? 0.6 : 1,
              }}
            >
              {deletingId === i.id ? 'Deleting…' : 'Delete'}
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
