import Link from 'next/link';
import { createServiceClient } from '@/lib/supabase/server';
import InvoicesTable from './InvoicesTable';
import type { Invoice } from '@/types';

async function getInvoices(): Promise<Invoice[]> {
  const supabase = createServiceClient();
  const { data } = await supabase
    .from('invoices')
    .select('*')
    .order('created_at', { ascending: false });
  return (data as Invoice[]) ?? [];
}

export default async function AdminInvoicesPage() {
  const invoices = await getInvoices();
  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '2rem 1.25rem' }}>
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
          Invoices
        </h1>
        <Link href="/admin/invoices/new" className="btn-primary">
          + New Invoice
        </Link>
      </div>
      <InvoicesTable invoices={invoices} />
    </div>
  );
}
