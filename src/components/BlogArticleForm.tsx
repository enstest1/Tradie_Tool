'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import type { BlogArticle } from '@/types';

const CATEGORIES = ['Tips', 'Guides', 'FAQ', 'Seasonal'];

interface Props {
  article?: BlogArticle;
}

function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export default function BlogArticleForm({ article }: Props) {
  const router = useRouter();
  const [form, setForm] = useState({
    title: article?.title ?? '',
    slug: article?.slug ?? '',
    category: article?.category ?? 'Tips',
    excerpt: article?.excerpt ?? '',
    meta_description: article?.meta_description ?? '',
    content: article?.content ?? '',
  });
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

  const save = async (publish: boolean) => {
    if (!form.title || !form.slug || !form.excerpt || !form.content) {
      setError('Title, slug, excerpt, and content are required.');
      return;
    }
    setSaving(true);
    setError(null);
    const supabase = createClient();
    const nowIso = new Date().toISOString();
    const payload = {
      ...form,
      published: publish || (article?.published ?? false),
      published_at:
        publish && !article?.published_at
          ? nowIso
          : article?.published_at ?? null,
      updated_at: nowIso,
    };

    let result;
    if (article) {
      result = await supabase.from('blog_articles').update(payload).eq('id', article.id);
    } else {
      result = await supabase.from('blog_articles').insert(payload);
    }
    setSaving(false);
    if (result.error) {
      setError(result.error.message);
    } else {
      router.push('/admin/blog');
      router.refresh();
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div>
        <label style={labelStyle}>Title *</label>
        <input
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          onBlur={() => {
            if (!form.slug) setForm((f) => ({ ...f, slug: slugify(f.title) }));
          }}
          style={inputStyle}
        />
      </div>
      <div>
        <label style={labelStyle}>Slug *</label>
        <input
          value={form.slug}
          onChange={(e) => setForm({ ...form, slug: e.target.value })}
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
        <label style={labelStyle}>Excerpt *</label>
        <textarea
          rows={2}
          value={form.excerpt}
          onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
          style={{ ...inputStyle, resize: 'vertical' }}
        />
      </div>
      <div>
        <label style={labelStyle}>
          Meta Description{' '}
          <span style={{ color: 'var(--color-muted)', fontWeight: 400 }}>
            ({form.meta_description.length}/160)
          </span>
        </label>
        <input
          maxLength={160}
          value={form.meta_description}
          onChange={(e) => setForm({ ...form, meta_description: e.target.value })}
          style={inputStyle}
        />
      </div>
      <div>
        <label style={labelStyle}>
          Content * <span style={{ color: 'var(--color-muted)', fontWeight: 400 }}>(Markdown supported)</span>
        </label>
        <textarea
          rows={14}
          value={form.content}
          onChange={(e) => setForm({ ...form, content: e.target.value })}
          style={{ ...inputStyle, resize: 'vertical', fontFamily: 'monospace', fontSize: '0.9rem' }}
        />
      </div>
      {error && <p style={{ color: 'var(--color-emergency)' }}>{error}</p>}
      {article?.published && article.published_at && (
        <p style={{ fontSize: '0.85rem', color: 'var(--color-muted)' }}>
          Published at: {new Date(article.published_at).toLocaleString()}
        </p>
      )}
      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
        <button
          className="btn-primary"
          disabled={saving}
          onClick={() => save(true)}
          style={{ opacity: saving ? 0.7 : 1 }}
        >
          {saving ? 'Saving…' : article?.published ? 'Save & Keep Published' : 'Publish'}
        </button>
        <button
          disabled={saving}
          onClick={() => save(false)}
          style={{
            background: 'transparent',
            color: 'var(--color-bark)',
            border: '1.5px solid var(--color-border)',
            padding: '0.875rem 1.5rem',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: 600,
            minHeight: '48px',
            fontFamily: 'var(--font-body)',
            opacity: saving ? 0.7 : 1,
          }}
        >
          Save Draft
        </button>
      </div>
    </div>
  );
}
