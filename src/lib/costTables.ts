// ============================================================
// Cost tables — owner-maintained baseline pricing per job category.
// Powers the internal AI estimate (range + editable line-item draft).
//
// HOW TO TUNE: as real jobs close, the dashboard "estimate accuracy" stat
// (from quote_corrections) tells you which categories drift. Adjust the
// numbers here once and every future estimate in that category improves.
// Region: BC / Metro Vancouver. Currency: CAD, stored in cents.
// ============================================================
import type { Severity, Confidence, EstimateLineItem, Estimate } from '@/types';

export interface CostCategory {
  key: string; // must match what the vision model classifies into
  label: string;
  estimable: boolean; // confidence gating: false → never auto-estimate
  hourlyRateCents: number;
  hours: Record<Severity, number>; // labour hours by severity
  materialsCents: Record<Severity, number>; // typical materials by severity
  calloutFeeCents: number;
  spread: number; // ± fraction around the midpoint to form the range (0.18 = ±18%)
}

export const HOURLY_DEFAULT_CENTS = 8500; // $85/hr BC handyman baseline

export const COST_CATEGORIES: CostCategory[] = [
  { key: 'fence_repair', label: 'Fence repair', estimable: true, hourlyRateCents: 8500,
    hours: { minor: 1.5, moderate: 3, severe: 6 },
    materialsCents: { minor: 6000, moderate: 14000, severe: 32000 }, calloutFeeCents: 0, spread: 0.18 },
  { key: 'deck_repair', label: 'Deck repair', estimable: true, hourlyRateCents: 8500,
    hours: { minor: 2, moderate: 5, severe: 12 },
    materialsCents: { minor: 8000, moderate: 22000, severe: 60000 }, calloutFeeCents: 0, spread: 0.2 },
  { key: 'gutter_cleaning', label: 'Gutter cleaning', estimable: true, hourlyRateCents: 7500,
    hours: { minor: 1, moderate: 2, severe: 3.5 },
    materialsCents: { minor: 0, moderate: 0, severe: 2000 }, calloutFeeCents: 0, spread: 0.12 },
  { key: 'furniture_assembly', label: 'Furniture assembly', estimable: true, hourlyRateCents: 7500,
    hours: { minor: 1, moderate: 2, severe: 4 },
    materialsCents: { minor: 0, moderate: 0, severe: 0 }, calloutFeeCents: 0, spread: 0.12 },
  { key: 'door_repair', label: 'Door / lock repair', estimable: true, hourlyRateCents: 8500,
    hours: { minor: 1, moderate: 2, severe: 4 },
    materialsCents: { minor: 3000, moderate: 9000, severe: 25000 }, calloutFeeCents: 0, spread: 0.15 },
  { key: 'drywall_patch', label: 'Drywall patch', estimable: true, hourlyRateCents: 8500,
    hours: { minor: 1, moderate: 2.5, severe: 5 },
    materialsCents: { minor: 2000, moderate: 6000, severe: 15000 }, calloutFeeCents: 0, spread: 0.15 },
  { key: 'general_handyman', label: 'General handyman', estimable: true, hourlyRateCents: 8500,
    hours: { minor: 1, moderate: 2.5, severe: 5 },
    materialsCents: { minor: 2000, moderate: 8000, severe: 20000 }, calloutFeeCents: 0, spread: 0.2 },
  // Too variable to auto-quote → always route to "owner will call"
  { key: 'deck_rebuild', label: 'Full deck rebuild', estimable: false, hourlyRateCents: 8500,
    hours: { minor: 0, moderate: 0, severe: 0 }, materialsCents: { minor: 0, moderate: 0, severe: 0 }, calloutFeeCents: 0, spread: 0 },
  { key: 'other', label: 'Other / unclear', estimable: false, hourlyRateCents: 8500,
    hours: { minor: 0, moderate: 0, severe: 0 }, materialsCents: { minor: 0, moderate: 0, severe: 0 }, calloutFeeCents: 0, spread: 0 },
];

export const COST_CATEGORY_KEYS = COST_CATEGORIES.map((c) => c.key);

export function getCategory(key?: string): CostCategory | undefined {
  return COST_CATEGORIES.find((c) => c.key === key);
}

/**
 * Build an editable line-item draft + range from a classification.
 * Returns null when confidence-gated out (non-estimable category, or
 * confidence 'low'/'none') — caller should then route to "owner will call".
 */
export function buildEstimate(
  categoryKey: string | undefined,
  severity: Severity,
  confidence: Confidence
): Estimate | null {
  const cat = getCategory(categoryKey);
  if (!cat || !cat.estimable) return null;
  if (confidence === 'none' || confidence === 'low') return null;

  // Defensive: an off-enum severity (bad model output) must gate out, not produce NaN.
  const hours = cat.hours[severity] as number | undefined;
  const materials = cat.materialsCents[severity] as number | undefined;
  if (hours == null || materials == null) return null;
  const labourCents = Math.round(hours * cat.hourlyRateCents);

  const lineItems: EstimateLineItem[] = [
    { label: 'Labour', kind: 'labour', hours, rateCents: cat.hourlyRateCents, amountCents: labourCents },
  ];
  if (materials > 0) lineItems.push({ label: 'Materials', kind: 'materials', amountCents: materials });
  if (cat.calloutFeeCents > 0) lineItems.push({ label: 'Call-out fee', kind: 'fee', amountCents: cat.calloutFeeCents });

  const mid = sumLineItemsCents(lineItems);
  const lowCents = Math.round((mid * (1 - cat.spread)) / 100) * 100;
  const highCents = Math.round((mid * (1 + cat.spread)) / 100) * 100;

  return { category: cat.key, categoryLabel: cat.label, severity, confidence, lineItems, lowCents, highCents };
}

export function sumLineItemsCents(items: EstimateLineItem[]): number {
  return items.reduce((s, li) => s + (li.amountCents || 0), 0);
}

export function formatCents(cents: number): string {
  return `$${Math.round(cents / 100)}`;
}
