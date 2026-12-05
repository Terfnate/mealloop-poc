'use client';

import { useCallback, useEffect, useReducer, useRef, useState, type Dispatch } from 'react';
import { CONTAINER, DEMO_SCRIPT_CAPTIONS, STEPS } from '@/lib/data';
import { initialState, reducer, type Action } from '@/lib/store';
import { Intro } from './Intro';
import { Rail } from './Rail';
import { SideTimeline } from './Timeline';
import { Ctx } from './ui';
import { Stamper } from './screens/Stamper';
import { Customer } from './screens/Customer';
import { Dock } from './screens/Dock';
import { Wash } from './screens/Wash';
import { Connect } from './screens/Connect';
import { Passport } from './screens/Passport';

const SCREENS = { stamper: Stamper, customer: Customer, dock: Dock, wash: Wash, connect: Connect, passport: Passport };

type D = Dispatch<Action>;
/** One action list per caption; about 90 seconds in total. */
const DEMO_ACTIONS: ((d: D) => void)[] = [
  (d) => d({ type: 'go', step: 0 }),
  (d) => { d({ type: 'go', step: 1 }); d({ type: 'scanStart', id: CONTAINER }); },
  (d) => d({ type: 'issue' }),
  (d) => d({ type: 'scanStart', id: 'ML-084213' }),
  (d) => { d({ type: 'go', step: 2 }); d({ type: 'received' }); },
  (d) => { d({ type: 'go', step: 3 }); d({ type: 'handover' }); },
  (d) => d({ type: 'go', step: 4 }),
  (d) => { d({ type: 'rim', value: true }); d({ type: 'decide', decision: 'accept' }); },
  (d) => { d({ type: 'go', step: 5 }); d({ type: 'washStart' }); },
  (d) => { d({ type: 'go', step: 6 }); d({ type: 'release' }); },
  (d) => d({ type: 'go', step: 7 }),
  (d) => { d({ type: 'deploy' }); d({ type: 'putAway' }); },
  (d) => { d({ type: 'go', step: 8 }); d({ type: 'readyReissue' }); },
  () => {},
];
const STEP_MS = 6600;

function useDemo(d: D) {
  const [on, setOn] = useState(false);
  const [paused, setPaused] = useState(false);
  const [idx, setIdx] = useState(0);

  // Advance one caption every STEP_MS while playing.
  useEffect(() => {
    if (!on || paused) return;
    const t = setTimeout(() => {
      if (idx + 1 >= DEMO_ACTIONS.length) { setOn(false); d({ type: 'toast', msg: 'Demo finished. Click any step to explore.' }); return; }
      DEMO_ACTIONS[idx + 1](d);
      setIdx(idx + 1);
    }, STEP_MS);
    return () => clearTimeout(t);
  }, [on, paused, idx, d]);

  const play = useCallback(() => {
    d({ type: 'reset', quiet: true });
    DEMO_ACTIONS[0](d);
    setIdx(0); setPaused(false); setOn(true);
  }, [d]);
  const stop = useCallback(() => setOn(false), []);
  return { on, paused, idx, play, stop, togglePause: () => setPaused((p) => !p) };
}

export function MealLoopApp() {
  const [s, d] = useReducer(reducer, undefined, initialState);
  const demo = useDemo(d);
  const about = useRef<HTMLDialogElement>(null);
  const mainRef = useRef<HTMLElement>(null);
  const [intro, setIntro] = useState(true);
  const startDemo = () => { setIntro(false); demo.play(); };
  const [hiddenToast, setHiddenToast] = useState(-1);
  const toastMsg = s.toast && s.toast.n !== hiddenToast ? s.toast.msg : null;
  const view = STEPS[s.stepIdx].view;
  const Screen = SCREENS[view];

  // Scanner read delay.
  useEffect(() => {
    if (!s.stamper.scanning) return;
    const t = setTimeout(() => d({ type: 'scanDone' }), 850);
    return () => clearTimeout(t);
  }, [s.stamper.scanning]);

  // Wash cycle progress.
  useEffect(() => {
    if (!s.wash.running) return;
    const t = setInterval(() => d({ type: 'washTick' }), 380);
    return () => clearInterval(t);
  }, [s.wash.running]);

  // Toasts.
  useEffect(() => {
    if (!s.toast) return;
    const n = s.toast.n;
    const t = setTimeout(() => setHiddenToast(n), 2600);
    return () => clearTimeout(t);
  }, [s.toast]);

  // New screen: back to top.
  useEffect(() => { window.scrollTo({ top: 0 }); }, [s.stepIdx]);

  // Arrow keys step through the loop.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || about.current?.open || intro) return;
      if (e.key === 'ArrowRight') { demo.stop(); d({ type: 'go', step: s.stepIdx + 1 }); }
      if (e.key === 'ArrowLeft') { demo.stop(); d({ type: 'go', step: s.stepIdx - 1 }); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [s.stepIdx, demo, intro]);

  // ?demo=1 starts the demo on load (handy for screen recording).
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('demo') !== '1') return;
    const t = setTimeout(startDemo, 0);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Any real click outside the caption takes over from the demo.
  const onClickCapture = (e: React.MouseEvent) => {
    if (!demo.on || !e.isTrusted) return;
    const el = e.target as HTMLElement;
    if (el.closest('.caption') || el.closest('#playBtn')) return;
    if (el.closest('button, [role="button"], input, label')) demo.stop();
  };

  return (
    <Ctx.Provider value={{ s, d }}>
      <div onClickCapture={onClickCapture}>
        <a className="skip" href="#main">Skip to content</a>
        <header className="top">
          <button className="brand" type="button" onClick={() => { demo.stop(); setIntro(true); }} aria-label="MealLoop: show the intro">
            <svg className="brand-mark" viewBox="0 0 32 32" aria-hidden="true">
              <circle cx="16" cy="16" r="11" fill="none" stroke="currentColor" strokeWidth="3" strokeDasharray="58 11.1" transform="rotate(-60 16 16)" />
              <rect x="21.5" y="4" width="8" height="6" rx="1.6" fill="#A9D6C3" />
            </svg>
            <span className="brand-name">MealLoop</span>
            <span className="brand-sub">Round 1 prototype</span>
          </button>
          <div className="controls">
            <button className="btn btn-play" id="playBtn" type="button" onClick={demo.play}>
              <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5v11l9-5.5z" fill="currentColor" /></svg>
              <span>{demo.on ? 'Restart demo' : 'Play demo'}</span>
            </button>
            <div className="stepper" role="group" aria-label="Step through the loop">
              <button className="btn btn-icon" type="button" aria-label="Previous step" disabled={s.stepIdx === 0} onClick={() => { demo.stop(); d({ type: 'go', step: s.stepIdx - 1 }); }}>
                <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
              </button>
              <button className="btn btn-icon" type="button" aria-label="Next step" disabled={s.stepIdx === 8} onClick={() => { demo.stop(); d({ type: 'go', step: s.stepIdx + 1 }); }}>
                <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3 5 5-5 5" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
              </button>
            </div>
            <button className="btn btn-ghost" type="button" onClick={() => { demo.stop(); d({ type: 'reset' }); }}>Reset</button>
            <button className="btn btn-ghost" type="button" onClick={() => about.current?.showModal()}>About</button>
            <span className="demo-badge" title="All numbers, IDs and records on this page are simulated">Demo data</span>
          </div>
        </header>

        <div className="shell">
          <Rail />
          <main id="main" className="main" tabIndex={-1} ref={mainRef}>
            <section className="screen" key={`${view}-${s.stepIdx}`} aria-live="off">
              <Screen />
            </section>
          </main>
          <SideTimeline />
        </div>

        {demo.on && (
          <div className="caption" role="status">
            <div className="caption-bar"><span style={{ width: `${((demo.idx + 1) / DEMO_ACTIONS.length) * 100}%` }} /></div>
            <p className="caption-text">{DEMO_SCRIPT_CAPTIONS[demo.idx]}</p>
            <div className="caption-actions">
              <button className="btn btn-small" type="button" onClick={demo.togglePause}>{demo.paused ? 'Resume' : 'Pause'}</button>
              <button className="btn btn-small btn-ghost-light" type="button" onClick={demo.stop}>Exit demo</button>
            </div>
          </div>
        )}

        <div className={`toast ${toastMsg ? 'show' : ''}`} role="status" aria-live="polite">{toastMsg}</div>

        {intro && <Intro onDemo={startDemo} onExplore={() => setIntro(false)} />}

        <dialog className="about" ref={about} aria-labelledby="aboutTitle">
          <h2 id="aboutTitle">About this prototype</h2>
          <p>This is the <strong>Round 1 proof of concept</strong> for MealLoop, our NextGen Founders entry (QSTP, Track 02: Circular Materials).</p>
          <ul>
            <li>It walks one reusable container, ML-000482, through a full loop: register, issue, deliver, return, inspect, wash, release, store and reissue.</li>
            <li><strong>Demo data only.</strong> Every ID, order, count and wash parameter is simulated. No real customer data is shown.</li>
            <li>Dieture is used as an example meal-subscription company. No partnership is implied.</li>
            <li>Nothing here is a food-safety certification or a validated sanitation process. Before commercial use, qualified professionals must confirm licensing, sanitation controls and sampling plans.</li>
            <li>Built with the help of AI tools (Claude, by Anthropic), as the hackathon rules require us to credit.</li>
          </ul>
          <form method="dialog"><button className="btn btn-play" type="submit">Close</button></form>
        </dialog>
      </div>
    </Ctx.Provider>
  );
}
