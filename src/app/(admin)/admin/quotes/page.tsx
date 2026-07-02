import { createServiceClient } from '@/lib/supabase/server';
import QuotesFilter from './QuotesFilter';
import type { QuoteRequest } from '@/types';

async function getQuotes(): Promise<QuoteRequest[]> {
  const supabase = createServiceClient();
  const { data } = await supabase
    .from('quote_requests')
    .select('*')
    .order('created_at', { ascending: false });
  return (data as QuoteRequest[]) ?? [];
}

export default async function AdminQuotesPage() {
  const quotes = await getQuotes();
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
        Quote Requests
      </h1>
      <QuotesFilter quotes={quotes} />
    </div>
  );
}
