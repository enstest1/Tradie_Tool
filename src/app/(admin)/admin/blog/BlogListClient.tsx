'use client';
import Link from 'next/link';
import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { BlogArticle } from '@/types';

export default function BlogListClient({ articles: initial }: { articles: BlogArticle[] }) {
  const [articles, setArticles] = useState(initial);

  const togglePublish = async (a: BlogArticle) => {
    const supabase = createClient();
    const nowIso = new Date().toISOString();
    const next = !a.published;
    const { error } = await supabase
      .from('blog_articles')
      .update({
        published: next,
        published_at: next ? a.published_at ?? nowIso : null,
        updated_at: nowIso,
      })
      .eq('id', a.id);
    if (!error) {
      setArticles((prev) =>
        prev.map((art) =>
          art.id === a.id
            ? {
                ...art,
                published: next,
                published_at: next ? art.published_at ?? nowIso : undefined,
                updated_at: nowIso,
              }
            : art
        )
      );
    }
  };

  if (articles.length === 0) {
    return <p style={{ color: 'var(--color-muted)' }}>No articles yet.</p>;
  }

  return (
    <div style={{ background: 'white', borderRadius: '10px', overflow: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 700 }}>
        <thead style={{ background: 'var(--color-sky)' }}>
          <tr>
            <th style={{ textAlign: 'left', padding: '0.75rem', fontSize: '0.8rem' }}>Title</th>
            <th style={{ textAlign: 'left', padding: '0.75rem', fontSize: '0.8rem' }}>Status</th>
            <th style={{ textAlign: 'left', padding: '0.75rem', fontSize: '0.8rem' }}>Category</th>
            <th style={{ textAlign: 'left', padding: '0.75rem', fontSize: '0.8rem' }}>Date</th>
            <th style={{ textAlign: 'left', padding: '0.75rem', fontSize: '0.8rem' }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {articles.map((a) => (
            <tr key={a.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
              <td style={{ padding: '0.75rem', fontWeight: 600 }}>{a.title}</td>
              <td style={{ padding: '0.75rem' }}>
                <span
                  style={{
                    background: a.published ? '#D1FAE5' : '#E5E7EB',
                    color: a.published ? '#065F46' : '#374151',
                    padding: '0.15rem 0.6rem',
                    borderRadius: '999px',
                    fontSize: '0.72rem',
                    fontWeight: 600,
                    textTransform: 'uppercase',
                  }}
                >
                  {a.published ? 'Published' : 'Draft'}
                </span>
              </td>
              <td style={{ padding: '0.75rem', fontSize: '0.85rem' }}>{a.category}</td>
              <td style={{ padding: '0.75rem', fontSize: '0.85rem' }}>
                {new Date(a.created_at).toLocaleDateString()}
              </td>
              <td style={{ padding: '0.75rem' }}>
                <Link
                  href={`/admin/blog/${a.id}`}
                  style={{ color: 'var(--color-cedar)', fontSize: '0.85rem', textDecoration: 'none', marginRight: '0.75rem' }}
                >
                  Edit
                </Link>
                <button
                  onClick={() => togglePublish(a)}
                  style={{
                    background: 'transparent',
                    color: 'var(--color-bark)',
                    border: '1px solid var(--color-border)',
                    padding: '0.25rem 0.6rem',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '0.78rem',
                  }}
                >
                  {a.published ? 'Unpublish' : 'Publish'}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
