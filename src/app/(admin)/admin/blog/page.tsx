import Link from 'next/link';
import { createServiceClient } from '@/lib/supabase/server';
import BlogListClient from './BlogListClient';
import type { BlogArticle } from '@/types';

async function getArticles(): Promise<BlogArticle[]> {
  const supabase = createServiceClient();
  const { data } = await supabase
    .from('blog_articles')
    .select('*')
    .order('created_at', { ascending: false });
  return (data as BlogArticle[]) ?? [];
}

export default async function AdminBlogPage() {
  const articles = await getArticles();
  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '2rem 1.25rem' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1.5rem',
          flexWrap: 'wrap',
          gap: '0.5rem',
        }}
      >
        <h1
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '2rem',
            color: 'var(--color-forest)',
          }}
        >
          Blog Articles
        </h1>
        <Link href="/admin/blog/new" className="btn-primary">
          + New Article
        </Link>
      </div>
      <BlogListClient articles={articles} />
    </div>
  );
}
