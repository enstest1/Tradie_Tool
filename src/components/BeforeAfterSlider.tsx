'use client';
import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface BeforeAfterSliderProps {
  beforeUrl: string;
  afterUrl: string;
  title: string;
}

export default function BeforeAfterSlider({ beforeUrl, afterUrl, title }: BeforeAfterSliderProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState(50);
  const [dragging, setDragging] = useState(false);

  const updateFromClientX = (clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.max(5, Math.min(95, pct)));
  };

  return (
    <div
      ref={containerRef}
      onMouseDown={(e) => {
        setDragging(true);
        updateFromClientX(e.clientX);
      }}
      onMouseMove={(e) => dragging && updateFromClientX(e.clientX)}
      onMouseUp={() => setDragging(false)}
      onMouseLeave={() => setDragging(false)}
      onTouchStart={(e) => {
        setDragging(true);
        if (e.touches[0]) updateFromClientX(e.touches[0].clientX);
      }}
      onTouchMove={(e) => {
        if (dragging && e.touches[0]) updateFromClientX(e.touches[0].clientX);
      }}
      onTouchEnd={() => setDragging(false)}
      style={{
        position: 'relative',
        width: '100%',
        aspectRatio: '4 / 3',
        overflow: 'hidden',
        borderRadius: '10px',
        cursor: 'ew-resize',
        userSelect: 'none',
        background: 'var(--color-border)',
      }}
    >
      {}
      <img
        src={beforeUrl}
        alt={`${title} — before`}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
        }}
      />
      <img
        src={afterUrl}
        alt={`${title} — after`}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          clipPath: `inset(0 0 0 ${position}%)`,
        }}
      />

      <div
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          left: `${position}%`,
          width: '2px',
          background: 'white',
          boxShadow: '0 0 8px rgba(0,0,0,0.3)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: '50%',
          left: `${position}%`,
          transform: 'translate(-50%, -50%)',
          width: '40px',
          height: '40px',
          borderRadius: '50%',
          background: 'white',
          boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '2px',
          pointerEvents: 'none',
        }}
      >
        <ChevronLeft size={14} color="var(--color-bark)" />
        <ChevronRight size={14} color="var(--color-bark)" />
      </div>

      <span
        style={{
          position: 'absolute',
          bottom: '0.75rem',
          left: '0.75rem',
          background: 'rgba(0,0,0,0.65)',
          color: 'white',
          fontSize: '0.75rem',
          fontWeight: 600,
          padding: '0.25rem 0.6rem',
          borderRadius: '4px',
          letterSpacing: '0.5px',
        }}
      >
        BEFORE
      </span>
      <span
        style={{
          position: 'absolute',
          bottom: '0.75rem',
          right: '0.75rem',
          background: 'rgba(0,0,0,0.65)',
          color: 'white',
          fontSize: '0.75rem',
          fontWeight: 600,
          padding: '0.25rem 0.6rem',
          borderRadius: '4px',
          letterSpacing: '0.5px',
        }}
      >
        AFTER
      </span>
    </div>
  );
}
