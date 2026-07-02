'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function StickyMobileCTA() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => setVisible(window.scrollY > 400);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (!visible) return null;

  return (
    <div
      className="md:hidden"
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 40,
        display: 'flex',
        gap: '0',
        boxShadow: '0 -4px 20px rgba(0,0,0,0.15)',
      }}
    >
      <Link
        href={`tel:${process.env.NEXT_PUBLIC_BUSINESS_PHONE}`}
        style={{
          flex: 1,
          background: 'var(--color-forest)',
          color: 'white',
          textAlign: 'center',
          padding: '1rem',
          fontWeight: 600,
          fontSize: '0.95rem',
          textDecoration: 'none',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '0.5rem',
          minHeight: '56px',
        }}
      >
        📞 Call Now
      </Link>
      <Link
        href="/quote"
        style={{
          flex: 1,
          background: 'var(--color-cedar)',
          color: 'white',
          textAlign: 'center',
          padding: '1rem',
          fontWeight: 700,
          fontSize: '0.95rem',
          textDecoration: 'none',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '0.5rem',
          minHeight: '56px',
        }}
      >
        Get a Quote →
      </Link>
    </div>
  );
}
