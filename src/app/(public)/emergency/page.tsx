'use client';
import { useState } from 'react';
import SiteNav from '@/components/SiteNav';
import SiteFooter from '@/components/SiteFooter';

export default function EmergencyPage() {
  const [form, setForm] = useState({
    customer_name: '',
    customer_email: '',
    customer_phone: '',
    issue_description: '',
    availability: 'Today',
  });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    if (
      !form.customer_name ||
      !form.customer_phone ||
      !form.customer_email ||
      !form.issue_description
    ) {
      setError('Please fill all required fields.');
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/emergency-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Submission failed');
      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setSubmitting(false);
    }
  };

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '0.75rem',
    border: '1.5px solid var(--color-border)',
    borderRadius: '6px',
    fontSize: '0.95rem',
    fontFamily: 'var(--font-body)',
    background: 'white',
    color: 'var(--color-bark)',
    boxSizing: 'border-box',
    outline: 'none',
  };

  const labelStyle: React.CSSProperties = {
    display: 'block',
    fontWeight: 600,
    fontSize: '0.85rem',
    marginBottom: '0.35rem',
    color: 'var(--color-bark)',
  };

  return (
    <>
      <SiteNav />
      <div
        style={{
          background: 'var(--color-emergency)',
          color: 'white',
          padding: '0.75rem 1rem',
          textAlign: 'center',
          fontWeight: 600,
          fontSize: '0.9rem',
        }}
      >
        🚨 Emergency requests are typically responded to within the hour
      </div>

      <main style={{ maxWidth: 500, margin: '0 auto', padding: '3rem 1.5rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ fontSize: '3rem' }}>🚨</div>
          <h1
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '2.25rem',
              color: 'var(--color-forest)',
              marginTop: '0.5rem',
            }}
          >
            Need Help Today?
          </h1>
        </div>

        {success ? (
          <div
            style={{
              background: 'white',
              border: '1px solid var(--color-border)',
              borderRadius: '10px',
              padding: '2rem',
              textAlign: 'center',
            }}
          >
            <div style={{ fontSize: '2.5rem', color: 'var(--color-success)', marginBottom: '0.5rem' }}>✓</div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', color: 'var(--color-forest)' }}>
              Your urgent request has been sent.
            </h2>
            <p style={{ color: 'var(--color-bark)', margin: '0.75rem 0' }}>
              We&rsquo;ll call you at <strong>{form.customer_phone}</strong> as soon as possible.
            </p>
            <p style={{ color: 'var(--color-muted)', fontSize: '0.85rem', marginBottom: '1rem' }}>
              If you need us immediately, call directly:
            </p>
            <a
              href={`tel:${process.env.NEXT_PUBLIC_BUSINESS_PHONE}`}
              style={{
                display: 'inline-block',
                fontSize: '1.5rem',
                fontWeight: 700,
                color: 'var(--color-cedar)',
                textDecoration: 'none',
              }}
            >
              📞 {process.env.NEXT_PUBLIC_BUSINESS_PHONE}
            </a>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label style={labelStyle}>Full Name *</label>
              <input
                value={form.customer_name}
                onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>Phone Number * (we&rsquo;ll call you back)</label>
              <input
                type="tel"
                value={form.customer_phone}
                onChange={(e) => setForm({ ...form, customer_phone: e.target.value })}
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>Email *</label>
              <input
                type="email"
                value={form.customer_email}
                onChange={(e) => setForm({ ...form, customer_email: e.target.value })}
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>What&rsquo;s happening? *</label>
              <textarea
                rows={4}
                value={form.issue_description}
                onChange={(e) => setForm({ ...form, issue_description: e.target.value })}
                style={{ ...inputStyle, resize: 'vertical' }}
              />
            </div>
            <div>
              <label style={labelStyle}>Availability</label>
              <select
                value={form.availability}
                onChange={(e) => setForm({ ...form, availability: e.target.value })}
                style={inputStyle}
              >
                <option>Today</option>
                <option>Tomorrow</option>
                <option>Flexible</option>
              </select>
            </div>
            {error && (
              <p style={{ color: 'var(--color-emergency)', fontSize: '0.85rem' }}>{error}</p>
            )}
            <button
              className="btn-emergency"
              disabled={submitting}
              onClick={submit}
              style={{ width: '100%', opacity: submitting ? 0.7 : 1, cursor: submitting ? 'wait' : 'pointer' }}
            >
              {submitting ? 'Sending…' : 'Send Emergency Request'}
            </button>
            <p style={{ textAlign: 'center', fontSize: '0.85rem', color: 'var(--color-muted)' }}>
              We&rsquo;ll call you back as soon as possible. Usually within the hour during business hours.
            </p>
          </div>
        )}
      </main>

      <SiteFooter />
    </>
  );
}
