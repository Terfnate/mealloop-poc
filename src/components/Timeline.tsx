'use client';

import { useEffect, useRef } from 'react';
import { EVENTS, fmtDate, type Lang } from '@/lib/data';
import { statusOf, type Ev } from '@/lib/store';
import { Chip, useApp } from './ui';

/** Timeline rows. Events after the first two animate in as they happen. */
export function EventList({ events, lang = 'en', animate = true }: { events: Ev[]; lang?: Lang; animate?: boolean }) {
  return (
    <ol className="timeline">
      {events.map((e) => {
        const def = EVENTS[e.type];
        return (
          <li key={e.id} className={`tl ${def.tone ?? ''} ${animate && e.id > 1 ? 'new' : ''}`}>
            <div className="what">{def[lang](e.p)}</div>
            <div className="when">{fmtDate(e.at, lang)}</div>
          </li>
        );
      })}
    </ol>
  );
}

export function SideTimeline() {
  const { s, d } = useApp();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!window.matchMedia('(min-width: 1241px)').matches) return;
    const last = ref.current?.querySelector('.tl:last-child');
    last?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [s.events.length]);

  return (
    <aside className="side" aria-label="ML-000482 passport timeline" ref={ref}>
      <div className="side-head">
        <p className="side-kicker">Its life, step by step</p>
        <h2 className="side-title">ML-000482</h2>
        <div className="side-meta"><Chip st={statusOf(s)} /><span>{s.uses} uses</span></div>
      </div>
      <EventList events={s.events} />
      <button className="btn btn-line side-open" type="button" onClick={() => d({ type: 'passport' })}>Open public passport</button>
    </aside>
  );
}
