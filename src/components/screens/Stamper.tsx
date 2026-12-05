'use client';

import { useState } from 'react';
import { CONTAINER } from '@/lib/data';
import { orderId, statusOf } from '@/lib/store';
import { Chip, GoButton, Head, StopIcon, Tick, useApp } from '../ui';

function LineVisual() {
  const { s } = useApp();
  const st = s.stamper;
  const r = st.result;
  const boxX = st.scanning || r ? 0 : -150;
  const screenFill = r ? (r.kind === 'ok' ? '#1F7A55' : '#A63D2F') : '#263832';
  const screenText = st.scanning ? 'Reading…' : r ? (r.kind === 'ok' ? (r.issued ? 'Issued' : 'ID verified') : 'Stop') : 'Ready';
  return (
    <div className={`line-visual ${st.scanning ? 'scanning' : ''}`}>
      <svg viewBox="0 0 600 190" role="img" aria-label="Packing line with the Stamper scanner">
        <rect x="20" y="138" width="560" height="16" rx="3" fill="#2A3D37" />
        {Array.from({ length: 14 }, (_, i) => <line key={i} x1={40 + i * 40} y1="132" x2={30 + i * 40} y2="138" stroke="#9DB0A8" strokeWidth="3" />)}
        <rect x="18" y="126" width="564" height="8" rx="2" fill="#B9C8C1" />
        <rect x="236" y="20" width="10" height="110" fill="#6E8A80" />
        <rect x="236" y="20" width="110" height="10" fill="#6E8A80" />
        <rect x="300" y="28" width="44" height="22" rx="4" fill="#263832" />
        <circle cx="322" cy="50" r="4" fill="#7FD3E8" />
        <polygon className="beam" points="322,52 282,124 362,124" fill="#7FD3E8" />
        <g className="belt-box" style={{ transform: `translateX(${boxX}px)` }}>
          <path d="M268 84h108l-10 42h-88z" fill="#A9D6C3" stroke="#1F7A55" strokeWidth="2" />
          <path d="M262 76h120v10H262z" fill="#D6EEE3" stroke="#1F7A55" strokeWidth="2" />
          <rect x="338" y="94" width="18" height="18" fill="#fff" />
          <path fill="#15241F" d="M340 96h5v5h-5zm9 0h5v5h-5zm-9 9h5v5h-5zm8 0h3v3h-3zm3 3h3v3h-3z" />
        </g>
        <g opacity=".7">
          <path d="M430 84h108l-10 42h-88z" fill="#C8DED4" stroke="#7DA394" strokeWidth="2" />
          <path d="M424 76h120v10H424z" fill="#E4F0EA" stroke="#7DA394" strokeWidth="2" />
        </g>
        <rect x="470" y="22" width="96" height="40" rx="6" fill={screenFill} />
        <text x="518" y="47" fill="#fff" fontSize="13" fontWeight="700" textAnchor="middle">{screenText}</text>
      </svg>
    </div>
  );
}

/** Keyed by the last scanned ID, so a scan from a shortcut button refills the field. */
function ScanForm({ initial, busy, onScan }: { initial: string; busy: boolean; onScan: (id: string) => void }) {
  const [input, setInput] = useState(initial);
  return (
    <form className="scan-input" onSubmit={(e) => { e.preventDefault(); onScan(input); }}>
      <input value={input} onChange={(e) => setInput(e.target.value)} autoComplete="off" spellCheck={false} aria-label="Container ID" />
      <button className="btn btn-primary" type="submit" disabled={busy}>Scan</button>
    </form>
  );
}

function Register() {
  const { s, d } = useApp();
  return (
    <div className="grid-2">
      <div className="panel">
        <h3>ML-000482</h3>
        <dl className="kv">
          <dt>Registered</dt><dd>2 Mar 2026</dd>
          <dt>Container</dt><dd>750 ml, with lid</dd>
          <dt>Status</dt><dd><Chip st={statusOf(s)} /></dd>
        </dl>
      </div>
      <div className="panel">
        <h3>New containers</h3>
        <div className="row-actions">
          <button className="btn btn-primary" type="button" onClick={() => d({ type: 'registerNew' })}>Add a new container</button>
        </div>
        {s.stamper.registered.length ? (
          <ul className="exc" style={{ marginTop: 14 }}>
            {s.stamper.registered.slice(0, 4).map((id) => (
              <li key={id}><span className="chip chip-proc">Needs first wash</span><span className="what">{id}</span></li>
            ))}
          </ul>
        ) : null}
        <div className="row-actions"><GoButton step={1}>Next: scan and send out</GoButton></div>
      </div>
    </div>
  );
}

function Issue() {
  const { s, d } = useApp();
  const st = s.stamper;
  const r = st.result;
  const scan = (id: string) => d({ type: 'scanStart', id });

  return (
    <div className="panel">
      <LineVisual />
      <ScanForm key={st.input} initial={st.input} busy={st.scanning} onScan={scan} />
      <div className="row-actions">
        <button className="btn btn-line btn-small" type="button" onClick={() => scan(CONTAINER)}>Scan ML-000482</button>
        <button className="btn btn-line btn-small" type="button" onClick={() => scan('ML-084213')}>Try an unknown code</button>
        <button className="btn btn-line btn-small" type="button" onClick={() => scan('ML-000955')}>Try a duplicate</button>
      </div>
      {r?.kind === 'ok' && (
        <div className="result result-ok" role="status">
          <div className="result-title"><Tick /> Clean and approved</div>
          <dl className="kv">
            <dt>Uses so far</dt><dd>{s.uses}</dd>
            <dt>Order</dt><dd>#{orderId(s)}</dd>
          </dl>
          {r.issued ? (
            <>
              <div className="result-issued"><Tick /> Sent out with order #{orderId(s)}</div>
              <div className="row-actions"><GoButton step={2}>Follow it</GoButton></div>
            </>
          ) : (
            <div className="row-actions">
              <button className="btn btn-primary" type="button" onClick={() => d({ type: 'issue' })}>Send out with #{orderId(s)}</button>
            </div>
          )}
        </div>
      )}
      {r?.kind === 'stop' && (
        <div className="result result-stop" role="alert">
          <div className="result-title"><StopIcon /> Stop. {r.title}</div>
          <p style={{ marginTop: 6 }}>{r.body}</p>
          <div className="row-actions">
            <button className="btn btn-line" type="button" onClick={() => scan(CONTAINER)}>Scan ML-000482 instead</button>
          </div>
        </div>
      )}
    </div>
  );
}

export function Stamper() {
  const { s, d } = useApp();
  const reg = s.stamperTab === 'register';
  return (
    <>
      {reg
        ? <Head sys="Packing line" title="Every container has one ID" lede="A QR code, given once. It never changes." />
        : <Head sys="Packing line" title="Scan, check, send out" lede="Only clean, approved containers go out." />}
      <div className="tabs" role="tablist" aria-label="Stamper mode">
        <button className="tab" role="tab" aria-selected={reg} onClick={() => d({ type: 'tab', tab: 'register' })}>Register</button>
        <button className="tab" role="tab" aria-selected={!reg} onClick={() => d({ type: 'tab', tab: 'issue' })}>Scan and send</button>
      </div>
      {reg ? <Register /> : <Issue />}
    </>
  );
}
