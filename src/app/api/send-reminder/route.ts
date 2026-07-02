import { NextRequest, NextResponse } from 'next/server';
import { createClient, createServiceClient } from '@/lib/supabase/server';
import { sendAppointmentReminder } from '@/lib/twilio';

export async function POST(req: NextRequest) {
  const supabaseAuth = await createClient();
  const {
    data: { user },
  } = await supabaseAuth.auth.getUser();
  if (!user) {
    console.log('[API/send-reminder] Unauthorized — no user');
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { appointment_id } = await req.json();
  if (!appointment_id) {
    return NextResponse.json({ error: 'appointment_id required' }, { status: 400 });
  }

  console.log(`[API/send-reminder] Sending reminder for appt ${appointment_id}`);
  const supabase = createServiceClient();

  const { data: appt, error: fetchErr } = await supabase
    .from('appointments')
    .select('*')
    .eq('id', appointment_id)
    .single();

  if (fetchErr || !appt) {
    console.error(`[API/send-reminder] Appointment ${appointment_id} not found:`, fetchErr);
    return NextResponse.json({ error: 'Appointment not found' }, { status: 404 });
  }

  try {
    await sendAppointmentReminder(appt);
  } catch (err) {
    console.error('[API/send-reminder] Twilio failed:', err);
    return NextResponse.json({ error: 'SMS send failed' }, { status: 500 });
  }

  await supabase.from('appointments').update({ reminder_sent: true }).eq('id', appointment_id);

  console.log(`[API/send-reminder] Reminder sent and flagged for ${appointment_id}`);
  return NextResponse.json({ success: true });
}
