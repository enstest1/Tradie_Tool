import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import ReactMarkdown from 'react-markdown';
import { createServiceClient } from '@/lib/supabase/server';
import SiteNav from '@/components/SiteNav';
import SiteFooter from '@/components/SiteFooter';
import type { BlogArticle } from '@/types';

async function getArticle(slug: string): Promise<BlogArticle | null> {
  try {
    const supabase = createServiceClient();
    const { data } = await supabase
      .from('blog_articles')
      .select('*')
      .eq('slug', slug)
      .eq('published', true)
      .single();
    return (data as BlogArticle) ?? null;
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) return { title: 'Article not found' };
  return {
    title: article.title,
    description: article.meta_description ?? article.excerpt,
  };
}

export default async function BlogArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) notFound();

  return (
    <>
      <SiteNav />
      <main style={{ maxWidth: 720, margin: '0 auto', padding: '3rem 1.5rem' }}>
        <Link href="/blog" style={{ color: 'var(--color-cedar)', fontSize: '0.9rem', textDecoration: 'none' }}>
          ← All Articles
        </Link>
        <span
          style={{
            display: 'inline-block',
            background: 'var(--color-sky)',
            color: 'var(--color-forest)',
            padding: '0.2rem 0.7rem',
            borderRadius: '999px',
            fontSize: '0.7rem',
            fontWeight: 600,
            marginTop: '1rem',
            marginBottom: '0.75rem',
          }}
        >
          {article.category}
        </span>
        <h1
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '2.5rem',
            color: 'var(--color-forest)',
            marginBottom: '1rem',
          }}
        >
          {article.title}
        </h1>
        <article
          style={{
            color: 'var(--color-bark)',
            lineHeight: 1.75,
            fontSize: '1.05rem',
          }}
        >
          <ReactMarkdown>{article.content}</ReactMarkdown>
        </article>
      </main>

      <section className="section-dark" style={{ textAlign: 'center' }}>
        <div style={{ maxWidth: 600, margin: '0 auto' }}>
          <h2
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '1.75rem',
              color: 'white',
              marginBottom: '0.5rem',
            }}
          >
            Need help with this?
          </h2>
          <p style={{ color: 'var(--color-stone)', marginBottom: '1.25rem' }}>
            Upload a few photos and get a same-day estimate.
          </p>
          <Link href="/quote" className="btn-primary">
            Get a Free Quote →
          </Link>
        </div>
      </section>

      <SiteFooter />
    </>
  );
}
