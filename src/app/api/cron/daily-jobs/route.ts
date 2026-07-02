import { timingSafeEqual } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/server';
import { sendAppointmentReminder, sendReviewRequest, sendOwnerDailySummary } from '@/lib/twilio';

function isAuthorized(header: string | null): boolean {
  const expected = `Bearer ${process.env.CRON_SECRET}`;
  if (!process.env.CRON_SECRET || !header) return false;
  const a = Buffer.from(header);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function GET(req: NextRequest) {
  if (!isAuthorized(req.headers.get('authorization'))) {
    console.log('[Cron/daily-jobs] Unauthorized request rejected');
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  console.log('[Cron/daily-jobs] Starting daily job run');
  const supabase = createServiceClient();
  const results = {
    reminders: { sent: 0, failed: 0 },
    reviews: { sent: 0, failed: 0 },
    summary: { sent: false },
  };

  // ── TASK 1: Appointment Reminders ─────────────────────────────
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = tomorrow.toISOString().split('T')[0];

  console.log(`[Cron/daily-jobs] Task 1: Reminders for ${tomorrowStr}`);
  const { data: remindAppts } = await supabase
    .from('appointments')
    .select('*')
    .eq('appointment_date', tomorrowStr)
    .eq('status', 'confirmed')
    .eq('reminder_sent', false);

  console.log(`[Cron/daily-jobs] Found ${remindAppts?.length ?? 0} appointments needing reminders`);

  for (const appt of remindAppts ?? []) {
    try {
      await sendAppointmentReminder(appt);
      await supabase.from('appointments').update({ reminder_sent: true }).eq('id', appt.id);
      results.reminders.sent++;
      console.log(`[Cron/daily-jobs] Reminder sent: appt ${appt.id} (${appt.customer_name})`);
    } catch (err) {
      results.reminders.failed++;
      console.error(`[Cron/daily-jobs] Reminder failed for appt ${appt.id}:`, err);
    }
  }

  // ── TASK 2: Review Request SMS ────────────────────────────────
  const now = new Date().toISOString();
  console.log(`[Cron/daily-jobs] Task 2: Review requests due as of ${now}`);

  const { data: reviewAppts } = await supabase
    .from('appointments')
    .select('*')
    .eq('review_request_sent', false)
    .lte('review_request_send_at', now)
    .not('review_request_send_at', 'is', null);

  console.log(`[Cron/daily-jobs] Found ${reviewAppts?.length ?? 0} review requests to send`);

  for (const appt of reviewAppts ?? []) {
    try {
      await sendReviewRequest(appt);
      await supabase.from('appointments').update({ review_request_sent: true }).eq('id', appt.id);
      results.reviews.sent++;
      console.log(`[Cron/daily-jobs] Review request sent: appt ${appt.id} (${appt.customer_name})`);
    } catch (err) {
      results.reviews.failed++;
      console.error(`[Cron/daily-jobs] Review request failed for appt ${appt.id}:`, err);
    }
  }

  // ── TASK 3: Owner daily summary text ──────────────────────────
  try {
    const todayStr = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

    const [{ data: todaysAppts }, { count: newLeads }] = await Promise.all([
      supabase
        .from('appointments')
        .select('*')
        .eq('appointment_date', todayStr)
        .eq('status', 'confirmed')
        .order('appointment_time', { ascending: true }),
      supabase
        .from('quote_requests')
        .select('id', { count: 'exact', head: true })
        .gte('created_at', yesterday),
    ]);

    // Only text when there's something to say — silence beats noise.
    if ((todaysAppts?.length ?? 0) > 0 || (newLeads ?? 0) > 0) {
      await sendOwnerDailySummary(todaysAppts ?? [], newLeads ?? 0);
      results.summary.sent = true;
    } else {
      console.log('[Cron/daily-jobs] Task 3: nothing to summarize — skipping summary SMS');
    }
  } catch (err) {
    console.error('[Cron/daily-jobs] Daily summary failed (non-fatal):', err);
  }

  console.log(
    `[Cron/daily-jobs] Complete. Reminders: ${results.reminders.sent} sent, ${results.reminders.failed} failed. Reviews: ${results.reviews.sent} sent, ${results.reviews.failed} failed. Summary: ${results.summary.sent ? 'sent' : 'skipped'}.`
  );
  return NextResponse.json({ success: true, ...results });
}
