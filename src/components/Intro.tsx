'use client';

/** First screen for judges: what MealLoop is, in one line, and two ways in. */
export function Intro({ onDemo, onExplore }: { onDemo: () => void; onExplore: () => void }) {
  const steps = [
    { label: 'Scan', x: 120, y: 18 },
    { label: 'Deliver', x: 222, y: 124 },
    { label: 'Wash', x: 120, y: 230 },
    { label: 'Reuse', x: 18, y: 124 },
  ];
  return (
    <div className="intro" role="dialog" aria-modal="true" aria-labelledby="introTitle">
      <div className="intro-card">
        <svg className="intro-loop" viewBox="0 0 240 248" aria-hidden="true">
          <circle cx="120" cy="124" r="92" fill="none" stroke="#2E6356" strokeWidth="10" />
          <circle className="intro-arc" cx="120" cy="124" r="92" fill="none" stroke="#A9D6C3" strokeWidth="10" strokeLinecap="round" />
          <g className="intro-box">
            <rect x="107" y="17" width="26" height="15" rx="3" fill="#A9D6C3" stroke="#fff" strokeWidth="1.5" />
            <rect x="123" y="20" width="7" height="7" fill="#123A31" />
          </g>
          {steps.map((st) => (
            <g key={st.label}>
              <rect x={st.x - 36} y={st.y - 13} width="72" height="26" rx="13" fill="#123A31" stroke="#4E8577" />
              <text x={st.x} y={st.y + 5} textAnchor="middle" fontSize="13" fontWeight="650" fill="#F2F5F1">{st.label}</text>
            </g>
          ))}
        </svg>
        <div className="intro-text">
          <h1 id="introTitle">MealLoop</h1>
          <p className="intro-line">Reusable meal containers instead of single-use packaging.</p>
          <p className="intro-sub">Each container has a QR code. We track it, wash it and send it back out.</p>
          <div className="intro-actions">
            <button className="btn btn-play intro-btn" type="button" onClick={onDemo} autoFocus>
              <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5v11l9-5.5z" fill="currentColor" /></svg>
              Watch the 90-second demo
            </button>
            <button className="btn btn-ghost-light intro-btn" type="button" onClick={onExplore}>Explore it myself</button>
          </div>
          <p className="intro-foot">Round 1 proof of concept. Demo data only.</p>
        </div>
      </div>
    </div>
  );
}
