'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import { ReactLenis } from 'lenis/react';
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { AboutDialog, HomeLogo } from './Chrome';
import { Box, Check } from './Scenes';

const STAGES = ['Register', 'Pack', 'Deliver', 'Return', 'Inspect', 'Wash', 'Release', 'Store', 'Reissue'];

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
          return <circle key={s} cx={200 + 150 * Math.sin(a)} cy={200 - 150 * Math.cos(a)} r="7" fill="#fff" stroke="#0F3D32" strokeWidth="3" />;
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
  id: <svg viewBox="0 0 48 48" aria-hidden="true"><rect x="8" y="8" width="32" height="32" rx="4" fill="#fff" stroke="currentColor" strokeWidth="3" /><path fill="currentColor" d="M14 14h8v8h-8zm12 0h8v8h-8zM14 26h8v8h-8zm12 0h4v4h-4zm4 4h4v4h-4z" /></svg>,
  stamper: <svg viewBox="0 0 48 48" aria-hidden="true"><rect x="16" y="4" width="16" height="9" rx="2" fill="currentColor" /><path d="M24 14 14 32h20z" fill="#7FD3E8" opacity=".7" /><path d="M6 38h36" stroke="currentColor" strokeWidth="4" strokeLinecap="round" /><rect x="15" y="28" width="18" height="9" rx="1.5" fill="#9FD4BE" stroke="currentColor" strokeWidth="2.5" /></svg>,
  dock: <svg viewBox="0 0 48 48" aria-hidden="true"><path d="M6 14V8h6M42 14V8h-6M6 34v6h6M42 34v6h-6" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" /><rect x="13" y="18" width="22" height="13" rx="2" fill="#9FD4BE" stroke="currentColor" strokeWidth="2.5" /><path d="M10 24h28" stroke="#7FD3E8" strokeWidth="2.5" /></svg>,
  connect: <svg viewBox="0 0 48 48" aria-hidden="true"><rect x="5" y="8" width="38" height="26" rx="3" fill="#fff" stroke="currentColor" strokeWidth="3" /><path d="M12 28v-6m8 6v-12m8 12v-8m8 8V14" stroke="#1F8A5F" strokeWidth="4" strokeLinecap="round" /><path d="M16 40h16" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /></svg>,
};

const SYSTEMS = [
  { k: 'id', name: 'MealLoop ID', line: 'A wash-proof QR code on every box.' },
  { k: 'stamper', name: 'Stamper', line: 'Scans each box at the packing line.' },
  { k: 'dock', name: 'Dock', line: 'Inspects every box that comes back.' },
  { k: 'connect', name: 'Connect', line: 'Tracks every box and plans tomorrow’s stock.' },
];

const SAFE = [
  'A camera flags damage. A person decides.',
  'If one wash check fails, the whole batch is held.',
  'The QR code shows the wash record, never the customer.',
];

/* ---------- sections ---------- */

function Problem() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const [v, setV] = useState(0);
  useMotionValueEvent(scrollYProgress, 'change', setV);

  const after = v > 0.52;
  const thrown = Math.min(12, Math.floor((v / 0.45) * 12));
  const meals = after ? Math.min(47, 12 + Math.floor(((v - 0.55) / 0.4) * 35)) : thrown;

  return (
    <section className="lp-problem" ref={ref} id="problem">
      <div className="lp-sticky">
        <div className="lp-prob-copy">
          <div className="lp-swap">
            <div className={after ? 'lp-out' : 'lp-in'}>
              <p className="lp-tag sand">Today</p>
              <h2>Every meal ships in a new box.</h2>
              <p>Then it goes in the bin. Reuse is hard to run alone: boxes get lost, hygiene is a risk and the work piles up.</p>
            </div>
            <div className={after ? 'lp-in' : 'lp-out'}>
              <p className="lp-tag">With MealLoop</p>
              <h2>One box carries meal after meal.</h2>
              <p>MealLoop runs the whole loop. The meal company keeps cooking and delivering.</p>
            </div>
          </div>
          <dl className="lp-count">
            <div><dt>Meals delivered</dt><dd>{Math.max(meals, 0)}</dd></div>
            <div><dt>Boxes used</dt><dd className={after ? 'good' : ''}>{after ? 1 : Math.max(thrown, 0)}</dd></div>
          </dl>
        </div>
        <div className="lp-prob-art" aria-hidden="true">
          <div className={`lp-bin ${after ? 'lp-gone' : ''}`}>
            <div className="lp-pile">
              {Array.from({ length: 12 }, (_, i) => (
                <span key={i} className={i < thrown ? 'on' : ''} style={{ ['--r' as string]: `${((i * 37) % 17) - 8}deg` }}><SingleUse /></span>
              ))}
            </div>
            <svg className="lp-bin-svg" viewBox="0 0 200 150"><path d="M20 20h160l-14 124H34z" fill="none" stroke="#8B8478" strokeWidth="5" strokeLinejoin="round" /><path d="M8 20h184" stroke="#8B8478" strokeWidth="6" strokeLinecap="round" /></svg>
          </div>
          <div className={`lp-one ${after ? 'lp-shown' : ''}`}>
            <svg className="lp-one-ring" viewBox="0 0 200 200" style={{ transform: `rotate(${Math.max(0, v - 0.55) * 900}deg)` }}>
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

function Loop() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 75%', 'center 45%'] });
  const path = useTransform(scrollYProgress, [0, 1], [0, 1]);
  const [lit, setLit] = useState(0);
  useMotionValueEvent(scrollYProgress, 'change', (p) => setLit(Math.round(p * STAGES.length)));

  return (
    <section className="lp-loop" ref={ref}>
      <div className="lp-loop-copy">
        <h2>One loop. Nine checkpoints.</h2>
        <p>Each box is scanned at every step, so every box has a history.</p>
      </div>
      <div className="lp-ring">
        <svg viewBox="0 0 400 400" aria-hidden="true">
          <circle cx="200" cy="200" r="140" fill="none" stroke="#DDE9E2" strokeWidth="12" />
          <motion.circle cx="200" cy="200" r="140" fill="none" stroke="#1F8A5F" strokeWidth="12" strokeLinecap="round" style={{ pathLength: path, rotate: -90, transformOrigin: '200px 200px' }} />
        </svg>
        <ol>
          {STAGES.map((s, i) => {
            const a = (i / STAGES.length) * 2 * Math.PI;
            return (
              <li key={s} className={i < lit ? 'on' : ''} style={{ left: `${50 + 35 * Math.sin(a)}%`, top: `${50 - 35 * Math.cos(a)}%` }}>
                <span className="lp-n">{i + 1}</span>{s}
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

function Reveal({ children, i = 0, className = '' }: { children: React.ReactNode; i?: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration: 0.6, delay: i * 0.1, ease: [0.2, 0.8, 0.2, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function Landing() {
  const about = useRef<HTMLDialogElement>(null);
  const reduce = useReducedMotion();
  const hero = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: hero, offset: ['start start', 'end start'] });
  const artScale = useTransform(scrollYProgress, [0, 1], [1, 0.82]);
  const artOpacity = useTransform(scrollYProgress, [0, 0.9], [1, 0]);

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
          <span className="demo-tag">Demo data</span>
        </div>
      </header>

      <section className="lp-hero" ref={hero}>
        <div className="lp-hero-copy">
          <h1>Meal boxes that come&nbsp;back.</h1>
          <p className="lp-lead">MealLoop lets meal-subscription companies reuse their food boxes. We track, collect, inspect and wash every box, then send it out again.</p>
          <div className="lp-cta">
            <a className="btn-main" href="#choose">Choose a tour</a>
            <a className="btn-soft" href="#problem">Why it matters</a>
          </div>
        </div>
        <motion.div className="lp-hero-art" style={reduce ? undefined : { scale: artScale, opacity: artOpacity }}>
          <HeroLoop />
        </motion.div>
      </section>

      <Problem />

      <Loop />

      <section className="lp-systems">
        <Reveal><h2>Four parts. One system.</h2></Reveal>
        <div className="lp-sys-grid">
          {SYSTEMS.map((s, i) => (
            <Reveal key={s.k} i={i} className="lp-sys">
              <span className="lp-icon">{ICONS[s.k]}</span>
              <b>{s.name}</b>
              <p>{s.line}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="lp-safe">
        <Reveal><h2>Safe by design.</h2></Reveal>
        <ul>
          {SAFE.map((s, i) => (
            <Reveal key={s} i={i}><li><Check />{s}</li></Reveal>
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
                <svg viewBox="0 0 300 60"><path d="M10 30h280" stroke="#9FD4BE" strokeWidth="4" strokeDasharray="2 10" strokeLinecap="round" />{STAGES.map((s, n) => <circle key={s} cx={10 + n * 35} cy="30" r="8" fill={n === 4 ? '#9FD4BE' : '#0F3D32'} stroke="#9FD4BE" strokeWidth="3" />)}</svg>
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
        <p>Round 1 proof of concept. NextGen Founders, QSTP, Track 02. Demo data only. Not a food-safety certification.</p>
        <button className="chip-btn ghost" type="button" onClick={() => about.current?.showModal()}>About this prototype</button>
      </footer>

      <AboutDialog ref={about} />
    </div>
  );
}
