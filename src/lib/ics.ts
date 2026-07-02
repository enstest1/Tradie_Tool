// ============================================================
// Universal .ics calendar invite generation — attached to the booking
// confirmation email so the appointment lands in ANY phone calendar
// (Apple / Gmail / Outlook) with zero setup from the customer.
//
// Times are emitted as floating local times (no TZID): for a local,
// in-person service business the customer and the job share a timezone,
// and floating times avoid shipping a VTIMEZONE block.
// ============================================================
import type { Appointment } from '@/types';
import { site } from '@/lib/site';

/** Map the booking form's time-window labels to [startHour, endHour]. */
function timeWindow(label: string): [number, number] {
  const l = label.toLowerCase();
  if (l.includes('morning')) return [8, 12];
  if (l.includes('afternoon')) return [12, 17];
  return [9, 17]; // "Flexible" or unknown → business day
}

function icsDate(dateStr: string, hour: number): string {
  // dateStr is YYYY-MM-DD (validated at the API boundary)
  return `${dateStr.replace(/-/g, '')}T${String(hour).padStart(2, '0')}0000`;
}

function escapeText(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

/** Build the .ics file contents for a booked appointment. */
export function buildAppointmentIcs(appointment: Appointment): string {
  const [startHour, endHour] = timeWindow(appointment.appointment_time);
  const summary = `${site.name} — ${appointment.job_summary.substring(0, 60)}`;
  const description =
    `${appointment.job_summary}\n\n` +
    `Time window: ${appointment.appointment_time}\n` +
    `Questions or changes? Call ${site.phone}.`;

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    `PRODID:-//${escapeText(site.name)}//Booking//EN`,
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:appt-${appointment.id}@${site.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
    `DTSTAMP:${icsDate(appointment.appointment_date, startHour)}`,
    `DTSTART:${icsDate(appointment.appointment_date, startHour)}`,
    `DTEND:${icsDate(appointment.appointment_date, endHour)}`,
    `SUMMARY:${escapeText(summary)}`,
    `DESCRIPTION:${escapeText(description)}`,
    'STATUS:CONFIRMED',
    'BEGIN:VALARM',
    'TRIGGER:-PT2H',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeText(`Reminder: ${site.name} appointment`)}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}
