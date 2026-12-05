'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { ReactLenis, useLenis } from 'lenis/react';
import { AnimatePresence, motion, useInView, useReducedMotion, useScroll, useSpring } from 'motion/react';
import { AboutDialog, HomeLogo } from './Chrome';
import { Box, Check, Scene } from './Scenes';
import { UI } from '@/lib/story';

/* ---------- shared bits ---------- */

function Cross() {
  return (
    <svg className="ck" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="11" fill="currentColor" />
      <path d="m8 8 8 8m0-8-8 8" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}

/** Mounts its children the first time it scrolls into view, so their entrance animations play then. */
function WhenSeen({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.3 });
  return <div ref={ref} className="st-visual">{seen ? children : null}</div>;
}

function TryLabel() {
  return <p className="st-try">Try it</p>;
}

/* ---------- station visuals ---------- */

function RegisterV() {
  return (
    <div className="st-card st-register">
      <div className="st-reg-art">
        <Box qr={false} />
        <svg className="st-label" viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="4" fill="#fff" stroke="#0F3D32" strokeWidth="2.5" /><path fill="#0F3D32" d="M7 7h10v10H7zm16 0h10v10H23zM7 23h10v10H7zm16 0h5v5h-5zm5 5h5v5h-5z" /></svg>
      </div>
      <dl className="st-rec">
        <dt>ID</dt><dd>ML-000482</dd>
        <dt>Status</dt><dd>Registered</dd>
        <dt>Uses</dt><dd>0</dd>
      </dl>
    </div>
  );
}

function PackV() {
  const [state, setState] = useState<'idle' | 'ok' | 'bad'>('idle');
  const [n, setN] = useState(0);
  const scan = (s: 'ok' | 'bad') => { setState(s); setN((x) => x + 1); };
  return (
    <div className="st-card st-pack">
      <div className="st-pack-art">
        <span className="st-scanner" />
        <span className="st-beam" key={n} />
        <div key={`b${n}`} className={`st-pack-box ${state === 'bad' ? 'bad' : ''}`}><Box qr={state !== 'bad'} /></div>
        <span className="st-belt" />
      </div>
      <div className={`st-status ${state}`} aria-live="polite">
        {state === 'idle' && <p>Waiting for a box.</p>}
        {state === 'ok' && <p><Check /> <span><b>ML-000482 verified.</b> Linked to order D-10391.</span></p>}
        {state === 'bad' && <p><Cross /> <span><b>Unknown ID. Line stopped.</b> The box is set aside to check. A history is never reset.</span></p>}
      </div>
      <TryLabel />
      <div className="st-btns">
        <button type="button" className="st-btn" onClick={() => scan('ok')}>Scan box ML-000482</button>
        <button type="button" className="st-btn" onClick={() => scan('bad')}>Scan an unknown box</button>
      </div>
    </div>
  );
}

function DeliverV() {
  return <div className="scene-card st-scene"><Scene id="deliver" t={UI} /></div>;
}

function ReturnV() {
  const [handed, setHanded] = useState(false);
  const bag = (
    <motion.span layoutId="return-bag" className="st-bag" transition={{ type: 'spring', stiffness: 260, damping: 26 }}>
      <svg viewBox="0 0 120 90" aria-hidden="true"><path d="M20 30h80l-8 54H28z" fill="#F2E3C9" stroke="#0F3D32" strokeWidth="3" strokeLinejoin="round" /><path d="M42 30c0-14 36-14 36 0" fill="none" stroke="#0F3D32" strokeWidth="3" /></svg>
    </motion.span>
  );
  return (
    <div className="st-card st-return">
      <div className="st-van">
        <div className="st-door"><span className="st-zone-label">Customer’s door</span>{!handed && bag}</div>
        <div className="st-comp fresh"><span className="st-zone-label">Fresh meals</span><Box /></div>
        <div className="st-comp back"><span className="st-zone-label">Closed returns</span>{handed && bag}</div>
      </div>
      <div className="st-status-row" aria-live="polite">
        <AnimatePresence mode="wait">
          {handed ? (
            <motion.p key="y" className="st-points" initial={{ opacity: 0, scale: .8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
              <b>+30</b> points, once the return is checked at intake
            </motion.p>
          ) : (
            <motion.p key="n" className="st-muted" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>Fresh meals and returns never touch.</motion.p>
          )}
        </AnimatePresence>
      </div>
      <TryLabel />
      <div className="st-btns">
        <button type="button" className="st-btn" onClick={() => setHanded(!handed)}>{handed ? 'Reset' : 'Hand over the bag'}</button>
      </div>
    </div>
  );
}

const DECISIONS = {
  Accept: { tone: 'ok', text: 'Goes on to washing. Inspection is not cleaning: the wash comes next.' },
  Quarantine: { tone: 'warn', text: 'Held back so someone can check the damage, the ID or contamination.' },
  Retire: { tone: 'bad', text: 'Taken out of use. The reason and use count are recorded.' },
} as const;
type Decision = keyof typeof DECISIONS;

function InspectV() {
  const [d, setD] = useState<Decision | null>(null);
  return (
    <div className="st-card st-inspect">
      <div className="st-dock">
        <div className="st-cam">
          <span className="st-cam-label">Camera</span>
          <Box />
          <span className="st-flag" />
          <span className="st-scanline" />
        </div>
        <dl className="st-rec">
          <dt>ID</dt><dd>ML-000482, valid</dd>
          <dt>Cycle</dt><dd>47</dd>
          <dt>Flag</dt><dd className="warn">Rim mark, needs a person</dd>
        </dl>
      </div>
      <div className={`st-status ${d ? DECISIONS[d].tone : 'idle'}`} aria-live="polite">
        <p>{d ? <span><b>{d}.</b> {DECISIONS[d].text}</span> : 'The camera only flags. You make the call.'}</p>
      </div>
      <TryLabel />
      <div className="st-btns">
        {(Object.keys(DECISIONS) as Decision[]).map((k) => (
          <button key={k} type="button" className={`st-btn ${d === k ? 'on' : ''}`} aria-pressed={d === k} onClick={() => setD(k)}>{k}</button>
        ))}
      </div>
    </div>
  );
}

function WashV() {
  const steps = ['Receive', 'Pre-clean', 'Wash and sanitize', 'Dry and check', 'Clean dispatch'];
  return (
    <div className="st-card st-wash">
      <div className="st-flow">
        <div className="st-zone dirty"><span className="st-zone-label">Dirty side</span></div>
        <div className="st-zone clean"><span className="st-zone-label">Clean side</span></div>
        <ol>{steps.map((s) => <li key={s}><span />{s}</li>)}</ol>
        <div className="st-traveller"><Box /></div>
      </div>
      <dl className="st-rec">
        <dt>Batch</dt><dd>WB-0318</dd>
        <dt>Recorded</dt><dd>Equipment, operator, time, settings</dd>
      </dl>
    </div>
  );
}

function ReleaseV() {
  const [pass, setPass] = useState<boolean | null>(null);
  const checks = ['ID readable', 'Clean and dry', 'No damage', 'Batch records complete'];
  return (
    <div className="st-card st-release">
      <div className="st-gate-wrap">
        <ul className="st-checks">
          {checks.map((c, i) => {
            const failed = pass === false && i === 1;
            const ok = pass !== null && !failed;
            return <li key={c} className={failed ? 'bad' : ok ? 'ok' : ''}>{failed ? <Cross /> : <Check />}{c}</li>;
          })}
        </ul>
        <div className={`st-gate ${pass === true ? 'open' : pass === false ? 'shut' : ''}`} aria-hidden="true">
          <span className="st-gate-box"><Box /></span>
          <span className="g1" /><span className="g2" />
        </div>
      </div>
      <div className={`st-status ${pass === null ? 'idle' : pass ? 'ok' : 'bad'}`} aria-live="polite">
        {pass === null && <p>Every box must pass before it can be used again.</p>}
        {pass === true && <p><Check /> <span><b>Approved.</b> Moved to clean storage. Passport updated.</span></p>}
        {pass === false && <p><Cross /> <span><b>Batch WB-0318 held.</b> Quarantine, then rewash or retire. Nothing goes out.</span></p>}
      </div>
      <TryLabel />
      <div className="st-btns">
        <button type="button" className={`st-btn ${pass === true ? 'on' : ''}`} aria-pressed={pass === true} onClick={() => setPass(true)}>All checks pass</button>
        <button type="button" className={`st-btn ${pass === false ? 'on' : ''}`} aria-pressed={pass === false} onClick={() => setPass(false)}>One check fails</button>
      </div>
    </div>
  );
}

function StoreV() {
  const [covered, setCovered] = useState(false);
  const tiles = [
    { k: 'Clean', v: '3,200', c: 'c1' },
    { k: 'With customers', v: '3,450', c: 'c2' },
    { k: 'Washing', v: '2,350', c: 'c3' },
    { k: 'Reserve', v: covered ? '500' : '900', c: 'c4' },
  ];
  return (
    <div className="st-card st-store">
      <p className="st-app">MealLoop Connect</p>
      <div className="st-tiles">
        {tiles.map((x) => <div key={x.k} className={`st-tile ${x.c}`}><span>{x.k}</span><b>{x.v}</b></div>)}
      </div>
      <div className="st-tomorrow">
        <span className="st-tm-title">Tomorrow</span>
        <span>Needed <b>3,000</b></span>
        <span>Clean and ready <b>2,600</b></span>
        <span className={covered ? 'ok' : 'gap'}>Short <b>{covered ? '0' : '400'}</b></span>
      </div>
      <div className={`st-status ${covered ? 'ok' : 'idle'}`} aria-live="polite">
        {covered
          ? <p><Check /> <span><b>400 boxes sent from reserve.</b> Batches not yet approved are never counted.</span></p>
          : <p>Returns are late this week. Tomorrow is 400 boxes short.</p>}
      </div>
      <TryLabel />
      <div className="st-btns">
        <button type="button" className="st-btn" onClick={() => setCovered(!covered)}>{covered ? 'Reset' : 'Cover the gap from reserve'}</button>
      </div>
    </div>
  );
}

function ReissueV() {
  return <div className="scene-card st-scene"><Scene id="passport" t={UI} /></div>;
}

/* ---------- the nine stations (from the technical description) ---------- */

const STATIONS = [
  { id: 'register', name: 'Register', who: 'MealLoop ID', title: 'A new box gets its ID.', line: 'A wash-proof QR code goes on the outside. It points to a record, never to a customer.', rec: ['ID ML-000482', 'Model and material', 'Date registered'], V: RegisterV },
  { id: 'pack', name: 'Pack', who: 'Stamper, at the meal company', title: 'Scanned when the meal is packed.', line: 'Only clean, approved boxes pass. Each one is linked to its order.', rec: ['Order D-10391', 'Time issued'], V: PackV },
  { id: 'deliver', name: 'Deliver', who: 'The usual delivery route', title: 'The meal arrives as usual.', line: 'Same kitchen, same driver. The customer keeps the empty box.', rec: ['Delivered'], V: DeliverV },
  { id: 'return', name: 'Return', who: 'Customer and driver', title: 'Empties go back at the next delivery.', line: 'In a closed bag, kept apart from fresh meals. No new delivery network needed.', rec: ['Driver handover', 'Points after intake'], V: ReturnV },
  { id: 'inspect', name: 'Inspect', who: 'MealLoop Dock', title: 'Every return is inspected.', line: 'A camera and lights flag damage. When unsure, a person decides.', rec: ['ID and cycle count', 'Decision and reason'], V: InspectV },
  { id: 'wash', name: 'Wash', who: 'Approved wash partner', title: 'Washed, sanitized and dried.', line: 'One-way flow: dirty in, clean out. Every box joins a recorded wash batch.', rec: ['Batch WB-0318', 'Equipment and operator', 'Time and settings'], V: WashV },
  { id: 'release', name: 'Release', who: 'Quality check', title: 'Nothing goes out without passing the gate.', line: 'Clean, dry, undamaged and fully recorded. Otherwise it stays.', rec: ['Approved by quality staff'], V: ReleaseV },
  { id: 'store', name: 'Store', who: 'MealLoop Connect', title: 'Enough clean boxes for tomorrow.', line: 'Connect counts boxes that are actually clean, and covers gaps from a reserve.', rec: ['Stock by status', 'Next-day forecast'], V: StoreV },
  { id: 'reissue', name: 'Reissue', who: 'Hygiene Passport', title: 'Back on the line. Anyone can check it.', line: 'Scan the QR code to see the latest wash, condition and uses. No customer data.', rec: ['Passport updated', 'Use 48 begins'], V: ReissueV },
];

const ROADMAP = [
  { when: 'Dec 2026', what: 'Proof of concept', line: 'QR boxes, phone scanning, manual inspection, simulated wash records.' },
  { when: 'Jan 2027', what: 'Working prototype', line: 'Fixed-camera Dock, scan-and-stamp station, stock forecast.' },
  { when: 'Mar 2027', what: 'Controlled trial', line: 'One company, one box type, a small opt-in fleet.' },
];

/* ---------- page ---------- */

function Rail({ active, onGo }: { active: number; onGo: (i: number) => void }) {
  const { scrollYProgress } = useScroll();
  const fill = useSpring(scrollYProgress, { stiffness: 120, damping: 24, mass: .3 });
  return (
    <aside className="st-rail" aria-label="Stations">
      <p className="st-rail-title">Box ML-000482</p>
      <div className="st-route">
        <div className="st-track"><motion.div className="st-fill" style={{ scaleY: fill }} /></div>
        <ol>
          {STATIONS.map((s, i) => (
            <li key={s.id}>
              <button type="button" className={i === active ? 'now' : i < active ? 'done' : ''} onClick={() => onGo(i)} aria-current={i === active ? 'step' : undefined}>
                <span className="st-dot">{i < active ? <Check /> : i + 1}</span>{s.name}
              </button>
            </li>
          ))}
        </ol>
      </div>
    </aside>
  );
}

export function Stations() {
  const about = useRef<HTMLDialogElement>(null);
  const reduce = useReducedMotion();
  const [active, setActive] = useState(-1);
  const lenis = useLenis();
  const goTo = (i: number) => {
    const el = document.getElementById(`st-${STATIONS[i].id}`);
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: -20 });
    else el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  };
  const { scrollYProgress } = useScroll();
  const bar = useSpring(scrollYProgress, { stiffness: 120, damping: 24, mass: .3 });

  useEffect(() => {
    const els = [...STATIONS.map((s) => `st-${s.id}`), 'st-end'].map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) setActive(els.indexOf(e.target as HTMLElement));
      }
    }, { rootMargin: '-45% 0px -50% 0px' });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const current = active >= 0 && active < STATIONS.length ? STATIONS[active] : null;
  const finished = active >= STATIONS.length;

  return (
    <div className="st">
      {!reduce && <ReactLenis root options={{ lerp: 0.11 }} />}

      <header className="st-bar">
        <HomeLogo />
        <div className="st-now" aria-live="polite">
          {current ? <><span className="st-now-n">{active + 1}/9</span> {current.name}</> : finished ? 'Loop complete' : 'The full story'}
        </div>
        <div className="bar-right">
          <Link className="chip-btn ghost st-quick" href="/quick">Quick tour</Link>
          <button className="chip-btn ghost" type="button" onClick={() => about.current?.showModal()}>About</button>
          <span className="demo-tag">Demo data</span>
        </div>
        <motion.div className="st-topbar" style={{ scaleX: bar }} />
      </header>

      <div className="st-layout">
        <Rail active={active} onGo={goTo} />

        <main className="st-main">
          <section className="st-intro">
            <h1>Follow one box through the loop.</h1>
            <p>Nine stations, from a new box to its 48th meal. Scroll down, and try the controls as you go.</p>
            <button type="button" className="btn-main" onClick={() => goTo(0)}>Start at station 1</button>
            <div className="st-intro-box" aria-hidden="true"><Box /></div>
          </section>

          {STATIONS.map((s, i) => (
            <section key={s.id} id={`st-${s.id}`} className="st-station">
              <div className="st-copy">
                <p className="st-kicker"><span className="st-num">{i + 1}</span>{s.who}</p>
                <h2>{s.title}</h2>
                <p className="st-line">{s.line}</p>
                <div className="st-recorded">
                  <span>Recorded</span>
                  <ul>{s.rec.map((r) => <li key={r}>{r}</li>)}</ul>
                </div>
              </div>
              <WhenSeen><s.V /></WhenSeen>
            </section>
          ))}

          <section className="st-end" id="st-end">
            <div className="st-end-head">
              <div className="st-end-num">47</div>
              <div>
                <h2>Meals in one box, so far.</h2>
                <p>Every one of them is on record. That is 47 single-use boxes that were never needed.</p>
              </div>
            </div>
            <h3>What comes next</h3>
            <ol className="st-road">
              {ROADMAP.map((r) => (
                <li key={r.when}><span className="st-when">{r.when}</span><b>{r.what}</b><p>{r.line}</p></li>
              ))}
            </ol>
            <div className="st-end-cta">
              <Link className="btn-main" href="/">Back to the start</Link>
              <Link className="btn-soft" href="/quick">Watch the quick tour</Link>
            </div>
          </section>
        </main>
      </div>

      <AboutDialog ref={about} />
    </div>
  );
}
