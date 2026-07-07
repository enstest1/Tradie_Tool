import { createServiceClient } from '@/lib/supabase/server';
import QuoteCard from '@/components/QuoteCard';
import type { QuoteRequest } from '@/types';

type StatCard = { label: string; value: number; bg: string; fg: string };

async function getStats() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (
    !supabaseUrl ||
    !serviceKey ||
    supabaseUrl.includes('REPLACE_ME') ||
    serviceKey === 'REPLACE_ME'
  ) {
    return null;
  }

  try {
    const supabase = createServiceClient();
  const todayStr = new Date().toISOString().split('T')[0];

  const [pendingQuotes, todaysAppts, awaitingPayment, urgentQuotes, recentQuotes, urgentJobs, corrections] =
    await Promise.all([
      supabase
        .from('quote_requests')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'pending'),
      supabase
        .from('appointments')
        .select('id', { count: 'exact', head: true })
        .eq('appointment_date', todayStr)
        .eq('status', 'confirmed'),
      supabase
        .from('invoices')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'sent'),
      supabase
        .from('quote_requests')
        .select('id', { count: 'exact', head: true })
        .eq('is_urgent', true)
        .eq('status', 'pending'),
      supabase
        .from('quote_requests')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(5),
      supabase
        .from('quote_requests')
        .select('*')
        .eq('is_urgent', true)
        .eq('status', 'pending')
        .order('created_at', { ascending: false }),
      supabase
        .from('quote_corrections')
        .select('ai_estimate_low_cents, ai_estimate_high_cents, final_invoice_cents')
        .order('created_at', { ascending: false })
        .limit(10),
    ]);

  // AI estimate accuracy over the last 10 logged jobs: count those where the
  // real invoice landed within $50 of the AI range's midpoint.
  const WITHIN_CENTS = 5000;
  const corr = (corrections.data ?? []) as {
    ai_estimate_low_cents: number | null;
    ai_estimate_high_cents: number | null;
    final_invoice_cents: number;
  }[];
  const scored = corr.filter((c) => c.ai_estimate_low_cents != null && c.ai_estimate_high_cents != null);
  const withinCount = scored.filter((c) => {
    const mid = ((c.ai_estimate_low_cents as number) + (c.ai_estimate_high_cents as number)) / 2;
    return Math.abs(c.final_invoice_cents - mid) <= WITHIN_CENTS;
  }).length;

  return {
    pending: pendingQuotes.count ?? 0,
    appointments: todaysAppts.count ?? 0,
    awaiting: awaitingPayment.count ?? 0,
    urgent: urgentQuotes.count ?? 0,
    recent: (recentQuotes.data ?? []) as QuoteRequest[],
    urgentJobs: (urgentJobs.data ?? []) as QuoteRequest[],
    accuracy: { within: withinCount, total: scored.length },
  };
  } catch (err) {
    console.error('[AdminDashboard] Failed to load stats:', err);
    return null;
  }
}

export default async function AdminDashboardPage() {
  const stats = await getStats();

  if (!stats) {
    return (
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '2rem 1.25rem' }}>
        <h1
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '2rem',
            color: 'var(--color-forest)',
            marginBottom: '1rem',
          }}
        >
          Dashboard
        </h1>
        <div
          style={{
            background: '#FEF3C7',
            border: '1px solid #FCD34D',
            padding: '1.25rem',
            borderRadius: '10px',
            color: '#92400E',
          }}
        >
          <strong>Database not connected.</strong> Add your Supabase keys to{' '}
          <code>.env.local</code>, run the migration in{' '}
          <code>supabase/migrations/001_initial_schema.sql</code>, set your owner UUID in the RLS
          policies, then restart the dev server.
        </div>
      </div>
    );
  }

  const cards: StatCard[] = [
    { label: 'Pending Quotes', value: stats.pending, bg: '#FEF3C7', fg: '#92400E' },
    { label: "Today's Appointments", value: stats.appointments, bg: '#DBEAFE', fg: '#1E40AF' },
    { label: 'Awaiting Payment', value: stats.awaiting, bg: '#D1FAE5', fg: '#065F46' },
    { label: 'Urgent Jobs', value: stats.urgent, bg: '#FEE2E2', fg: '#991B1B' },
  ];

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '2rem 1.25rem' }}>
      <h1
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: '2rem',
          color: 'var(--color-forest)',
          marginBottom: '1.5rem',
        }}
      >
        Dashboard
      </h1>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '1rem',
          marginBottom: '2.5rem',
        }}
      >
        {cards.map((c) => (
          <div
            key={c.label}
            style={{
              background: c.bg,
              color: c.fg,
              padding: '1.25rem',
              borderRadius: '10px',
            }}
          >
            <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>{c.label}</div>
            <div style={{ fontSize: '2.25rem', fontWeight: 700 }}>{c.value}</div>
          </div>
        ))}
      </div>

      {/* AI estimate accuracy — encourages logging final costs to keep tuning */}
      <div
        style={{
          background: 'var(--color-sky)',
          border: '1px solid var(--color-border)',
          borderRadius: '10px',
          padding: '1rem 1.25rem',
          marginBottom: '2.5rem',
          fontSize: '0.95rem',
          color: 'var(--color-forest)',
        }}
      >
        {stats.accuracy.total > 0 ? (
          <>
            🎯 <strong>Your AI was within $50 on {stats.accuracy.within} of your last{' '}
            {stats.accuracy.total} jobs.</strong>{' '}
            <span style={{ color: 'var(--color-muted)' }}>
              Keep logging final costs on each quote to sharpen it.
            </span>
          </>
        ) : (
          <span style={{ color: 'var(--color-muted)' }}>
            💡 Log the final cost on completed quotes to start tracking AI estimate accuracy.
          </span>
        )}
      </div>

      {stats.urgentJobs.length > 0 && (
        <section
          style={{
            background: '#FEF2F2',
            border: '1px solid #FECACA',
            borderRadius: '12px',
            padding: '1.25rem',
            marginBottom: '2rem',
          }}
        >
          <h2 style={{ fontFamily: 'var(--font-display)', color: '#991B1B', marginBottom: '0.75rem' }}>
            🚨 Urgent Jobs Awaiting Response
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '0.85rem' }}>
            {stats.urgentJobs.map((q) => (
              <QuoteCard key={q.id} quote={q} />
            ))}
          </div>
        </section>
      )}

      <section>
        <h2
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '1.4rem',
            color: 'var(--color-forest)',
            marginBottom: '1rem',
          }}
        >
          Recent Quote Requests
        </h2>
        {stats.recent.length === 0 ? (
          <p style={{ color: 'var(--color-muted)' }}>No quotes yet.</p>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '0.85rem' }}>
            {stats.recent.map((q) => (
              <QuoteCard key={q.id} quote={q} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
