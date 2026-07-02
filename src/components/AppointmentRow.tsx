'use client';
import { useState } from 'react';
import type { Appointment, AppointmentStatus } from '@/types';

interface AppointmentRowProps {
  appointment: Appointment;
  onSendReminder: (id: string) => Promise<void>;
  onMarkComplete: (id: string) => Promise<void>;
}

const STATUS_STYLES: Record<AppointmentStatus, { bg: string; fg: string; label: string }> = {
  confirmed: { bg: '#DBEAFE', fg: '#1E40AF', label: 'Confirmed' },
  completed: { bg: '#D1FAE5', fg: '#065F46', label: 'Completed' },
  cancelled: { bg: '#FEE2E2', fg: '#991B1B', label: 'Cancelled' },
};

export default function AppointmentRow({
  appointment,
  onSendReminder,
  onMarkComplete,
}: AppointmentRowProps) {
  const [sendingReminder, setSendingReminder] = useState(false);
  const [marking, setMarking] = useState(false);
  const [reviewMsg, setReviewMsg] = useState<string | null>(null);
  const status = STATUS_STYLES[appointment.status];

  const handleReminder = async () => {
    setSendingReminder(true);
    try {
      await onSendReminder(appointment.id);
    } finally {
      setSendingReminder(false);
    }
  };

  const handleComplete = async () => {
    setMarking(true);
    try {
      await onMarkComplete(appointment.id);
      setReviewMsg('Review SMS scheduled for 2 hours from now');
    } finally {
      setMarking(false);
    }
  };

  const truncated =
    appointment.job_summary.length > 80
      ? appointment.job_summary.slice(0, 80) + '…'
      : appointment.job_summary;

  return (
    <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
      <td style={{ padding: '0.75rem' }}>
        <div style={{ fontWeight: 600 }}>{appointment.customer_name}</div>
        <a
          href={`tel:${appointment.customer_phone}`}
          style={{ fontSize: '0.8rem', color: 'var(--color-cedar)', textDecoration: 'none' }}
        >
          {appointment.customer_phone}
        </a>
      </td>
      <td style={{ padding: '0.75rem', fontSize: '0.9rem' }}>
        {appointment.appointment_date}
        <br />
        <span style={{ color: 'var(--color-muted)' }}>{appointment.appointment_time}</span>
      </td>
      <td style={{ padding: '0.75rem', fontSize: '0.9rem' }}>{truncated}</td>
      <td style={{ padding: '0.75rem' }}>
        <span
          style={{
            background: status.bg,
            color: status.fg,
            padding: '0.15rem 0.6rem',
            borderRadius: '999px',
            fontSize: '0.75rem',
            fontWeight: 600,
            textTransform: 'uppercase',
            letterSpacing: '0.4px',
          }}
        >
          {status.label}
        </span>
      </td>
      <td style={{ padding: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
        <button
          disabled={appointment.reminder_sent || sendingReminder}
          onClick={handleReminder}
          style={{
            background: appointment.reminder_sent ? 'var(--color-success)' : 'var(--color-forest)',
            color: 'white',
            border: 'none',
            padding: '0.4rem 0.7rem',
            borderRadius: '6px',
            fontSize: '0.8rem',
            cursor: appointment.reminder_sent ? 'default' : sendingReminder ? 'wait' : 'pointer',
            opacity: sendingReminder ? 0.7 : 1,
            minHeight: '32px',
          }}
        >
          {appointment.reminder_sent ? 'Sent ✓' : sendingReminder ? 'Sending…' : 'Send Reminder'}
        </button>
        {appointment.status !== 'completed' ? (
          <button
            disabled={marking}
            onClick={handleComplete}
            style={{
              background: 'var(--color-cedar)',
              color: 'white',
              border: 'none',
              padding: '0.4rem 0.7rem',
              borderRadius: '6px',
              fontSize: '0.8rem',
              cursor: marking ? 'wait' : 'pointer',
              opacity: marking ? 0.7 : 1,
              minHeight: '32px',
            }}
          >
            {marking ? 'Marking…' : 'Mark Complete'}
          </button>
        ) : (
          <span style={{ fontSize: '0.75rem', color: 'var(--color-success)' }}>
            ✓ Completed
          </span>
        )}
        {reviewMsg && (
          <span style={{ fontSize: '0.72rem', color: 'var(--color-muted)' }}>{reviewMsg}</span>
        )}
      </td>
    </tr>
  );
}
