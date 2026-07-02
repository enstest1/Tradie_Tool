import type { Metadata } from 'next';
import { Playfair_Display, Inter } from 'next/font/google';
import localFont from 'next/font/local';
import { Analytics } from '@vercel/analytics/react';
import RootClientWidgets from '@/components/RootClientWidgets';
import './globals.css';

// Editorial display serif — big headlines only.
const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-display',
  display: 'swap',
});

// Workhorse body sans — paragraphs and long-form text.
const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-body',
  display: 'swap',
});

// CommitMono (self-hosted) — UI chrome: labels, buttons, nav, kickers, numbers.
const commitMono = localFont({
  variable: '--font-mono',
  display: 'swap',
  src: [
    { path: './fonts/commit-mono-latin-400-normal.woff2', weight: '400', style: 'normal' },
    { path: './fonts/commit-mono-latin-400-italic.woff2', weight: '400', style: 'italic' },
    { path: './fonts/commit-mono-latin-700-normal.woff2', weight: '700', style: 'normal' },
  ],
});

export const metadata: Metadata = {
  title: {
    default: `${process.env.NEXT_PUBLIC_BUSINESS_NAME} | Vancouver, BC`,
    template: `%s | ${process.env.NEXT_PUBLIC_BUSINESS_NAME}`,
  },
  description:
    'Professional handyman services across Vancouver, Burnaby, Surrey and the Lower Mainland. 40+ years experience. Decks, fences, cabinetry, plumbing, electrical. Same-day quote with photo upload.',
  openGraph: {
    type: 'website',
    locale: 'en_CA',
    siteName: process.env.NEXT_PUBLIC_BUSINESS_NAME,
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${playfair.variable} ${inter.variable} ${commitMono.variable}`}>
      <body>
        {children}
        <RootClientWidgets />
        <Analytics />
        {/* Bottom padding spacer so the sticky bar doesn't overlap content on mobile */}
        <div className="md:hidden" style={{ height: '56px' }} />
      </body>
    </html>
  );
}
