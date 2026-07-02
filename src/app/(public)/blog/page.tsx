import Link from 'next/link';
import { createServiceClient } from '@/lib/supabase/server';
import SiteNav from '@/components/SiteNav';
import SiteFooter from '@/components/SiteFooter';
import type { BlogArticle } from '@/types';

async function getArticles(): Promise<BlogArticle[]> {
  try {
    const supabase = createServiceClient();
    const { data } = await supabase
      .from('blog_articles')
      .select('*')
      .eq('published', true)
      .order('published_at', { ascending: false });
    return (data as BlogArticle[]) ?? [];
  } catch {
    return [];
  }
}

export default async function BlogIndexPage() {
  const articles = await getArticles();

  return (
    <>
      <SiteNav />
      <main style={{ maxWidth: 1100, margin: '0 auto', padding: '3rem 1.5rem' }}>
        <h1
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '2.5rem',
            color: 'var(--color-forest)',
            marginBottom: '0.5rem',
          }}
        >
          Homeowner Tips & Guides
        </h1>
        <p style={{ color: 'var(--color-muted)', marginBottom: '2rem' }}>
          Practical advice from 40 years in the trades.
        </p>

        {articles.length === 0 ? (
          <p
            style={{
              textAlign: 'center',
              color: 'var(--color-muted)',
              fontStyle: 'italic',
              padding: '2rem 0',
            }}
          >
            New articles are on the way — check back soon.
          </p>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              gap: '1.25rem',
            }}
          >
            {articles.map((a) => (
              <Link
                key={a.id}
                href={`/blog/${a.slug}`}
                style={{
                  background: 'white',
                  border: '1px solid var(--color-border)',
                  borderRadius: '10px',
                  padding: '1.5rem',
                  textDecoration: 'none',
                  color: 'var(--color-bark)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.5rem',
                }}
              >
                <span
                  style={{
                    background: 'var(--color-sky)',
                    color: 'var(--color-forest)',
                    padding: '0.15rem 0.6rem',
                    borderRadius: '999px',
                    fontSize: '0.7rem',
                    fontWeight: 600,
                    alignSelf: 'flex-start',
                  }}
                >
                  {a.category}
                </span>
                <h2
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: '1.2rem',
                    color: 'var(--color-forest)',
                    margin: 0,
                  }}
                >
                  {a.title}
                </h2>
                <p style={{ color: 'var(--color-bark)', fontSize: '0.9rem', lineHeight: 1.5, margin: 0 }}>
                  {a.excerpt}
                </p>
                <span
                  style={{
                    color: 'var(--color-cedar)',
                    fontWeight: 600,
                    fontSize: '0.85rem',
                    marginTop: 'auto',
                  }}
                >
                  Read More →
                </span>
              </Link>
            ))}
          </div>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
