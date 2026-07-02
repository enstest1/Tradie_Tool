// TrustBar — proximity-anchored social proof, placed above the hero headline
// and within ~50px of every primary CTA on the page.
import { site } from '@/lib/site';

interface TrustBarProps {
  reviewCount: number; // Real count once known; 0 renders a fallback phrase
  variant?: 'dark' | 'light'; // dark = white text (for forest backgrounds), light = dark text
}

export default function TrustBar({ reviewCount, variant = 'dark' }: TrustBarProps) {
  const textColor = variant === 'dark' ? 'rgba(255,255,255,0.9)' : 'var(--color-bark)';
  const starColor = 'var(--color-gold)';

  return (
    <div
      className="mono"
      style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}
    >
      <span style={{ color: starColor, fontSize: '1.05rem', letterSpacing: '2px' }}>★★★★★</span>
      <span style={{ color: textColor, fontSize: '0.82rem', fontWeight: 600 }}>
        {reviewCount > 0 ? `${reviewCount} Google Reviews` : `Trusted in ${site.location}`}
      </span>
      <span style={{ color: textColor, opacity: 0.5, fontSize: '0.8rem' }}>·</span>
      <span style={{ color: textColor, fontSize: '0.82rem', opacity: 0.8 }}>
        Response within {site.responseWindow} (during business hours)
      </span>
    </div>
  );
}
