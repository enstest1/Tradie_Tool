'use client';
// Phase 1 — AI Quoting: the owner's editable line-item draft.
// The correction screen IS the quote screen: the AI pre-fills line items from
// the cost table; the owner taps +/- to adjust; that adjusted draft is the quote.
// Also logs the real final job cost (passive training data + accuracy stat).
import { useMemo, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { formatCents, sumLineItemsCents } from '@/lib/costTables';
import type { EstimateLineItem, QuoteRequest } from '@/types';

const card: React.CSSProperties = {
  background: 'white',
  border: '1px solid var(--color-border)',
  borderRadius: '10px',
  padding: '1.25rem',
  marginBottom: '1.5rem',
};
const label: React.CSSProperties = {
  fontFamily: 'var(--font-ui, monospace)',
  fontSize: '0.7rem',
  fontWeight: 600,
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  color: 'var(--color-muted)',
};

const dollars = (cents: number) => (cents / 100).toFixed(0);

export default function EstimateEditor({ quote }: { quote: QuoteRequest }) {
  const hasEstimate =
    quote.estimate_low_cents != null && (quote.estimate_line_items?.length ?? 0) > 0;

  const [items, setItems] = useState<EstimateLineItem[]>(
    () => quote.estimate_line_items?.map((li) => ({ ...li })) ?? []
  );
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState<string | null>(null);

  const [finalDollars, setFinalDollars] = useState<string>(
    quote.final_invoice_cents != null ? dollars(quote.final_invoice_cents) : ''
  );
  const [loggedCents, setLoggedCents] = useState<number | null>(
    quote.final_invoice_cents ?? null
  );
  const [logging, setLogging] = useState(false);

  const total = useMemo(() => sumLineItemsCents(items), [items]);

  const setLine = (i: number, patch: Partial<EstimateLineItem>) =>
    setItems((prev) =>
      prev.map((li, idx) => {
        if (idx !== i) return li;
        const next = { ...li, ...patch };
        if (next.kind === 'labour' && next.hours != null && next.rateCents != null) {
          next.amountCents = Math.round(next.hours * next.rateCents);
        }
        return next;
      })
    );

  const bumpHours = (i: number, delta: number) => {
    const li = items[i];
    const next = Math.max(0, Math.round(((li.hours ?? 0) + delta) * 2) / 2);
    setLine(i, { hours: next });
  };

  const addMaterials = () =>
    setItems((p) => [...p, { label: 'Materials', kind: 'materials', amountCents: 0 }]);

  const saveDraft = async () => {
    setSaving(true);
    const supabase = createClient();
    const { error } = await supabase
      .from('quote_requests')
      .update({ estimate_line_items: items })
      .eq('id', quote.id);
    setSaving(false);
    if (error) {
      console.error('[EstimateEditor] save draft:', error);
      return;
    }
    setSavedAt(new Date().toLocaleTimeString());
  };

  const logFinal = async () => {
    const cents = Math.round(parseFloat(finalDollars || '0') * 100);
    if (!cents || cents <= 0) return;
    setLogging(true);
    const supabase = createClient();
    const { error: corrErr } = await supabase.from('quote_corrections').insert({
      quote_request_id: quote.id,
      job_category: quote.ai_job_category ?? null,
      ai_estimate_low_cents: quote.estimate_low_cents ?? null,
      ai_estimate_high_cents: quote.estimate_high_cents ?? null,
      final_invoice_cents: cents,
      photo_urls: quote.photo_urls ?? null,
    });
    if (!corrErr) {
      await supabase.from('quote_requests').update({ final_invoice_cents: cents }).eq('id', quote.id);
      setLoggedCents(cents);
    } else {
      console.error('[EstimateEditor] log correction:', corrErr);
    }
    setLogging(false);
  };

  return (
    <section style={card}>
      <h2
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: '1.2rem',
          color: 'var(--color-forest)',
          marginTop: 0,
          marginBottom: '0.25rem',
        }}
      >
        Estimate &amp; Quote Draft
      </h2>
      <p style={{ fontSize: '0.78rem', color: 'var(--color-muted)', marginTop: 0 }}>
        Internal estimate only — not a binding quote. Adjust the line items, then send.
      </p>

      {!hasEstimate ? (
        <div
          style={{
            background: '#FFF8F0',
            border: '1px solid #F0D9C0',
            borderRadius: '8px',
            padding: '0.9rem 1.1rem',
            color: '#7A4A1E',
            fontSize: '0.92rem',
          }}
        >
          Not enough detail for an automatic estimate
          {quote.ai_confidence ? ` (confidence: ${quote.ai_confidence})` : ''} — call the customer to
          quote this one.
        </div>
      ) : (
        <>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
            <div>
              <div style={label}>AI range</div>
              <div style={{ fontFamily: 'var(--font-ui, monospace)', fontWeight: 700, color: 'var(--color-forest)' }}>
                {formatCents(quote.estimate_low_cents!)}–{formatCents(quote.estimate_high_cents!)}
              </div>
            </div>
            <div>
              <div style={label}>Confidence</div>
              <div style={{ fontFamily: 'var(--font-ui, monospace)', fontWeight: 700, textTransform: 'capitalize' }}>
                {quote.ai_confidence ?? '—'}
              </div>
            </div>
            <div>
              <div style={label}>Category</div>
              <div style={{ fontFamily: 'var(--font-ui, monospace)', fontWeight: 700 }}>
                {quote.ai_job_category ?? '—'}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            {items.map((li, i) => (
              <div
                key={`${li.label}-${i}`}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.6rem',
                  flexWrap: 'wrap',
                  borderBottom: '1px solid var(--color-border)',
                  paddingBottom: '0.5rem',
                }}
              >
                <span style={{ minWidth: 90, fontWeight: 600, fontSize: '0.9rem' }}>{li.label}</span>

                {li.kind === 'labour' ? (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                    <button type="button" onClick={() => bumpHours(i, -0.5)} style={stepBtn}>−</button>
                    <span style={{ fontFamily: 'var(--font-ui, monospace)', minWidth: 56, textAlign: 'center' }}>
                      {li.hours} hr
                    </span>
                    <button type="button" onClick={() => bumpHours(i, 0.5)} style={stepBtn}>+</button>
                    <span style={{ color: 'var(--color-muted)', fontSize: '0.85rem' }}>
                      × ${dollars(li.rateCents ?? 0)}/hr
                    </span>
                  </span>
                ) : (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                    $
                    <input
                      type="number"
                      min={0}
                      value={dollars(li.amountCents)}
                      onChange={(e) =>
                        setLine(i, { amountCents: Math.max(0, Math.round(parseFloat(e.target.value || '0') * 100)) })
                      }
                      style={numInput}
                    />
                  </span>
                )}

                <span style={{ marginLeft: 'auto', fontFamily: 'var(--font-ui, monospace)', fontWeight: 700 }}>
                  {formatCents(li.amountCents)}
                </span>
              </div>
            ))}
          </div>

          <div style={{ marginTop: '0.6rem' }}>
            <button type="button" onClick={addMaterials} style={linkBtn}>
              + Add materials line
            </button>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginTop: '0.85rem',
              paddingTop: '0.85rem',
              borderTop: '2px solid var(--color-border)',
            }}
          >
            <span style={{ fontWeight: 700, color: 'var(--color-forest)' }}>Your quote</span>
            <span style={{ fontFamily: 'var(--font-ui, monospace)', fontWeight: 700, fontSize: '1.25rem', color: 'var(--color-forest)' }}>
              {formatCents(total)}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginTop: '0.85rem' }}>
            <button onClick={saveDraft} disabled={saving} className="btn-primary" style={{ opacity: saving ? 0.6 : 1 }}>
              {saving ? 'Saving…' : 'Save quote draft'}
            </button>
            {savedAt && <span style={{ color: 'var(--color-success)', fontSize: '0.85rem' }}>Saved {savedAt}</span>}
          </div>
        </>
      )}

      {/* Correction logging — passive training data + accuracy stat */}
      <div style={{ marginTop: '1.25rem', paddingTop: '1rem', borderTop: '1px dashed var(--color-border)' }}>
        <div style={label}>Log final job cost</div>
        <p style={{ fontSize: '0.82rem', color: 'var(--color-muted)', margin: '0.2rem 0 0.6rem' }}>
          After the job, enter what you actually invoiced. This sharpens future estimates.
        </p>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
          <span>$</span>
          <input
            type="number"
            min={0}
            value={finalDollars}
            onChange={(e) => setFinalDollars(e.target.value)}
            placeholder="e.g. 480"
            style={numInput}
          />
          <button onClick={logFinal} disabled={logging} style={stepBtnWide}>
            {logging ? 'Logging…' : loggedCents != null ? 'Update' : 'Log final cost'}
          </button>
          {loggedCents != null && (
            <span style={{ color: 'var(--color-success)', fontSize: '0.85rem' }}>
              Logged: {formatCents(loggedCents)}
            </span>
          )}
        </div>
      </div>
    </section>
  );
}

const stepBtn: React.CSSProperties = {
  width: 30,
  height: 30,
  borderRadius: 6,
  border: '1px solid var(--color-border)',
  background: 'white',
  cursor: 'pointer',
  fontSize: '1rem',
  fontWeight: 700,
  lineHeight: 1,
};
const stepBtnWide: React.CSSProperties = {
  ...stepBtn,
  width: 'auto',
  padding: '0 0.9rem',
  fontWeight: 600,
  fontSize: '0.85rem',
};
const numInput: React.CSSProperties = {
  width: 90,
  padding: '0.4rem 0.5rem',
  border: '1.5px solid var(--color-border)',
  borderRadius: 6,
  fontFamily: 'var(--font-ui, monospace)',
  fontSize: '0.9rem',
};
const linkBtn: React.CSSProperties = {
  background: 'transparent',
  border: 'none',
  color: 'var(--color-cedar)',
  cursor: 'pointer',
  fontWeight: 600,
  fontSize: '0.85rem',
  padding: 0,
};
