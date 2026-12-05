'use client';

import { statusOf } from '@/lib/store';
import { Chip, GoButton, Head, NotHere, Tick, useApp, Waiting } from '../ui';

const LEDE = 'The camera flags. A person decides.';
const AUTO_CHECKS = ['ID readable', 'Lid fits', 'No cracks'];
const HISTORY = Array.from({ length: 24 }, (_, i) => 40 + ((i * 37) % 55));

function Camera() {
  return (
    <div className="camera">
      <span className="cam-label">Dock camera, fixed lighting</span>
      <svg viewBox="0 0 520 330" role="img" aria-label="Camera view of the returned container with the rim area highlighted">
        <defs>
          <pattern id="grid" width="26" height="26" patternUnits="userSpaceOnUse"><path d="M26 0H0v26" fill="none" stroke="#1E332D" strokeWidth="1" /></pattern>
        </defs>
        <rect width="520" height="330" fill="url(#grid)" />
        <rect x="70" y="252" width="380" height="16" rx="3" fill="#2C423B" />
        <path d="M120 112h280l-22 140H142z" fill="#8FC5AF" stroke="#CFEADF" strokeWidth="2" />
        <path d="M108 96h304v18H108z" fill="#B7DECD" stroke="#E4F4EC" strokeWidth="2" />
        <path d="M150 128h220" stroke="#A9D6C3" strokeWidth="2" opacity=".6" />
        <rect x="318" y="160" width="40" height="40" fill="#fff" />
        <path fill="#15241F" d="M322 164h11v11h-11zm19 0h11v11h-11zm-19 19h11v11h-11zm17 0h6v6h-6zm6 6h6v6h-6zm-6 6h6v5h-6z" />
        <path d="M196 98l8 8-5 6 9 7" fill="none" stroke="#B4483A" strokeWidth="3" />
        <rect className="defect-box" x="170" y="84" width="64" height="40" fill="none" stroke="#FF7A66" strokeWidth="2.5" strokeDasharray="6 4" />
        <rect x="170" y="56" width="168" height="24" rx="4" fill="#FF7A66" />
        <text x="180" y="73" fill="#2A0D08" fontSize="13" fontWeight="700">Rim: possible defect</text>
        <rect x="312" y="154" width="52" height="52" fill="none" stroke="#7FD3E8" strokeWidth="2" />
        <text x="312" y="224" fill="#7FD3E8" fontSize="12" fontWeight="600">ID read</text>
      </svg>
    </div>
  );
}

const DECIDED_TEXT = {
  accept: 'Accepted. Off to washing.',
  quarantine: 'Set aside for review.',
  retire: 'Taken out of use.',
};
const DECIDED_TONE = { accept: 'clean', quarantine: 'quar', retire: 'ret' };

export function Dock() {
  const { s, d } = useApp();
  const stg = s.stage;
  const dock = s.dock;
  const present = ['returned', 'accepted', 'quarantine', 'retired'].includes(stg);

  if (!present) {
    const passed = ['washed', 'released', 'stored', 'reissue', 'held'].includes(stg);
    return (
      <>
        <Head sys="Inspection" title="Check every return" lede={LEDE} />
        <div className="panel">
          {passed ? <Waiting label="Go to washing" step={5}>Already checked this round.</Waiting> : <NotHere msg="Nothing returned yet." />}
        </div>
      </>
    );
  }

  const tone = dock.decision ? DECIDED_TONE[dock.decision] : '';
  return (
    <>
      <Head sys="Inspection" title="Check every return" lede={LEDE} />
      <div className="dock-layout">
        <div className="panel">
          <Camera />
          <div className="flag"><strong>Possible rim defect</strong>Not sure, so a person checks.</div>
        </div>
        <div className="panel">
          <div className="dock-id">
            <h3>ML-000482</h3>
            <Chip st={statusOf(s)} />
          </div>
          <dl className="kv" style={{ marginTop: 10 }}>
            <dt>Use number</dt><dd>{s.uses}</dd>
          </dl>
          <div className="history-mini" aria-hidden="true">
            {HISTORY.map((h, i) => <span key={i} style={{ height: `${h}%` }} />)}
            <span className="now" style={{ height: '100%' }} />
          </div>

          <h3 style={{ marginTop: 16 }}>Checklist</h3>
          <ul className="check-list">
            {AUTO_CHECKS.map((l) => <li key={l}><Tick /><span>{l}</span></li>)}
            <li>
              <label>
                <input type="checkbox" checked={dock.rimChecked} disabled={!!dock.decision} onChange={(e) => d({ type: 'rim', value: e.target.checked })} />
                <span><b>Rim passes the gauge check</b></span>
              </label>
            </li>
          </ul>

          {dock.decision ? (
            <div className="decided" style={{ background: `var(--c-${tone}-bg)`, color: `var(--c-${tone})` }}>
              {DECIDED_TEXT[dock.decision]}
              <div style={{ fontWeight: 500, marginTop: 6 }}>Customer gets +30 points.</div>
              <div className="row-actions">
                {dock.decision === 'accept' && <GoButton step={5} primary>Go to washing</GoButton>}
                {['accepted', 'quarantine', 'retired'].includes(stg) && <button className="btn btn-line" type="button" onClick={() => d({ type: 'reinspect' })}>Undo</button>}
              </div>
            </div>
          ) : (
            <>
              <div className="decision">
                <button className="btn btn-accept" type="button" aria-disabled={!dock.rimChecked} onClick={() => d({ type: 'decide', decision: 'accept' })}>Accept<small>Wash it</small></button>
                <button className="btn btn-quar" type="button" onClick={() => d({ type: 'decide', decision: 'quarantine' })}>Quarantine<small>Set aside</small></button>
                <button className="btn btn-ret" type="button" onClick={() => d({ type: 'decide', decision: 'retire' })}>Retire<small>Take out of use</small></button>
              </div>
              {!dock.rimChecked && <p className="note">Tick the rim check to accept.</p>}
            </>
          )}
        </div>
      </div>
    </>
  );
}
