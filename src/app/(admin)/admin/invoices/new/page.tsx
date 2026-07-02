'use client';
import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import InvoiceForm, { type FormLine, type InvoiceFormInitial } from '@/components/InvoiceForm';
import type { CreateInvoiceRequest, EstimateLineItem, QuoteRequest } from '@/types';

type CreateResult = {
  invoice_id: string;
  url: string | null;
  emailed: boolean;
  warnings: string[];
};

/** Map the AI estimate's line items onto invoice form lines. */
function estimateToFormLines(items: EstimateLineItem[]): FormLine[] {
  return items.map((li) =>
    li.kind === 'labour'
      ? {
          description: li.label,
          kind: 'labour' as const,
          quantity: String(li.hours ?? 1),
          unit_price_dollars: ((li.rateCents ?? li.amountCents) / 100).toFixed(2),
        }
      : {
          description: li.label,
          kind: 'item' as const,
          quantity: '1',
          unit_price_dollars: (li.amountCents / 100).toFixed(2),
        }
  );
}

function NewInvoiceInner() {
  const searchParams = useSearchParams();
  const quoteId = searchParams.get('quote');

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CreateResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  // null = still resolving the prefill; render the form only once settled so
  // InvoiceForm's initial state lands on first mount.
  const [initial, setInitial] = useState<InvoiceFormInitial | null>(quoteId ? null : {});
  const [prefilledFrom, setPrefilledFrom] = useState<string | null>(null);

  useEffect(() => {
    if (!quoteId) return;
    let cancelled = false;
    createClient()
      .from('quote_requests')
      .select('*')
      .eq('id', quoteId)
      .single()
      .then(({ data }) => {
        if (cancelled) return;
        const quote = data as QuoteRequest | null;
        if (quote) {
          setInitial({
            customerName: quote.customer_name,
            customerEmail: quote.customer_email,
            lines: quote.estimate_line_items?.length
              ? estimateToFormLines(quote.estimate_line_items)
              : undefined,
          });
          setPrefilledFrom(quote.customer_name);
        } else {
          setInitial({});
        }
      });
    return () => {
      cancelled = true;
    };
  }, [quoteId]);

  const submit = async (payload: CreateInvoiceRequest) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/create-invoice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Failed');
      setResult({
        invoice_id: data.invoice_id,
        url: data.payment_link_url ?? null,
        emailed: Boolean(data.emailed),
        warnings: data.warnings ?? [],
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const copy = async () => {
    if (result?.url) {
      await navigator.clipboard.writeText(result.url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  };

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: '2rem 1.25rem' }}>
      <Link href="/admin/invoices" style={{ color: 'var(--color-cedar)', fontSize: '0.9rem', textDecoration: 'none' }}>
        ← All Invoices
      </Link>
      <h1
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: '1.85rem',
          color: 'var(--color-forest)',
          marginTop: '0.75rem',
          marginBottom: '1.5rem',
        }}
      >
        New Invoice
      </h1>

      {prefilledFrom && !result && (
        <p
          style={{
            background: 'var(--color-sky)',
            padding: '0.6rem 0.9rem',
            borderRadius: '8px',
            fontSize: '0.9rem',
            marginBottom: '1.25rem',
          }}
        >
          ✦ Prefilled from {prefilledFrom}&rsquo;s quote estimate — adjust the lines, then create.
        </p>
      )}

      {result ? (
        <div
          style={{
            background: 'white',
            border: '1px solid var(--color-border)',
            borderRadius: '10px',
            padding: '1.5rem',
          }}
        >
          <h2 style={{ fontFamily: 'var(--font-display)', color: 'var(--color-success)' }}>
            ✓ Invoice Created
          </h2>
          {result.emailed && <p>📧 Invoice emailed to the customer.</p>}
          {result.url ? (
            <>
              <p>Payment link (also on the emailed invoice):</p>
              <div
                style={{
                  background: 'var(--color-sky)',
                  padding: '0.75rem',
                  borderRadius: '6px',
                  wordBreak: 'break-all',
                  fontFamily: 'monospace',
                  fontSize: '0.85rem',
                  marginBottom: '0.75rem',
                }}
              >
                {result.url}
              </div>
              <button onClick={copy} className="btn-primary" style={{ marginRight: '0.75rem' }}>
                {copied ? '✓ Copied' : 'Copy Link'}
              </button>
            </>
          ) : (
            <p>
              No online payment link — the customer pays via the instructions on the invoice
              (e-Transfer / cash / cheque). Mark it paid from the invoices list when the money
              arrives.
            </p>
          )}
          {result.warnings.map((w) => (
            <p key={w} style={{ color: 'var(--color-emergency)', fontSize: '0.9rem' }}>
              ⚠ {w}
            </p>
          ))}
          <Link
            href="/admin/invoices"
            style={{ color: 'var(--color-cedar)', textDecoration: 'none', fontWeight: 600 }}
          >
            View All Invoices →
          </Link>
        </div>
      ) : initial === null ? (
        <p style={{ color: 'var(--color-muted)' }}>Loading quote estimate…</p>
      ) : (
        <>
          <InvoiceForm onSubmit={submit} isLoading={loading} initial={initial} />
          {error && <p style={{ color: 'var(--color-emergency)', marginTop: '1rem' }}>{error}</p>}
        </>
      )}
    </div>
  );
}

export default function NewInvoicePage() {
  return (
    <Suspense fallback={null}>
      <NewInvoiceInner />
    </Suspense>
  );
}
