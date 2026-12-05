import {
  BASE_COUNTS, BATCH_SIZE, CONTAINER, EVENT_OFFSET, STAGE_STATUS, STATUS_LABEL, STEPS,
  type EvParams, type EvType, type Lang, type Stage, type StatusKey,
} from './data';

export type Ev = { id: number; type: EvType; at: number; p: EvParams };
export type ScanResult =
  | { kind: 'ok'; id: string; issued?: boolean }
  | { kind: 'stop'; id: string; title: string; body: string };
export type Exception = { id: string; what: string; resp: string; tone: StatusKey; isNew?: boolean };
export type DockDecision = 'accept' | 'quarantine' | 'retire';

export type State = {
  stepIdx: number;
  stamperTab: 'register' | 'issue';
  lang: Lang;
  loop: number;
  stage: Stage;
  uses: number;
  lastBatch: string;
  pointsCredited: boolean;
  events: Ev[];
  counts: Record<StatusKey, number>;
  points: number;
  stamper: { input: string; scanning: boolean; result: ScanResult | null; registered: string[] };
  dock: { rimChecked: boolean; decision: DockDecision | null };
  wash: { progress: number; running: boolean; failSim: boolean; outcome: 'released' | 'held' | null };
  deployed: boolean;
  impact: number;
  exceptions: Exception[];
  toast: { msg: string; n: number } | null;
};

const LOOP_START = Date.UTC(2026, 11, 5, 3, 42); // Sat 5 Dec 2026, 06:42 Qatar time

export const initialState = (): State => ({
  stepIdx: 0, stamperTab: 'register', lang: 'en', loop: 0,
  stage: 'ready', uses: 46, lastBatch: 'WB-0291', pointsCredited: false,
  events: [
    { id: 0, type: 'registered', at: Date.UTC(2026, 2, 2, 6, 15), p: {} },
    { id: 1, type: 'history', at: Date.UTC(2026, 11, 4, 17, 10), p: { n: 46, batch: 'WB-0291' } },
  ],
  counts: { ...BASE_COUNTS },
  points: 420,
  stamper: { input: CONTAINER, scanning: false, result: null, registered: [] },
  dock: { rimChecked: false, decision: null },
  wash: { progress: 0, running: false, failSim: false, outcome: null },
  deployed: false,
  impact: 18240,
  exceptions: [
    { id: 'x1', what: 'ML-001207: unreadable ID', resp: 'In quarantine. No new ID issued.', tone: 'quar' },
    { id: 'x2', what: 'Route 7: 14 containers overdue', resp: 'Reminder sent.', tone: 'proc' },
    { id: 'x3', what: 'WB-0317: one rack not dry', resp: 'Held for rewash.', tone: 'quar' },
  ],
  toast: null,
});

export const batchId = (s: State) => `WB-${String(318 + s.loop).padStart(4, '0')}`;
export const orderId = (s: State) => `D-${10391 + s.loop * 67}`;
export const statusOf = (s: State) => STAGE_STATUS[s.stage];

export type Action =
  | { type: 'go'; step: number }
  | { type: 'tab'; tab: 'register' | 'issue' }
  | { type: 'lang' }
  | { type: 'registerNew' }
  | { type: 'scanStart'; id: string }
  | { type: 'scanDone' }
  | { type: 'issue' }
  | { type: 'received' }
  | { type: 'handover' }
  | { type: 'rim'; value: boolean }
  | { type: 'decide'; decision: DockDecision }
  | { type: 'reinspect' }
  | { type: 'washStart' }
  | { type: 'washTick' }
  | { type: 'failSim'; value: boolean }
  | { type: 'release' }
  | { type: 'hold' }
  | { type: 'reprocess' }
  | { type: 'putAway' }
  | { type: 'deploy' }
  | { type: 'readyReissue' }
  | { type: 'toPacking' }
  | { type: 'passport' }
  | { type: 'seenExceptions' }
  | { type: 'toast'; msg: string }
  | { type: 'reset'; quiet?: boolean };

function withEvent(s: State, type: EvType, p: EvParams = {}): Ev[] {
  const base = LOOP_START + s.loop * 4 * 1440 * 60000;
  const id = s.events.length ? s.events[s.events.length - 1].id + 1 : 0;
  return [...s.events, { id, type, p, at: base + (EVENT_OFFSET[type] ?? 0) * 60000 }];
}
function moved(c: State['counts'], from: StatusKey, to: StatusKey, k: number) {
  return { ...c, [from]: c[from] - k, [to]: c[to] + k };
}
function withException(list: Exception[], e: Exception): Exception[] {
  return list.some((x) => x.id === e.id) ? list : [{ ...e, isNew: true }, ...list];
}
const toast = (s: State, msg: string) => ({ msg, n: (s.toast?.n ?? 0) + 1 });

function evaluateScan(s: State, id: string): { result: ScanResult; exc?: Exception } {
  if (!/^ML-\d{6}$/.test(id)) {
    return { result: { kind: 'stop', id, title: 'Unreadable or invalid ID', body: 'Not a MealLoop code. Set aside.' } };
  }
  if (id === CONTAINER) {
    if (['ready', 'stored', 'reissue'].includes(s.stage)) return { result: { kind: 'ok', id } };
    if (['issued', 'delivered'].includes(s.stage)) {
      return {
        result: { kind: 'stop', id, title: 'Duplicate: already issued', body: 'Already out with a customer. Set aside.' },
        exc: { id: 'dup482', what: 'ML-000482: duplicate scan', resp: 'Stopped at the packing line.', tone: 'quar' },
      };
    }
    return { result: { kind: 'stop', id, title: 'Not released for use', body: `It is "${STATUS_LABEL[statusOf(s)]}". Only clean, released containers go out.` } };
  }
  if (id === 'ML-000955') {
    return {
      result: { kind: 'stop', id, title: 'Duplicate: already issued', body: 'Already out with a customer. Set aside.' },
      exc: { id: 'dup955', what: 'ML-000955: duplicate scan', resp: 'Stopped at the packing line.', tone: 'quar' },
    };
  }
  if (s.stamper.registered.includes(id)) {
    return { result: { kind: 'stop', id, title: 'Not yet authorized', body: 'New containers are washed before first use.' } };
  }
  return {
    result: { kind: 'stop', id, title: 'Unknown ID', body: 'No record for this code. Set aside.' },
    exc: { id: 'unk' + id, what: `${id}: unknown ID`, resp: 'Stopped at the packing line.', tone: 'quar' },
  };
}

export function reducer(s: State, a: Action): State {
  switch (a.type) {
    case 'go': {
      const stepIdx = Math.max(0, Math.min(8, a.step));
      return { ...s, stepIdx, stamperTab: STEPS[stepIdx].tab ?? s.stamperTab };
    }
    case 'tab': return { ...s, stamperTab: a.tab, stepIdx: a.tab === 'register' ? 0 : 1 };
    case 'lang': return { ...s, lang: s.lang === 'en' ? 'ar' : 'en' };
    case 'registerNew': {
      const id = `ML-${String(12048 + s.stamper.registered.length).padStart(6, '0')}`;
      return {
        ...s, stamper: { ...s.stamper, registered: [id, ...s.stamper.registered] },
        counts: { ...s.counts, proc: s.counts.proc + 1 },
        toast: toast(s, `${id} added. It gets washed first.`),
      };
    }
    case 'scanStart':
      if (s.stamper.scanning) return s;
      return { ...s, stamper: { ...s.stamper, input: a.id.trim().toUpperCase(), scanning: true, result: null } };
    case 'scanDone': {
      if (!s.stamper.scanning) return s;
      const { result, exc } = evaluateScan(s, s.stamper.input);
      return {
        ...s, stamper: { ...s.stamper, scanning: false, result },
        exceptions: exc ? withException(s.exceptions, exc) : s.exceptions,
      };
    }
    case 'issue': {
      const r = s.stamper.result;
      if (!r || r.kind !== 'ok' || r.issued) return s;
      let base = s;
      if (s.stage === 'reissue' || s.stage === 'stored') {
        base = {
          ...s, loop: s.loop + 1, pointsCredited: false,
          dock: { rimChecked: false, decision: null },
          wash: { progress: 0, running: false, failSim: false, outcome: null },
        };
      }
      const next: State = { ...base, stage: 'issued', counts: moved(base.counts, 'clean', 'cust', 1), impact: base.impact + 1, stamper: { ...base.stamper, result: { ...r, issued: true } } };
      return { ...next, events: withEvent(next, 'issued'), toast: toast(s, `Sent out with order #${orderId(next)}`) };
    }
    case 'received':
      if (s.stage !== 'issued') return s;
      return { ...s, stage: 'delivered', events: withEvent(s, 'delivered') };
    case 'handover':
      if (s.stage !== 'delivered') return s;
      return {
        ...s, stage: 'returned', uses: s.uses + 1, counts: moved(s.counts, 'cust', 'proc', 1), events: withEvent(s, 'returned'),
        toast: toast(s, 'Bag handed to the driver.'),
      };
    case 'rim': return s.dock.decision ? s : { ...s, dock: { ...s.dock, rimChecked: a.value } };
    case 'decide': {
      if (s.stage !== 'returned') return s;
      if (a.decision === 'accept' && !s.dock.rimChecked) return { ...s, toast: toast(s, 'Tick the rim check first.') };
      let n: State = { ...s, dock: { ...s.dock, decision: a.decision } };
      if (a.decision === 'accept') n = { ...n, stage: 'accepted', events: withEvent(n, 'accepted', { cycle: s.uses }) };
      if (a.decision === 'quarantine') {
        n = {
          ...n, stage: 'quarantine', counts: moved(n.counts, 'proc', 'quar', 1), events: withEvent(n, 'quarantined'),
          exceptions: withException(n.exceptions, { id: 'dock482', what: 'ML-000482: rim defect', resp: 'In quarantine for review.', tone: 'quar' }),
        };
      }
      if (a.decision === 'retire') {
        n = {
          ...n, stage: 'retired', counts: moved(n.counts, 'proc', 'ret', 1), events: withEvent(n, 'retired'),
          exceptions: withException(n.exceptions, { id: 'ret482', what: `ML-000482: retired after ${s.uses} uses`, resp: 'Sent to material recovery.', tone: 'ret' }),
        };
      }
      if (!n.pointsCredited) n = { ...n, pointsCredited: true, points: n.points + 30 };
      return {
        ...n,
        toast: toast(s, a.decision === 'accept' ? 'Accepted. Customer gets +30 points.' : `Marked: ${a.decision}. Customer still gets +30 points.`),
      };
    }
    case 'reinspect': {
      if (!s.dock.decision || !['accepted', 'quarantine', 'retired'].includes(s.stage)) return s;
      let counts = s.counts;
      if (s.stage === 'quarantine') counts = moved(counts, 'quar', 'proc', 1);
      if (s.stage === 'retired') counts = moved(counts, 'ret', 'proc', 1);
      return { ...s, counts, stage: 'returned', dock: { rimChecked: false, decision: null }, events: withEvent(s, 'reinspect') };
    }
    case 'washStart':
      if (s.stage !== 'accepted' || s.wash.running) return s;
      return { ...s, wash: { ...s.wash, running: true, progress: 0 } };
    case 'washTick': {
      if (!s.wash.running) return s;
      const progress = s.wash.progress + 1;
      if (progress < 5) return { ...s, wash: { ...s.wash, progress } };
      const n: State = { ...s, stage: 'washed', wash: { ...s.wash, progress: 5, running: false } };
      return { ...n, events: withEvent(n, 'washed', { batch: batchId(s) }), toast: toast(s, 'Wash done. All values recorded.') };
    }
    case 'failSim': return s.stage === 'washed' ? { ...s, wash: { ...s.wash, failSim: a.value } } : s;
    case 'release':
      if (s.stage !== 'washed' || s.wash.failSim) return s;
      return {
        ...s, stage: 'released', lastBatch: batchId(s), wash: { ...s.wash, outcome: 'released' },
        counts: moved(s.counts, 'proc', 'clean', BATCH_SIZE), events: withEvent(s, 'released'),
        toast: toast(s, 'Released.'),
      };
    case 'hold':
      if (s.stage !== 'washed') return s;
      return {
        ...s, stage: 'held', wash: { ...s.wash, outcome: 'held' }, counts: moved(s.counts, 'proc', 'quar', BATCH_SIZE),
        events: withEvent(s, 'held', { batch: batchId(s) }),
        exceptions: withException(s.exceptions, { id: 'held' + s.loop, what: `${batchId(s)}: failed dryness check`, resp: `${BATCH_SIZE} containers held. Not released.`, tone: 'quar' }),
        toast: toast(s, 'Batch held. Nothing released.'),
      };
    case 'reprocess':
      if (s.stage !== 'held') return s;
      return {
        ...s, stage: 'accepted', counts: moved(s.counts, 'quar', 'proc', BATCH_SIZE),
        wash: { progress: 0, running: false, failSim: false, outcome: null }, events: withEvent(s, 'reprocess'),
      };
    case 'putAway':
      if (s.stage !== 'released') return s;
      return { ...s, stage: 'stored', events: withEvent(s, 'stored'), toast: toast(s, 'On the clean shelf.') };
    case 'deploy':
      if (s.deployed) return s;
      return {
        ...s, deployed: true, counts: moved(s.counts, 'emer', 'clean', 400),
        exceptions: withException(s.exceptions, { id: 'deploy', what: '400 sent from reserve', resp: 'Tomorrow is covered.', tone: 'emer' }),
        toast: toast(s, 'Tomorrow is covered.'),
      };
    case 'readyReissue':
      if (s.stage !== 'stored') return s;
      return { ...s, stage: 'reissue', events: withEvent(s, 'ready') };
    case 'toPacking':
      return { ...s, stepIdx: 1, stamperTab: 'issue', stamper: { ...s.stamper, input: CONTAINER, result: null } };
    case 'passport': return { ...s, stepIdx: 8 };
    case 'seenExceptions':
      return s.exceptions.some((e) => e.isNew) ? { ...s, exceptions: s.exceptions.map((e) => ({ ...e, isNew: false })) } : s;
    case 'toast': return { ...s, toast: toast(s, a.msg) };
    case 'reset': {
      const fresh = initialState();
      return a.quiet ? fresh : { ...fresh, toast: toast(s, 'Back to the start.') };
    }
  }
}
