'use client';

import { useEffect, useRef, useState } from 'react';
import { BASE_COUNTS, STATUS_LABEL, WEEK, WHERE_IS, fmtN, type StatusKey } from '@/lib/data';
import { statusOf } from '@/lib/store';
import { Chip, GoButton, Head, Tick, useApp } from '../ui';

const TILES: StatusKey[] = ['clean', 'cust', 'proc', 'emer', 'quar', 'ret'];

function Chart() {
  const W = 520, H = 230, max = 3400, bw = 24;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Containers issued and returned per day this week">
      {[0, 1000, 2000, 3000].map((v) => {
        const y = 190 - (v / max) * 170;
        return (
          <g key={v}>
            <line x1="44" x2={W} y1={y} y2={y} stroke="#E3EAE6" />
            <text x="36" y={y + 5} fontSize="15" textAnchor="end" fill="#6B7C75">{v ? `${v / 1000}k` : '0'}</text>
          </g>
        );
      })}
      {WEEK.days.map((day, i) => {
        const x = 54 + i * 66;
        const h1 = (WEEK.issued[i] / max) * 170;
        const h2 = (WEEK.returned[i] / max) * 170;
        return (
          <g key={day}>
            <rect x={x} y={190 - h1} width={bw} height={h1} rx="3" fill="#123A31"><title>{`${day}: ${fmtN(WEEK.issued[i])} issued`}</title></rect>
            <rect x={x + bw + 4} y={190 - h2} width={bw} height={h2} rx="3" fill="#8CC7AE"><title>{`${day}: ${fmtN(WEEK.returned[i])} returned`}</title></rect>
            <text x={x + bw + 2} y="216" fontSize="16" textAnchor="middle" fill="#4A5C55">{day}</text>
          </g>
        );
      })}
    </svg>
  );
}

/** Counts up once on first view, then follows the live value. */
function ImpactNumber({ value }: { value: number }) {
  const [shown, setShown] = useState(0);
  const done = useRef(false);
  useEffect(() => {
    if (done.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { done.current = true; setShown(value); return; }
    const t0 = performance.now();
    let raf = 0;
    const f = (now: number) => {
      const p = Math.min(1, (now - t0) / 900);
      setShown(Math.round(value * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(f); else done.current = true;
    };
    raf = requestAnimationFrame(f);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return <div className="big">{fmtN(shown)}</div>;
}

export function Connect() {
  const { s, d } = useApp();
  const stg = s.stage;
  const short = s.deployed ? 0 : 400;

  useEffect(() => {
    const t = setTimeout(() => d({ type: 'seenExceptions' }), 1400);
    return () => clearTimeout(t);
  }, [s.exceptions.length, d]);

  let putAway;
  if (stg === 'released') {
    putAway = (
      <>
        <p>Clean. Ready to shelve.</p>
        <div className="row-actions"><button className="btn btn-primary" type="button" onClick={() => d({ type: 'putAway' })}>Put on the shelf</button></div>
      </>
    );
  } else if (stg === 'stored' || stg === 'reissue') {
    putAway = (
      <>
        <p className="inline-tick"><Tick /> On the clean shelf.</p>
        <div className="row-actions"><GoButton step={8} primary>Next: reuse</GoButton></div>
      </>
    );
  } else {
    const [step, label] = WHERE_IS[stg];
    putAway = (
      <>
        <p className="inline-tick"><Chip st={statusOf(s)} /></p>
        <div className="row-actions"><GoButton step={step}>{label}</GoButton></div>
      </>
    );
  }

  return (
    <>
      <Head sys="Dashboard" title="Every container, one view" />
      <div className="stock">
        {TILES.map((k) => {
          const dlt = s.counts[k] - BASE_COUNTS[k];
          return (
            <div key={`${k}-${s.counts[k]}`} className={`stock-tile ${dlt ? 'flash' : ''}`}>
              <div className={`lab t-${k}`}>{STATUS_LABEL[k]}</div>
              <div className="num">{fmtN(s.counts[k])}</div>
              <div className={`delta ${dlt > 0 ? 'up' : dlt < 0 ? 'down' : ''}`}>
                {dlt ? `${dlt > 0 ? '+' : '−'}${fmtN(Math.abs(dlt))}` : '\u00a0'}
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid-2" style={{ marginTop: 16 }}>
        <div className="panel chart">
          <div className="panel-head">
            <h3>This week</h3>
            <div className="legend"><span><i style={{ background: '#123A31' }} />Issued</span><span><i style={{ background: '#8CC7AE' }} />Returned</span></div>
          </div>
          <Chart />
        </div>
        <div className="panel forecast">
          <h3>Tomorrow</h3>
          <div className="fc-nums">
            <div><div className="k">Demand</div><div className="v">3,000</div></div>
            <div><div className="k">Clean</div><div className="v">2,600</div></div>
            <div><div className="k">Short</div><div className={`v ${short ? 'short' : ''}`}>{short}</div></div>
            <div><div className="k">Reserve</div><div className="v">{s.deployed ? 500 : 900}</div></div>
          </div>
          {s.deployed
            ? <p className="result-issued"><Tick /> Covered from reserve.</p>
            : <div className="row-actions"><button className="btn btn-primary" type="button" onClick={() => d({ type: 'deploy' })}>Use 400 from reserve</button></div>}
        </div>
      </div>

      <div className="grid-2" style={{ marginTop: 16 }}>
        <div className="panel">
          <h3>Needs attention</h3>
          <ul className="exc">
            {s.exceptions.slice(0, 4).map((e) => (
              <li key={e.id} className={e.isNew ? 'new' : ''}>
                <span className={`dot dot-${e.tone}`} aria-hidden="true" />
                <span className="what">{e.what}</span>
                <span className="resp">{e.resp}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="stack">
          <div className="panel"><h3>ML-000482</h3>{putAway}</div>
          <div className="panel impact">
            <h3>Single-use sets avoided</h3>
            <ImpactNumber value={s.impact} />
            <p className="small muted">Estimate from demo data.</p>
          </div>
        </div>
      </div>
    </>
  );
}
