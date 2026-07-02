'use client';
import { useSyncExternalStore } from 'react';

// Lightweight availability calendar. Renders one continuous grid of whole weeks
// from the start of the current week through the week of the next open date,
// so it naturally spans a month boundary (e.g. late June into July) while still
// reading as a single calendar. The soonest open weekday is highlighted.

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const MONTHS_ABBR = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const DOW = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

// ~2–3 weeks of lead time before the next opening.
const LEAD_DAYS = 18;

const startOfDay = (d: Date) => {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
};
const addDays = (d: Date, n: number) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};
const isWeekend = (d: Date) => d.getDay() === 0 || d.getDay() === 6;
const sameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

export default function BookingCalendar() {
  // Date math runs only after mount so SSR output and the first client render
  // match (both render the skeleton) — no hydration mismatch from clock skew.
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const shell: React.CSSProperties = {
    background: '#FFF8F0',
    border: '1px solid #F0D9C0',
    borderLeft: '4px solid var(--color-gold)',
    borderRadius: '10px',
    padding: '1.1rem 1.2rem',
  };

  if (!mounted) {
    return <div style={{ ...shell, minHeight: 300 }} aria-hidden />;
  }

  const today = startOfDay(new Date());

  // Soonest opening: lead time out, rolled forward to the next weekday.
  let next = addDays(today, LEAD_DAYS);
  while (isWeekend(next)) next = addDays(next, 1);

  // Whole-week range: Sunday of this week → Saturday of next-open's week.
  const rangeStart = addDays(today, -today.getDay());
  const rangeEnd = addDays(next, 6 - next.getDay());

  const days: Date[] = [];
  for (let d = rangeStart; d <= rangeEnd; d = addDays(d, 1)) days.push(d);

  const sameYear = rangeStart.getFullYear() === rangeEnd.getFullYear();
  const sameMonth = sameYear && rangeStart.getMonth() === rangeEnd.getMonth();
  const header = sameMonth
    ? `${MONTHS[rangeStart.getMonth()]} ${rangeStart.getFullYear()}`
    : `${MONTHS[rangeStart.getMonth()]}${sameYear ? '' : ` ${rangeStart.getFullYear()}`} – ${
        MONTHS[rangeEnd.getMonth()]
      } ${rangeEnd.getFullYear()}`;

  const nextLabel = `${WEEKDAYS[next.getDay()]}, ${MONTHS[next.getMonth()]} ${next.getDate()}`;

  return (
    <div style={shell}>
      <div
        style={{
          display: 'flex',
          alignItems: 'baseline',
          justifyContent: 'space-between',
          marginBottom: '0.75rem',
        }}
      >
        <span
          className="mono"
          style={{
            fontSize: '0.7rem',
            fontWeight: 600,
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            color: 'var(--color-cedar)',
          }}
        >
          Availability
        </span>
        <span
          className="mono"
          style={{ fontSize: '0.78rem', fontWeight: 700, color: '#7A4A1E' }}
        >
          {header}
        </span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '2px' }}>
        {DOW.map((d, i) => (
          <div
            key={`h-${i}`}
            className="mono"
            style={{
              textAlign: 'center',
              fontSize: '0.62rem',
              fontWeight: 600,
              color: 'var(--color-muted)',
              paddingBottom: '0.25rem',
            }}
          >
            {d}
          </div>
        ))}

        {days.map((d) => {
          const isNext = sameDay(d, next);
          const isToday = sameDay(d, today);
          const isPast = d < today;
          const inLead = !isPast && d < next; // booked-out lead window
          const closed = isPast || inLead || isWeekend(d);
          const isFirstOfMonth = d.getDate() === 1;

          let bg = 'transparent';
          let color = 'var(--color-bark)';
          let fontWeight: number = 500;
          let border = '1px solid transparent';
          let opacity = 1;

          if (isNext) {
            bg = 'var(--color-cedar)';
            color = 'white';
            fontWeight = 700;
          } else if (closed) {
            color = 'var(--color-muted)';
            opacity = isPast ? 0.4 : 0.6;
          } else {
            // Open weekday after the soonest opening.
            color = 'var(--color-forest)';
            fontWeight = 600;
          }
          if (isToday && !isNext) border = '1px solid var(--color-cedar)';

          return (
            <div
              key={d.toISOString()}
              title={isNext ? `Soonest opening — ${nextLabel}` : undefined}
              style={{
                position: 'relative',
                aspectRatio: '1 / 1',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: '6px',
                background: bg,
                color,
                border,
                opacity,
                boxShadow: isNext ? '0 2px 8px rgba(139,94,60,0.4)' : 'none',
              }}
            >
              {isFirstOfMonth && (
                <span
                  className="mono"
                  style={{
                    fontSize: '0.5rem',
                    fontWeight: 700,
                    letterSpacing: '0.04em',
                    textTransform: 'uppercase',
                    lineHeight: 1,
                    opacity: 0.85,
                  }}
                >
                  {MONTHS_ABBR[d.getMonth()]}
                </span>
              )}
              <span className="mono" style={{ fontSize: '0.8rem', fontWeight }}>
                {d.getDate()}
              </span>
            </div>
          );
        })}
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.55rem',
          marginTop: '0.9rem',
          paddingTop: '0.85rem',
          borderTop: '1px solid #F0D9C0',
        }}
      >
        <span
          style={{
            flex: '0 0 auto',
            width: '0.7rem',
            height: '0.7rem',
            borderRadius: '3px',
            background: 'var(--color-cedar)',
          }}
          aria-hidden
        />
        <span style={{ fontSize: '0.85rem', color: '#7A4A1E', lineHeight: 1.4 }}>
          <strong>Next booking date: {nextLabel}.</strong>
          <br />
          Submit now to lock in your spot.
        </span>
      </div>
    </div>
  );
}
