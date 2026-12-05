'use client';

import { T, WHERE_IS, type TKey } from '@/lib/data';
import { GoButton, Head, Tick, useApp } from '../ui';
import { EventList } from '../Timeline';

type PassState = 'approved' | 'inUse' | 'processing' | 'onHold' | 'retired';
const SEAL: Record<PassState, { color: string; icon: React.ReactNode }> = {
  approved: { color: '#1F7A55', icon: <path d="m8 16.5 5 5L24 10" fill="none" stroke="#fff" strokeWidth="3.2" /> },
  inUse: { color: '#2F5F82', icon: <path d="m8 16.5 5 5L24 10" fill="none" stroke="#fff" strokeWidth="3.2" /> },
  processing: { color: '#8E5A0E', icon: <><circle cx="16" cy="16" r="8" fill="none" stroke="#fff" strokeWidth="3" /><path d="M16 11v5l3 2" fill="none" stroke="#fff" strokeWidth="2.5" /></> },
  onHold: { color: '#A63D2F', icon: <rect x="9" y="14.5" width="14" height="3.2" fill="#fff" /> },
  retired: { color: '#5A6560', icon: <path d="m10 10 12 12M22 10 10 22" stroke="#fff" strokeWidth="3" /> },
};

export function Passport() {
  const { s, d } = useApp();
  const L = s.lang;
  const t = (k: TKey) => T[L][k];
  const stg = s.stage;
  const state: PassState = ['released', 'stored', 'reissue', 'ready'].includes(stg) ? 'approved'
    : ['issued', 'delivered'].includes(stg) ? 'inUse'
      : ['returned', 'accepted', 'washed'].includes(stg) ? 'processing'
        : stg === 'retired' ? 'retired' : 'onHold';
  const ok = state === 'approved' || state === 'inUse';
  const seal = SEAL[state];
  const events = s.events.filter((e) => e.type !== 'reinspect').slice(-4).reverse();

  let action;
  if (stg === 'stored') {
    action = (
      <>
        <div className="row-actions"><button className="btn btn-primary" type="button" onClick={() => d({ type: 'readyReissue' })}>Mark ready to reuse</button></div>
      </>
    );
  } else if (stg === 'reissue') {
    action = (
      <>
        <p className="result-issued"><Tick /> One full loop done.</p>
        <div className="row-actions">
          <button className="btn btn-primary" type="button" onClick={() => d({ type: 'toPacking' })}>Go round again</button>
          <button className="btn btn-line" type="button" onClick={() => d({ type: 'reset' })}>Start over</button>
        </div>
      </>
    );
  } else {
    const [step, label] = WHERE_IS[stg];
    action = (
      <>
        <div className="row-actions"><GoButton step={step}>{label}</GoButton></div>
      </>
    );
  }

  return (
    <>
      <Head sys="Hygiene Passport" title="What the QR shows" lede="Last wash, condition, uses. No customer data." />
      <div className="pass-wrap">
        <div className="passport" dir={L === 'ar' ? 'rtl' : 'ltr'} lang={L}>
          <div className="pass-top">
            <div><div className="app-brand">MealLoop</div><div className="pass-sub">{t('passTitle')}</div></div>
            <button className="lang" type="button" onClick={() => d({ type: 'lang' })}>{t('langBtn')}</button>
          </div>
          <div className="pass-state">
            <div className="pass-seal" style={{ background: seal.color }}><svg viewBox="0 0 32 32" aria-hidden="true">{seal.icon}</svg></div>
            <h3 style={{ color: seal.color }}>{t(state)}</h3>
          </div>
          <div className="pass-body">
            <dl className="kv">
              <dt>{t('container')}</dt><dd dir="ltr">ML-000482</dd>
              <dt>{t('batch')}</dt><dd dir="ltr">{s.lastBatch}</dd>
              <dt>{t('process')}</dt><dd>{ok || state === 'processing' ? t('verified') : '—'}</dd>
              <dt>{t('condition')}</dt><dd>{ok ? t('passed') : '—'}</dd>
              <dt>{t('release')}</dt><dd>{ok ? t('authorized') : state === 'processing' ? t('pendingRel') : t('notAuth')}</dd>
              <dt>{t('uses')}</dt><dd>{s.uses}</dd>
            </dl>
            <div className="pass-hist">
              <h4>{t('history')}</h4>
              <EventList events={events} lang={L} animate={false} />
            </div>
            <p className="pass-foot">{t('passFoot')}</p>
          </div>
        </div>
        <div className="stack">
          <div className="panel"><h3>Reuse</h3>{action}</div>
        </div>
      </div>
    </>
  );
}
