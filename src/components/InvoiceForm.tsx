'use client';
import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { site } from '@/lib/site';
import type { CreateInvoiceRequest, LineItem } from '@/types';

export type FormLine = {
  description: string;
  kind: 'item' | 'labour';
  quantity: string; // count, or hours for labour
  unit_price_dollars: string; // unit price, or hourly rate for labour
};

/** Prefill payload — used by "build invoice from quote estimate". */
export type InvoiceFormInitial = {
  customerName?: string;
  customerEmail?: string;
  lines?: FormLine[];
};

interface InvoiceFormProps {
  onSubmit: (data: CreateInvoiceRequest) => Promise<void>;
  isLoading: boolean;
  initial?: InvoiceFormInitial;
}

const newLine = (kind: 'item' | 'labour' = 'item'): FormLine => ({
  description: kind === 'labour' ? 'Labour' : '',
  kind,
  quantity: '1',
  unit_price_dollars: kind === 'labour' ? '85' : '',
});

const inputStyle: React.CSSProperties = {
  padding: '0.5rem',
  border: '1.5px solid var(--color-border)',
  borderRadius: '6px',
  background: 'white',
  color: 'var(--color-bark)',
};

function lineCents(l: FormLine): number {
  const dollars = parseFloat(l.unit_price_dollars);
  const qty = parseFloat(l.quantity);
  if (Number.isNaN(dollars) || Number.isNaN(qty) || qty <= 0) return 0;
  return Math.round(Math.round(dollars * 100) * qty);
}

export default function InvoiceForm({ onSubmit, isLoading, initial }: InvoiceFormProps) {
  const [customerName, setCustomerName] = useState(initial?.customerName ?? '');
  const [customerEmail, setCustomerEmail] = useState(initial?.customerEmail ?? '');
  const [lines, setLines] = useState<FormLine[]>(
    initial?.lines?.length ? initial.lines : [newLine()]
  );
  const [gstEnabled, setGstEnabled] = useState(true);
  const [pstEnabled, setPstEnabled] = useState(false);
  const [collectOnline, setCollectOnline] = useState(true);
  const [sendEmail, setSendEmail] = useState(true);
  const [payInstructions, setPayInstructions] = useState(site.invoiceDefaults.payInstructions);

  const subtotalCents = lines.reduce((acc, l) => acc + lineCents(l), 0);
  const gstCents = gstEnabled ? Math.round((subtotalCents * site.invoiceDefaults.gstPct) / 100) : 0;
  const pstCents = pstEnabled ? Math.round((subtotalCents * site.invoiceDefaults.pstPct) / 100) : 0;
  const totalCents = subtotalCents + gstCents + pstCents;

  const updateLine = (idx: number, patch: Partial<FormLine>) => {
    setLines((prev) => prev.map((l, i) => (i === idx ? { ...l, ...patch } : l)));
  };

  const removeLine = (idx: number) => {
    if (lines.length === 1) return;
    setLines((prev) => prev.filter((_, i) => i !== idx));
  };

  const submit = async () => {
    const line_items: LineItem[] = lines.map((l) => ({
      description: l.description,
      kind: l.kind,
      quantity: parseFloat(l.quantity) || 0,
      unit_price: Math.round(parseFloat(l.unit_price_dollars || '0') * 100),
    }));
    await onSubmit({
      customer_name: customerName,
      customer_email: customerEmail,
      line_items,
      gst_enabled: gstEnabled,
      pst_enabled: pstEnabled,
      collect_online: collectOnline,
      send_email: sendEmail,
      pay_instructions: payInstructions,
    });
  };

  const fmt = (c: number) => `$${(c / 100).toFixed(2)} ${site.currency.code}`;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxWidth: 760 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
        <label style={{ fontWeight: 600, fontSize: '0.85rem' }}>Customer Name *</label>
        <input
          value={customerName}
          onChange={(e) => setCustomerName(e.target.value)}
          required
          style={{ ...inputStyle, padding: '0.6rem' }}
        />
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
        <label style={{ fontWeight: 600, fontSize: '0.85rem' }}>Customer Email *</label>
        <input
          type="email"
          value={customerEmail}
          onChange={(e) => setCustomerEmail(e.target.value)}
          required
          style={{ ...inputStyle, padding: '0.6rem' }}
        />
      </div>

      <div>
        <label style={{ fontWeight: 600, fontSize: '0.85rem' }}>Line Items</label>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.4rem' }}>
          {lines.map((l, i) => (
            <div
              key={i}
              style={{
                display: 'grid',
                gridTemplateColumns: '110px 1fr 90px 120px 90px 40px',
                gap: '0.5rem',
                alignItems: 'center',
              }}
            >
              <select
                value={l.kind}
                onChange={(e) => updateLine(i, { kind: e.target.value as FormLine['kind'] })}
                style={inputStyle}
              >
                <option value="item">Item</option>
                <option value="labour">Labour</option>
              </select>
              <input
                placeholder="Description"
                value={l.description}
                onChange={(e) => updateLine(i, { description: e.target.value })}
                style={inputStyle}
              />
              <input
                type="number"
                min={0}
                step={l.kind === 'labour' ? 0.5 : 1}
                placeholder={l.kind === 'labour' ? 'Hours' : 'Qty'}
                title={l.kind === 'labour' ? 'Hours' : 'Quantity'}
                value={l.quantity}
                onChange={(e) => updateLine(i, { quantity: e.target.value })}
                style={inputStyle}
              />
              <input
                type="number"
                min={0}
                step="0.01"
                placeholder={l.kind === 'labour' ? 'Rate $/hr' : 'Price $'}
                title={l.kind === 'labour' ? 'Hourly rate (dollars)' : 'Unit price (dollars)'}
                value={l.unit_price_dollars}
                onChange={(e) => updateLine(i, { unit_price_dollars: e.target.value })}
                style={inputStyle}
              />
              <span style={{ fontSize: '0.85rem', textAlign: 'right', color: 'var(--color-muted)' }}>
                {fmt(lineCents(l)).replace(` ${site.currency.code}`, '')}
              </span>
              <button
                onClick={() => removeLine(i)}
                disabled={lines.length === 1}
                aria-label="Remove line"
                style={{
                  background: 'transparent',
                  border: 'none',
                  cursor: lines.length === 1 ? 'not-allowed' : 'pointer',
                  color: 'var(--color-emergency)',
                  opacity: lines.length === 1 ? 0.3 : 1,
                  padding: 4,
                }}
              >
                <Trash2 size={18} />
              </button>
            </div>
          ))}
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              onClick={() => setLines((prev) => [...prev, newLine()])}
              style={{
                background: 'transparent',
                border: '1.5px dashed var(--color-cedar)',
                color: 'var(--color-cedar)',
                padding: '0.4rem 0.8rem',
                borderRadius: '6px',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.35rem',
              }}
            >
              <Plus size={14} /> Add Item
            </button>
            <button
              onClick={() => setLines((prev) => [...prev, newLine('labour')])}
              style={{
                background: 'transparent',
                border: '1.5px dashed var(--color-cedar)',
                color: 'var(--color-cedar)',
                padding: '0.4rem 0.8rem',
                borderRadius: '6px',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.35rem',
              }}
            >
              <Plus size={14} /> Add Labour (hrs × rate)
            </button>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.9rem' }}>
          <input type="checkbox" checked={gstEnabled} onChange={(e) => setGstEnabled(e.target.checked)} />
          GST ({site.invoiceDefaults.gstPct}%)
        </label>
        <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.9rem' }}>
          <input type="checkbox" checked={pstEnabled} onChange={(e) => setPstEnabled(e.target.checked)} />
          PST ({site.invoiceDefaults.pstPct}%)
        </label>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
        <label style={{ fontWeight: 600, fontSize: '0.85rem' }}>
          How to pay (shown on the invoice — e-Transfer, cash, cheque…)
        </label>
        <textarea
          value={payInstructions}
          onChange={(e) => setPayInstructions(e.target.value)}
          rows={2}
          maxLength={500}
          style={{ ...inputStyle, padding: '0.6rem', resize: 'vertical' }}
        />
      </div>

      <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.9rem' }}>
          <input
            type="checkbox"
            checked={collectOnline}
            onChange={(e) => setCollectOnline(e.target.checked)}
          />
          Generate Stripe payment link
        </label>
        <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.9rem' }}>
          <input type="checkbox" checked={sendEmail} onChange={(e) => setSendEmail(e.target.checked)} />
          Email invoice to customer
        </label>
      </div>

      <div
        style={{
          background: 'var(--color-sky)',
          padding: '0.85rem 1rem',
          borderRadius: '8px',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.25rem',
          fontSize: '0.9rem',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Subtotal</span>
          <span>{fmt(subtotalCents)}</span>
        </div>
        {gstEnabled && (
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>GST ({site.invoiceDefaults.gstPct}%)</span>
            <span>{fmt(gstCents)}</span>
          </div>
        )}
        {pstEnabled && (
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>PST ({site.invoiceDefaults.pstPct}%)</span>
            <span>{fmt(pstCents)}</span>
          </div>
        )}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontWeight: 700,
            fontSize: '1.05rem',
            borderTop: '1px solid var(--color-border)',
            paddingTop: '0.35rem',
            marginTop: '0.25rem',
          }}
        >
          <span>Total</span>
          <span>{fmt(totalCents)}</span>
        </div>
      </div>

      <button
        className="btn-primary"
        disabled={isLoading || !customerName || !customerEmail || subtotalCents === 0}
        onClick={submit}
        style={{ opacity: isLoading ? 0.7 : 1, cursor: isLoading ? 'wait' : 'pointer' }}
      >
        {isLoading ? 'Creating Invoice…' : 'Create Invoice'}
      </button>
    </div>
  );
}
