import Stripe from 'stripe';
import { site } from '@/lib/site';

// Lazy-construct so placeholder env values don't crash the build.
let stripeInstance: Stripe | null = null;
export function getStripe(): Stripe {
  if (!stripeInstance) {
    stripeInstance = new Stripe(process.env.STRIPE_SECRET_KEY!);
  }
  return stripeInstance;
}

// Compatibility wrapper for code that imported `stripe` directly.
export const stripe = new Proxy({} as Stripe, {
  get(_, prop) {
    const s = getStripe() as unknown as Record<PropertyKey, unknown>;
    return s[prop];
  },
});

export async function createPaymentLink(params: {
  invoiceId: string;
  totalCents: number;
  customerName: string;
}): Promise<{ url: string; id: string }> {
  console.log(`[Stripe] Creating payment link. Invoice: ${params.invoiceId}, Total: ${params.totalCents} cents`);

  const s = getStripe();
  const price = await s.prices.create({
    currency: site.currency.stripe,
    unit_amount: params.totalCents,
    product_data: {
      name: `${process.env.NEXT_PUBLIC_BUSINESS_NAME} — Invoice for ${params.customerName}`,
    },
  });

  // IMPORTANT: metadata on Payment Link is automatically copied to the
  // checkout.session.completed webhook event. This is how we identify which
  // invoice was paid in the webhook handler.
  const paymentLink = await s.paymentLinks.create({
    line_items: [{ price: price.id, quantity: 1 }],
    after_completion: {
      type: 'hosted_confirmation',
      hosted_confirmation: { custom_message: 'Payment received — thank you!' },
    },
    metadata: { invoice_id: params.invoiceId },
  });

  console.log(`[Stripe] Payment link created: ${paymentLink.url}`);
  return { url: paymentLink.url, id: paymentLink.id };
}
