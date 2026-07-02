'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import PhotoUploader from '@/components/PhotoUploader';
import { createClient } from '@/lib/supabase/client';

const CATEGORIES = ['Decks', 'Fences', 'Cabinetry', 'Plumbing', 'Electrical', 'Other'];

export default function NewPortfolioItemPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    title: '',
    category: 'Decks',
    description: '',
    challenge: '',
    solution: '',
    result: '',
    time_required: '',
    sort_order: 100,
  });
  const [beforeUrl, setBeforeUrl] = useState('');
  const [afterUrl, setAfterUrl] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '0.6rem',
    border: '1.5px solid var(--color-border)',
    borderRadius: '6px',
    background: 'white',
    color: 'var(--color-bark)',
    boxSizing: 'border-box',
  };
  const labelStyle: React.CSSProperties = {
    display: 'block',
    fontWeight: 600,
    fontSize: '0.85rem',
    marginBottom: '0.35rem',
  };

  const submit = async () => {
    if (!form.title || !beforeUrl || !afterUrl) {
      setError('Title, before photo, and after photo are required.');
      return;
    }
    setSaving(true);
    setError(null);
    const supabase = createClient();
    const { error: err } = await supabase.from('portfolio_items').insert({
      ...form,
      before_photo_url: beforeUrl,
      after_photo_url: afterUrl,
    });
    setSaving(false);
    if (err) {
      setError(err.message);
    } else {
      router.push('/admin/portfolio');
      router.refresh();
    }
  };

  return (
    <div style={{ maxWidth: 760, margin: '0 auto', padding: '2rem 1.25rem' }}>
      <Link href="/admin/portfolio" style={{ color: 'var(--color-cedar)', fontSize: '0.9rem', textDecoration: 'none' }}>
        ← All Portfolio Items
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
        Add Portfolio Item
      </h1>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div>
          <label style={labelStyle}>Title *</label>
          <input
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            style={inputStyle}
          />
        </div>

        <div>
          <label style={labelStyle}>Category</label>
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            style={inputStyle}
          >
            {CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>

        <div>
          <label style={labelStyle}>Before Photo *</label>
          <PhotoUploader
            maxFiles={1}
            bucketName="portfolio-photos"
            onUploadComplete={(urls) => setBeforeUrl(urls[0] ?? '')}
          />
        </div>

        <div>
          <label style={labelStyle}>After Photo *</label>
          <PhotoUploader
            maxFiles={1}
            bucketName="portfolio-photos"
            onUploadComplete={(urls) => setAfterUrl(urls[0] ?? '')}
          />
        </div>

        <div>
          <label style={labelStyle}>Description</label>
          <textarea
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            style={{ ...inputStyle, resize: 'vertical' }}
          />
        </div>

        <div>
          <label style={labelStyle}>Challenge — what was the problem?</label>
          <textarea
            rows={2}
            value={form.challenge}
            onChange={(e) => setForm({ ...form, challenge: e.target.value })}
            style={{ ...inputStyle, resize: 'vertical' }}
          />
        </div>

        <div>
          <label style={labelStyle}>Solution — what did you do?</label>
          <textarea
            rows={2}
            value={form.solution}
            onChange={(e) => setForm({ ...form, solution: e.target.value })}
            style={{ ...inputStyle, resize: 'vertical' }}
          />
        </div>

        <div>
          <label style={labelStyle}>Result — what was the outcome?</label>
          <textarea
            rows={2}
            value={form.result}
            onChange={(e) => setForm({ ...form, result: e.target.value })}
            style={{ ...inputStyle, resize: 'vertical' }}
          />
        </div>

        <div>
          <label style={labelStyle}>Time Required (e.g. &ldquo;6 hours&rdquo;, &ldquo;2 days&rdquo;)</label>
          <input
            value={form.time_required}
            onChange={(e) => setForm({ ...form, time_required: e.target.value })}
            style={inputStyle}
          />
        </div>

        <div>
          <label style={labelStyle}>Sort Order (lower = shown first)</label>
          <input
            type="number"
            value={form.sort_order}
            onChange={(e) => setForm({ ...form, sort_order: parseInt(e.target.value) || 0 })}
            style={inputStyle}
          />
        </div>

        {error && <p style={{ color: 'var(--color-emergency)' }}>{error}</p>}
        <button className="btn-primary" disabled={saving} onClick={submit} style={{ alignSelf: 'flex-start' }}>
          {saving ? 'Saving…' : 'Add to Portfolio'}
        </button>
      </div>
    </div>
  );
}
