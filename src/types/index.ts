export type QuoteStatus = 'pending' | 'reviewed' | 'approved' | 'declined';
export type AppointmentStatus = 'confirmed' | 'completed' | 'cancelled';
export type InvoiceStatus = 'draft' | 'sent' | 'paid';

export type Severity = 'minor' | 'moderate' | 'severe';
export type Confidence = 'high' | 'medium' | 'low' | 'none';

export interface EstimateLineItem {
  label: string;
  kind: 'labour' | 'materials' | 'fee';
  hours?: number; // labour only
  rateCents?: number; // labour only ($/hr in cents)
  amountCents: number; // computed line total
}

export interface Estimate {
  category: string;
  categoryLabel: string;
  severity: Severity;
  confidence: Confidence;
  lineItems: EstimateLineItem[];
  lowCents: number;
  highCents: number;
}

export interface QuoteRequest {
  id: string;
  created_at: string;
  customer_name: string;
  customer_email: string;
  customer_phone?: string;
  job_description: string;
  is_urgent: boolean;
  status: QuoteStatus;
  ai_likely_scope?: string;
  ai_materials_needed?: string;
  ai_potential_concerns?: string;
  ai_estimated_labour?: string;
  ai_recommended_next_step?: string;
  owner_notes?: string;
  photo_urls?: string[];
  // AI Quoting (Phase 1) — owner-internal estimate
  ai_job_category?: string;
  ai_severity?: Severity;
  ai_confidence?: Confidence;
  estimate_low_cents?: number;
  estimate_high_cents?: number;
  estimate_line_items?: EstimateLineItem[];
  final_invoice_cents?: number; // set when the owner logs the real job cost
}

// Passive training log: AI estimate vs the real final invoice, per job.
export interface QuoteCorrection {
  id: string;
  created_at: string;
  quote_request_id?: string;
  job_category?: string;
  ai_estimate_low_cents?: number;
  ai_estimate_high_cents?: number;
  final_invoice_cents: number;
  photo_urls?: string[];
}

export interface Appointment {
  id: string;
  created_at: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  job_summary: string;
  appointment_date: string;
  appointment_time: string;
  status: AppointmentStatus;
  reminder_sent: boolean;
  review_request_sent: boolean;
  review_request_send_at?: string;
  completed_at?: string;
  quote_request_id?: string;
}

export interface LineItem {
  description: string;
  /** 'labour' lines store hours in quantity and the hourly rate in unit_price */
  kind?: 'item' | 'labour';
  quantity: number; // count, or hours for labour lines (may be fractional)
  unit_price: number; // cents (hourly rate in cents for labour lines)
}

export interface Invoice {
  id: string;
  created_at: string;
  customer_name: string;
  customer_email: string;
  line_items: LineItem[];
  subtotal_cents: number;
  tax_cents: number; // gst_cents + pst_cents (kept for back-compat display)
  gst_cents?: number;
  pst_cents?: number;
  total_cents: number;
  status: InvoiceStatus;
  pay_instructions?: string; // e.g. Interac e-Transfer details
  stripe_payment_link_url?: string;
  stripe_payment_link_id?: string;
  paid_at?: string;
  appointment_id?: string;
}

export interface PortfolioItem {
  id: string;
  created_at: string;
  title: string;
  category: string;
  before_photo_url: string;
  after_photo_url: string;
  description?: string;
  challenge?: string;
  solution?: string;
  result?: string;
  time_required?: string;
  sort_order: number;
}

export interface BlogArticle {
  id: string;
  created_at: string;
  updated_at: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: string;
  published: boolean;
  published_at?: string;
  meta_description?: string;
}

export interface QuoteSubmitRequest {
  customer_name: string;
  customer_email: string;
  customer_phone?: string;
  job_description: string;
  photo_urls: string[];
}

export interface EmergencyRequest {
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  issue_description: string;
  availability: string;
}

export interface BookAppointmentRequest {
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  job_summary: string;
  appointment_date: string;
  appointment_time: string;
  quote_request_id?: string;
}

export interface CreateInvoiceRequest {
  customer_name: string;
  customer_email: string;
  line_items: LineItem[];
  gst_enabled?: boolean;
  pst_enabled?: boolean;
  /** generate a Stripe payment link (off = manual payment: e-Transfer/cash) */
  collect_online?: boolean;
  /** email the invoice to the customer via Resend */
  send_email?: boolean;
  pay_instructions?: string;
  appointment_id?: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface AiAssessment {
  likely_scope: string;
  materials_needed: string;
  potential_concerns: string;
  estimated_labour: string;
  recommended_next_step: string;
  // Classification used to build the internal cost estimate (Phase 1)
  job_category?: string;
  severity?: Severity;
  confidence?: Confidence;
  // Computed from the cost table; null when confidence-gated out
  estimate?: Estimate | null;
}
