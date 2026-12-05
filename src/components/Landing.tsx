'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { ReactLenis } from 'lenis/react';
import { AboutDialog, HomeLogo } from './Chrome';
import { Box, Check } from './Scenes';
import { useInView, useReducedMotion } from '@/lib/motion';

/** The nine checkpoints and who runs each one (from the PDF's responsibility table). */
const STAGES: { name: string; side: 'us' | 'co' }[] = [
  { name: 'Register and stamp', side: 'us' },
  { name: 'Pack', side: 'co' },
  { name: 'Deliver', side: 'co' },
  { name: 'Return', side: 'co' },
  { name: 'Inspect', side: 'us' },
  { name: 'Wash', side: 'us' },
  { name: 'Release', side: 'us' },
  { name: 'Store', side: 'us' },
  { name: 'Reissue', side: 'us' },
];

/* ---------- small drawings ---------- */

function SingleUse() {
  return (
    <svg className="lp-single" viewBox="0 0 120 70" aria-hidden="true">
      <path d="M10 18h100l-8 46H18z" fill="#E9E4DA" stroke="#8B8478" strokeWidth="3" strokeLinejoin="round" />
      <path d="M6 10h108v10H6z" fill="#F4F0E8" stroke="#8B8478" strokeWidth="3" strokeLinejoin="round" />
    </svg>
  );
}

function HeroLoop() {
  return (
    <div className="lp-heroloop">
      <svg viewBox="0 0 400 400" aria-hidden="true">
        <circle cx="200" cy="200" r="150" fill="none" stroke="#D3E6DC" strokeWidth="18" />
        <circle className="lp-hero-arc" cx="200" cy="200" r="150" fill="none" stroke="#1F8A5F" strokeWidth="18" strokeLinecap="round" />
        {STAGES.map((s, i) => {
          const a = (i / STAGES.length) * 2 * Math.PI;
          return <circle key={s.name} cx={200 + 150 * Math.sin(a)} cy={200 - 150 * Math.cos(a)} r="7" fill="#fff" stroke="#0F3D32" strokeWidth="3" />;
        })}
      </svg>
      <div className="lp-hero-orbit"><Box /></div>
      <div className="lp-hero-center">
        <b>47</b>
        <span>meals in one box</span>
      </div>
    </div>
  );
}

const ICONS: Record<string, React.ReactNode> = {
  stamp: <svg viewBox="0 0 48 48" aria-hidden="true"><rect x="15" y="3" width="18" height="8" rx="2" fill="currentColor" /><path d="M24 11v6" stroke="currentColor" strokeWidth="3" /><rect x="17" y="17" width="14" height="5" rx="1.5" fill="currentColor" /><path d="M7 26h34l-4 18H11z" fill="#9FD4BE" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" /><rect x="26" y="30" width="9" height="9" rx="1.5" fill="#fff" stroke="currentColor" strokeWidth="2" /></svg>,
  scanner: <svg viewBox="0 0 48 48" aria-hidden="true"><rect x="4" y="6" width="17" height="30" rx="4" fill="#fff" stroke="currentColor" strokeWidth="3" /><path d="M21 14 40 8v28L21 30" fill="#7FD3E8" opacity=".55" /><rect x="31" y="15" width="12" height="12" rx="2" fill="#fff" stroke="currentColor" strokeWidth="2.5" /><path fill="currentColor" d="M34 18h3v3h-3zm3 3h3v3h-3z" /><path d="M9 42h7" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /></svg>,
  dock: <svg viewBox="0 0 48 48" aria-hidden="true"><path d="M5 13V7h6M37 7h6v6M5 31v6h6" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" /><rect x="11" y="15" width="20" height="13" rx="2" fill="#9FD4BE" stroke="currentColor" strokeWidth="2.5" /><circle cx="36" cy="36" r="9" fill="#fff" stroke="currentColor" strokeWidth="2.5" /><path d="M32 36a4 4 0 0 1 7-2.6M40 36a4 4 0 0 1-7 2.6" fill="none" stroke="#1F8A5F" strokeWidth="2.4" strokeLinecap="round" /><path d="m39 30.5.4 3-3 .2" fill="none" stroke="#1F8A5F" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>,
  wash: <svg viewBox="0 0 48 48" aria-hidden="true"><path d="M10 4c3 4 4 6 4 8a4 4 0 0 1-8 0c0-2 1-4 4-8zm12 2c2.4 3 3 4.6 3 6a3 3 0 0 1-6 0c0-1.4.6-3 3-6z" fill="#7FC8E0" /><path d="M5 22h28l-3 18H8z" fill="#9FD4BE" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" /><path d="M36 20a8 8 0 0 1 6 12" fill="none" stroke="#1F8A5F" strokeWidth="3" strokeLinecap="round" /><path d="m43 27-1 5-5-1" fill="none" stroke="#1F8A5F" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /><path d="M42 40a8 8 0 0 1-8 4" fill="none" stroke="#8B8478" strokeWidth="3" strokeLinecap="round" /></svg>,
};

const PARTS = [
  { k: 'stamp', name: 'ID and Stamper', line: 'Each box gets a permanent QR code, stamped on at the packing line.' },
  { k: 'scanner', name: 'Scanner', line: 'Every box is scanned when it goes out and when it comes back.' },
  { k: 'dock', name: 'Dock', line: 'Inspects every returned box and updates its record.' },
  { k: 'wash', name: 'Wash, then ship or recycle', line: 'Good boxes are washed and shipped out again. Worn-out boxes are retired for recycling.' },
];

const SAFE = [
  'A camera flags damage. A person decides.',
  'If one wash check fails, the whole batch is held.',
  'The QR code shows the wash record, never the customer.',
];

/* ---------- sections ---------- */

/** Fades and lifts its children in once, when they are reached. */
function Reveal({ children, i = 0, className = '' }: { children: React.ReactNode; i?: number; className?: string }) {
  const [ref, seen] = useInView<HTMLDivElement>(0.35);
  return (
    <div ref={ref} className={`rv ${seen ? 'in' : ''} ${className}`} style={{ ['--d' as string]: `${i * 0.1}s` }}>
      {children}
    </div>
  );
}

/** Runs 0 → 1 over `ms` once the section is reached. The page keeps scrolling normally. */
function usePlay(ms: number) {
  const [ref, seen] = useInView<HTMLElement>(0.4);
  const reduce = useReducedMotion();
  const [v, setV] = useState(0);
  const [run, setRun] = useState(0);
  useEffect(() => {
    if (!seen) return;
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const p = reduce ? 1 : Math.min(1, (t - t0) / ms);
      setV(p);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [seen, reduce, run, ms]);
  const replay = () => { setV(0); setRun((n) => n + 1); };
  return { ref, v, replay };
}

function Replay({ v, onClick }: { v: number; onClick: () => void }) {
  return <button type="button" className="lp-replay" onClick={onClick} disabled={v < 1}>Play again</button>;
}

/** Today: every meal adds one more single-use box to the bin. */
function Today() {
  const { ref, v, replay } = usePlay(1800);
  const thrown = Math.min(12, Math.ceil(v * 12));
  return (
    <section className="lp-problem" ref={ref} id="problem">
      <div className="lp-sticky">
        <div className="lp-prob-copy">
          <div>
            <p className="lp-tag sand">Today</p>
            <h2>Every meal ships in a new box.</h2>
            <p>Then it goes in the bin. Reuse is hard to run alone: boxes get lost, hygiene is a risk and the work piles up.</p>
          </div>
          <dl className="lp-count">
            <div><dt>Meals delivered</dt><dd>{thrown}</dd></div>
            <div><dt>Boxes used</dt><dd className="bad">{thrown}</dd></div>
          </dl>
          <Replay v={v} onClick={replay} />
        </div>
        <div className="lp-prob-art" aria-hidden="true">
          <div className="lp-bin">
            <div className="lp-pile">
              {Array.from({ length: 12 }, (_, i) => (
                <span key={i} className={i < thrown ? 'on' : ''} style={{ ['--r' as string]: `${((i * 37) % 17) - 8}deg` }}><SingleUse /></span>
              ))}
            </div>
            <svg className="lp-bin-svg" viewBox="0 0 200 150"><path d="M20 20h160l-14 124H34z" fill="none" stroke="#8B8478" strokeWidth="5" strokeLinejoin="round" /><path d="M8 20h184" stroke="#8B8478" strokeWidth="6" strokeLinecap="round" /></svg>
          </div>
        </div>
      </div>
    </section>
  );
}

/** With MealLoop: one box goes round and round while the meals add up. */
function WithMealLoop() {
  const { ref, v, replay } = usePlay(2200);
  const meals = Math.max(1, Math.round(v * 47));
  return (
    <section className="lp-problem lp-after" ref={ref}>
      <div className="lp-sticky">
        <div className="lp-prob-copy">
          <div>
            <p className="lp-tag">With MealLoop</p>
            <h2>One box carries meal after meal.</h2>
            <p>MealLoop runs the whole loop. The meal company keeps cooking and delivering.</p>
          </div>
          <dl className="lp-count">
            <div><dt>Meals delivered</dt><dd>{meals}</dd></div>
            <div><dt>Boxes used</dt><dd className="good">1</dd></div>
          </dl>
          <Replay v={v} onClick={replay} />
        </div>
        <div className="lp-prob-art" aria-hidden="true">
          <div className={`lp-one ${v > 0 ? 'lp-shown' : ''}`}>
            <svg className="lp-one-ring" viewBox="0 0 200 200" style={{ transform: `rotate(${v * 1080}deg)` }}>
              <circle cx="100" cy="100" r="86" fill="none" stroke="#D3E6DC" strokeWidth="10" />
              <path d="M100 14a86 86 0 0 1 86 86" fill="none" stroke="#1F8A5F" strokeWidth="10" strokeLinecap="round" />
              <path d="m180 88 6 14 8-13" fill="none" stroke="#1F8A5F" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <Box />
          </div>
        </div>
      </div>
    </section>
  );
}

/** The ring draws itself and the checkpoints light up one by one when the section is reached. */
function Loop() {
  const [ref, seen] = useInView<HTMLElement>(0.45);
  return (
    <section className={`lp-loop ${seen ? 'in' : ''}`} ref={ref}>
      <div className="lp-loop-copy">
        <h2>One loop. Nine checkpoints.</h2>
        <p>Each box is scanned at every step, so every box has a history.</p>
        <p className="lp-skip-note">A box is registered and stamped once. After that, every trip starts again at Pack.</p>
        <ul className="lp-legend">
          <li className="us"><span />MealLoop does it</li>
          <li className="co"><span />The meal company does it, as it does today</li>
        </ul>
      </div>
      <div className="lp-ring">
        <svg viewBox="0 0 400 400" aria-hidden="true">
          <circle cx="200" cy="200" r="140" fill="none" stroke="#DDE9E2" strokeWidth="12" />
          <circle className="lp-ring-arc" cx="200" cy="200" r="140" fill="none" stroke="#1F8A5F" strokeWidth="12" strokeLinecap="round" />
          <defs>
            <marker id="lp-skip-head" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M0 0 10 5 0 10z" fill="#1F8A5F" />
            </marker>
          </defs>
          <g className="lp-skip">
            <path d="M138 128 Q200 176 258 124" fill="none" stroke="#1F8A5F" strokeWidth="3" strokeDasharray="7 6" strokeLinecap="round" markerEnd="url(#lp-skip-head)" />
            <text x="200" y="176" textAnchor="middle">Next use</text>
          </g>
        </svg>
        <ol>
          {STAGES.map((s, i) => {
            const a = (i / STAGES.length) * 2 * Math.PI;
            return (
              <li key={s.name} className={s.side} style={{ left: `${50 + 35 * Math.sin(a)}%`, top: `${50 - 35 * Math.cos(a)}%`, ['--d' as string]: `${0.3 + i * 0.22}s` }}>
                <span className="lp-n">{i + 1}</span>{s.name}
                <span className="sr-only">{s.side === 'us' ? ' (MealLoop)' : ' (meal company)'}</span>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

export function Landing() {
  const about = useRef<HTMLDialogElement>(null);
  const reduce = useReducedMotion();
  const art = useRef<HTMLDivElement>(null);

  // The hero art shrinks and fades as the page scrolls away from it.
  useEffect(() => {
    let raf = 0;
    const set = () => {
      raf = 0;
      const p = Math.min(1, window.scrollY / window.innerHeight);
      art.current?.style.setProperty('--hp', String(p));
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(set); };
    set();
    window.addEventListener('scroll', on, { passive: true });
    return () => { window.removeEventListener('scroll', on); if (raf) cancelAnimationFrame(raf); };
  }, []);

  return (
    <div className="lp">
      {!reduce && <ReactLenis root options={{ lerp: 0.11, anchors: true }} />}

      <header className="lp-bar">
        <HomeLogo />
        <nav className="lp-links" aria-label="Tours">
          <Link href="/quick">Quick tour</Link>
          <Link href="/stations">Full story</Link>
        </nav>
        <div className="bar-right">
          <button className="chip-btn ghost" type="button" onClick={() => about.current?.showModal()}>About</button>
        </div>
      </header>

      <section className="lp-hero">
        <div className="lp-hero-copy">
          <h1>Meal boxes that are reusable.</h1>
          <p className="lp-lead">MealLoop lets meal-subscription companies reuse their food boxes. We track, collect, inspect and wash every box, then send it out again.</p>
          <div className="lp-cta">
            <a className="btn-main" href="#choose">Choose a tour</a>
            <a className="btn-soft" href="#problem">Why it matters</a>
          </div>
        </div>
        <div className="lp-hero-art" ref={art}>
          <HeroLoop />
        </div>
      </section>

      <Today />
      <WithMealLoop />

      <Loop />

      <section className="lp-systems">
        <Reveal><h2>Four parts. One system.</h2></Reveal>
        <ol className="lp-sys-grid">
          {PARTS.map((s, i) => (
            <li key={s.k}>
              <Reveal i={i} className="lp-sys">
                <span className="lp-sys-top"><span className="lp-icon">{ICONS[s.k]}</span><span className="lp-step">{i + 1}</span></span>
                <b>{s.name}</b>
                <p>{s.line}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </section>

      <section className="lp-safe">
        <Reveal><h2>Safe by design.</h2></Reveal>
        <ul>
          {SAFE.map((s, i) => (
            <li key={s}><Reveal i={i} className="lp-safe-item"><Check />{s}</Reveal></li>
          ))}
        </ul>
      </section>

      <section className="lp-choose" id="choose">
        <Reveal>
          <h2>See it in action.</h2>
          <p className="lp-sub">Pick one. Both use demo data.</p>
        </Reveal>
        <div className="lp-choices">
          <Reveal i={0}>
            <Link className="lp-choice" href="/quick">
              <span className="lp-choice-art quick" aria-hidden="true">
                {[0, 1, 2, 3, 4, 5, 6].map((n) => <i key={n} />)}
              </span>
              <span className="lp-meta">1 minute, 7 pictures</span>
              <b>Quick tour</b>
              <span className="lp-desc">The whole idea in seven pictures. Press play and watch.</span>
              <span className="lp-go">Start the quick tour</span>
            </Link>
          </Reveal>
          <Reveal i={1}>
            <Link className="lp-choice dark" href="/stations">
              <span className="lp-badge">Recommended</span>
              <span className="lp-choice-art full" aria-hidden="true">
                <svg viewBox="0 0 300 60"><path d="M10 30h280" stroke="#9FD4BE" strokeWidth="4" strokeDasharray="2 10" strokeLinecap="round" />{STAGES.map((s, n) => <circle key={s.name} cx={10 + n * 35} cy="30" r="8" fill={n === 4 ? '#9FD4BE' : '#0F3D32'} stroke="#9FD4BE" strokeWidth="3" />)}</svg>
              </span>
              <span className="lp-meta">About 4 minutes, 9 stations</span>
              <b>Full story</b>
              <span className="lp-desc">Follow one box through every station, and try the controls yourself.</span>
              <span className="lp-go">Start the full story</span>
            </Link>
          </Reveal>
        </div>
      </section>

      <footer className="lp-foot">
        <HomeLogo />
        <button className="chip-btn ghost" type="button" onClick={() => about.current?.showModal()}>About this prototype</button>
      </footer>

      <AboutDialog ref={about} />
    </div>
  );
}
