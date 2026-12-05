'use client';

import { BATCH_SIZE, STATUS_LABEL, WASH_PARAMS } from '@/lib/data';
import { batchId, statusOf } from '@/lib/store';
import { GoButton, Head, NotHere, Tick, useApp, Waiting } from '../ui';

const STAGES = ['Pre-clean', 'Wash', 'Rinse', 'Dry', 'Check'];

export function Wash() {
  const { s, d } = useApp();
  const stg = s.stage;
  const w = s.wash;
  const b = batchId(s);
  const focusRelease = s.stepIdx === 6;
  const washedOrLater = ['washed', 'released', 'stored', 'reissue', 'held'].includes(stg);
  const released = w.outcome === 'released' || ['released', 'stored', 'reissue'].includes(stg);
  const prog = washedOrLater ? 5 : w.progress;
  const canGate = stg === 'washed';

  const pre = !(stg === 'accepted' || washedOrLater) && (
    <div style={{ marginBottom: 16 }}>
      {['quarantine', 'retired'].includes(stg)
        ? <Waiting label="Back to inspection" step={4}>ML-000482 is {STATUS_LABEL[statusOf(s)].toLowerCase()}, so it is not in this batch.</Waiting>
        : <NotHere msg="Not here yet." />}
    </div>
  );

  const washPanel = (
    <div className="panel" key="wash">
      <div className="panel-head">
        <h3>Batch {b}</h3>
        {stg === 'accepted' && (
          <button className="btn btn-primary" type="button" disabled={w.running} onClick={() => d({ type: 'washStart' })}>
            {w.running ? 'Washing…' : 'Run the wash'}
          </button>
        )}
        {washedOrLater && <span className="chip chip-clean">Cycle complete</span>}
      </div>
      <p className="muted small" style={{ marginTop: 6 }}>{BATCH_SIZE} containers, including ML-000482</p>
      <div className="wash-stages" style={{ marginTop: 14 }}>
        {STAGES.map((st, i) => (
          <div key={st} className={`wash-stage ${i < prog ? 'done' : ''}`}><div className="bar"><i /></div>{st}</div>
        ))}
      </div>
      <div className="table-wrap">
        <table className="params">
          <thead><tr><th>Recorded</th><th>Value</th><th>Target</th><th><span className="sr-only">Result</span></th></tr></thead>
          <tbody>
            {prog >= 5
              ? WASH_PARAMS.filter((_, i) => [0, 1, 4].includes(i)).map(([k, v, r]) => <tr key={k}><td>{k}</td><td className="v">{v}</td><td className="muted">{r}</td><td className="ok-dot">Within</td></tr>)
              : <tr><td colSpan={4} className="muted">Recorded during the wash.</td></tr>}
          </tbody>
        </table>
      </div>
      <p className="note">Demo values.</p>
    </div>
  );

  const gateRows: [string, boolean][] = [
    ['ID', true],
    ['Condition', true],
    ['Cleanliness', true],
    ['Dryness', !w.failSim],
    ['Records', true],
  ];

  const gatePanel = (
    <div className="panel stamp-zone" key="gate">
      {released && <div className="stamp">Released</div>}
      {stg === 'held' && <div className="stamp held">Held</div>}
      <h3>Release gate</h3>
      <p className="muted small">One failed check and nothing leaves.</p>
      <div className="gate">
        {gateRows.map(([l, ok]) => (
          <div key={l} className={`gate-row ${ok ? '' : 'fail'}`}>
            <span>{l}</span>
            {!canGate && !washedOrLater ? <span className="muted">Waiting</span> : ok ? <span className="ok-dot">Pass</span> : <span className="bad-dot">Fail</span>}
          </div>
        ))}
      </div>
      {released ? (
        <>
          <p className="result-issued"><Tick /> {BATCH_SIZE} containers back in clean stock.</p>
          <div className="row-actions">
            <GoButton step={7} primary>See the dashboard</GoButton>
            <button className="btn btn-line" type="button" onClick={() => d({ type: 'passport' })}>Open the passport</button>
          </div>
        </>
      ) : stg === 'held' ? (
        <>
          <p className="held-msg">Batch held. Nothing released.</p>
          <div className="row-actions"><button className="btn btn-primary" type="button" onClick={() => d({ type: 'reprocess' })}>Wash again</button></div>
        </>
      ) : canGate ? (
        <>
          <label className="switch">
            <input type="checkbox" checked={w.failSim} onChange={(e) => d({ type: 'failSim', value: e.target.checked })} />
            Try a failed dryness check
          </label>
          <div className="row-actions">
            {w.failSim ? (
              <>
                <button className="btn btn-quar" type="button" onClick={() => d({ type: 'hold' })}>Hold the batch</button>
                <button className="btn btn-primary" type="button" disabled>Release blocked</button>
              </>
            ) : (
              <button className="btn btn-primary" type="button" onClick={() => d({ type: 'release' })}>Release</button>
            )}
          </div>
        </>
      ) : <p className="note">Opens after the wash.</p>}
    </div>
  );

  return (
    <>
      {focusRelease
        ? <Head sys="Quality check" title="Nothing leaves without passing" />
        : <Head sys="Washing" title="Wash and record" lede={`Batch ${b}. Every step logged.`} />}
      {pre}
      <div className="stack">{focusRelease ? [gatePanel, washPanel] : [washPanel, gatePanel]}</div>
    </>
  );
}
