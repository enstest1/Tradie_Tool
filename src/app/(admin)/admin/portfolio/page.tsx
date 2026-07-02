import Link from 'next/link';
import { createServiceClient } from '@/lib/supabase/server';
import PortfolioListClient from './PortfolioListClient';
import type { PortfolioItem } from '@/types';

async function getItems(): Promise<PortfolioItem[]> {
  const supabase = createServiceClient();
  const { data } = await supabase
    .from('portfolio_items')
    .select('*')
    .order('sort_order', { ascending: true });
  return (data as PortfolioItem[]) ?? [];
}

export default async function AdminPortfolioPage() {
  const items = await getItems();
  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '2rem 1.25rem' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1.5rem',
          flexWrap: 'wrap',
          gap: '0.5rem',
        }}
      >
        <h1
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '2rem',
            color: 'var(--color-forest)',
          }}
        >
          Portfolio
        </h1>
        <Link href="/admin/portfolio/new" className="btn-primary">
          + Add New Item
        </Link>
      </div>
      <PortfolioListClient items={items} />
    </div>
  );
}
