'use client';
import { useCallback, useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import AppointmentRow from '@/components/AppointmentRow';
import type { Appointment } from '@/types';

type Tab = 'upcoming' | 'completed';

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState<Tab>('upcoming');
  const [error, setError] = useState<string | null>(null);

  // Note: loading starts true and only refetches keep prior content on screen,
  // so no synchronous setLoading(true) inside the effect-triggered fetch.
  const fetchAll = useCallback(async () => {
    const supabase = createClient();
    const { data, error: err } = await supabase
      .from('appointments')
      .select('*')
      .order('appointment_date', { ascending: true });
    if (err) {
      setError(err.message);
    } else {
      setAppointments((data as Appointment[]) ?? []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    // Defer to a microtask so no setState runs synchronously in the effect body.
    void Promise.resolve().then(fetchAll);
  }, [fetchAll]);

  const sendReminder = async (id: string) => {
    const res = await fetch('/api/send-reminder', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ appointment_id: id }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error ?? 'Send failed');
    }
    await fetchAll();
  };

  const markComplete = async (id: string) => {
    const res = await fetch('/api/send-review-request', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ appointment_id: id }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error ?? 'Update failed');
    }
    await fetchAll();
  };

  const visible =
    active === 'upcoming'
      ? appointments.filter((a) => a.status !== 'completed')
      : appointments.filter((a) => a.status === 'completed');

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
        Appointments
      </h1>
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem' }}>
        {(['upcoming', 'completed'] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setActive(t)}
            style={{
              background: active === t ? 'var(--color-cedar)' : 'white',
              color: active === t ? 'white' : 'var(--color-bark)',
              border: '1px solid ' + (active === t ? 'var(--color-cedar)' : 'var(--color-border)'),
              padding: '0.4rem 1rem',
              borderRadius: '999px',
              fontSize: '0.85rem',
              fontWeight: 600,
              cursor: 'pointer',
              textTransform: 'capitalize',
            }}
          >
            {t}
          </button>
        ))}
      </div>
      {error && <p style={{ color: 'var(--color-emergency)' }}>{error}</p>}
      {loading ? (
        <p>Loading…</p>
      ) : visible.length === 0 ? (
        <p style={{ color: 'var(--color-muted)' }}>No appointments here.</p>
      ) : (
        <div style={{ background: 'white', borderRadius: '10px', overflow: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 800 }}>
            <thead style={{ background: 'var(--color-sky)' }}>
              <tr>
                <th style={{ textAlign: 'left', padding: '0.75rem', fontSize: '0.8rem' }}>Customer</th>
                <th style={{ textAlign: 'left', padding: '0.75rem', fontSize: '0.8rem' }}>When</th>
                <th style={{ textAlign: 'left', padding: '0.75rem', fontSize: '0.8rem' }}>Job</th>
                <th style={{ textAlign: 'left', padding: '0.75rem', fontSize: '0.8rem' }}>Status</th>
                <th style={{ textAlign: 'left', padding: '0.75rem', fontSize: '0.8rem' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((a) => (
                <AppointmentRow
                  key={a.id}
                  appointment={a}
                  onSendReminder={sendReminder}
                  onMarkComplete={markComplete}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
