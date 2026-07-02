'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Menu, X } from 'lucide-react';

const LINKS = [
  { href: '/services', label: 'Services' },
  { href: '/portfolio', label: 'Portfolio' },
  { href: '/blog', label: 'Blog' },
];

export default function SiteNav() {
  const [open, setOpen] = useState(false);

  return (
    <nav
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 30,
        background: 'var(--color-forest)',
        color: 'white',
        padding: '0.85rem 1.25rem',
        boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
      }}
    >
      <div
        style={{
          maxWidth: 1200,
          margin: '0 auto',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Link
          href="/"
          style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 700,
            fontSize: '1.25rem',
            color: 'white',
            textDecoration: 'none',
          }}
        >
          {process.env.NEXT_PUBLIC_BUSINESS_NAME}
        </Link>

        <div className="hidden md:flex" style={{ alignItems: 'center', gap: '1.25rem' }}>
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              style={{
                color: 'rgba(255,255,255,0.92)',
                textDecoration: 'none',
                fontFamily: 'var(--font-ui)',
                fontSize: '0.82rem',
                fontWeight: 500,
                letterSpacing: '0.02em',
              }}
            >
              {l.label}
            </Link>
          ))}
          <Link
            href="/quote"
            style={{
              background: 'var(--color-cedar)',
              color: 'white',
              padding: '0.5rem 1.1rem',
              borderRadius: '999px',
              textDecoration: 'none',
              fontFamily: 'var(--font-ui)',
              fontWeight: 600,
              fontSize: '0.82rem',
              letterSpacing: '0.02em',
              minHeight: '40px',
              display: 'inline-flex',
              alignItems: 'center',
            }}
          >
            Get a Quote
          </Link>
          <Link
            href="/emergency"
            style={{
              color: 'var(--color-gold)',
              textDecoration: 'none',
              fontFamily: 'var(--font-ui)',
              fontSize: '0.82rem',
              fontWeight: 600,
              letterSpacing: '0.02em',
            }}
          >
            ★ Emergency
          </Link>
        </div>

        <button
          aria-label="Toggle menu"
          onClick={() => setOpen((o) => !o)}
          className="md:hidden"
          style={{
            background: 'transparent',
            color: 'white',
            border: 'none',
            cursor: 'pointer',
            padding: 4,
          }}
        >
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {open && (
        <div
          className="md:hidden"
          style={{
            marginTop: '0.85rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.5rem',
          }}
        >
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              style={{
                color: 'white',
                textDecoration: 'none',
                padding: '0.6rem 0.5rem',
                fontFamily: 'var(--font-ui)',
                fontSize: '0.9rem',
                letterSpacing: '0.02em',
                fontWeight: 500,
              }}
            >
              {l.label}
            </Link>
          ))}
          <Link
            href="/quote"
            onClick={() => setOpen(false)}
            style={{
              background: 'var(--color-cedar)',
              color: 'white',
              padding: '0.85rem 1rem',
              borderRadius: '6px',
              textAlign: 'center',
              textDecoration: 'none',
              fontWeight: 700,
              minHeight: '48px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            Get a Quote →
          </Link>
          <Link
            href="/emergency"
            onClick={() => setOpen(false)}
            style={{
              background: 'var(--color-emergency)',
              color: 'white',
              padding: '0.85rem 1rem',
              borderRadius: '6px',
              textAlign: 'center',
              textDecoration: 'none',
              fontWeight: 700,
              minHeight: '48px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            🚨 Emergency Request
          </Link>
        </div>
      )}
    </nav>
  );
}
