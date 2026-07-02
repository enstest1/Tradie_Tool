'use client';
import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { site } from '@/lib/site';
import type { Invoice, InvoiceStatus } from '@/types';

const STATUS_STYLES: Record<InvoiceStatus, { bg: string; fg: string; label: string }> = {
  draft: { bg: '#E5E7EB', fg: '#374151', label: 'Draft' },
  sent: { bg: '#DBEAFE', fg: '#1E40AF', label: 'Sent' },
  paid: { bg: '#D1FAE5', fg: '#065F46', label: 'Paid' },
};

export default function InvoicesTable({ invoices: initial }: { invoices: Invoice[] }) {
  const [invoices, setInvoices] = useState(initial);
  const [copied, setCopied] = useState<string | null>(null);

  const copy = async (url: string, id: string) => {
    await navigator.clipboard.writeText(url);
    setCopied(id);
    setTimeout(() => setCopied(null), 1500);
  };

  const markPaid = async (id: string) => {
    const supabase = createClient();
    const { error } = await supabase
      .from('invoices')
      .update({ status: 'paid', paid_at: new Date().toISOString() })
      .eq('id', id);
    if (!error) {
      setInvoices((prev) =>
        prev.map((i) =>
          i.id === id ? { ...i, status: 'paid', paid_at: new Date().toISOString() } : i
        )
      );
    }
  };

  const fmt = (c: number) => `$${(c / 100).toFixed(2)} ${site.currency.code}`;

  if (invoices.length === 0)
    return <p style={{ color: 'var(--color-muted)' }}>No invoices yet.</p>;

  return (
    <div style={{ background: 'white', borderRadius: '10px', overflow: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 800 }}>
        <thead style={{ background: 'var(--color-sky)' }}>
          <tr>
            <th style={{ textAlign: 'left', padding: '0.75rem', fontSize: '0.8rem' }}>Customer</th>
            <th style={{ textAlign: 'left', padding: '0.75rem', fontSize: '0.8rem' }}>Date</th>
            <th style={{ textAlign: 'left', padding: '0.75rem', fontSize: '0.8rem' }}>Total</th>
            <th style={{ textAlign: 'left', padding: '0.75rem', fontSize: '0.8rem' }}>Status</th>
            <th style={{ textAlign: 'left', padding: '0.75rem', fontSize: '0.8rem' }}>Link / Actions</th>
          </tr>
        </thead>
        <tbody>
          {invoices.map((i) => {
            const status = STATUS_STYLES[i.status];
            return (
              <tr key={i.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                <td style={{ padding: '0.75rem' }}>{i.customer_name}</td>
                <td style={{ padding: '0.75rem', fontSize: '0.85rem' }}>
                  {new Date(i.created_at).toLocaleDateString()}
                </td>
                <td style={{ padding: '0.75rem', fontWeight: 600 }}>{fmt(i.total_cents)}</td>
                <td style={{ padding: '0.75rem' }}>
                  <span
                    style={{
                      background: status.bg,
                      color: status.fg,
                      padding: '0.15rem 0.6rem',
                      borderRadius: '999px',
                      fontSize: '0.72rem',
                      fontWeight: 600,
                      textTransform: 'uppercase',
                      letterSpacing: '0.4px',
                    }}
                  >
                    {status.label}
                  </span>
                  {i.paid_at && (
                    <div style={{ fontSize: '0.7rem', color: 'var(--color-muted)', marginTop: '0.15rem' }}>
                      {new Date(i.paid_at).toLocaleDateString()}
                    </div>
                  )}
                </td>
                <td style={{ padding: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                  {i.stripe_payment_link_url && (
                    <button
                      onClick={() => copy(i.stripe_payment_link_url!, i.id)}
                      style={{
                        background: 'transparent',
                        color: 'var(--color-cedar)',
                        border: '1.5px solid var(--color-cedar)',
                        padding: '0.3rem 0.7rem',
                        borderRadius: '6px',
                        fontSize: '0.78rem',
                        cursor: 'pointer',
                      }}
                    >
                      {copied === i.id ? '✓ Copied' : 'Copy Link'}
                    </button>
                  )}
                  {(i.status === 'sent' || i.status === 'draft') && (
                    <button
                      onClick={() => markPaid(i.id)}
                      style={{
                        background: 'var(--color-success)',
                        color: 'white',
                        border: 'none',
                        padding: '0.3rem 0.7rem',
                        borderRadius: '6px',
                        fontSize: '0.78rem',
                        cursor: 'pointer',
                      }}
                    >
                      Mark Paid
                    </button>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
