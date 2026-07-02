'use client';
import dynamic from 'next/dynamic';

// Next 16 requires `dynamic({ ssr: false })` to live inside a client component.
// ChatWidget and StickyMobileCTA both rely on browser APIs (window.scrollY, etc.)
const ChatWidget = dynamic(() => import('@/components/ChatWidget'), { ssr: false });
const StickyMobileCTA = dynamic(() => import('@/components/StickyMobileCTA'), { ssr: false });

export default function RootClientWidgets() {
  return (
    <>
      <ChatWidget />
      <StickyMobileCTA />
    </>
  );
}
