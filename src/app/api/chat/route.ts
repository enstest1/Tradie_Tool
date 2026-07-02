import { NextRequest, NextResponse } from 'next/server';
import { getChatResponse } from '@/lib/claude';
import { chatRatelimit } from '@/lib/ratelimit';
import { chatSchema, validationError } from '@/lib/validation';

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0] ?? '127.0.0.1';
  const { success } = await chatRatelimit.limit(ip);
  if (!success) {
    console.log(`[API/chat] Rate limit exceeded for IP: ${ip}`);
    return NextResponse.json(
      { error: 'Too many messages. Please wait before sending more.' },
      { status: 429 }
    );
  }

  const parsed = chatSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(validationError(parsed.error), { status: 400 });
  }
  const { messages } = parsed.data;

  // History should already be capped at 10 by the client, but enforce server-side too.
  const cappedMessages = messages.slice(-10);
  console.log(`[API/chat] Chat request. Messages: ${cappedMessages.length} (capped from ${messages.length})`);

  try {
    const reply = await getChatResponse(cappedMessages);
    return NextResponse.json({ reply });
  } catch (err) {
    console.error('[API/chat] Claude error:', err);
    return NextResponse.json(
      { error: `Chat unavailable. Call us at ${process.env.NEXT_PUBLIC_BUSINESS_PHONE}` },
      { status: 500 }
    );
  }
}
