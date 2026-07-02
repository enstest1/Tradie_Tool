import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';
import { createServiceClient } from '@/lib/supabase/server';
import { notifyOwnerInvoicePaid } from '@/lib/resend';

export async function POST(req: NextRequest) {
  const body = await req.text();
  const sig = req.headers.get('stripe-signature');
  if (!sig) {
    console.log('[Webhook/stripe] Missing stripe-signature header');
    return NextResponse.json({ error: 'Missing signature' }, { status: 400 });
  }

  let event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Unknown error';
    console.error(`[Webhook/stripe] Signature verification failed: ${msg}`);
    return NextResponse.json({ error: msg }, { status: 400 });
  }

  console.log(`[Webhook/stripe] Event received: ${event.type}`);

  // CORRECT EVENT: checkout.session.completed (NOT payment_link.completed — that event does not exist).
  // This fires when a customer completes payment via a Stripe Payment Link.
  // The Payment Link's metadata is automatically copied to the checkout session,
  // so session.metadata.invoice_id is available here.
  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as {
      metadata?: { invoice_id?: string };
      payment_status?: string;
    };

    if (session.payment_status !== 'paid') {
      console.log(`[Webhook/stripe] Session payment_status is "${session.payment_status}" — skipping`);
      return NextResponse.json({ received: true });
    }

    const invoiceId = session.metadata?.invoice_id;
    if (!invoiceId) {
      console.log('[Webhook/stripe] No invoice_id in session metadata — skipping');
      return NextResponse.json({ received: true });
    }

    console.log(`[Webhook/stripe] Processing payment for invoice ${invoiceId}`);
    const supabase = createServiceClient();

    const { data: invoice, error: fetchErr } = await supabase
      .from('invoices')
      .select('*')
      .eq('id', invoiceId)
      .single();

    if (fetchErr || !invoice) {
      console.error(`[Webhook/stripe] Invoice ${invoiceId} not found:`, fetchErr);
      return NextResponse.json({ error: 'Invoice not found' }, { status: 404 });
    }

    // Idempotency: Stripe redelivers events — never re-mark or re-notify.
    if (invoice.status === 'paid') {
      console.log(`[Webhook/stripe] Invoice ${invoiceId} already paid — skipping`);
      return NextResponse.json({ received: true });
    }

    const { error: updateErr } = await supabase
      .from('invoices')
      .update({ status: 'paid', paid_at: new Date().toISOString() })
      .eq('id', invoiceId);

    if (updateErr) {
      console.error(`[Webhook/stripe] Failed to update invoice ${invoiceId}:`, updateErr);
      return NextResponse.json({ error: 'Update failed' }, { status: 500 });
    }

    console.log(`[Webhook/stripe] Invoice ${invoiceId} marked as paid`);

    try {
      await notifyOwnerInvoicePaid(invoiceId, invoice.customer_name, invoice.total_cents);
    } catch (err) {
      console.error('[Webhook/stripe] Owner notification failed (non-fatal):', err);
    }
  }

  return NextResponse.json({ received: true });
}
