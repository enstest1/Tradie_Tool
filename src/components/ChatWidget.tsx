'use client';
import { useEffect, useRef, useState } from 'react';
import { MessageCircle, Send, X } from 'lucide-react';
import type { ChatMessage } from '@/types';

const FIRST_GREETING: ChatMessage = {
  role: 'assistant',
  content: `Hi! I'm the assistant for ${process.env.NEXT_PUBLIC_BUSINESS_NAME}. I can help with questions about our services, service area, and how to get a quote. What can I help you with?`,
};

export default function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [hasOpened, setHasOpened] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Plant the greeting on first open — no API call
  const open = () => {
    setIsOpen(true);
    if (!hasOpened) {
      setMessages([FIRST_GREETING]);
      setHasOpened(true);
    }
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const send = async () => {
    if (!input.trim() || isLoading) return;
    const userMsg: ChatMessage = { role: 'user', content: input.trim() };
    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput('');
    setError(null);
    setIsLoading(true);
    console.log('[ChatWidget] User message sent');

    try {
      // CRITICAL: cap chat history at the last 10 messages.
      const historyToSend = nextMessages.slice(-10);
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: historyToSend }),
      });

      if (response.status === 429) {
        setError('You’ve sent a lot of messages — please wait a bit before continuing.');
        return;
      }
      if (!response.ok) {
        setError(`Chat temporarily unavailable. Call ${process.env.NEXT_PUBLIC_BUSINESS_PHONE}.`);
        return;
      }
      const data = await response.json();
      const reply: string = data.reply ?? 'Sorry, I had trouble responding.';
      console.log(`[ChatWidget] Response received (${reply.length} chars)`);
      setMessages((prev) => [...prev, { role: 'assistant', content: reply }]);
    } catch (err) {
      console.error('[ChatWidget] Fetch error:', err);
      setError(`Chat temporarily unavailable. Call ${process.env.NEXT_PUBLIC_BUSINESS_PHONE}.`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {!isOpen && (
        <button
          onClick={open}
          aria-label="Open chat"
          style={{
            position: 'fixed',
            bottom: '1.5rem',
            right: '1.5rem',
            zIndex: 50,
            width: '56px',
            height: '56px',
            borderRadius: '50%',
            background: 'var(--color-forest)',
            color: 'white',
            border: 'none',
            cursor: 'pointer',
            boxShadow: '0 4px 16px rgba(0,0,0,0.25)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <MessageCircle size={26} />
          {!hasOpened && (
            <span
              style={{
                position: 'absolute',
                top: '6px',
                right: '6px',
                width: '12px',
                height: '12px',
                borderRadius: '50%',
                background: 'var(--color-emergency)',
                border: '2px solid var(--color-forest)',
              }}
            />
          )}
        </button>
      )}

      {isOpen && (
        <div
          style={{
            position: 'fixed',
            bottom: '1.5rem',
            right: '1.5rem',
            zIndex: 50,
            width: 'min(360px, calc(100vw - 2rem))',
            height: 'min(480px, calc(100vh - 5rem))',
            background: 'white',
            borderRadius: '12px',
            boxShadow: '0 8px 32px rgba(0,0,0,0.25)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            border: '1px solid var(--color-border)',
          }}
        >
          <div
            style={{
              background: 'var(--color-forest)',
              color: 'white',
              padding: '0.85rem 1rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>
                {process.env.NEXT_PUBLIC_BUSINESS_NAME}
              </div>
              <div style={{ fontSize: '0.75rem', opacity: 0.8 }}>Online · Ask us anything</div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              aria-label="Close chat"
              style={{
                background: 'transparent',
                color: 'white',
                border: 'none',
                cursor: 'pointer',
                padding: 4,
              }}
            >
              <X size={20} />
            </button>
          </div>

          <div
            ref={scrollRef}
            style={{
              flex: 1,
              overflowY: 'auto',
              padding: '0.75rem',
              background: 'var(--color-stone)',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.5rem',
            }}
          >
            {messages.map((m, i) => (
              <div
                key={i}
                style={{
                  alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
                  background: m.role === 'user' ? 'var(--color-cedar)' : 'white',
                  color: m.role === 'user' ? 'white' : 'var(--color-forest)',
                  padding: '0.55rem 0.8rem',
                  borderRadius: '12px',
                  maxWidth: '85%',
                  fontSize: '0.9rem',
                  lineHeight: 1.45,
                  whiteSpace: 'pre-wrap',
                }}
              >
                {m.content}
              </div>
            ))}
            {isLoading && (
              <div
                style={{
                  alignSelf: 'flex-start',
                  fontSize: '0.85rem',
                  color: 'var(--color-muted)',
                  padding: '0.25rem 0.5rem',
                }}
              >
                Thinking…
              </div>
            )}
            {error && (
              <div
                style={{
                  alignSelf: 'center',
                  fontSize: '0.8rem',
                  color: 'var(--color-emergency)',
                  textAlign: 'center',
                  padding: '0.25rem 0.5rem',
                }}
              >
                {error}
              </div>
            )}
          </div>

          <div
            style={{
              borderTop: '1px solid var(--color-border)',
              padding: '0.5rem',
              background: 'white',
              display: 'flex',
              gap: '0.4rem',
            }}
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  send();
                }
              }}
              placeholder="Type your question…"
              disabled={isLoading}
              style={{
                flex: 1,
                padding: '0.55rem 0.7rem',
                border: '1px solid var(--color-border)',
                borderRadius: '8px',
                outline: 'none',
                fontFamily: 'var(--font-body)',
                fontSize: '0.9rem',
                background: 'white',
                color: 'var(--color-bark)',
              }}
            />
            <button
              onClick={send}
              disabled={isLoading || !input.trim()}
              aria-label="Send message"
              style={{
                background: 'var(--color-cedar)',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                padding: '0 0.7rem',
                cursor: isLoading ? 'wait' : 'pointer',
                opacity: !input.trim() || isLoading ? 0.6 : 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Send size={18} />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
