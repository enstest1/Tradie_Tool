import { NextRequest, NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/server';
import { notifyOwnerUrgentJob } from '@/lib/resend';
import { sendOwnerUrgentAlert } from '@/lib/twilio';
import { emergencyRatelimit } from '@/lib/ratelimit';
import { emergencyRequestSchema, validationError } from '@/lib/validation';

export async function POST(req: NextRequest) {
  // Every emergency POST fires a paid owner SMS + email — throttle it.
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0] ?? '127.0.0.1';
  const { success } = await emergencyRatelimit.limit(ip);
  if (!success) {
    console.log(`[API/emergency-request] Rate limit exceeded for IP: ${ip}`);
    return NextResponse.json(
      { error: 'Too many requests. If this is a real emergency, please call us directly.' },
      { status: 429 }
    );
  }

  const parsed = emergencyRequestSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(validationError(parsed.error), { status: 400 });
  }
  const { customer_name, customer_email, customer_phone, issue_description, availability } =
    parsed.data;

  console.log(`[API/emergency-request] Urgent request from ${customer_name} (${customer_phone})`);
  const supabase = createServiceClient();

  const { data: row, error: insertError } = await supabase
    .from('quote_requests')
    .insert({
      customer_name,
      customer_email,
      customer_phone,
      job_description: `[EMERGENCY] ${issue_description}\n\nAvailability: ${availability}`,
      is_urgent: true,
      status: 'pending',
    })
    .select()
    .single();

  if (insertError || !row) {
    console.error('[API/emergency-request] DB insert failed:', insertError);
    return NextResponse.json({ error: 'Failed to save emergency request' }, { status: 500 });
  }

  console.log(`[API/emergency-request] Saved. ID: ${row.id}`);

  // Email is primary, SMS is bonus — non-fatal if SMS fails.
  try {
    await notifyOwnerUrgentJob({
      customer_name,
      customer_email,
      customer_phone,
      issue_description,
      availability,
    });
  } catch (err) {
    console.error('[API/emergency-request] Email notification failed:', err);
  }

  try {
    await sendOwnerUrgentAlert(customer_name, customer_phone, issue_description);
  } catch (err) {
    console.error('[API/emergency-request] SMS alert failed (non-fatal):', err);
  }

  console.log(`[API/emergency-request] Complete. ID: ${row.id}`);
  return NextResponse.json({ success: true });
}
