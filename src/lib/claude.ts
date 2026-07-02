import Anthropic from '@anthropic-ai/sdk';
import type { AiAssessment, ChatMessage, Severity, Confidence } from '@/types';
import { buildEstimate, COST_CATEGORY_KEYS } from '@/lib/costTables';
import { site, areasServedText } from '@/lib/site';

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// VERIFIED MODEL STRING — do not change
const MODEL = 'claude-sonnet-4-6';

const SEVERITIES: readonly Severity[] = ['minor', 'moderate', 'severe'];
const CONFIDENCES: readonly Confidence[] = ['high', 'medium', 'low', 'none'];

export async function assessJobPhotos(
  photoUrls: string[],
  jobDescription: string
): Promise<AiAssessment> {
  console.log(`[Claude] Assessing ${photoUrls.length} photos. Job: "${jobDescription.substring(0, 80)}"`);

  const imageContent = photoUrls.map((url) => ({
    type: 'image' as const,
    source: { type: 'url' as const, url },
  }));

  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 1500,
    messages: [
      {
        role: 'user',
        content: [
          ...imageContent,
          {
            type: 'text',
            text: `You are assisting ${site.trade.assessorLine} assess a customer job. Based in ${site.location}, serving ${site.regionLong}.

Customer described the job as: "${jobDescription.substring(0, 2000)}"

Analyze the photos carefully. Return ONLY a raw JSON object — no markdown, no backticks, no explanation:
{
  "likely_scope": "2-3 sentences describing the work needed based on photos",
  "materials_needed": "list likely materials, e.g. 'Pressure-treated 2x6 joists, deck screws, joist hangers'",
  "potential_concerns": "visible complications, e.g. rot, unlevel ground, access — or 'None visible'",
  "estimated_labour": "realistic time, e.g. '4-6 hours', 'Full day', '2-day job'",
  "recommended_next_step": "one clear action, e.g. 'Ready to schedule' or 'On-site visit recommended first'",
  "job_category": "EXACTLY ONE of: ${COST_CATEGORY_KEYS.join(', ')}",
  "severity": "one of: minor, moderate, severe",
  "confidence": "your confidence that the photos + description are clear enough to price: one of high, medium, low, none. Use 'low' or 'none' if the job is unusual, the photos are unclear, or scope is ambiguous."
}`,
          },
        ],
      },
    ],
  });

  const textBlock = response.content.find((b) => b.type === 'text') as { text: string } | undefined;
  if (!textBlock) throw new Error('[Claude] No text block in vision response');

  const clean = textBlock.text.replace(/```json|```/g, '').trim();
  console.log(`[Claude] Raw assessment: ${clean.substring(0, 400)}`);

  const parsed = JSON.parse(clean) as AiAssessment;
  if (!parsed.likely_scope || !parsed.estimated_labour) {
    throw new Error('[Claude] Missing required fields in assessment response');
  }

  // Normalize enum fields — an off-list value from the model must gate the
  // estimate out (or fall back safely), never index the cost table blindly.
  const severity: Severity = SEVERITIES.includes(parsed.severity as Severity)
    ? (parsed.severity as Severity)
    : 'moderate';
  const confidence: Confidence = CONFIDENCES.includes(parsed.confidence as Confidence)
    ? (parsed.confidence as Confidence)
    : 'none';
  if (!parsed.job_category || !COST_CATEGORY_KEYS.includes(parsed.job_category)) {
    parsed.job_category = 'other';
  }
  parsed.severity = severity;
  parsed.confidence = confidence;

  // Build the owner-internal cost estimate from the cost table.
  // Confidence gating happens inside buildEstimate (returns null → "owner will call").
  parsed.estimate = buildEstimate(parsed.job_category, severity, confidence);
  console.log(
    `[Claude] Assessment complete. Category: ${parsed.job_category}, confidence: ${confidence}, ` +
      `estimate: ${parsed.estimate ? `$${parsed.estimate.lowCents / 100}-${parsed.estimate.highCents / 100}` : 'gated (owner will call)'}`
  );
  return parsed;
}

const CHAT_SYSTEM_PROMPT = `You are the friendly AI assistant for ${site.name}, a ${site.trade.noun} in ${site.location} run by ${site.trade.craftsmanLine}.

SERVICES OFFERED:
${site.servicesOffered.map((s) => `- ${s}`).join('\n')}

NOT OFFERED: ${site.servicesNotOffered}.

SERVICE AREA: ${areasServedText} — ${site.region} and the surrounding area.
NOT serving: ${site.notServing}.

QUOTES: Customers upload photos on our website for a same-day AI-assisted estimate.
EMERGENCY JOBS: We accept urgent requests — use the Emergency Request form.
CONTACT: ${site.phone}

TONE: Friendly, practical, concise. 2-4 sentences max. Never make up prices.`;

export async function getChatResponse(messages: ChatMessage[]): Promise<string> {
  console.log(`[Claude] Chat request. History: ${messages.length} messages`);

  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 300,
    system: CHAT_SYSTEM_PROMPT,
    messages: messages.map((m) => ({ role: m.role, content: m.content })),
  });

  const text =
    (response.content.find((b) => b.type === 'text') as { text: string } | undefined)?.text ??
    'Sorry, I had trouble responding. Please call us directly.';

  console.log(`[Claude] Chat response: "${text.substring(0, 100)}"`);
  return text;
}
