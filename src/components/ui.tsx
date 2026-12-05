'use client';

import { createContext, useContext, type Dispatch, type ReactNode } from 'react';
import { STATUS_LABEL, WHERE_IS, type StatusKey } from '@/lib/data';
import { statusOf, type Action, type State } from '@/lib/store';

export const Ctx = createContext<{ s: State; d: Dispatch<Action> } | null>(null);
export function useApp() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useApp outside provider');
  return v;
}

const STATUS_LABEL_AR: Record<StatusKey, string> = {
  clean: 'نظيفة', cust: 'لدى العميل', proc: 'قيد المعالجة', quar: 'في الحجر', emer: 'احتياطي طارئ', ret: 'خارج الخدمة',
};

export function Chip({ st, ar = false }: { st: StatusKey; ar?: boolean }) {
  return <span className={`chip chip-${st}`}>{ar ? STATUS_LABEL_AR[st] : STATUS_LABEL[st]}</span>;
}

export function Tick({ style }: { style?: React.CSSProperties }) {
  return (
    <svg className="tick" viewBox="0 0 20 20" aria-hidden="true" style={style}>
      <circle cx="10" cy="10" r="9" fill="currentColor" opacity=".15" />
      <path d="m6 10.5 2.6 2.5L14 7.5" fill="none" stroke="currentColor" strokeWidth="2.2" />
    </svg>
  );
}

export function StopIcon() {
  return (
    <svg className="tick" viewBox="0 0 20 20" aria-hidden="true">
      <circle cx="10" cy="10" r="9" fill="currentColor" />
      <rect x="6" y="9" width="8" height="2.4" fill="#fff" />
    </svg>
  );
}

export function QrIcon() {
  return (
    <svg className="qr-ico" viewBox="0 0 22 22" aria-hidden="true">
      <path fill="#15241F" d="M2 2h7v7H2zm2 2v3h3V4zm9-2h7v7h-7zm2 2v3h3V4zM2 13h7v7H2zm2 2v3h3v-3zm9-2h2v2h-2zm2 2h2v2h-2zm2-2h3v2h-3zm-4 4h2v3h-2zm4 0h3v3h-3z" />
    </svg>
  );
}

export function Head({ sys, title, lede }: { sys: string; title: string; lede?: string }) {
  return (
    <div className="screen-head">
      <p className="screen-system">{sys}</p>
      <h1 className="screen-title">{title}</h1>
      {lede && <p className="screen-lede">{lede}</p>}
    </div>
  );
}

export function Waiting({ children, label, step }: { children: ReactNode; label?: string; step?: number }) {
  const { d } = useApp();
  return (
    <div className="waiting">
      <span>{children}</span>
      {label !== undefined && step !== undefined && (
        <button className="btn btn-line btn-small" type="button" onClick={() => d({ type: 'go', step })}>{label}</button>
      )}
    </div>
  );
}

/** Shown when the container is not at this screen's step yet. */
export function NotHere({ msg }: { msg: string }) {
  const { s } = useApp();
  const [step, label] = WHERE_IS[s.stage];
  return (
    <Waiting label={label} step={step}>
      {msg} ML-000482 is: {STATUS_LABEL[statusOf(s)].toLowerCase()}.
    </Waiting>
  );
}

export function GoButton({ step, children, primary = false }: { step: number; children: ReactNode; primary?: boolean }) {
  const { d } = useApp();
  return (
    <button className={`btn ${primary ? 'btn-primary' : 'btn-line'}`} type="button" onClick={() => d({ type: 'go', step })}>
      {children}
    </button>
  );
}
