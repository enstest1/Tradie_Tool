'use client';
import { useState } from 'react';
import type { PortfolioItem } from '@/types';

interface Props {
  items: PortfolioItem[];
  categories: string[];
  children: (visible: PortfolioItem[]) => React.ReactNode;
}

export default function PortfolioFilter({ items, categories, children }: Props) {
  const [active, setActive] = useState<string>('all');
  const visible = active === 'all' ? items : items.filter((i) => i.category === active);

  const tabs = ['all', ...categories];

  return (
    <>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '2rem' }}>
        {tabs.map((t) => (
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
      {children(visible)}
    </>
  );
}
