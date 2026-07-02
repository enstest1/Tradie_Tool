import { NextRequest, NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/server';
import { notifyOwnerNewBooking, notifyCustomerBookingConfirmed } from '@/lib/resend';
import { sendOwnerBookingAlert } from '@/lib/twilio';
import { bookingRatelimit } from '@/lib/ratelimit';
import { bookAppointmentSchema, validationError } from '@/lib/validation';

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0] ?? '127.0.0.1';
  const { success } = await bookingRatelimit.limit(ip);
  if (!success) {
    console.log(`[API/book-appointment] Rate limit exceeded for IP: ${ip}`);
    return NextResponse.json(
      { error: 'Too many requests. Please wait before booking again.' },
      { status: 429 }
    );
  }

  const parsed = bookAppointmentSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(validationError(parsed.error), { status: 400 });
  }
  const {
    customer_name,
    customer_email,
    customer_phone,
    job_summary,
    appointment_date,
    appointment_time,
    quote_request_id,
  } = parsed.data;

  console.log(
    `[API/book-appointment] New booking from ${customer_name} for ${appointment_date} ${appointment_time}`
  );

  const supabase = createServiceClient();
  const { data: appointment, error } = await supabase
    .from('appointments')
    .insert({
      customer_name,
      customer_email,
      customer_phone,
      job_summary,
      appointment_date,
      appointment_time,
      status: 'confirmed',
      reminder_sent: false,
      review_request_sent: false,
      quote_request_id: quote_request_id ?? null,
    })
    .select()
    .single();

  if (error || !appointment) {
    console.error('[API/book-appointment] DB insert failed:', error);
    return NextResponse.json({ error: 'Failed to save appointment' }, { status: 500 });
  }

  console.log(`[API/book-appointment] Booked. ID: ${appointment.id}`);

  // Confirmations: owner email + SMS, customer email — all non-fatal.
  const notifications = await Promise.allSettled([
    notifyOwnerNewBooking(appointment),
    sendOwnerBookingAlert(appointment),
    notifyCustomerBookingConfirmed(appointment),
  ]);
  notifications.forEach((r, i) => {
    if (r.status === 'rejected') {
      const label = ['owner email', 'owner SMS', 'customer email'][i];
      console.error(`[API/book-appointment] ${label} notification failed (non-fatal):`, r.reason);
    }
  });

  console.log(`[API/book-appointment] Complete. ID: ${appointment.id}`);
  return NextResponse.json({ success: true, appointment_id: appointment.id });
}
