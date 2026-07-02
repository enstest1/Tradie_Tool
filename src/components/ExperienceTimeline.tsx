const milestones = [
  {
    year: '1985',
    title: 'Millwright Career Begins',
    description:
      'Started as a professional millwright, specializing in industrial machinery and precision construction.',
  },
  {
    year: '1992',
    title: 'Commercial Carpentry',
    description:
      'Transitioned to high-end commercial carpentry, building a reputation for meticulous craftsmanship.',
  },
  {
    year: '2000',
    title: 'Custom Home Construction',
    description:
      'Began leading custom residential builds across BC, tackling complex architectural projects from foundation to finish.',
  },
  {
    year: '2010',
    title: 'Built an Off-Grid Home',
    description:
      'Designed and built a fully off-grid home in the BC interior — from foundation to finish, entirely by hand.',
  },
  {
    year: '2026',
    title: 'BC Handyman Services',
    description:
      'Now bringing 40+ years of master-level skill to homes across Vancouver, Burnaby, Surrey and the Lower Mainland.',
  },
];

export default function ExperienceTimeline() {
  return (
    <>
      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(12px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        /* The vertical rail runs through the centre of the circles (circle is
           2.75rem wide, so its centre is at 1.375rem). Circles sit on top with
           an opaque background, and the text lives in its own column to the
           right — so the date marker can never overlap the title. */
        .timeline-container {
          position: relative;
          max-width: 760px;
          margin: 0 auto;
        }
        .timeline-container::before {
          content: '';
          position: absolute;
          left: 1.375rem;
          top: 0.5rem;
          bottom: 0.5rem;
          width: 2px;
          background: var(--color-border);
        }
        .timeline-item {
          position: relative;
          display: flex;
          align-items: flex-start;
          gap: 1.25rem;
          opacity: 0;
          animation: fadeInUp 0.5s ease forwards;
        }
        .timeline-item:not(:last-child) {
          padding-bottom: 2.25rem;
        }
        .timeline-circle {
          flex: 0 0 auto;
          position: relative;
          z-index: 1;
          width: 2.75rem;
          height: 2.75rem;
          border-radius: 50%;
          background: var(--color-forest);
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: var(--font-ui);
          font-weight: 700;
          font-size: 0.72rem;
          letter-spacing: 0.01em;
          box-shadow: 0 2px 8px rgba(0,0,0,0.15);
        }
        .timeline-content {
          flex: 1;
          padding-top: 0.3rem;
          min-width: 0;
        }
      `}</style>
      <div className="timeline-container">
        {milestones.map((m, i) => (
          <div
            key={m.year}
            className="timeline-item"
            style={{ animationDelay: `${i * 0.1}s` }}
          >
            <div className="timeline-circle">{m.year}</div>
            <div className="timeline-content">
              <h3
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '1.25rem',
                  color: 'var(--color-forest)',
                  margin: 0,
                  marginBottom: '0.35rem',
                }}
              >
                {m.title}
              </h3>
              <p
                style={{
                  margin: 0,
                  color: 'var(--color-muted)',
                  lineHeight: 1.6,
                  fontSize: '0.95rem',
                }}
              >
                {m.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
