'use client';

import { useEffect, useRef, useState } from 'react';
import { OFF_LOOP, STAGE_NODE, STATUS_LABEL, STEPS } from '@/lib/data';
import { statusOf } from '@/lib/store';
import { useApp } from './ui';

const R = 92;
const C = 115;
const CIRC = 2 * Math.PI * R;
const RING_STATUS_COLOR = { clean: '#A9D6C3', cust: '#A9C6DE', proc: '#F0C98A', quar: '#F0A496', ret: '#C3CCC8', emer: '#A9D6C3' };

/** The loop ring: the container marker travels around the nine steps and drops inside when it leaves the loop. */
function LoopRing() {
  const { s, d } = useApp();
  const node = STAGE_NODE[s.stage];
  const off = OFF_LOOP.includes(s.stage);
  const prev = useRef(node);
  const [angle, setAngle] = useState(node * 40);

  useEffect(() => {
    if (node === prev.current) return;
    const delta = ((((node - prev.current) % 9) + 9) % 9) * 40;
    prev.current = node;
    setAngle((a) => a + delta);
  }, [node]);

  const st = statusOf(s);
  return (
    <svg className="loop-ring" viewBox="0 0 230 230" role="group" aria-label="Loop navigator">
      <circle className="ring-track" cx={C} cy={C} r={R} />
      <circle
        className="ring-done" cx={C} cy={C} r={R} transform={`rotate(-90 ${C} ${C})`}
        strokeDasharray={CIRC} strokeDashoffset={CIRC * (1 - node / 8)}
      />
      {STEPS.map((step, i) => {
        const a = ((-90 + i * 40) * Math.PI) / 180;
        const x = C + R * Math.cos(a);
        const y = C + R * Math.sin(a);
        return (
          <g
            key={step.name} className={`ring-node ${i === s.stepIdx ? 'is-view' : ''}`} role="button" tabIndex={0}
            aria-label={`Step ${i + 1}: ${step.name}`}
            onClick={() => d({ type: 'go', step: i })}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); d({ type: 'go', step: i }); } }}
          >
            <circle cx={x} cy={y} r="13" />
            <text x={x} y={y}>{i + 1}</text>
          </g>
        );
      })}
      <g className="ring-marker" style={{ transform: `rotate(${angle}deg)`, transformOrigin: `${C}px ${C}px` }}>
        <g style={{ transform: off ? 'translateY(44px)' : undefined, transition: 'transform .5s' }}>
          <rect x={C - 13} y={C - R - 30} width="26" height="15" rx="3" fill={off ? '#E7A397' : '#A9D6C3'} stroke="#fff" strokeWidth="1.5" />
          <rect x={C + 3} y={C - R - 27} width="7" height="7" fill="#123A31" />
        </g>
      </g>
      <text className="ring-center-id" x={C} y={C - 6}>ML-000482</text>
      <text className="ring-center-status" x={C} y={C + 13} fill={RING_STATUS_COLOR[st]}>{STATUS_LABEL[st]}</text>
      <text className="ring-center-sub" x={C} y={C + 30}>{s.uses} uses completed</text>
    </svg>
  );
}

export function Rail() {
  const { s, d } = useApp();
  const node = STAGE_NODE[s.stage];
  const off = OFF_LOOP.includes(s.stage);
  const listRef = useRef<HTMLOListElement>(null);

  useEffect(() => {
    if (!window.matchMedia('(max-width: 760px)').matches) return;
    listRef.current?.querySelector('.is-view')?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  }, [s.stepIdx]);

  return (
    <nav className="rail" aria-label="Container lifecycle">
      <div className="ring-wrap"><LoopRing /></div>
      <ol className="steps" ref={listRef}>
        {STEPS.map((step, i) => (
          <li key={step.name}>
            <button
              type="button" onClick={() => d({ type: 'go', step: i })}
              className={`step-btn ${i === s.stepIdx ? 'is-view' : ''} ${i === node && !off ? 'is-here' : ''}`}
              aria-current={i === s.stepIdx ? 'step' : undefined}
            >
              <span className="n">{i + 1}</span>
              <span className="t">{step.name}</span>
              <span className="here" title="ML-000482 is here" />
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}
