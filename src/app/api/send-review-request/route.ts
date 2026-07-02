import { NextRequest, NextResponse } from 'next/server';
import { createClient, createServiceClient } from '@/lib/supabase/server';

export async function POST(req: NextRequest) {
  const supabaseAuth = await createClient();
  const {
    data: { user },
  } = await supabaseAuth.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { appointment_id } = await req.json();
  if (!appointment_id) {
    return NextResponse.json({ error: 'appointment_id required' }, { status: 400 });
  }

  const supabase = createServiceClient();

  // Schedule the review SMS for 2 hours from now.
  // The actual send happens in the daily cron, NOT here.
  const reviewSendAt = new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString();

  const { error } = await supabase
    .from('appointments')
    .update({
      status: 'completed',
      completed_at: new Date().toISOString(),
      review_request_send_at: reviewSendAt,
    })
    .eq('id', appointment_id);

  if (error) {
    console.error('[API/send-review-request] Update failed:', error);
    return NextResponse.json({ error: 'Failed to update appointment' }, { status: 500 });
  }

  console.log(
    `[API/send-review-request] Appointment ${appointment_id} marked complete. Review SMS scheduled for ${reviewSendAt}`
  );
  return NextResponse.json({ success: true, review_will_send_at: reviewSendAt });
}
