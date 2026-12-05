'use client';

import type { SceneId, UIText } from '@/lib/story';

/** The reusable box, drawn once and used in every scene. */
export function Box({ className = '', qr = true }: { className?: string; qr?: boolean }) {
  return (
    <svg className={`box ${className}`} viewBox="0 0 160 110" aria-hidden="true">
      <path d="M18 34h124l-12 70H30z" fill="#9FD4BE" stroke="#0F3D32" strokeWidth="3" strokeLinejoin="round" />
      <path d="M10 20h140v16H10z" fill="#D7EEE3" stroke="#0F3D32" strokeWidth="3" strokeLinejoin="round" />
      {qr && (
        <g transform="translate(98 52)">
          <rect width="30" height="30" rx="3" fill="#fff" stroke="#0F3D32" strokeWidth="2" />
          <path fill="#0F3D32" d="M5 5h8v8H5zm12 0h8v8h-8zM5 17h8v8H5zm12 0h4v4h-4zm4 4h4v4h-4z" />
        </g>
      )}
    </svg>
  );
}

export function Check() {
  return (
    <svg className="ck" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="11" fill="currentColor" />
      <path d="m7 12.5 3.2 3L17 8.8" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Six stages around the ring, clockwise from the top. */
function Intro({ t }: { t: UIText }) {
  const n = t.loop.length;
  return (
    <div className="sc-intro">
      <svg className="orbit" viewBox="0 0 300 300" aria-hidden="true">
        <circle cx="150" cy="150" r="112" fill="none" stroke="#D3E6DC" strokeWidth="14" />
        <circle className="orbit-arc" cx="150" cy="150" r="112" fill="none" stroke="#1F8A5F" strokeWidth="14" strokeLinecap="round" />
      </svg>
      <div className="orbit-box"><Box /></div>
      {t.loop.map((l, i) => {
        const a = (i / n) * 2 * Math.PI;
        return (
          <span key={l} className="orbit-tag" style={{ left: `${50 + 45 * Math.sin(a)}%`, top: `${50 - 45 * Math.cos(a)}%` }}>{l}</span>
        );
      })}
    </div>
  );
}

function Pack({ t }: { t: UIText }) {
  return (
    <div className="sc-scan">
      <div className="scanner"><span className="beam" /></div>
      <div className="belt-row"><Box className="belt-box" /></div>
      <div className="belt" />
      <div className="tag-ok"><Check /><div><b>ML-000482</b><span>{t.verified}</span></div></div>
    </div>
  );
}

export function Phone({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div className={`phone ${className}`}><div className="phone-notch" />{children}</div>;
}

function Deliver({ t }: { t: UIText }) {
  return (
    <div className="sc-phone">
      <Phone>
        <p className="app-brand">MealLoop</p>
        <div className="app-done"><Check /> {t.delivered}</div>
        <div className="app-bag app-meal"><Box /></div>
        <div className="app-note">{t.keep}</div>
      </Phone>
    </div>
  );
}

function Return({ t }: { t: UIText }) {
  return (
    <div className="sc-phone">
      <Phone>
        <p className="app-brand">MealLoop</p>
        <div className="app-bag">
          <svg viewBox="0 0 120 90" aria-hidden="true"><path d="M20 30h80l-8 54H28z" fill="#F2E3C9" stroke="#0F3D32" strokeWidth="3" strokeLinejoin="round" /><path d="M42 30c0-14 36-14 36 0" fill="none" stroke="#0F3D32" strokeWidth="3" /></svg>
          <span>{t.bag}</span>
        </div>
        <div className="app-done"><Check /> {t.handed}</div>
        <div className="app-points"><span className="pop">+30</span> {t.points}</div>
      </Phone>
    </div>
  );
}

function Inspect({ t }: { t: UIText }) {
  return (
    <div className="sc-inspect">
      <div className="viewfinder">
        <span className="vf-label">{t.camera}</span>
        <Box />
        <span className="vf-line" />
      </div>
      <p className="vf-ok"><Check /> {t.flag}</p>
      <div className="decide">
        {t.decisions.map((d, i) => <span key={d} className={i === 0 ? 'on' : ''}>{i === 0 && <Check />}{d}</span>)}
      </div>
    </div>
  );
}

function Wash({ t }: { t: UIText }) {
  return (
    <div className="sc-wash">
      <div className="wash-box">
        <Box />
        <span className="drop d1" /><span className="drop d2" /><span className="drop d3" />
      </div>
      <div>
        <p className="wash-batch">{t.batch}</p>
        <ul className="wash-checks">
          {t.checks.map((c, i) => <li key={c} style={{ animationDelay: `${0.5 + i * 0.5}s` }}><Check />{c}</li>)}
        </ul>
      </div>
    </div>
  );
}

function Store({ t }: { t: UIText }) {
  const tiles = [
    { k: t.clean, v: '3,200', c: 'c1' },
    { k: t.withCustomers, v: '3,450', c: 'c2' },
    { k: t.washing, v: '2,350', c: 'c3' },
  ];
  return (
    <div className="sc-track">
      <div className="laptop">
        <div className="screen">
          <p className="app-brand">MealLoop</p>
          <div className="tiles">
            {tiles.map((x) => <div key={x.k} className={`tile ${x.c}`}><span>{x.k}</span><b>{x.v}</b></div>)}
          </div>
          <div className="tomorrow">
            <span className="tm-label">{t.tomorrow}</span>
            <span>{t.need} <b>3,000</b></span>
            <span>{t.ready} <b>2,600</b></span>
            <span className="tm-ok"><Check /> {t.covered}</span>
          </div>
        </div>
        <div className="laptop-base" />
      </div>
    </div>
  );
}

function Passport({ t }: { t: UIText }) {
  return (
    <div className="sc-phone">
      <Phone className="pass">
        <p className="app-brand">MealLoop</p>
        <p className="app-small">{t.passTitle}</p>
        <div className="seal"><Check /></div>
        <p className="pass-ok">{t.approved}</p>
        <dl>
          <dt>{t.lastWash}</dt><dd>WB-0318</dd>
          <dt>{t.condition}</dt><dd>{t.good}</dd>
          <dt>{t.uses}</dt><dd>47</dd>
        </dl>
        <p className="app-small center">{t.noData}</p>
      </Phone>
    </div>
  );
}

function End({ t }: { t: UIText }) {
  return (
    <div className="sc-end">
      <div className="end-num">47</div>
      <Box className="end-box" />
      <p className="end-note">{t.estimate}</p>
    </div>
  );
}

const SCENES = { intro: Intro, pack: Pack, deliver: Deliver, return: Return, inspect: Inspect, wash: Wash, store: Store, passport: Passport, end: End };

export function Scene({ id, t }: { id: SceneId; t: UIText }) {
  const S = SCENES[id];
  return <S t={t} />;
}
