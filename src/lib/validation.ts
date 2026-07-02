// ============================================================
// Input validation for all public + owner API routes (zod).
// Every route parses its body through one of these schemas before
// touching the database or any paid external service.
// ============================================================
import { z } from 'zod';

const name = z.string().trim().min(1).max(200);
const email = z.string().trim().email().max(320);
const phone = z.string().trim().min(7).max(30);
const optionalPhone = z
  .string()
  .trim()
  .max(30)
  .optional()
  .or(z.literal(''))
  .transform((v) => (v ? v : undefined));

export const quoteRequestSchema = z.object({
  customer_name: name,
  customer_email: email,
  customer_phone: optionalPhone,
  job_description: z.string().trim().min(1).max(5000),
  photo_urls: z.array(z.string().url().max(2000)).max(8).optional().default([]),
});

export const emergencyRequestSchema = z.object({
  customer_name: name,
  customer_email: email,
  customer_phone: phone,
  issue_description: z.string().trim().min(1).max(5000),
  availability: z.string().trim().min(1).max(500),
});

export const bookAppointmentSchema = z.object({
  customer_name: name,
  customer_email: email,
  customer_phone: phone,
  job_summary: z.string().trim().min(1).max(2000),
  appointment_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Expected YYYY-MM-DD'),
  appointment_time: z.string().trim().min(1).max(50),
  quote_request_id: z.string().uuid().optional(),
});

export const chatSchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().min(1).max(2000),
      })
    )
    .min(1)
    .max(50),
});

export const assessPhotosSchema = z.object({
  photo_urls: z.array(z.string().url().max(2000)).min(1).max(8),
  job_description: z.string().trim().min(1).max(5000),
});

export const invoiceLineSchema = z.object({
  description: z.string().trim().min(1).max(300),
  // 'labour' lines store hours in quantity and the hourly rate in unit_price
  kind: z.enum(['item', 'labour']).optional().default('item'),
  quantity: z.number().positive().max(10000),
  unit_price: z.number().int().min(0).max(10_000_000), // cents
});

export const createInvoiceSchema = z.object({
  customer_name: name,
  customer_email: email,
  line_items: z.array(invoiceLineSchema).min(1).max(50),
  gst_enabled: z.boolean().optional().default(true),
  pst_enabled: z.boolean().optional().default(false),
  collect_online: z.boolean().optional().default(true),
  send_email: z.boolean().optional().default(false),
  pay_instructions: z.string().trim().max(500).optional(),
  appointment_id: z.string().uuid().optional(),
});

/**
 * Photos submitted with quotes must live in OUR Supabase storage
 * (the quote form uploads there) — rejects arbitrary external URLs
 * that would otherwise be fetched by Claude vision on our dime.
 * Skips the check when Supabase isn't configured (placeholder env).
 */
export function isAllowedPhotoUrl(url: string): boolean {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!base || base.includes('REPLACE_ME')) return true;
  return url.startsWith(`${base.replace(/\/$/, '')}/storage/v1/object/public/`);
}

/** Uniform 400 payload from a zod error — first issue, human-readable. */
export function validationError(err: z.ZodError): { error: string } {
  const first = err.issues[0];
  const path = first?.path?.join('.') || 'body';
  return { error: `Invalid ${path}: ${first?.message ?? 'validation failed'}` };
}
