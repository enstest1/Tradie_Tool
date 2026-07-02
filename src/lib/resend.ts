import { Resend } from 'resend';
import type { Appointment, Invoice, QuoteRequest } from '@/types';
import { site } from '@/lib/site';
import { buildAppointmentIcs } from '@/lib/ics';

const resend = new Resend(process.env.RESEND_API_KEY);

const CURRENCY = site.currency.code;
const BRAND = site.brandColor;

/** Customer-supplied text goes into HTML emails — escape it. */
function esc(input: string | null | undefined): string {
  return (input ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function ctaButton(href: string, label: string, color: string = BRAND): string {
  return `<a href="${href}"
     style="background:${color};color:white;padding:12px 24px;text-decoration:none;border-radius:4px;display:inline-block;margin-top:16px;">
    ${label}
  </a>`;
}

export async function notifyOwnerNewQuote(quote: QuoteRequest): Promise<void> {
  console.log(`[Resend] Notifying owner: quote ${quote.id} from ${quote.customer_name}`);
  const urgentBadge = quote.is_urgent
    ? '<span style="background:red;color:white;padding:4px 8px;border-radius:4px;font-weight:bold;">🚨 URGENT</span><br/><br/>'
    : '';

  const estimateHtml =
    quote.estimate_low_cents != null && quote.estimate_high_cents != null
      ? `<p style="font-size:18px;margin:8px 0;"><strong>💰 Internal estimate: $${(
          quote.estimate_low_cents / 100
        ).toFixed(0)}–$${(quote.estimate_high_cents / 100).toFixed(0)} ${CURRENCY}</strong>
         <span style="color:#666;font-size:13px;">(confidence: ${esc(quote.ai_confidence)} · estimate only, not a binding quote)</span></p>`
      : quote.ai_confidence
        ? `<p style="color:#666;"><em>No auto-estimate (confidence: ${esc(quote.ai_confidence)}) — call to quote.</em></p>`
        : '';

  const assessmentHtml = quote.ai_likely_scope
    ? `
    <h3>✦ AI Assessment</h3>
    <table style="border-collapse:collapse;width:100%">
      <tr><td style="padding:8px;border:1px solid #ddd;font-weight:bold;background:#f9f9f9;width:160px">Likely Scope</td><td style="padding:8px;border:1px solid #ddd">${esc(quote.ai_likely_scope)}</td></tr>
      <tr><td style="padding:8px;border:1px solid #ddd;font-weight:bold;background:#f9f9f9">Materials Needed</td><td style="padding:8px;border:1px solid #ddd">${esc(quote.ai_materials_needed)}</td></tr>
      <tr><td style="padding:8px;border:1px solid #ddd;font-weight:bold;background:#f9f9f9">Potential Concerns</td><td style="padding:8px;border:1px solid #ddd">${esc(quote.ai_potential_concerns)}</td></tr>
      <tr><td style="padding:8px;border:1px solid #ddd;font-weight:bold;background:#f9f9f9">Estimated Labour</td><td style="padding:8px;border:1px solid #ddd">${esc(quote.ai_estimated_labour)}</td></tr>
      <tr><td style="padding:8px;border:1px solid #ddd;font-weight:bold;background:#f9f9f9">Next Step</td><td style="padding:8px;border:1px solid #ddd">${esc(quote.ai_recommended_next_step)}</td></tr>
    </table>`
    : '<p><em>AI assessment unavailable — review photos manually.</em></p>';

  await resend.emails.send({
    from: process.env.RESEND_FROM_ADDRESS!,
    to: process.env.OWNER_EMAIL!,
    subject: `${quote.is_urgent ? '🚨 URGENT — ' : ''}New Quote — ${quote.customer_name}`,
    html: `${urgentBadge}<h2>New Quote Request</h2>
      <p><strong>Name:</strong> ${esc(quote.customer_name)}</p>
      <p><strong>Phone:</strong> ${esc(quote.customer_phone) || 'Not provided'}</p>
      <p><strong>Email:</strong> ${esc(quote.customer_email)}</p>
      <p><strong>Job:</strong> ${esc(quote.job_description)}</p>
      ${estimateHtml}
      <hr/>${assessmentHtml}<hr/>
      ${ctaButton(`${process.env.NEXT_PUBLIC_SITE_URL}/admin/quotes/${quote.id}`, 'View in Dashboard →')}`,
  });
  console.log(`[Resend] Owner quote notification sent for ${quote.id}`);
}

export async function notifyOwnerUrgentJob(req: {
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  issue_description: string;
  availability: string;
}): Promise<void> {
  console.log(`[Resend] Urgent job email for ${req.customer_name}`);
  await resend.emails.send({
    from: process.env.RESEND_FROM_ADDRESS!,
    to: process.env.OWNER_EMAIL!,
    subject: `🚨 URGENT JOB — ${req.customer_name}`,
    html: `<h2 style="color:red">🚨 Urgent Job Request</h2>
      <p><strong>Name:</strong> ${esc(req.customer_name)}</p>
      <p><strong>Phone:</strong> ${esc(req.customer_phone)}</p>
      <p><strong>Email:</strong> ${esc(req.customer_email)}</p>
      <p><strong>Issue:</strong> ${esc(req.issue_description)}</p>
      <p><strong>Availability:</strong> ${esc(req.availability)}</p>
      ${ctaButton(`${process.env.NEXT_PUBLIC_SITE_URL}/admin/emergency`, 'View Emergency Queue →', 'red')}`,
  });
  console.log(`[Resend] Urgent job email sent for ${req.customer_name}`);
}

export async function notifyCustomerQuoteReceived(email: string, name: string): Promise<void> {
  console.log(`[Resend] Quote receipt to ${email}`);
  await resend.emails.send({
    from: process.env.RESEND_FROM_ADDRESS!,
    to: email,
    subject: `Quote request received — ${site.name}`,
    html: `<h2>Thanks, ${esc(name)}!</h2>
      <p>We've received your quote request and will review your photos shortly — usually within a few hours.</p>
      <p>Need us sooner? Call <a href="tel:${site.phone}">${site.phone}</a>.</p>`,
  });
  console.log(`[Resend] Quote receipt sent to ${email}`);
}

/** Owner email when a customer books an appointment on the site. */
export async function notifyOwnerNewBooking(appointment: Appointment): Promise<void> {
  console.log(`[Resend] Booking notification for appt ${appointment.id}`);
  await resend.emails.send({
    from: process.env.RESEND_FROM_ADDRESS!,
    to: process.env.OWNER_EMAIL!,
    subject: `📅 New Booking — ${appointment.customer_name} — ${appointment.appointment_date}`,
    html: `<h2>New Appointment Booked</h2>
      <p><strong>Name:</strong> ${esc(appointment.customer_name)}</p>
      <p><strong>Phone:</strong> ${esc(appointment.customer_phone)}</p>
      <p><strong>Email:</strong> ${esc(appointment.customer_email)}</p>
      <p><strong>When:</strong> ${esc(appointment.appointment_date)} at ${esc(appointment.appointment_time)}</p>
      <p><strong>Job:</strong> ${esc(appointment.job_summary)}</p>
      ${ctaButton(`${process.env.NEXT_PUBLIC_SITE_URL}/admin/appointments`, 'View Appointments →')}`,
  });
  console.log(`[Resend] Booking notification sent for appt ${appointment.id}`);
}

/** Customer confirmation email after booking — carries a universal .ics
 *  calendar invite so the appointment lands in any phone calendar. */
export async function notifyCustomerBookingConfirmed(appointment: Appointment): Promise<void> {
  console.log(`[Resend] Booking confirmation to ${appointment.customer_email}`);
  await resend.emails.send({
    from: process.env.RESEND_FROM_ADDRESS!,
    to: appointment.customer_email,
    subject: `Appointment confirmed — ${site.name}`,
    html: `<h2>You're booked, ${esc(appointment.customer_name)}!</h2>
      <p><strong>${site.name}</strong> will see you on
         <strong>${esc(appointment.appointment_date)} at ${esc(appointment.appointment_time)}</strong>.</p>
      <p><strong>Job:</strong> ${esc(appointment.job_summary)}</p>
      <p>📅 The attached invite adds this to your phone's calendar in one tap.</p>
      <p>Need to change anything? Call <a href="tel:${site.phone}">${site.phone}</a>.</p>`,
    attachments: [
      {
        filename: 'appointment.ics',
        content: Buffer.from(buildAppointmentIcs(appointment)).toString('base64'),
        contentType: 'text/calendar',
      },
    ],
  });
  console.log(`[Resend] Booking confirmation + .ics sent to ${appointment.customer_email}`);
}

/** Email the customer a clean HTML invoice (line items, taxes, how to pay). */
export async function sendCustomerInvoice(invoice: Invoice): Promise<void> {
  console.log(`[Resend] Sending invoice ${invoice.id} to ${invoice.customer_email}`);
  const money = (c: number) => `$${(c / 100).toFixed(2)}`;

  const rows = invoice.line_items
    .map((li) => {
      const qty =
        li.kind === 'labour'
          ? `${li.quantity} hr${li.quantity === 1 ? '' : 's'} × ${money(li.unit_price)}/hr`
          : `${li.quantity} × ${money(li.unit_price)}`;
      const total = Math.round(li.quantity * li.unit_price);
      return `<tr>
        <td style="padding:8px;border:1px solid #ddd">${esc(li.description)}</td>
        <td style="padding:8px;border:1px solid #ddd;white-space:nowrap">${qty}</td>
        <td style="padding:8px;border:1px solid #ddd;text-align:right;white-space:nowrap">${money(total)}</td>
      </tr>`;
    })
    .join('');

  const taxRows = [
    invoice.gst_cents
      ? `<tr><td colspan="2" style="padding:8px;text-align:right">GST</td><td style="padding:8px;text-align:right">${money(invoice.gst_cents)}</td></tr>`
      : '',
    invoice.pst_cents
      ? `<tr><td colspan="2" style="padding:8px;text-align:right">PST</td><td style="padding:8px;text-align:right">${money(invoice.pst_cents)}</td></tr>`
      : '',
  ].join('');

  const payOnline = invoice.stripe_payment_link_url
    ? ctaButton(invoice.stripe_payment_link_url, 'Pay Online →')
    : '';
  const payNote = invoice.pay_instructions
    ? `<p style="background:#f9f9f9;border:1px solid #ddd;border-radius:6px;padding:12px;"><strong>How to pay:</strong> ${esc(invoice.pay_instructions)}</p>`
    : '';

  await resend.emails.send({
    from: process.env.RESEND_FROM_ADDRESS!,
    to: invoice.customer_email,
    subject: `Invoice from ${site.name} — ${money(invoice.total_cents)} ${CURRENCY}`,
    html: `<h2>Invoice — ${site.name}</h2>
      <p>Hi ${esc(invoice.customer_name)}, here is your invoice.</p>
      <table style="border-collapse:collapse;width:100%">
        <tr style="background:#f9f9f9">
          <th style="padding:8px;border:1px solid #ddd;text-align:left">Description</th>
          <th style="padding:8px;border:1px solid #ddd;text-align:left">Qty</th>
          <th style="padding:8px;border:1px solid #ddd;text-align:right">Amount</th>
        </tr>
        ${rows}
        <tr><td colspan="2" style="padding:8px;text-align:right">Subtotal</td><td style="padding:8px;text-align:right">${money(invoice.subtotal_cents)}</td></tr>
        ${taxRows}
        <tr><td colspan="2" style="padding:8px;text-align:right;font-weight:bold">Total (${CURRENCY})</td><td style="padding:8px;text-align:right;font-weight:bold">${money(invoice.total_cents)}</td></tr>
      </table>
      ${payNote}
      ${payOnline}
      <p style="color:#666;font-size:13px;margin-top:16px;">Questions? Call <a href="tel:${site.phone}">${site.phone}</a>.</p>`,
  });
  console.log(`[Resend] Invoice ${invoice.id} emailed to customer`);
}

export async function notifyOwnerInvoicePaid(
  invoiceId: string,
  customerName: string,
  totalCents: number
): Promise<void> {
  console.log(`[Resend] Invoice paid notification for ${invoiceId}`);
  const total = (totalCents / 100).toFixed(2);
  await resend.emails.send({
    from: process.env.RESEND_FROM_ADDRESS!,
    to: process.env.OWNER_EMAIL!,
    subject: `💰 Payment Received — ${customerName} — $${total} ${CURRENCY}`,
    html: `<h2>Payment Received</h2>
      <p><strong>${esc(customerName)}</strong> paid <strong>$${total} ${CURRENCY}</strong>.</p>
      ${ctaButton(`${process.env.NEXT_PUBLIC_SITE_URL}/admin/invoices`, 'View Invoices →')}`,
  });
  console.log(`[Resend] Invoice paid notification sent for ${invoiceId}`);
}
