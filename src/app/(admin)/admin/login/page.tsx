'use client';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

const supabaseConfigured =
  typeof window !== 'undefined'
    ? !process.env.NEXT_PUBLIC_SUPABASE_URL?.includes('REPLACE_ME') &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY !== 'REPLACE_ME'
    : true;

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('error') === 'auth') {
      setError('Sign-in link expired or invalid. Request a new one.');
    }
  }, []);

  const send = async () => {
    setSending(true);
    setError(null);
    try {
      if (!supabaseConfigured) {
        throw new Error(
          'Supabase is not configured. Add your project URL and anon key to .env.local, then restart the dev server.'
        );
      }
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?next=/admin`,
        },
      });
      if (error) throw error;
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send link');
    } finally {
      setSending(false);
    }
  };

  return (
    <main
      style={{
        minHeight: '80vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem 1rem',
      }}
    >
      <div
        style={{
          background: 'white',
          borderRadius: '12px',
          boxShadow: 'var(--shadow-card)',
          padding: '2.5rem',
          maxWidth: 420,
          width: '100%',
        }}
      >
        <h1
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '1.65rem',
            color: 'var(--color-forest)',
            marginBottom: '0.5rem',
          }}
        >
          Admin Sign In
        </h1>
        <p style={{ color: 'var(--color-muted)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
          Enter your email to receive a one-time sign-in link.
        </p>
        {!supabaseConfigured && (
          <div
            style={{
              background: '#FEF3C7',
              border: '1px solid #FCD34D',
              padding: '0.85rem',
              borderRadius: '8px',
              color: '#92400E',
              fontSize: '0.85rem',
              marginBottom: '1rem',
            }}
          >
            Supabase keys are still placeholders in <code>.env.local</code>. Add real values and
            restart <code>npm run dev</code> before signing in.
          </div>
        )}
        {sent ? (
          <div
            style={{
              background: 'var(--color-sky)',
              padding: '1rem',
              borderRadius: '8px',
              color: 'var(--color-forest)',
            }}
          >
            Check your email for a sign-in link.
          </div>
        ) : (
          <>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1.5px solid var(--color-border)',
                borderRadius: '6px',
                marginBottom: '0.85rem',
                fontSize: '0.95rem',
                background: 'white',
                color: 'var(--color-bark)',
                boxSizing: 'border-box',
              }}
            />
            {error && (
              <p style={{ color: 'var(--color-emergency)', fontSize: '0.85rem', marginBottom: '0.75rem' }}>
                {error}
              </p>
            )}
            <button
              className="btn-primary"
              onClick={send}
              disabled={!email || sending}
              style={{ width: '100%', opacity: sending ? 0.7 : 1 }}
            >
              {sending ? 'Sending…' : 'Send Magic Link'}
            </button>
          </>
        )}
      </div>
    </main>
  );
}
