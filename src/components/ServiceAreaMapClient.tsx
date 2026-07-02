'use client';
import dynamic from 'next/dynamic';

// Next 16 requires `dynamic({ ssr: false })` to live inside a client component.
// Leaflet touches `window` at module-load time, so SSR must be skipped.
const ServiceAreaMap = dynamic(() => import('@/components/ServiceAreaMap'), { ssr: false });

export default function ServiceAreaMapClient() {
  return <ServiceAreaMap />;
}
