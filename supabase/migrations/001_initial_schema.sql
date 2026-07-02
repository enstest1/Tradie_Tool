CREATE TABLE quote_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_phone TEXT,
  job_description TEXT NOT NULL,
  is_urgent BOOLEAN DEFAULT FALSE,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'reviewed', 'approved', 'declined')),
  ai_likely_scope TEXT,
  ai_materials_needed TEXT,
  ai_potential_concerns TEXT,
  ai_estimated_labour TEXT,
  ai_recommended_next_step TEXT,
  owner_notes TEXT,
  photo_urls TEXT[]
);

CREATE TABLE appointments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  job_summary TEXT NOT NULL,
  appointment_date DATE NOT NULL,
  appointment_time TEXT NOT NULL,
  status TEXT DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'completed', 'cancelled')),
  reminder_sent BOOLEAN DEFAULT FALSE,
  review_request_sent BOOLEAN DEFAULT FALSE,
  review_request_send_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  quote_request_id UUID REFERENCES quote_requests(id)
);

CREATE TABLE invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  line_items JSONB NOT NULL,
  subtotal_cents INTEGER NOT NULL,
  tax_cents INTEGER DEFAULT 0,
  total_cents INTEGER NOT NULL,
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'sent', 'paid')),
  stripe_payment_link_url TEXT,
  stripe_payment_link_id TEXT,
  paid_at TIMESTAMPTZ,
  appointment_id UUID REFERENCES appointments(id)
);

CREATE TABLE portfolio_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  before_photo_url TEXT NOT NULL,
  after_photo_url TEXT NOT NULL,
  description TEXT,
  challenge TEXT,
  solution TEXT,
  result TEXT,
  time_required TEXT,
  sort_order INTEGER DEFAULT 0
);

CREATE TABLE blog_articles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  excerpt TEXT NOT NULL,
  content TEXT NOT NULL,
  category TEXT NOT NULL,
  published BOOLEAN DEFAULT FALSE,
  published_at TIMESTAMPTZ,
  meta_description TEXT
);

ALTER TABLE quote_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE portfolio_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE blog_articles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read portfolio" ON portfolio_items FOR SELECT USING (true);
CREATE POLICY "Public read published articles" ON blog_articles FOR SELECT USING (published = true);
CREATE POLICY "Public submit quotes" ON quote_requests FOR INSERT WITH CHECK (true);
CREATE POLICY "Public book appointments" ON appointments FOR INSERT WITH CHECK (true);

-- OWNER ONLY: Replace OWNER_UUID_HERE after first magic link login
-- Get UUID from: Supabase Dashboard > Authentication > Users
CREATE POLICY "Owner: quotes" ON quote_requests FOR ALL USING (auth.uid() = 'OWNER_UUID_HERE'::uuid);
CREATE POLICY "Owner: appointments" ON appointments FOR ALL USING (auth.uid() = 'OWNER_UUID_HERE'::uuid);
CREATE POLICY "Owner: invoices" ON invoices FOR ALL USING (auth.uid() = 'OWNER_UUID_HERE'::uuid);
CREATE POLICY "Owner: portfolio write" ON portfolio_items FOR ALL USING (auth.uid() = 'OWNER_UUID_HERE'::uuid);
CREATE POLICY "Owner: blog" ON blog_articles FOR ALL USING (auth.uid() = 'OWNER_UUID_HERE'::uuid);
