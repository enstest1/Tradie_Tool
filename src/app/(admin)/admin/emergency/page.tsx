import { createServiceClient } from '@/lib/supabase/server';
import EmergencyListClient from './EmergencyListClient';
import type { QuoteRequest } from '@/types';

async function getUrgent(): Promise<QuoteRequest[]> {
  const supabase = createServiceClient();
  const { data } = await supabase
    .from('quote_requests')
    .select('*')
    .eq('is_urgent', true)
    .order('created_at', { ascending: false });
  return (data as QuoteRequest[]) ?? [];
}

export default async function AdminEmergencyPage() {
  const urgent = await getUrgent();
  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '2rem 1.25rem' }}>
      <div
        style={{
          background: 'var(--color-emergency)',
          color: 'white',
          padding: '1rem 1.25rem',
          borderRadius: '10px',
          marginBottom: '1.5rem',
        }}
      >
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.65rem', margin: 0 }}>
          🚨 Emergency Queue
        </h1>
        <p style={{ margin: '0.25rem 0 0', opacity: 0.9, fontSize: '0.9rem' }}>
          Respond to these as fast as possible — aim for within the hour.
        </p>
      </div>
      <EmergencyListClient items={urgent} />
    </div>
  );
}
