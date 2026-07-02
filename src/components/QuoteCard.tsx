import Link from 'next/link';
import type { QuoteRequest, QuoteStatus } from '@/types';

interface QuoteCardProps {
  quote: QuoteRequest;
}

const STATUS_STYLES: Record<QuoteStatus, { bg: string; fg: string; label: string }> = {
  pending: { bg: '#FEF3C7', fg: '#92400E', label: 'Pending' },
  reviewed: { bg: '#DBEAFE', fg: '#1E40AF', label: 'Reviewed' },
  approved: { bg: '#D1FAE5', fg: '#065F46', label: 'Approved' },
  declined: { bg: '#FEE2E2', fg: '#991B1B', label: 'Declined' },
};

function relativeDate(iso: string): string {
  const d = new Date(iso);
  const diff = Date.now() - d.getTime();
  const day = 86_400_000;
  if (diff < day) return 'Today';
  if (diff < day * 2) return 'Yesterday';
  if (diff < day * 7) return `${Math.floor(diff / day)}d ago`;
  return d.toLocaleDateString();
}

export default function QuoteCard({ quote }: QuoteCardProps) {
  const truncated =
    quote.job_description.length > 120
      ? quote.job_description.slice(0, 120) + '…'
      : quote.job_description;
  const statusStyle = STATUS_STYLES[quote.status];

  return (
    <div
      style={{
        background: 'white',
        borderRadius: '10px',
        padding: '1rem 1.25rem',
        boxShadow: 'var(--shadow-card)',
        border: '1px solid var(--color-border)',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.5rem',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <strong style={{ color: 'var(--color-bark)' }}>{quote.customer_name}</strong>
        <span style={{ color: 'var(--color-muted)', fontSize: '0.8rem' }}>
          {relativeDate(quote.created_at)}
        </span>
      </div>
      <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
        <span
          style={{
            background: statusStyle.bg,
            color: statusStyle.fg,
            padding: '0.15rem 0.55rem',
            borderRadius: '999px',
            fontSize: '0.72rem',
            fontWeight: 600,
            textTransform: 'uppercase',
            letterSpacing: '0.4px',
          }}
        >
          {statusStyle.label}
        </span>
        {quote.is_urgent && (
          <span
            style={{
              background: 'var(--color-emergency)',
              color: 'white',
              padding: '0.15rem 0.55rem',
              borderRadius: '999px',
              fontSize: '0.72rem',
              fontWeight: 700,
              letterSpacing: '0.4px',
            }}
          >
            🚨 URGENT
          </span>
        )}
      </div>
      <p style={{ margin: 0, color: 'var(--color-bark)', fontSize: '0.92rem', lineHeight: 1.5 }}>
        {truncated}
      </p>
      {quote.ai_estimated_labour && (
        <p style={{ margin: 0, color: 'var(--color-muted)', fontSize: '0.8rem' }}>
          Est. effort: {quote.ai_estimated_labour}
        </p>
      )}
      <Link
        href={`/admin/quotes/${quote.id}`}
        style={{
          color: 'var(--color-cedar)',
          fontWeight: 600,
          fontSize: '0.85rem',
          textDecoration: 'none',
        }}
      >
        View Details →
      </Link>
    </div>
  );
}
