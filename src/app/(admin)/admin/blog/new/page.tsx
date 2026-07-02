import Link from 'next/link';
import BlogArticleForm from '@/components/BlogArticleForm';

export default function NewBlogArticlePage() {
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
        New Article
      </h1>
      <BlogArticleForm />
    </div>
  );
}
