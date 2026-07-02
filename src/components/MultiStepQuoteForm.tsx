'use client';
import { useState } from 'react';
import PhotoUploader from '@/components/PhotoUploader';
import BookingCalendar from '@/components/BookingCalendar';
import type { AiAssessment } from '@/types';

type Step = 1 | 2 | 3;

interface FormData {
  job_description: string;
  photo_urls: string[];
  customer_name: string;
  customer_email: string;
  customer_phone: string;
}

interface SuccessData {
  quote_id: string;
  assessment: AiAssessment | null;
}

export default function MultiStepQuoteForm() {
  const [step, setStep] = useState<Step>(1);
  const [formData, setFormData] = useState<FormData>({
    job_description: '',
    photo_urls: [],
    customer_name: '',
    customer_email: '',
    customer_phone: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState<SuccessData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const progressPercent = step === 1 ? 33 : step === 2 ? 66 : 100;
  const stepLabels = ['Describe the Job', 'Add Photos', 'Your Details'];

  const goNext = () => {
    if (step === 1 && formData.job_description.trim().length < 20) {
      setError('Please describe the job in a bit more detail (at least 20 characters).');
      return;
    }
    setError(null);
    setStep((s) => (s < 3 ? ((s + 1) as Step) : s));
  };

  const goBack = () => {
    setError(null);
    setStep((s) => (s > 1 ? ((s - 1) as Step) : s));
  };

  const handleSubmit = async () => {
    if (!formData.customer_name || !formData.customer_email) {
      setError('Please enter your name and email so we can get back to you.');
      return;
    }
    setError(null);
    setIsSubmitting(true);
    console.log('[MultiStepQuoteForm] Submitting quote request');

    try {
      const res = await fetch('/api/quote-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Submission failed');
      console.log('[MultiStepQuoteForm] Quote submitted successfully. ID:', data.quote_id);
      setSuccess({ quote_id: data.quote_id, assessment: data.assessment ?? null });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Something went wrong. Please try again.';
      console.error('[MultiStepQuoteForm] Submit error:', msg);
      setError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (success) {
    return (
      <div style={{ maxWidth: '560px', margin: '0 auto', textAlign: 'center', padding: '2rem' }}>
        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>✓</div>
        <h2
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '1.75rem',
            color: 'var(--color-forest)',
            marginBottom: '0.75rem',
          }}
        >
          Request Received!
        </h2>
        <p style={{ color: 'var(--color-muted)', marginBottom: '2rem', lineHeight: '1.6' }}>
          We&rsquo;ve received your quote request and will review your photos shortly. Expect to
          hear back within 2–4 hours (during business hours). A confirmation has been sent to{' '}
          {formData.customer_email}.
        </p>

        {success.assessment && (
          <div
            style={{
              background: 'var(--color-sky)',
              border: '1px solid var(--color-border)',
              borderRadius: '10px',
              padding: '1.5rem',
              textAlign: 'left',
              marginBottom: '1.5rem',
            }}
          >
            <div
              style={{
                fontWeight: 700,
                color: 'var(--color-forest)',
                marginBottom: '1rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
              }}
            >
              ✦ What we noticed in your photos
            </div>
            {[
              { label: 'Likely Scope', value: success.assessment.likely_scope },
              { label: 'Materials Needed', value: success.assessment.materials_needed },
              { label: 'Potential Concerns', value: success.assessment.potential_concerns },
              { label: 'Estimated Labour', value: success.assessment.estimated_labour },
              { label: 'Recommended Next Step', value: success.assessment.recommended_next_step },
            ].map(({ label, value }) => (
              <div key={label} style={{ marginBottom: '0.75rem' }}>
                <div
                  style={{
                    fontSize: '0.78rem',
                    fontWeight: 600,
                    color: 'var(--color-cedar)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                    marginBottom: '0.2rem',
                  }}
                >
                  {label}
                </div>
                <div style={{ fontSize: '0.92rem', color: 'var(--color-bark)', lineHeight: '1.5' }}>
                  {value}
                </div>
              </div>
            ))}
          </div>
        )}

        <p style={{ fontSize: '0.85rem', color: 'var(--color-muted)' }}>
          After your job is complete, we&rsquo;ll send a quick text asking for a Google review.
          It&rsquo;s the best way to support a small local business.
        </p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '560px', margin: '0 auto' }}>
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
          {stepLabels.map((label, i) => (
            <span
              key={label}
              style={{
                fontFamily: 'var(--font-ui)',
                fontSize: '0.72rem',
                letterSpacing: '0.02em',
                fontWeight: step === i + 1 ? 700 : 400,
                color:
                  step > i
                    ? 'var(--color-cedar)'
                    : step === i + 1
                    ? 'var(--color-bark)'
                    : 'var(--color-muted)',
              }}
            >
              {i + 1}. {label}
            </span>
          ))}
        </div>
        <div
          style={{
            height: '6px',
            background: 'var(--color-border)',
            borderRadius: '3px',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              height: '100%',
              width: `${progressPercent}%`,
              background: 'var(--color-cedar)',
              borderRadius: '3px',
              transition: 'width 0.4s ease',
            }}
          />
        </div>
        <div
          className="mono"
          style={{ fontSize: '0.72rem', color: 'var(--color-muted)', marginTop: '0.4rem' }}
        >
          Step {step} of 3
        </div>
      </div>

      {step === 1 && (
        <div>
          <h3
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '1.4rem',
              color: 'var(--color-forest)',
              marginBottom: '0.5rem',
            }}
          >
            Tell us about the job
          </h3>
          <p
            style={{
              color: 'var(--color-muted)',
              fontSize: '0.9rem',
              marginBottom: '1.25rem',
              lineHeight: '1.5',
            }}
          >
            Describe what needs doing — size, material, location on your property. The more
            detail, the more accurate our estimate.
          </p>
          <textarea
            value={formData.job_description}
            onChange={(e) => setFormData((d) => ({ ...d, job_description: e.target.value }))}
            placeholder="e.g. The deck boards on my back deck are rotting. It's about 200 sq ft. The frame underneath looks okay but I'm not sure about all the joists..."
            rows={6}
            style={{
              width: '100%',
              padding: '0.875rem',
              border: '1.5px solid var(--color-border)',
              borderRadius: '8px',
              fontFamily: 'var(--font-body)',
              fontSize: '0.95rem',
              lineHeight: '1.6',
              resize: 'vertical',
              outline: 'none',
              background: 'white',
              color: 'var(--color-bark)',
              boxSizing: 'border-box',
            }}
            onFocus={(e) => {
              e.target.style.borderColor = 'var(--color-cedar)';
            }}
            onBlur={(e) => {
              e.target.style.borderColor = 'var(--color-border)';
            }}
          />
          {error && (
            <p
              style={{
                color: 'var(--color-emergency)',
                fontSize: '0.85rem',
                marginTop: '0.5rem',
              }}
            >
              {error}
            </p>
          )}
          <button
            className="btn-primary"
            onClick={goNext}
            style={{ width: '100%', marginTop: '1.25rem' }}
          >
            Continue →
          </button>
          <p
            style={{
              textAlign: 'center',
              fontSize: '0.8rem',
              color: 'var(--color-muted)',
              marginTop: '0.75rem',
            }}
          >
            No obligation. We&rsquo;ll review and respond within 2–4 hours (during business hours).
          </p>
        </div>
      )}

      {step === 2 && (
        <div>
          <h3
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '1.4rem',
              color: 'var(--color-forest)',
              marginBottom: '0.5rem',
            }}
          >
            Add photos for a faster estimate
          </h3>
          <p
            style={{
              color: 'var(--color-muted)',
              fontSize: '0.9rem',
              marginBottom: '1.25rem',
              lineHeight: '1.5',
            }}
          >
            Photos let us assess the scope before we even call you — usually same day.
            They&rsquo;re optional but make a huge difference.
          </p>
          <div
            style={{
              background: 'var(--color-sky)',
              border: '1px solid var(--color-border)',
              borderRadius: '8px',
              padding: '0.75rem 1rem',
              marginBottom: '1.25rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              fontSize: '0.85rem',
              color: 'var(--color-forest)',
            }}
          >
            ✦{' '}
            <span>
              <strong>Photo tip:</strong> Photos of the full area + any specific damage get the
              most accurate estimate
            </span>
          </div>
          <PhotoUploader
            onUploadComplete={(urls) => setFormData((d) => ({ ...d, photo_urls: urls }))}
            maxFiles={5}
            bucketName="quote-photos"
          />
          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
            <button
              onClick={goBack}
              style={{
                flex: '0 0 auto',
                padding: '0.875rem 1.25rem',
                background: 'transparent',
                border: '1.5px solid var(--color-border)',
                borderRadius: '6px',
                color: 'var(--color-muted)',
                cursor: 'pointer',
                fontSize: '0.9rem',
                minHeight: '48px',
                fontFamily: 'var(--font-body)',
              }}
            >
              ← Back
            </button>
            <button className="btn-primary" onClick={goNext} style={{ flex: 1 }}>
              {formData.photo_urls.length > 0
                ? 'Continue with photos →'
                : 'Skip photos, continue →'}
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div>
          <h3
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '1.4rem',
              color: 'var(--color-forest)',
              marginBottom: '0.5rem',
            }}
          >
            Where should we send the estimate?
          </h3>
          <div style={{ marginBottom: '1.25rem' }}>
            <BookingCalendar />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
            <div>
              <label
                className="mono"
                style={{
                  display: 'block',
                  fontWeight: 600,
                  fontSize: '0.72rem',
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                  marginBottom: '0.4rem',
                  color: 'var(--color-muted)',
                }}
              >
                Full Name *
              </label>
              <input
                type="text"
                value={formData.customer_name}
                onChange={(e) => setFormData((d) => ({ ...d, customer_name: e.target.value }))}
                placeholder="Your name"
                style={{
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
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = 'var(--color-cedar)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = 'var(--color-border)';
                }}
              />
            </div>
            <div>
              <label
                className="mono"
                style={{
                  display: 'block',
                  fontWeight: 600,
                  fontSize: '0.72rem',
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                  marginBottom: '0.4rem',
                  color: 'var(--color-muted)',
                }}
              >
                Email Address *
              </label>
              <input
                type="email"
                value={formData.customer_email}
                onChange={(e) => setFormData((d) => ({ ...d, customer_email: e.target.value }))}
                placeholder="your@email.com"
                style={{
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
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = 'var(--color-cedar)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = 'var(--color-border)';
                }}
              />
            </div>
            <div>
              <label
                className="mono"
                style={{
                  display: 'block',
                  fontWeight: 600,
                  fontSize: '0.72rem',
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                  marginBottom: '0.4rem',
                  color: 'var(--color-muted)',
                }}
              >
                Phone Number{' '}
                <span style={{ color: 'var(--color-muted)', fontWeight: 400 }}>(optional)</span>
              </label>
              <input
                type="tel"
                value={formData.customer_phone}
                onChange={(e) => setFormData((d) => ({ ...d, customer_phone: e.target.value }))}
                placeholder="604-555-0142"
                style={{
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
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = 'var(--color-cedar)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = 'var(--color-border)';
                }}
              />
            </div>
          </div>
          {error && (
            <p
              style={{
                color: 'var(--color-emergency)',
                fontSize: '0.85rem',
                marginTop: '0.75rem',
              }}
            >
              {error}
            </p>
          )}
          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
            <button
              onClick={goBack}
              style={{
                flex: '0 0 auto',
                padding: '0.875rem 1.25rem',
                background: 'transparent',
                border: '1.5px solid var(--color-border)',
                borderRadius: '6px',
                color: 'var(--color-muted)',
                cursor: 'pointer',
                fontSize: '0.9rem',
                minHeight: '48px',
                fontFamily: 'var(--font-body)',
              }}
            >
              ← Back
            </button>
            <button
              className="btn-primary"
              onClick={handleSubmit}
              disabled={isSubmitting}
              style={{
                flex: 1,
                opacity: isSubmitting ? 0.7 : 1,
                cursor: isSubmitting ? 'wait' : 'pointer',
              }}
            >
              {isSubmitting ? 'Sending...' : 'Send Quote Request →'}
            </button>
          </div>
          <p
            style={{
              textAlign: 'center',
              fontSize: '0.8rem',
              color: 'var(--color-muted)',
              marginTop: '0.75rem',
            }}
          >
            Your information is never shared. We&rsquo;ll only contact you about your request.
          </p>
        </div>
      )}
    </div>
  );
}
