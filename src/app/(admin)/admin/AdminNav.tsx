'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

const LINKS = [
  { href: '/admin', label: 'Dashboard' },
  { href: '/admin/quotes', label: 'Quotes' },
  { href: '/admin/appointments', label: 'Appointments' },
  { href: '/admin/invoices', label: 'Invoices' },
  { href: '/admin/portfolio', label: 'Portfolio' },
  { href: '/admin/blog', label: 'Blog' },
  { href: '/admin/emergency', label: 'Emergency' },
];

export default function AdminNav({ email }: { email: string }) {
  const router = useRouter();
  const signOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/admin/login');
    router.refresh();
  };

  return (
    <nav
      style={{
        background: 'var(--color-forest)',
        color: 'white',
        padding: '0.85rem 1.25rem',
      }}
    >
      <div
        style={{
          maxWidth: 1200,
          margin: '0 auto',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.5rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <Link
            href="/admin"
            style={{
              fontFamily: 'var(--font-display)',
              fontWeight: 700,
              color: 'white',
              textDecoration: 'none',
              fontSize: '1.1rem',
            }}
          >
            Admin
          </Link>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            {LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                style={{
                  color: 'rgba(255,255,255,0.85)',
                  textDecoration: 'none',
                  fontSize: '0.85rem',
                  fontWeight: 500,
                }}
              >
                {l.label}
              </Link>
            ))}
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <span style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.7)' }}>{email}</span>
          <button
            onClick={signOut}
            style={{
              background: 'transparent',
              color: 'white',
              border: '1px solid rgba(255,255,255,0.5)',
              padding: '0.3rem 0.7rem',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '0.8rem',
            }}
          >
            Sign Out
          </button>
        </div>
      </div>
    </nav>
  );
}
