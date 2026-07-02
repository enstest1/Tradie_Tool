import Link from 'next/link';
import { notFound } from 'next/navigation';
import { createServiceClient } from '@/lib/supabase/server';
import BlogArticleForm from '@/components/BlogArticleForm';
import type { BlogArticle } from '@/types';

async function getArticle(id: string): Promise<BlogArticle | null> {
  const supabase = createServiceClient();
  const { data } = await supabase.from('blog_articles').select('*').eq('id', id).single();
  return (data as BlogArticle) ?? null;
}

export default async function EditBlogArticlePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const article = await getArticle(id);
  if (!article) notFound();

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: '2rem 1.25rem' }}>
      <Link href="/admin/blog" style={{ color: 'var(--color-cedar)', fontSize: '0.9rem', textDecoration: 'none' }}>
        ← All Articles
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
        Edit Article
      </h1>
      <BlogArticleForm article={article} />
    </div>
  );
}
