'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { SLIDES, UI } from '@/lib/story';
import { Scene } from './Scenes';
import { AboutDialog, HomeLogo } from './Chrome';
import Link from 'next/link';

const AUTO_MS = 6500;

export function Story() {
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const about = useRef<HTMLDialogElement>(null);
  const touchX = useRef<number | null>(null);

  const slides = SLIDES;
  const t = UI;
  const last = slides.length - 1;
  const slide = slides[i];
  const steps = slides.filter((s) => s.step);
  const stepIndex = steps.findIndex((s) => s.id === slide.id);

  const go = useCallback((n: number) => setI(Math.max(0, Math.min(last, n))), [last]);
  const next = useCallback(() => go(i + 1), [go, i]);
  const back = useCallback(() => go(i - 1), [go, i]);

  // Autoplay: advance until the last slide, then stop.
  useEffect(() => {
    if (!playing) return;
    const id = setTimeout(() => {
      if (i >= last) { setPlaying(false); return; }
      setI(i + 1);
    }, AUTO_MS);
    return () => clearTimeout(id);
  }, [playing, i, last]);

  // ?demo=1 starts autoplay (for screen recording).
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('demo') !== '1') return;
    const id = setTimeout(() => { setI(0); setPlaying(true); }, 300);
    return () => clearTimeout(id);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (about.current?.open) return;
      if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); setPlaying(false); next(); }
      if (e.key === 'ArrowLeft') { setPlaying(false); back(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [next, back]);

  const manual = (fn: () => void) => () => { setPlaying(false); fn(); };

  return (
    <div
      className={`story ${slide.id === 'intro' ? 'is-intro' : ''}`}
      onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        touchX.current = null;
        if (Math.abs(dx) < 50) return;
        const forward = dx < 0;
        setPlaying(false);
        if (forward) next(); else back();
      }}
    >
      <header className="bar">
        <HomeLogo />
        <nav className="progress" aria-label="Steps">
          {steps.map((s, k) => {
            const state = stepIndex === k ? 'now' : (stepIndex > k || slide.id === 'end') ? 'done' : '';
            return (
              <button key={s.id} type="button" className={`pstep ${state}`} onClick={manual(() => go(slides.indexOf(s)))} aria-current={state === 'now' ? 'step' : undefined}>
                <span className="pdot">{k + 1}</span><span className="plabel">{s.step}</span>
              </button>
            );
          })}
        </nav>
        <div className="bar-right">
          <button className="chip-btn ghost" type="button" onClick={() => about.current?.showModal()}>{t.about}</button>
          <span className="demo-tag">{t.demo}</span>
        </div>
      </header>

      <main className="stage" key={slide.id}>
        <div className="scene-card"><Scene id={slide.id} t={t} /></div>
        <div className="copy">
          {stepIndex >= 0 && <p className="kicker">{t.stepOf(stepIndex + 1, steps.length)}</p>}
          <h1>{slide.title}</h1>
          <p className="line">{slide.line}</p>
          <div className="nav">
            {slide.id === 'intro' ? (
              <>
                <button className="btn-main" type="button" onClick={manual(next)}>{t.start}</button>
                <button className="btn-soft" type="button" onClick={() => setPlaying(true)}>
                  <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5v11l9-5.5z" fill="currentColor" /></svg>{t.play}
                </button>
              </>
            ) : slide.id === 'end' ? (
              <>
                <Link className="btn-main" href="/stations">See the full story</Link>
                <button className="btn-soft" type="button" onClick={manual(() => go(0))}>{t.replay}</button>
              </>
            ) : (
              <>
                <button className="btn-soft" type="button" onClick={manual(back)}>{t.back}</button>
                <button className="btn-main" type="button" onClick={manual(next)}>{t.next}</button>
                <button className="btn-icon" type="button" onClick={() => setPlaying(!playing)} aria-label={playing ? t.pause : t.play}>
                  {playing
                    ? <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 3h3v10H4zm5 0h3v10H9z" fill="currentColor" /></svg>
                    : <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5v11l9-5.5z" fill="currentColor" /></svg>}
                </button>
              </>
            )}
          </div>
        </div>
      </main>

      {playing && <div className="autobar" key={`a-${i}`} style={{ animationDuration: `${AUTO_MS}ms` }} />}

      <AboutDialog ref={about} />
    </div>
  );
}
