import { NextRequest, NextResponse } from 'next/server';
import { createClient, createServiceClient } from '@/lib/supabase/server';
import { createPaymentLink } from '@/lib/stripe';
import { sendCustomerInvoice } from '@/lib/resend';
import { site } from '@/lib/site';
import { createInvoiceSchema, validationError } from '@/lib/validation';

export async function POST(req: NextRequest) {
  const supabaseAuth = await createClient();
  const {
    data: { user },
  } = await supabaseAuth.auth.getUser();
  if (!user) {
    console.log('[API/create-invoice] Unauthorized');
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const parsed = createInvoiceSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(validationError(parsed.error), { status: 400 });
  }
  const {
    customer_name,
    customer_email,
    line_items,
    gst_enabled,
    pst_enabled,
    collect_online,
    send_email,
    pay_instructions,
    appointment_id,
  } = parsed.data;

  // All money math happens server-side — the client's totals are ignored.
  const subtotal_cents = line_items.reduce(
    (acc, item) => acc + Math.round(item.quantity * item.unit_price),
    0
  );
  if (subtotal_cents <= 0) {
    return NextResponse.json({ error: 'Invoice total must be greater than zero' }, { status: 400 });
  }
  const gst_cents = gst_enabled ? Math.round((subtotal_cents * site.invoiceDefaults.gstPct) / 100) : 0;
  const pst_cents = pst_enabled ? Math.round((subtotal_cents * site.invoiceDefaults.pstPct) / 100) : 0;
  const tax_cents = gst_cents + pst_cents;
  const total_cents = subtotal_cents + tax_cents;

  console.log(
    `[API/create-invoice] Creating for ${customer_name}. Subtotal: ${subtotal_cents}, GST: ${gst_cents}, PST: ${pst_cents}, Total: ${total_cents}`
  );

  const supabase = createServiceClient();

  const { data: invoice, error: insertErr } = await supabase
    .from('invoices')
    .insert({
      customer_name,
      customer_email,
      line_items,
      subtotal_cents,
      tax_cents,
      gst_cents,
      pst_cents,
      total_cents,
      pay_instructions: pay_instructions ?? site.invoiceDefaults.payInstructions,
      status: 'draft',
      appointment_id: appointment_id ?? null,
    })
    .select()
    .single();

  if (insertErr || !invoice) {
    console.error('[API/create-invoice] DB insert failed:', insertErr);
    return NextResponse.json({ error: 'Failed to create invoice' }, { status: 500 });
  }

  const warnings: string[] = [];
  let payment_link_url: string | null = null;

  if (collect_online) {
    try {
      const { url, id } = await createPaymentLink({
        invoiceId: invoice.id,
        totalCents: total_cents,
        customerName: customer_name,
      });
      payment_link_url = url;
      invoice.stripe_payment_link_url = url;
      await supabase
        .from('invoices')
        .update({ stripe_payment_link_url: url, stripe_payment_link_id: id })
        .eq('id', invoice.id);
    } catch (err) {
      // Non-fatal: the invoice still exists and can be paid manually.
      console.error('[API/create-invoice] Stripe payment link failed (non-fatal):', err);
      warnings.push('Payment link creation failed — invoice saved for manual payment.');
    }
  }

  let emailed = false;
  if (send_email) {
    try {
      await sendCustomerInvoice(invoice);
      emailed = true;
    } catch (err) {
      console.error('[API/create-invoice] Invoice email failed (non-fatal):', err);
      warnings.push('Invoice email failed to send — copy the link or resend manually.');
    }
  }

  // 'sent' once it has actually left the building (link generated or emailed).
  if (payment_link_url || emailed) {
    await supabase.from('invoices').update({ status: 'sent' }).eq('id', invoice.id);
  }

  console.log(
    `[API/create-invoice] Complete. Invoice ${invoice.id} — link: ${payment_link_url ? 'yes' : 'no'}, emailed: ${emailed}`
  );
  return NextResponse.json({
    success: true,
    invoice_id: invoice.id,
    payment_link_url,
    emailed,
    warnings,
  });
}
