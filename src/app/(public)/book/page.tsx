'use client';
import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import SiteNav from '@/components/SiteNav';
import SiteFooter from '@/components/SiteFooter';

function BookForm() {
  const params = useSearchParams();
  const [form, setForm] = useState({
    customer_name: params.get('name') ?? '',
    customer_email: params.get('email') ?? '',
    customer_phone: '',
    job_summary: '',
    appointment_date: '',
    appointment_time: 'Morning (8am–12pm)',
  });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const today = new Date().toISOString().slice(0, 10);

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '0.7rem',
    border: '1.5px solid var(--color-border)',
    borderRadius: '6px',
    fontSize: '0.95rem',
    fontFamily: 'var(--font-body)',
    background: 'white',
    color: 'var(--color-bark)',
    boxSizing: 'border-box',
  };

  const labelStyle: React.CSSProperties = {
    display: 'block',
    fontWeight: 600,
    fontSize: '0.85rem',
    marginBottom: '0.35rem',
    color: 'var(--color-bark)',
  };

  const submit = async () => {
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch('/api/book-appointment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Submission failed');
      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <div style={{ textAlign: 'center', padding: '2rem' }}>
        <div style={{ fontSize: '2.5rem' }}>✓</div>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', color: 'var(--color-forest)' }}>
          Appointment request received!
        </h2>
        <p style={{ color: 'var(--color-bark)' }}>We&rsquo;ll confirm by phone or text.</p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
      <div>
        <label style={labelStyle}>Full Name *</label>
        <input
          value={form.customer_name}
          onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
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
        <label style={labelStyle}>Phone *</label>
        <input
          type="tel"
          value={form.customer_phone}
          onChange={(e) => setForm({ ...form, customer_phone: e.target.value })}
          style={inputStyle}
        />
      </div>
      <div>
        <label style={labelStyle}>Brief Job Description *</label>
        <textarea
          rows={3}
          value={form.job_summary}
          onChange={(e) => setForm({ ...form, job_summary: e.target.value })}
          style={{ ...inputStyle, resize: 'vertical' }}
        />
      </div>
      <div>
        <label style={labelStyle}>Preferred Date *</label>
        <input
          type="date"
          min={today}
          value={form.appointment_date}
          onChange={(e) => setForm({ ...form, appointment_date: e.target.value })}
          style={inputStyle}
        />
      </div>
      <div>
        <label style={labelStyle}>Preferred Time *</label>
        <select
          value={form.appointment_time}
          onChange={(e) => setForm({ ...form, appointment_time: e.target.value })}
          style={inputStyle}
        >
          <option>Morning (8am–12pm)</option>
          <option>Afternoon (12pm–5pm)</option>
          <option>Flexible</option>
        </select>
      </div>
      {error && <p style={{ color: 'var(--color-emergency)', fontSize: '0.9rem' }}>{error}</p>}
      <button
        className="btn-primary"
        disabled={submitting}
        onClick={submit}
        style={{ width: '100%', opacity: submitting ? 0.7 : 1 }}
      >
        {submitting ? 'Booking…' : 'Request Appointment →'}
      </button>
    </div>
  );
}

export default function BookPage() {
  return (
    <>
      <SiteNav />
      <main style={{ maxWidth: 540, margin: '0 auto', padding: '3rem 1.5rem' }}>
        <h1
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '2.25rem',
            color: 'var(--color-forest)',
            marginBottom: '0.5rem',
          }}
        >
          Book an Appointment
        </h1>
        <p style={{ color: 'var(--color-muted)', marginBottom: '1.5rem' }}>
          Pick a date and time — we&rsquo;ll confirm by phone or text.
        </p>
        <Suspense fallback={<p>Loading…</p>}>
          <BookForm />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}
