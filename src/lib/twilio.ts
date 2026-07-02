import twilio from 'twilio';
import type { Twilio } from 'twilio';
import type { Appointment, QuoteRequest } from '@/types';

// Lazy-construct so placeholder env values don't crash the build.
let client: Twilio | null = null;
function getClient(): Twilio {
  if (!client) {
    client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
  }
  return client;
}

export async function sendAppointmentReminder(appointment: Appointment): Promise<void> {
  const msg = `Hi ${appointment.customer_name}! Reminder from ${process.env.NEXT_PUBLIC_BUSINESS_NAME}: your appointment is confirmed for ${appointment.appointment_date} at ${appointment.appointment_time}. Questions? Call ${process.env.NEXT_PUBLIC_BUSINESS_PHONE}. Reply STOP to opt out.`;
  console.log(`[Twilio] Sending reminder → ${appointment.customer_phone}, appt ${appointment.id}`);
  const r = await getClient().messages.create({
    body: msg,
    from: process.env.TWILIO_FROM_NUMBER!,
    to: appointment.customer_phone,
  });
  console.log(`[Twilio] Reminder sent. SID: ${r.sid}`);
}

export async function sendReviewRequest(appointment: Appointment): Promise<void> {
  const msg = `Hi ${appointment.customer_name}! Thanks for choosing ${process.env.NEXT_PUBLIC_BUSINESS_NAME}. A quick Google review means the world to a small business — takes 2 minutes: ${process.env.NEXT_PUBLIC_GOOGLE_REVIEW_URL} Reply STOP to opt out.`;
  console.log(`[Twilio] Sending review request → ${appointment.customer_phone}, appt ${appointment.id}`);
  const r = await getClient().messages.create({
    body: msg,
    from: process.env.TWILIO_FROM_NUMBER!,
    to: appointment.customer_phone,
  });
  console.log(`[Twilio] Review request sent. SID: ${r.sid}`);
}

/**
 * Speed-to-lead: instant owner SMS the moment a quote lands, with the AI
 * classification + internal estimate range inlined when available.
 */
export async function sendOwnerNewLeadAlert(quote: QuoteRequest): Promise<void> {
  let estimate = '';
  if (quote.estimate_low_cents != null && quote.estimate_high_cents != null) {
    const cat = quote.ai_job_category ? quote.ai_job_category.replace(/_/g, ' ') : 'job';
    estimate = ` AI: ${cat}${quote.ai_severity ? ` (${quote.ai_severity})` : ''}, est $${Math.round(
      quote.estimate_low_cents / 100
    )}–$${Math.round(quote.estimate_high_cents / 100)}.`;
  } else if (quote.ai_confidence) {
    estimate = ' AI: unclear — call to quote.';
  }
  const contact = quote.customer_phone ? ` (${quote.customer_phone})` : '';
  const msg = `🔔 New lead: ${quote.customer_name}${contact} — "${quote.job_description.substring(
    0,
    90
  )}"${estimate} ${process.env.NEXT_PUBLIC_SITE_URL}/admin/quotes/${quote.id}`;
  console.log(`[Twilio] Sending new-lead alert to owner for quote ${quote.id}`);
  const r = await getClient().messages.create({
    body: msg,
    from: process.env.TWILIO_FROM_NUMBER!,
    to: process.env.OWNER_PHONE!,
  });
  console.log(`[Twilio] New-lead alert sent. SID: ${r.sid}`);
}

/** Owner SMS when a customer books an appointment on the site. */
export async function sendOwnerBookingAlert(appointment: Appointment): Promise<void> {
  const msg = `📅 New booking: ${appointment.customer_name} (${appointment.customer_phone}) — ${appointment.appointment_date} ${appointment.appointment_time} — "${appointment.job_summary.substring(
    0,
    80
  )}" ${process.env.NEXT_PUBLIC_SITE_URL}/admin/appointments`;
  console.log(`[Twilio] Sending booking alert to owner for appt ${appointment.id}`);
  const r = await getClient().messages.create({
    body: msg,
    from: process.env.TWILIO_FROM_NUMBER!,
    to: process.env.OWNER_PHONE!,
  });
  console.log(`[Twilio] Booking alert sent. SID: ${r.sid}`);
}

/** Daily summary: the owner's day in one text — today's jobs + new leads. */
export async function sendOwnerDailySummary(
  todaysAppointments: Appointment[],
  newLeadCount: number
): Promise<void> {
  const jobLines =
    todaysAppointments.length > 0
      ? todaysAppointments
          .map((a) => `• ${a.appointment_time} — ${a.customer_name} (${a.job_summary.substring(0, 40)})`)
          .join('\n')
      : 'No jobs booked today.';
  const leads =
    newLeadCount > 0
      ? `\n🔔 ${newLeadCount} new lead${newLeadCount === 1 ? '' : 's'} since yesterday — ${process.env.NEXT_PUBLIC_SITE_URL}/admin/quotes`
      : '';
  const msg = `☀️ Today (${todaysAppointments.length} job${todaysAppointments.length === 1 ? '' : 's'}):\n${jobLines}${leads}`;
  console.log(`[Twilio] Sending daily summary to owner (${todaysAppointments.length} jobs, ${newLeadCount} leads)`);
  const r = await getClient().messages.create({
    body: msg,
    from: process.env.TWILIO_FROM_NUMBER!,
    to: process.env.OWNER_PHONE!,
  });
  console.log(`[Twilio] Daily summary sent. SID: ${r.sid}`);
}

export async function sendOwnerUrgentAlert(
  customerName: string,
  phone: string,
  issue: string
): Promise<void> {
  const msg = `🚨 URGENT JOB from ${customerName} (${phone}): "${issue.substring(0, 100)}" — Check email + admin dashboard.`;
  console.log(`[Twilio] Sending urgent alert to owner for ${customerName}`);
  const r = await getClient().messages.create({
    body: msg,
    from: process.env.TWILIO_FROM_NUMBER!,
    to: process.env.OWNER_PHONE!,
  });
  console.log(`[Twilio] Urgent alert sent. SID: ${r.sid}`);
}
