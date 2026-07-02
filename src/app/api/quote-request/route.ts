import { NextRequest, NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/server';
import { assessJobPhotos } from '@/lib/claude';
import { notifyOwnerNewQuote, notifyCustomerQuoteReceived } from '@/lib/resend';
import { sendOwnerNewLeadAlert } from '@/lib/twilio';
import { quoteRatelimit } from '@/lib/ratelimit';
import { quoteRequestSchema, isAllowedPhotoUrl, validationError } from '@/lib/validation';

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0] ?? '127.0.0.1';
  const { success } = await quoteRatelimit.limit(ip);
  if (!success) {
    console.log(`[API/quote-request] Rate limit exceeded for IP: ${ip}`);
    return NextResponse.json(
      { error: 'Too many requests. Please wait before submitting again.' },
      { status: 429 }
    );
  }

  const parsed = quoteRequestSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(validationError(parsed.error), { status: 400 });
  }
  const { customer_name, customer_email, job_description, photo_urls, customer_phone } =
    parsed.data;

  // Photos must come from our own storage bucket — never fetch arbitrary URLs.
  if (photo_urls.some((url) => !isAllowedPhotoUrl(url))) {
    return NextResponse.json({ error: 'photo_urls must be uploaded photos' }, { status: 400 });
  }

  console.log(
    `[API/quote-request] New quote from ${customer_email}. Photos: ${photo_urls.length}`
  );
  const supabase = createServiceClient();

  const { data: quote, error: insertError } = await supabase
    .from('quote_requests')
    .insert({
      customer_name,
      customer_email,
      customer_phone,
      job_description,
      photo_urls,
      status: 'pending',
      is_urgent: false,
    })
    .select()
    .single();

  if (insertError || !quote) {
    console.error('[API/quote-request] DB insert failed:', insertError);
    return NextResponse.json({ error: 'Failed to save quote' }, { status: 500 });
  }

  console.log(`[API/quote-request] Quote saved. ID: ${quote.id}`);

  let assessment = null;
  if (photo_urls.length > 0) {
    try {
      assessment = await assessJobPhotos(photo_urls, job_description);
      const estimateFields = {
        ai_job_category: assessment.job_category ?? null,
        ai_severity: assessment.severity ?? null,
        ai_confidence: assessment.confidence ?? null,
        estimate_low_cents: assessment.estimate?.lowCents ?? null,
        estimate_high_cents: assessment.estimate?.highCents ?? null,
        estimate_line_items: assessment.estimate?.lineItems ?? null,
      };
      await supabase
        .from('quote_requests')
        .update({
          ai_likely_scope: assessment.likely_scope,
          ai_materials_needed: assessment.materials_needed,
          ai_potential_concerns: assessment.potential_concerns,
          ai_estimated_labour: assessment.estimated_labour,
          ai_recommended_next_step: assessment.recommended_next_step,
          ...estimateFields,
        })
        .eq('id', quote.id);
      Object.assign(quote, {
        ai_likely_scope: assessment.likely_scope,
        ai_materials_needed: assessment.materials_needed,
        ai_potential_concerns: assessment.potential_concerns,
        ai_estimated_labour: assessment.estimated_labour,
        ai_recommended_next_step: assessment.recommended_next_step,
        ...estimateFields,
      });
      console.log(`[API/quote-request] 5-field assessment saved for ${quote.id}`);
    } catch (err) {
      console.error('[API/quote-request] Claude assessment failed (non-fatal):', err);
    }
  }

  // Speed-to-lead: owner SMS + emails fire together; all non-fatal.
  const notifications = await Promise.allSettled([
    sendOwnerNewLeadAlert(quote),
    notifyOwnerNewQuote(quote),
    notifyCustomerQuoteReceived(customer_email, customer_name),
  ]);
  notifications.forEach((r, i) => {
    if (r.status === 'rejected') {
      const label = ['owner SMS', 'owner email', 'customer email'][i];
      console.error(`[API/quote-request] ${label} notification failed (non-fatal):`, r.reason);
    }
  });

  console.log(`[API/quote-request] Complete. ID: ${quote.id}`);
  return NextResponse.json({ success: true, quote_id: quote.id, assessment });
}
