/* MealLoop Round 1 proof of concept. All data is simulated and kept in memory. */
(() => {
  'use strict';

  const STEPS = [
    { key: 'register', name: 'Register', sys: 'Stamper', view: 'stamper', tab: 'register' },
    { key: 'issue', name: 'Issue', sys: 'Stamper', view: 'stamper', tab: 'issue' },
    { key: 'deliver', name: 'Deliver', sys: 'Customer app', view: 'customer' },
    { key: 'return', name: 'Return', sys: 'Customer app', view: 'customer' },
    { key: 'inspect', name: 'Inspect', sys: 'Dock', view: 'dock' },
    { key: 'wash', name: 'Wash', sys: 'Processing', view: 'wash' },
    { key: 'release', name: 'Release', sys: 'Quality gate', view: 'wash' },
    { key: 'store', name: 'Store', sys: 'Connect', view: 'connect' },
    { key: 'reissue', name: 'Reissue', sys: 'Hygiene Passport', view: 'passport' },
  ];

  // Where the container sits on the ring for each lifecycle stage.
  const STAGE_NODE = { ready: 7, issued: 1, delivered: 2, returned: 3, accepted: 4, washed: 5, released: 6, stored: 7, reissue: 8, quarantine: 4, retired: 4, held: 6 };
  const STAGE_STATUS = {
    ready: 'clean', issued: 'cust', delivered: 'cust', returned: 'proc', accepted: 'proc', washed: 'proc',
    released: 'clean', stored: 'clean', reissue: 'clean', quarantine: 'quar', held: 'quar', retired: 'ret',
  };
  const STATUS_LABEL = { clean: 'Clean', cust: 'With customer', proc: 'Dirty / processing', quar: 'Quarantine', emer: 'Emergency reserve', ret: 'Retired / lost' };
  const STATUS_LABEL_AR = { clean: 'نظيفة', cust: 'لدى العميل', proc: 'قيد المعالجة', quar: 'في الحجر', emer: 'احتياطي طارئ', ret: 'خارج الخدمة' };
  const OFF_LOOP = ['quarantine', 'retired', 'held'];
  const BASE_COUNTS = { clean: 3200, cust: 3450, proc: 2350, quar: 38, emer: 900, ret: 112 };
  const BATCH_SIZE = 240;

  const T = {
    en: {
      langBtn: 'العربية', brand: 'MealLoop',
      onWay: 'Your meals are on the way', onWayBody: 'Order #{order}. 3 meals packed in MealLoop containers.', received: 'Mark as received',
      arrived: 'Your meals have arrived', arrivedBody: 'Enjoy. Rinse and keep the empty containers.',
      packing: 'Your next delivery is being packed', packingBody: 'You will see it here once it leaves the kitchen.',
      reminder: 'Return your empties at your next delivery, Tuesday.',
      returnTitle: 'Return your empties', returnBody: 'Put the empty containers in the closed return bag. The driver records one handover for the bag.',
      handover: 'Hand over return bag', pending: 'Handover recorded. Points are added once the containers are checked in.',
      credited: 'Return verified', points: 'Points balance', redeem: 'Use points on meals or subscription benefits.',
      boxes: 'Containers in this order', scan: 'Scan a container QR', viewPassport: 'View hygiene passport',
      noReturn: 'Nothing to return yet.',
      passTitle: 'Hygiene Passport', approved: 'Approved for reuse', inUse: 'In use. Latest verified record shown.',
      processing: 'Being processed. Not yet released.', onHold: 'On hold for review. Do not use.', retired: 'Retired from circulation',
      container: 'Container', batch: 'Latest wash batch', process: 'Process', verified: 'Verified', condition: 'Condition and dryness',
      passed: 'Passed', release: 'Release', authorized: 'Authorized', pendingRel: 'Pending', notAuth: 'Not authorized', uses: 'Completed uses',
      history: 'Verified history',
      passFoot: 'Illustrative record. No customer data. Shows the most recent verified processing record. This prototype is not a food-safety certification.',
    },
    ar: {
      langBtn: 'English', brand: 'MealLoop',
      onWay: 'وجباتك في الطريق', onWayBody: 'الطلب ‎#{order}. ثلاث وجبات في عبوات MealLoop.', received: 'تم الاستلام',
      arrived: 'وصلت وجباتك', arrivedBody: 'بالهناء. اشطف العبوات الفارغة واحتفظ بها.',
      packing: 'يجري تجهيز توصيلتك القادمة', packingBody: 'ستظهر هنا بمجرد خروجها من المطبخ.',
      reminder: 'سلّم العبوات الفارغة مع توصيلتك القادمة يوم الثلاثاء.',
      returnTitle: 'أعد العبوات الفارغة', returnBody: 'ضع العبوات الفارغة في كيس الإرجاع المغلق، وسيسجّل السائق تسليم الكيس مرة واحدة.',
      handover: 'سلّم كيس الإرجاع', pending: 'تم تسجيل التسليم. تُضاف النقاط بعد فحص العبوات واستلامها.',
      credited: 'تم التحقق من الإرجاع', points: 'رصيد النقاط', redeem: 'استخدم نقاطك في الوجبات أو مزايا الاشتراك.',
      boxes: 'العبوات في هذا الطلب', scan: 'امسح رمز QR على العبوة', viewPassport: 'اعرض جواز النظافة',
      noReturn: 'لا يوجد ما يُعاد بعد.',
      passTitle: 'جواز النظافة', approved: 'معتمدة لإعادة الاستخدام', inUse: 'قيد الاستخدام. يظهر آخر سجل موثّق.',
      processing: 'قيد المعالجة، ولم يُفرج عنها بعد.', onHold: 'موقوفة للمراجعة. لا تستخدمها.', retired: 'أُخرجت من التداول',
      container: 'العبوة', batch: 'آخر دفعة غسيل', process: 'عملية الغسيل', verified: 'موثّقة', condition: 'الحالة والجفاف',
      passed: 'ناجحة', release: 'الإفراج', authorized: 'مُصرّح به', pendingRel: 'قيد الانتظار', notAuth: 'غير مُصرّح', uses: 'مرات الاستخدام المكتملة',
      history: 'السجل الموثّق',
      passFoot: 'سجل توضيحي دون أي بيانات للعملاء. يعرض آخر سجل معالجة موثّق. هذا النموذج ليس شهادة لسلامة الغذاء.',
    },
  };

  const EVENTS = {
    registered: { en: () => 'Registered with a permanent ID', ar: () => 'سُجّلت بمعرّف دائم', tone: 'past' },
    history: { en: (p) => `${p.n} uses completed, last released after batch ${p.batch}`, ar: (p) => `اكتمل ${p.n} استخدامًا، وآخر إفراج بعد الدفعة ${p.batch}`, tone: 'past' },
    issued: { en: () => 'Issued at the packing line', ar: () => 'صُرفت من خط التعبئة' },
    delivered: { en: () => 'Delivered with a meal', ar: () => 'وصلت مع وجبة' },
    returned: { en: () => 'Returned in a closed carrier', ar: () => 'أُعيدت في كيس إرجاع مغلق' },
    accepted: { en: (p) => `Inspected at the Dock: accepted (cycle ${p.cycle})`, ar: (p) => `فُحصت في محطة الاستلام وقُبلت (الدورة ${p.cycle})` },
    quarantined: { en: () => 'Held in quarantine at the Dock', ar: () => 'أوقفت في الحجر للمراجعة', tone: 'bad' },
    retired: { en: () => 'Retired from circulation', ar: () => 'أُخرجت من التداول', tone: 'bad' },
    reinspect: { en: () => 'Decision reopened for re-inspection', ar: () => 'أُعيد فتح الفحص', tone: 'warn' },
    washed: { en: (p) => `Washed and sanitized in batch ${p.batch}`, ar: (p) => `غُسلت وعُقّمت ضمن الدفعة ${p.batch}` },
    released: { en: () => 'Passed release checks. Released.', ar: () => 'اجتازت فحوص الإفراج' },
    held: { en: (p) => `Batch ${p.batch} held after a failed check`, ar: (p) => `أوقفت الدفعة ${p.batch} بعد فحص غير ناجح`, tone: 'bad' },
    reprocess: { en: () => 'Sent back for reprocessing', ar: () => 'أُعيدت لإعادة المعالجة', tone: 'warn' },
    stored: { en: () => 'Stored in clean stock', ar: () => 'خُزّنت في المخزون النظيف' },
    ready: { en: () => 'Ready for reissue', ar: () => 'جاهزة لإعادة الصرف' },
  };
  // Minutes after the loop start (Sat 06:42) at which each event happens.
  const EVENT_OFFSET = { issued: 0, delivered: 333, returned: 4668, accepted: 5003, quarantined: 5003, retired: 5003, reinspect: 5010, washed: 5078, released: 5128, held: 5128, reprocess: 5140, stored: 5158, ready: 5688 };

  const WEEK = { days: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], issued: [2980, 3040, 3110, 3020, 3150, 2890, 2760], returned: [2810, 2930, 2990, 2950, 3010, 2900, 2700] };

  const fresh = () => ({
    stepIdx: 0, stamperTab: 'register', lang: 'en',
    loop: 0,
    c: {
      stage: 'ready', uses: 46, lastBatch: 'WB-0291', pointsCredited: false,
      events: [
        { type: 'registered', at: new Date(2026, 2, 2, 9, 15), p: {} },
        { type: 'history', at: new Date(2026, 11, 4, 20, 10), p: { n: 46, batch: 'WB-0291' } },
      ],
    },
    counts: { ...BASE_COUNTS },
    points: 420, pointsFlash: false,
    stamper: { input: 'ML-000482', scanning: false, result: null, registered: [] },
    dock: { rimChecked: false, decision: null },
    wash: { progress: 0, running: false, failSim: false, outcome: null },
    deployed: false,
    impact: 18240, impactShown: false,
    exceptions: [
      { id: 'x1', what: 'Unreadable ID at the Dock: ML-001207', resp: 'Held in quarantine. Recovering its identity; it will not get a new ID.', tone: 'quar' },
      { id: 'x2', what: 'Route 7: 14 containers overdue more than 7 days', resp: 'Reminder added to the next delivery. Left out of the clean forecast.', tone: 'proc' },
      { id: 'x3', what: 'WB-0317: one rack failed the dryness recheck', resp: 'Rack held and rewash scheduled. Not counted as available.', tone: 'quar' },
    ],
  });

  let S = fresh();
  let lastView = null;
  let ringAngle = STAGE_NODE.ready * 40;
  let ringNode = STAGE_NODE.ready;
  let renderedEvents = 0;

  const $ = (s, r = document) => r.querySelector(s);
  const main = $('#main');
  const nf = new Intl.NumberFormat('en-US');
  const n = (x) => nf.format(x);
  const batchId = () => `WB-${String(318 + S.loop).padStart(4, '0')}`;
  const orderId = () => `D-${10391 + S.loop * 67}`;
  const status = () => STAGE_STATUS[S.c.stage];
  const chip = (st, ar) => `<span class="chip chip-${st}">${ar ? STATUS_LABEL_AR[st] : STATUS_LABEL[st]}</span>`;
  const t = (k) => T[S.lang][k];
  const fmtDate = (d, lang = 'en') => new Intl.DateTimeFormat(lang === 'ar' ? 'ar-QA-u-nu-latn' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(d);
  const tick = '<svg class="tick" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="currentColor" opacity=".15"/><path d="m6 10.5 2.6 2.5L14 7.5" fill="none" stroke="currentColor" stroke-width="2.2"/></svg>';
  const qrIco = '<svg class="qr-ico" viewBox="0 0 22 22" aria-hidden="true"><path fill="#15241F" d="M2 2h7v7H2zm2 2v3h3V4zm9-2h7v7h-7zm2 2v3h3V4zM2 13h7v7H2zm2 2v3h3v-3zm9-2h2v2h-2zm2 2h2v2h-2zm2-2h3v2h-3zm-4 4h2v3h-2zm4 0h3v3h-3z"/></svg>';

  /* ---------- state changes ---------- */
  function addEvent(type, p = {}) {
    const base = new Date(2026, 11, 5, 6, 42).getTime() + S.loop * 4 * 1440 * 60000;
    S.c.events.push({ type, p, at: new Date(base + (EVENT_OFFSET[type] || 0) * 60000) });
  }
  function move(from, to, k) { S.counts[from] -= k; S.counts[to] += k; }
  function addException(id, what, resp, tone = 'quar') {
    if (S.exceptions.some((e) => e.id === id)) return;
    S.exceptions.unshift({ id, what, resp, tone, isNew: true });
  }
  function toast(msg) {
    const el = $('#toast');
    el.textContent = msg; el.classList.add('show');
    clearTimeout(toast.h); toast.h = setTimeout(() => el.classList.remove('show'), 2600);
  }

  const A = {
    go(i) { S.stepIdx = Math.max(0, Math.min(8, +i)); if (STEPS[S.stepIdx].tab) S.stamperTab = STEPS[S.stepIdx].tab; },
    tab(v) { S.stamperTab = v; S.stepIdx = v === 'register' ? 0 : 1; },
    lang() { S.lang = S.lang === 'en' ? 'ar' : 'en'; },
    registerNew() {
      const id = `ML-${String(12048 + S.stamper.registered.length).padStart(6, '0')}`;
      S.stamper.registered.unshift(id); S.counts.proc += 1;
      toast(`${id} registered. It goes to washing before first use.`);
    },
    scan(id) {
      const st = S.stamper;
      st.input = (id || ($('#scanId') && $('#scanId').value) || '').trim().toUpperCase();
      st.scanning = true; st.result = null; render();
      setTimeout(() => { st.scanning = false; st.result = evaluateScan(st.input); render(); }, 850);
    },
    issue() {
      if (!S.stamper.result || S.stamper.result.kind !== 'ok') return;
      if (S.c.stage === 'reissue' || S.c.stage === 'stored') { S.loop += 1; resetCycle(); }
      S.c.stage = 'issued'; move('clean', 'cust', 1); S.impact += 1;
      addEvent('issued');
      S.stamper.result = { ...S.stamper.result, issued: true };
      toast(`ML-000482 issued to order #${orderId()}`);
    },
    received() { if (S.c.stage !== 'issued') return; S.c.stage = 'delivered'; addEvent('delivered'); },
    handover() {
      if (S.c.stage !== 'delivered') return;
      S.c.stage = 'returned'; S.c.uses += 1; move('cust', 'proc', 1); addEvent('returned');
      toast('Handover recorded. Points are pending check-in at the Dock.');
    },
    rim(v) { S.dock.rimChecked = v === undefined ? !S.dock.rimChecked : !!v; },
    decide(d) {
      if (S.c.stage !== 'returned') return;
      if (d === 'accept' && !S.dock.rimChecked) { toast('Confirm the rim check first, or choose Quarantine.'); return; }
      S.dock.decision = d;
      if (d === 'accept') { S.c.stage = 'accepted'; addEvent('accepted', { cycle: S.c.uses }); }
      if (d === 'quarantine') { S.c.stage = 'quarantine'; move('proc', 'quar', 1); addEvent('quarantined'); addException('dock482', 'ML-000482 held at the Dock: rim defect', 'Quarantined for review. Reprocess or retire after assessment.'); }
      if (d === 'retire') { S.c.stage = 'retired'; move('proc', 'ret', 1); addEvent('retired'); addException('ret482', `ML-000482 retired after ${S.c.uses} uses`, 'Reason and use count recorded. Routed to material recovery.', 'ret'); }
      if (!S.c.pointsCredited) { S.c.pointsCredited = true; S.points += 30; S.pointsFlash = true; }
      toast(d === 'accept' ? 'Accepted for washing. +30 points credited for the verified return.' : `Decision recorded: ${d}. Return still verified, +30 points credited.`);
    },
    reinspect() {
      const d = S.dock.decision; if (!d) return;
      if (S.c.stage === 'quarantine') move('quar', 'proc', 1);
      if (S.c.stage === 'retired') move('ret', 'proc', 1);
      S.c.stage = 'returned'; S.dock.decision = null; S.dock.rimChecked = false; addEvent('reinspect');
    },
    runWash() {
      if (S.c.stage !== 'accepted' || S.wash.running) return;
      S.wash.running = true; S.wash.progress = 0; render();
      const stepper = setInterval(() => {
        S.wash.progress += 1;
        if (S.wash.progress >= 5) { clearInterval(stepper); S.wash.running = false; S.c.stage = 'washed'; addEvent('washed', { batch: batchId() }); toast(`Batch ${batchId()} complete. Parameters recorded.`); }
        render();
      }, 380);
    },
    failSim(v) { S.wash.failSim = v === undefined ? !S.wash.failSim : !!v; },
    release() {
      if (S.c.stage !== 'washed' || S.wash.failSim) return;
      S.c.stage = 'released'; S.c.lastBatch = batchId(); S.wash.outcome = 'released';
      move('proc', 'clean', BATCH_SIZE); addEvent('released');
      toast(`${BATCH_SIZE} containers released to clean stock. Passports updated.`);
    },
    hold() {
      if (S.c.stage !== 'washed') return;
      S.c.stage = 'held'; S.wash.outcome = 'held'; move('proc', 'quar', BATCH_SIZE); addEvent('held', { batch: batchId() });
      addException('held' + S.loop, `${batchId()} held: dryness check failed`, `${BATCH_SIZE} containers quarantined. Investigate, reprocess or retire. No release.`);
      toast('Batch held. Nothing from it is released.');
    },
    reprocess() {
      if (S.c.stage !== 'held') return;
      move('quar', 'proc', BATCH_SIZE); S.c.stage = 'accepted';
      S.wash = { progress: 0, running: false, failSim: false, outcome: null }; addEvent('reprocess');
    },
    putAway() { if (S.c.stage !== 'released') return; S.c.stage = 'stored'; addEvent('stored'); toast('ML-000482 put away in clean stock, rack C-14.'); },
    deploy() {
      if (S.deployed) return;
      S.deployed = true; move('emer', 'clean', 400);
      addException('deploy', '400 containers deployed from emergency reserve', 'Covers tomorrow\'s shortfall. Reserve left: 500.', 'emer');
      toast('400 deployed from reserve. Shortfall covered.');
    },
    readyReissue() { if (S.c.stage !== 'stored') return; S.c.stage = 'reissue'; addEvent('ready'); },
    toPacking() { S.stamper.result = null; S.stamper.input = 'ML-000482'; A.go(1); },
    passport() { S.stepIdx = 8; },
    reset() { stopDemo(); S = fresh(); lastView = null; renderedEvents = 0; $('#timeline').innerHTML = ''; toast('Demo reset to the start of the loop.'); },
  };

  function resetCycle() {
    S.dock = { rimChecked: false, decision: null };
    S.wash = { progress: 0, running: false, failSim: false, outcome: null };
    S.c.pointsCredited = false;
  }

  function evaluateScan(id) {
    const stg = S.c.stage;
    if (!/^ML-\d{6}$/.test(id)) return { kind: 'stop', id, title: 'Unreadable or invalid ID', body: 'The code does not match the MealLoop ID format. Stop and divert to the hold bin. Do not apply a new label to a returned container.' };
    if (id === 'ML-000482') {
      if (['ready', 'stored', 'reissue'].includes(stg)) return { kind: 'ok', id };
      if (['issued', 'delivered'].includes(stg)) { addException('dup482', 'Duplicate scan: ML-000482', 'Already issued to an order. Stopped at the packing line.'); return { kind: 'stop', id, title: 'Duplicate: already issued', body: 'ML-000482 is already with a customer on an open order. Stop and divert. Investigate before it moves on.' }; }
      return { kind: 'stop', id, title: 'Not released for use', body: `ML-000482 is currently "${STATUS_LABEL[status()]}". Only released, clean stock can be issued. Stop and divert.` };
    }
    if (id === 'ML-000955') { addException('dup955', 'Duplicate scan: ML-000955', 'Already with a customer on order #D-10377. Stopped and diverted.'); return { kind: 'stop', id, title: 'Duplicate: already issued', body: 'ML-000955 is recorded as with a customer on order #D-10377. Stop and divert. Never reset the history of a returned container.' }; }
    if (S.stamper.registered.includes(id)) return { kind: 'stop', id, title: 'Not yet authorized', body: `${id} is newly registered and must be washed and released before first use.` };
    addException('unk' + id, `Unknown ID at the Stamper: ${id}`, 'No record found. Stopped and diverted for investigation.');
    return { kind: 'stop', id, title: 'Unknown ID', body: `${id} has no record in MealLoop Connect. Stop the item and divert it for investigation.` };
  }

  /* ---------- ring navigator ---------- */
  function buildRing() {
    const R = 92, C = 115;
    let nodes = '';
    STEPS.forEach((s, i) => {
      const a = (-90 + i * 40) * Math.PI / 180;
      nodes += `<g class="ring-node" data-act="go" data-v="${i}" role="button" tabindex="0" aria-label="Step ${i + 1}: ${s.name}"><circle cx="${C + R * Math.cos(a)}" cy="${C + R * Math.sin(a)}" r="13"/><text x="${C + R * Math.cos(a)}" y="${C + R * Math.sin(a)}">${i + 1}</text></g>`;
    });
    $('#ringWrap').innerHTML = `
      <svg class="ring" viewBox="0 0 230 230" role="group" aria-label="Loop navigator">
        <circle class="ring-track" cx="${C}" cy="${C}" r="${R}"/>
        <circle class="ring-done" id="ringDone" cx="${C}" cy="${C}" r="${R}" transform="rotate(-90 ${C} ${C})" stroke-dasharray="${2 * Math.PI * R}" stroke-dashoffset="${2 * Math.PI * R}"/>
        ${nodes}
        <g class="ring-marker" id="ringMarker" style="transform-origin:${C}px ${C}px">
          <g id="ringBox"><rect class="box" x="${C - 13}" y="${C - R - 30}" width="26" height="15" rx="3" fill="#A9D6C3" stroke="#fff" stroke-width="1.5"/><rect x="${C + 3}" y="${C - R - 27}" width="7" height="7" fill="#123A31"/></g>
        </g>
        <text class="ring-center-id" x="${C}" y="${C - 6}">ML-000482</text>
        <text class="ring-center-status" id="ringStatus" x="${C}" y="${C + 13}"></text>
        <text class="ring-center-sub" id="ringUses" x="${C}" y="${C + 30}"></text>
      </svg>`;
    $('#steps').innerHTML = STEPS.map((s, i) => `<li><button class="step-btn" type="button" data-act="go" data-v="${i}"><span class="n">${i + 1}</span><span class="t">${s.name}<span class="s">${s.sys}</span></span><span class="here" title="ML-000482 is here"></span></button></li>`).join('');
  }

  function updateRing() {
    const node = STAGE_NODE[S.c.stage];
    if (node !== ringNode) { ringAngle += (((node - ringNode) % 9) + 9) % 9 * 40; ringNode = node; }
    const off = OFF_LOOP.includes(S.c.stage);
    $('#ringMarker').style.transform = `rotate(${ringAngle}deg)`;
    $('#ringBox').style.transform = off ? 'translateY(44px)' : '';
    $('#ringBox').querySelector('.box').setAttribute('fill', off ? '#E7A397' : '#A9D6C3');
    const R = 92, circ = 2 * Math.PI * R;
    $('#ringDone').setAttribute('stroke-dashoffset', String(circ * (1 - (node / 8))));
    const st = status();
    const colors = { clean: '#A9D6C3', cust: '#A9C6DE', proc: '#F0C98A', quar: '#F0A496', ret: '#C3CCC8' };
    const rs = $('#ringStatus'); rs.textContent = STATUS_LABEL[st]; rs.setAttribute('fill', colors[st]);
    $('#ringUses').textContent = `${S.c.uses} uses completed`;
    document.querySelectorAll('.ring-node').forEach((g, i) => g.classList.toggle('is-view', i === S.stepIdx));
    document.querySelectorAll('.step-btn').forEach((b, i) => {
      b.classList.toggle('is-view', i === S.stepIdx);
      b.classList.toggle('is-here', i === node && !off);
      if (i === S.stepIdx) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
    const cur = document.querySelector('.step-btn.is-view');
    if (cur && window.matchMedia('(max-width: 760px)').matches) cur.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  }

  /* ---------- side timeline ---------- */
  function renderSide() {
    const loc = { ready: 'Clean store, Dieture kitchen (example)', issued: 'Out for delivery', delivered: 'With customer', returned: 'Return carrier, Route 7', accepted: 'Dock, awaiting wash', washed: `Wash line, batch ${batchId()}`, released: 'Clean dispatch area', stored: 'Clean store, rack C-14', reissue: 'Clean store, rack C-14', quarantine: 'Quarantine cage', held: 'Quarantine cage', retired: 'Material recovery' }[S.c.stage];
    $('#sideStatus').innerHTML = `<div class="side-meta">${chip(status())}<span>${S.c.uses} uses</span></div><p class="small muted" style="margin-top:6px">${loc}</p>`;
    const tl = $('#timeline');
    const evs = S.c.events;
    for (let i = renderedEvents; i < evs.length; i++) {
      const e = evs[i], def = EVENTS[e.type];
      const li = document.createElement('li');
      li.className = `tl ${def.tone || ''} ${renderedEvents > 0 ? 'new' : ''}`;
      li.innerHTML = `<div class="what">${def.en(e.p)}</div><div class="when">${fmtDate(e.at)}</div>`;
      tl.appendChild(li);
      if (renderedEvents > 0 && window.matchMedia('(min-width: 1241px)').matches) li.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
    renderedEvents = evs.length;
  }

  /* ---------- screens ---------- */
  const head = (sys, title, lede) => `<div class="screen-head"><p class="screen-system">${sys}</p><h1 class="screen-title">${title}</h1>${lede ? `<p class="screen-lede">${lede}</p>` : ''}</div>`;
  const waiting = (msg, btnLabel, act, v = '') => `<div class="waiting"><span>${msg}</span>${btnLabel ? `<button class="btn btn-line btn-small" type="button" data-act="${act}" data-v="${v}">${btnLabel}</button>` : ''}</div>`;
  function whereIs() {
    const m = { ready: [1, 'Go to the packing line'], issued: [2, 'Go to delivery'], delivered: [3, 'Go to return'], returned: [4, 'Go to the Dock'], accepted: [5, 'Go to washing'], washed: [6, 'Go to release'], released: [7, 'Go to storage'], stored: [8, 'Go to reissue'], reissue: [1, 'Go to the packing line'], quarantine: [4, 'Go to the Dock'], retired: [4, 'Go to the Dock'], held: [6, 'Go to the release gate'] }[S.c.stage];
    return { step: m[0], label: m[1] };
  }
  const notHere = (msg) => { const w = whereIs(); return waiting(`${msg} ML-000482 is currently: ${STATUS_LABEL[status()].toLowerCase()}.`, w.label, 'go', w.step); };

  function stamperVisual() {
    const st = S.stamper;
    const boxX = st.scanning || st.result ? 0 : -150;
    return `<div class="line-visual ${st.scanning ? 'scanning' : ''}"><svg viewBox="0 0 600 190" aria-label="Packing line with scanner">
      <rect x="20" y="138" width="560" height="16" rx="3" fill="#2A3D37"/>
      ${Array.from({ length: 14 }, (_, i) => `<line x1="${40 + i * 40}" y1="132" x2="${30 + i * 40}" y2="138" stroke="#9DB0A8" stroke-width="3"/>`).join('')}
      <rect x="18" y="126" width="564" height="8" rx="2" fill="#B9C8C1"/>
      <rect x="236" y="20" width="10" height="110" fill="#6E8A80"/><rect x="236" y="20" width="110" height="10" fill="#6E8A80"/>
      <rect x="300" y="28" width="44" height="22" rx="4" fill="#263832"/><circle cx="322" cy="50" r="4" fill="#7FD3E8"/>
      <polygon class="beam" points="322,52 282,124 362,124" fill="#7FD3E8"/>
      <g class="belt-box" style="transform:translateX(${boxX}px)">
        <path d="M268 84h108l-10 42h-88z" fill="#A9D6C3" stroke="#1F7A55" stroke-width="2"/><path d="M262 76h120v10H262z" fill="#D6EEE3" stroke="#1F7A55" stroke-width="2"/>
        <rect x="338" y="94" width="18" height="18" fill="#fff"/><path fill="#15241F" d="M340 96h5v5h-5zm9 0h5v5h-5zm-9 9h5v5h-5zm8 0h3v3h-3zm3 3h3v3h-3z"/>
      </g>
      <path d="M430 84h108l-10 42h-88z" fill="#C8DED4" stroke="#7DA394" stroke-width="2" opacity=".7"/><path d="M424 76h120v10H424z" fill="#E4F0EA" stroke="#7DA394" stroke-width="2" opacity=".7"/>
      <rect x="470" y="22" width="96" height="40" rx="6" fill="${st.result ? (st.result.kind === 'ok' ? '#1F7A55' : '#A63D2F') : '#263832'}"/>
      <text x="518" y="47" fill="#fff" font-size="13" font-weight="700" text-anchor="middle">${st.scanning ? 'Reading…' : st.result ? (st.result.kind === 'ok' ? (st.result.issued ? 'Issued' : 'ID verified') : 'Stop') : 'Ready'}</text>
    </svg></div>`;
  }

  function screenStamper() {
    const st = S.stamper, r = st.result;
    const tabs = `<div class="tabs" role="tablist"><button class="tab" role="tab" aria-selected="${S.stamperTab === 'register'}" data-act="tab" data-v="register">Register new stock</button><button class="tab" role="tab" aria-selected="${S.stamperTab === 'issue'}" data-act="tab" data-v="issue">Scan and issue</button></div>`;
    if (S.stamperTab === 'register') {
      return head('MealLoop Stamper, packing line', 'Every container gets one permanent ID', 'New stock is registered once. The code points to a database record and holds no customer information. A returned container never gets a new identity.') + tabs + `
      <div class="grid-2">
        <div class="panel"><h3>Registry record: ML-000482</h3>
          <dl class="kv"><dt>Registered</dt><dd>2 Mar 2026</dd><dt>Owner</dt><dd>Food company (example)</dd><dt>Model</dt><dd>750 ml rectangular, with lid</dd><dt>Material</dt><dd>PP, food-contact grade</dd><dt>Manufacturing batch</dt><dd>MB-2602-07</dd><dt>Service limit</dt><dd>Per supplier spec, to be validated</dd><dt>Status</dt><dd>${chip(status())}</dd></dl>
          <p class="note">Code sits outside food-contact surfaces. Readability after repeated washing is a validation priority.</p>
        </div>
        <div class="panel"><h3>Register verified new stock</h3>
          <p class="muted small">Apply and verify a durable label. New stock goes to washing and release before its first use.</p>
          <div class="row-actions"><button class="btn btn-primary" type="button" data-act="registerNew">Register next new container</button></div>
          ${st.registered.length ? `<ul class="exc" style="margin-top:14px">${st.registered.slice(0, 4).map((id) => `<li><span class="chip chip-proc">Awaiting first wash</span><span class="what">${id}</span></li>`).join('')}</ul>` : '<p class="note">No new stock registered in this session yet.</p>'}
          <div class="row-actions"><button class="btn btn-line" type="button" data-act="go" data-v="1">Continue to scan and issue</button></div>
        </div>
      </div>`;
    }
    let res = '';
    if (r && r.kind === 'ok') {
      res = `<div class="result result-ok"><div class="result-title">${tick} Valid ID. Clean and released.</div>
        <dl class="kv"><dt>Container</dt><dd>ML-000482</dd><dt>Status</dt><dd>${chip(status())}</dd><dt>Last release</dt><dd>${S.c.lastBatch}</dd><dt>Completed uses</dt><dd>${S.c.uses}</dd><dt>Link to order</dt><dd>#${orderId()}</dd></dl>
        ${r.issued ? `<div class="result-issued">${tick} Issued to order #${orderId()}. Bag released to dispatch.</div><div class="row-actions"><button class="btn btn-line" type="button" data-act="go" data-v="2">Follow it to the customer</button></div>` : `<div class="row-actions"><button class="btn btn-primary" type="button" data-act="issue">Issue to order #${orderId()}</button></div>`}</div>`;
    } else if (r) {
      res = `<div class="result result-stop"><div class="result-title"><svg class="tick" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="currentColor"/><rect x="6" y="9" width="8" height="2.4" fill="#fff"/></svg> Stop and divert. ${r.title}</div><p style="margin-top:6px">${r.body}</p><p class="note">Added to the exceptions list in Connect.</p>
        <div class="row-actions"><button class="btn btn-line" type="button" data-act="scan" data-v="ML-000482">Scan ML-000482 instead</button><button class="btn btn-line" type="button" data-act="go" data-v="7">See exceptions</button></div></div>`;
    }
    return head('MealLoop Stamper, packing line', 'Scan, verify, issue', 'At final bagging the Stamper reads the ID, checks the container is released clean stock, and links it to the meal order. Anything else stops the line.') + tabs + `
      <div class="panel">${stamperVisual()}
        <form class="scan-input" data-form="scan"><label class="sr" for="scanId" style="position:absolute;left:-999px">Container ID</label><input id="scanId" value="${st.input}" autocomplete="off" spellcheck="false" aria-label="Container ID"><button class="btn btn-primary" type="submit" ${st.scanning ? 'disabled' : ''}>Scan</button></form>
        <div class="row-actions"><button class="btn btn-line btn-small" type="button" data-act="scan" data-v="ML-000482">Scan ML-000482</button><button class="btn btn-line btn-small" type="button" data-act="scan" data-v="ML-084213">Try an unknown ID</button><button class="btn btn-line btn-small" type="button" data-act="scan" data-v="ML-000955">Try a duplicate</button></div>
        ${res}
      </div>`;
  }

  function phone(inner) {
    return `<div class="phone"><div class="phone-screen" dir="${S.lang === 'ar' ? 'rtl' : 'ltr'}" lang="${S.lang}"><div class="phone-bar" dir="ltr"><span>9:41</span><span>5G</span></div>${inner}</div></div>`;
  }
  function screenCustomer() {
    const stg = S.c.stage, ar = S.lang === 'ar';
    const isReturnStep = S.stepIdx === 3;
    let meal;
    if (stg === 'ready' || stg === 'stored' || stg === 'reissue') meal = `<div class="card"><h4>${t('packing')}</h4><p class="muted small">${t('packingBody')}</p></div>`;
    else if (stg === 'issued') meal = `<div class="card"><h4>${t('onWay')}</h4><p class="muted small">${t('onWayBody').replace('{order}', orderId())}</p><div class="row-actions"><button class="btn btn-primary" type="button" data-act="received">${t('received')}</button></div></div>`;
    else meal = `<div class="card"><h4>${t('arrived')}</h4><p class="muted small">${t('arrivedBody')}</p><p class="small" style="margin-top:8px;font-weight:600">${t('reminder')}</p></div>`;
    let ret;
    if (stg === 'delivered') ret = `<div class="card"><h4>${t('returnTitle')}</h4><p class="muted small">${t('returnBody')}</p><div class="row-actions"><button class="btn btn-primary" type="button" data-act="handover">${t('handover')}</button></div></div>`;
    else if (stg === 'returned') ret = `<div class="card"><h4>${t('returnTitle')}</h4><p class="small">${t('pending')}</p></div>`;
    else if (S.c.pointsCredited) ret = `<div class="card"><h4>${t('credited')} <span class="points-plus">+30</span></h4><p class="muted small">${t('redeem')}</p></div>`;
    else ret = `<div class="card"><h4>${t('returnTitle')}</h4><p class="muted small">${t('noReturn')}</p></div>`;
    const pts = `<div class="card points"><div><div class="small" style="color:#A8C4B8">${t('points')}</div><div class="points-n">${S.points}${S.pointsFlash ? ' <span class="points-plus small">+30</span>' : ''}</div></div><svg width="44" height="44" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="11" fill="none" stroke="#A9D6C3" stroke-width="3" stroke-dasharray="58 11.1" transform="rotate(-60 16 16)"/></svg></div>`;
    const boxes = `<div class="card"><h4 style="font-size:15px">${t('boxes')}</h4><div class="box-list">
      <button class="box-row" type="button" data-act="passport"><span style="display:flex;gap:8px;align-items:center">${qrIco}<b dir="ltr">ML-000482</b></span><span class="muted small">${t('viewPassport')}</span></button>
      <div class="box-row" style="cursor:default">${qrIco}<b dir="ltr" style="flex:1">ML-000517</b></div><div class="box-row" style="cursor:default">${qrIco}<b dir="ltr" style="flex:1">ML-000533</b></div></div>
      <div class="row-actions"><button class="btn btn-line btn-small" type="button" data-act="passport">${qrIco} ${t('scan')}</button></div></div>`;
    const inner = `<div class="phone-app"><div class="app-head"><span class="app-brand">${t('brand')}</span><button class="lang" type="button" data-act="lang">${t('langBtn')}</button></div>${isReturnStep ? ret + pts + meal : meal + ret + pts}${boxes}</div>`;
    const explain = isReturnStep
      ? `<h3>Returns ride on the next delivery</h3><ol><li>The customer empties and rinses the containers and puts them in a closed return bag.</li><li>The driver records one carrier handover. Nobody inspects boxes at the door.</li><li>Fresh meals and closed returns stay physically separated in the vehicle.</li><li>At the Dock, MealLoop reconciles the IDs and credits +30 points once per valid return cycle.</li></ol>`
      : `<h3>The customer keeps their usual app</h3><ol><li>Meals arrive as usual through the food company's own delivery.</li><li>The order screen reminds them to return empties at the next delivery.</li><li>Scanning a container's QR opens its public Hygiene Passport.</li><li>Points for verified returns can go toward meals or subscription benefits.</li></ol>`;
    const step = isReturnStep ? (stg === 'delivered' ? '<div class="row-actions"><button class="btn btn-primary" type="button" data-act="handover">Hand over return bag</button></div>' : stg === 'returned' ? '<div class="row-actions"><button class="btn btn-line" type="button" data-act="go" data-v="4">Follow it to the Dock</button></div>' : '')
      : (stg === 'issued' ? '<div class="row-actions"><button class="btn btn-primary" type="button" data-act="received">Deliver the meal</button></div>' : stg === 'delivered' ? '<div class="row-actions"><button class="btn btn-line" type="button" data-act="go" data-v="3">Next: return the empties</button></div>' : '');
    const gate = (['ready', 'stored', 'reissue'].includes(stg)) ? `<div style="margin-top:14px">${notHere('No delivery yet.')}</div>` : '';
    return head('Customer view', isReturnStep ? 'Return empties, earn points' : 'The meal arrives as usual', isReturnStep ? 'No new delivery network. The next scheduled delivery is the return channel.' : 'The customer sees their order, a return reminder and their points. Arabic and English.') + `
      <div class="cust-layout">${phone(inner)}<div class="panel cust-explain">${explain}${step}${gate}</div></div>`;
  }

  function camera() {
    return `<div class="camera"><span class="cam-label">Dock camera, fixed lighting</span><svg viewBox="0 0 520 330" aria-label="Camera view of the returned container with a highlighted rim area">
      <defs><pattern id="g" width="26" height="26" patternUnits="userSpaceOnUse"><path d="M26 0H0v26" fill="none" stroke="#1E332D" stroke-width="1"/></pattern></defs>
      <rect width="520" height="330" fill="url(#g)"/>
      <rect x="70" y="252" width="380" height="16" rx="3" fill="#2C423B"/>
      <path d="M120 112h280l-22 140H142z" fill="#8FC5AF" stroke="#CFEADF" stroke-width="2"/>
      <path d="M108 96h304v18H108z" fill="#B7DECD" stroke="#E4F4EC" stroke-width="2"/>
      <path d="M150 128h220" stroke="#A9D6C3" stroke-width="2" opacity=".6"/>
      <rect x="318" y="160" width="40" height="40" fill="#fff"/><path fill="#15241F" d="M322 164h11v11h-11zm19 0h11v11h-11zm-19 19h11v11h-11zm17 0h6v6h-6zm6 6h6v6h-6zm-6 6h6v5h-6z"/>
      <path d="M196 98l8 8-5 6 9 7" fill="none" stroke="#B4483A" stroke-width="3"/>
      <rect class="defect-box" x="170" y="84" width="64" height="40" fill="none" stroke="#FF7A66" stroke-width="2.5" stroke-dasharray="6 4"/>
      <rect x="170" y="56" width="168" height="24" rx="4" fill="#FF7A66"/><text x="180" y="73" fill="#2A0D08" font-size="13" font-weight="700">Rim: possible defect</text>
      <rect x="312" y="154" width="52" height="52" fill="none" stroke="#7FD3E8" stroke-width="2"/><text x="312" y="224" fill="#7FD3E8" font-size="12" font-weight="600">ID read</text>
    </svg></div>`;
  }
  function screenDock() {
    const stg = S.c.stage, d = S.dock;
    const has = ['returned', 'accepted', 'quarantine', 'retired'].includes(stg) || (d.decision && ['washed', 'held'].includes(stg));
    const lede = 'Returned containers are identified and checked before they enter washing. Clear defects are caught here; uncertain results go to a person.';
    if (!has) return head('MealLoop Dock, inspection', 'Check every return before it is washed', lede) + `<div class="panel">${['washed', 'released', 'stored', 'reissue', 'held'].includes(stg) ? waiting('ML-000482 has already passed the Dock this cycle.', 'Go to washing', 'go', 5) : notHere('No returned container at the Dock.')}</div>`;
    const bars = Array.from({ length: 24 }, (_, i) => `<span style="height:${40 + ((i * 37) % 55)}%"></span>`).join('') + '<span class="now" style="height:100%"></span>';
    const checks = [['ID readable and matches the record', true], ['Lid present and fits', true], ['Closure intact', true], ['No cracks found', true], ['Wear within limits', true]];
    const decided = d.decision ? `<div class="decided" style="background:var(--c-${d.decision === 'accept' ? 'clean' : d.decision === 'quarantine' ? 'quar' : 'ret'}-bg);color:var(--c-${d.decision === 'accept' ? 'clean' : d.decision === 'quarantine' ? 'quar' : 'ret'})">
        ${d.decision === 'accept' ? 'Accepted. Eligible to enter washing. Inspection is not sanitation: post-wash release is still required.' : d.decision === 'quarantine' ? 'Quarantined. Held for review of the rim; it will be reprocessed or retired.' : 'Retired. Removed from active circulation; reason and use count recorded.'}
        <div style="font-weight:500;margin-top:6px">Return verified: +30 points credited to the customer once for this cycle.</div>
        <div class="row-actions">${d.decision === 'accept' ? '<button class="btn btn-primary" type="button" data-act="go" data-v="5">Send to washing</button>' : ''}${['accepted', 'quarantine', 'retired'].includes(stg) ? '<button class="btn btn-line" type="button" data-act="reinspect">Re-inspect</button>' : ''}</div></div>` : '';
    return head('MealLoop Dock, inspection', 'Check every return before it is washed', lede) + `
      <div class="dock-layout">
        <div class="panel">${camera()}
          <div class="flag"><strong>Possible rim defect. Low confidence.</strong>Referred to the operator. The camera only flags; a person decides.</div>
          <p class="note">Prototype path: phone scan and manual checklist first, fixed camera and fixture next. Sensor-assisted classification only once it is validated.</p>
        </div>
        <div class="panel">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><h3 style="margin:0;font-size:22px;font-stretch:112%">ML-000482</h3>${chip(status())}</div>
          <dl class="kv" style="margin-top:10px"><dt>ID</dt><dd>Valid</dd><dt>Cycle</dt><dd>${S.c.uses}</dd><dt>Last release</dt><dd>${S.c.lastBatch}</dd><dt>Arrived in</dt><dd>Carrier C-118, Route 7</dd></dl>
          <div class="history-mini" aria-label="Use history">${bars}</div><p class="small muted">Use history, with this cycle highlighted</p>
          <h3 style="margin-top:16px">Operator checklist</h3>
          <ul class="check-list">${checks.map(([l]) => `<li>${tick}<span>${l}</span></li>`).join('')}
            <li><label><input type="checkbox" data-act="rim" ${d.rimChecked ? 'checked' : ''} ${d.decision ? 'disabled' : ''}> <span><b>Rim passes the go/no-go gauge</b> (operator check for the flag)</span></label></li></ul>
          ${d.decision ? decided : `<div class="decision">
            <button class="btn btn-accept" type="button" data-act="decide" data-v="accept" ${d.rimChecked ? '' : 'aria-disabled="true"'}>Accept<small>Eligible for washing</small></button>
            <button class="btn btn-quar" type="button" data-act="decide" data-v="quarantine">Quarantine<small>Review defect</small></button>
            <button class="btn btn-ret" type="button" data-act="decide" data-v="retire">Retire<small>Remove from use</small></button></div>
            ${d.rimChecked ? '' : '<p class="note">Accept needs the rim check. If unsure, quarantine.</p>'}`}
        </div>
      </div>`;
  }

  function screenWash() {
    const stg = S.c.stage, w = S.wash, b = batchId();
    const stages = ['Pre-clean', 'Wash and sanitize', 'Rinse', 'Dry', 'Post-wash check'];
    const washedOrLater = ['washed', 'released', 'stored', 'reissue', 'held'].includes(stg);
    const prog = washedOrLater ? 5 : w.progress;
    const params = [
      ['Wash water temperature', '62 °C', '60 to 66 °C'], ['Final rinse temperature', '83 °C', '82 °C or more'], ['Contact time', '75 s', '60 s or more'],
      ['Detergent concentration', '0.30 %', '0.25 to 0.40 %'], ['Forced-air drying', '12 min', '10 min or more'], ['ATP sample, 8 of 240', '8 within limit', 'Indicator only'],
    ];
    const rows = prog >= 5 ? params.map(([k, v, r]) => `<tr><td>${k}</td><td class="v">${v}</td><td class="muted">${r}</td><td class="ok-dot">Within</td></tr>`).join('') : `<tr><td colspan="4" class="muted">Parameters are recorded as the cycle runs.</td></tr>`;
    let washAction;
    if (stg === 'accepted') washAction = `<button class="btn btn-primary" type="button" data-act="runWash" ${w.running ? 'disabled' : ''}>${w.running ? 'Running cycle…' : `Run wash cycle for ${b}`}</button>`;
    else if (washedOrLater) washAction = `<span class="chip chip-clean">Cycle complete</span>`;
    else washAction = '';
    const pre = !(stg === 'accepted' || washedOrLater) ? `<div style="margin-bottom:16px">${['quarantine', 'retired'].includes(stg) ? waiting(`ML-000482 is ${STATUS_LABEL[status()].toLowerCase()} and is not in this batch.`, 'Re-inspect at the Dock', 'go', 4) : notHere('ML-000482 has not reached washing yet.')}</div>` : '';
    const gateRows = [['ID readable, matches batch list', true], ['Condition after washing', true], ['Visible cleanliness', true], ['Dryness at rims and lid recesses', !w.failSim], ['Batch records complete', true]];
    const canGate = stg === 'washed';
    let gateAction = '';
    if (w.outcome === 'released' || ['released', 'stored', 'reissue'].includes(stg)) gateAction = `<p class="result-issued">${tick} ${BATCH_SIZE} containers moved to clean stock. Passports updated.</p><div class="row-actions"><button class="btn btn-primary" type="button" data-act="go" data-v="7">See it in Connect</button><button class="btn btn-line" type="button" data-act="passport">Open the passport</button></div>`;
    else if (stg === 'held') gateAction = `<p style="color:var(--c-quar);font-weight:650;margin-top:12px">Batch on hold. Quarantine, investigate, reprocess or retire. No release.</p><div class="row-actions"><button class="btn btn-primary" type="button" data-act="reprocess">Reprocess the batch</button></div>`;
    else if (canGate) gateAction = `<label class="switch"><input type="checkbox" data-act="failSim" ${w.failSim ? 'checked' : ''}> Simulate a failed dryness check</label>
      <div class="row-actions">${w.failSim ? `<button class="btn btn-quar" type="button" data-act="hold">Hold batch and quarantine</button><button class="btn btn-primary" type="button" disabled>Release blocked</button>` : `<button class="btn btn-primary" type="button" data-act="release">Release batch ${b}</button>`}</div>`;
    else gateAction = '<p class="note">The gate opens once the wash cycle is complete.</p>';
    const stamp = (w.outcome === 'released' || ['released', 'stored', 'reissue'].includes(stg)) ? '<div class="stamp">Released</div>' : stg === 'held' ? '<div class="stamp held">Held</div>' : '';
    const focusRelease = S.stepIdx === 6;
    const washPanel = `<div class="panel" id="washPanel">
          <div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center"><h3 style="margin:0">Batch ${b}</h3>${washAction}</div>
          <dl class="kv" style="margin-top:10px"><dt>Facility</dt><dd>Approved processing partner (example)</dd><dt>Equipment</dt><dd>Rack washer 2</dd><dt>Operator</dt><dd>OP-07</dd><dt>Containers</dt><dd>${BATCH_SIZE}, incl. ML-000482</dd></dl>
          <div class="wash-stages" style="margin-top:14px">${stages.map((s, i) => `<div class="wash-stage ${i < prog ? 'done' : ''}"><div class="bar"><i></i></div>${s}</div>`).join('')}</div>
          <table class="params"><thead><tr><th>Parameter</th><th>Recorded</th><th>Target range</th><th></th></tr></thead><tbody>${rows}</tbody></table>
          <p class="note">Demo values. Target ranges are placeholders until a qualified professional validates the process. ATP indicates cleaning performance only, not pathogen or allergen safety.</p></div>`;
    const gatePanel = `<div class="panel stamp-zone" id="gatePanel">${stamp}<h3>Release gate</h3><p class="muted small">Every check must pass. A failed or uncertain check sends the batch to quarantine; it is never released.</p>
          <div class="gate">${gateRows.map(([l, ok]) => `<div class="gate-row ${ok ? '' : 'fail'}"><span>${l}</span>${!canGate && !washedOrLater ? '<span class="muted">Waiting</span>' : ok ? '<span class="ok-dot">Pass</span>' : '<span class="bad-dot">Fail</span>'}</div>`).join('')}</div>${gateAction}</div>`;
    return head(focusRelease ? 'Quality assurance' : 'Processing partner', focusRelease ? 'Nothing leaves without passing the gate' : 'Wash, sanitize, dry, record', focusRelease ? 'ID, condition, cleanliness, dryness and batch records are verified before release. This is evidence of a verified process, not a guarantee of sterility.' : 'Every accepted container is linked to a recorded wash batch: equipment, operator, time and monitored parameters.') + pre + (focusRelease ? gatePanel + washPanel : washPanel + gatePanel);
  }

  function chart() {
    const W = 560, H = 190, max = 3400, bw = 22;
    let g = '';
    WEEK.days.forEach((d, i) => {
      const x = 40 + i * 74;
      const h1 = (WEEK.issued[i] / max) * 140, h2 = (WEEK.returned[i] / max) * 140;
      g += `<rect x="${x}" y="${160 - h1}" width="${bw}" height="${h1}" rx="3" fill="#123A31"><title>${d}: ${n(WEEK.issued[i])} issued</title></rect>`;
      g += `<rect x="${x + bw + 4}" y="${160 - h2}" width="${bw}" height="${h2}" rx="3" fill="#8CC7AE"><title>${d}: ${n(WEEK.returned[i])} returned</title></rect>`;
      g += `<text x="${x + bw + 2}" y="180" font-size="12" text-anchor="middle" fill="#4A5C55">${d}</text>`;
    });
    [0, 1000, 2000, 3000].forEach((v) => { const y = 160 - (v / max) * 140; g = `<line x1="34" x2="${W}" y1="${y}" y2="${y}" stroke="#E3EAE6"/><text x="28" y="${y + 4}" font-size="11" text-anchor="end" fill="#6B7C75">${v ? v / 1000 + 'k' : '0'}</text>` + g; });
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Containers issued and returned per day this week">${g}</svg>`;
  }
  function screenConnect() {
    const c = S.counts;
    const tile = (k, cls) => { const dlt = c[k] - BASE_COUNTS[k]; return `<div class="stock-tile ${dlt ? 'flash' : ''}"><div class="lab t-${cls}">${STATUS_LABEL[k]}</div><div class="num">${n(c[k])}</div><div class="delta ${dlt > 0 ? 'up' : dlt < 0 ? 'down' : ''}">${dlt ? `${dlt > 0 ? '+' : '−'}${n(Math.abs(dlt))} since demo start` : 'No change yet'}</div></div>`; };
    const short = S.deployed ? 0 : 400;
    const stg = S.c.stage;
    let mine;
    if (stg === 'released') mine = `<p>Released after ${S.c.lastBatch}. Waiting for put-away.</p><div class="row-actions"><button class="btn btn-primary" type="button" data-act="putAway">Confirm put-away to rack C-14</button></div>`;
    else if (stg === 'stored' || stg === 'reissue') mine = `<p>${tick.replace('class="tick"', 'class="tick" style="vertical-align:-4px"')} In clean stock, rack C-14. Counted as available for tomorrow.</p><div class="row-actions"><button class="btn btn-primary" type="button" data-act="go" data-v="8">Next: reissue</button></div>`;
    else { const w = whereIs(); mine = `<p>${chip(status())} Not in clean stock right now.</p><div class="row-actions"><button class="btn btn-line" type="button" data-act="go" data-v="${w.step}">${w.label}</button></div>`; }
    const impact = S.impactShown ? n(S.impact) : '0';
    return head('MealLoop Connect', 'Stock by status, one view', 'Lifecycle events from the Stamper, Dock and wash line roll up here. The forecast counts usable clean stock, not every container in circulation.') + `
      <div class="stock">${tile('clean', 'clean')}${tile('cust', 'cust')}${tile('proc', 'proc')}${tile('emer', 'emer')}${tile('quar', 'quar')}${tile('ret', 'ret')}</div>
      <div class="grid-2" style="margin-top:16px">
        <div class="panel chart"><div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px"><h3>Weekly container circulation</h3><div class="legend"><span><i style="background:#123A31"></i>Issued</span><span><i style="background:#8CC7AE"></i>Returned</span></div></div>${chart()}</div>
        <div class="panel forecast"><h3>Next-day stock check</h3>
          <div class="fc-nums"><div><div class="k">Demand</div><div class="v">3,000</div></div><div><div class="k">Clean forecast</div><div class="v">2,600</div></div><div><div class="k">Shortfall</div><div class="v ${short ? 'short' : ''}">${short}</div></div><div><div class="k">Reserve left</div><div class="v">${S.deployed ? 500 : 900}</div></div></div>
          ${S.deployed ? `<p class="result-issued">${tick} 400 deployed from the emergency reserve. Tomorrow is covered.</p>` : '<div class="row-actions"><button class="btn btn-primary" type="button" data-act="deploy">Deploy 400 from reserve</button></div>'}
          <p class="note">Unverified wash batches are never counted as available.</p></div>
      </div>
      <div class="grid-2" style="margin-top:16px">
        <div class="panel"><h3>Exceptions</h3><ul class="exc">${S.exceptions.map((e) => `<li class="${e.isNew ? 'new' : ''}"><span class="chip chip-${e.tone}" style="padding:3px 6px"></span><span class="what">${e.what}</span><span class="resp">${e.resp}</span></li>`).join('')}</ul></div>
        <div>
          <div class="panel"><h3>ML-000482 put-away</h3>${mine}</div>
          <div class="panel impact"><h3>Single-use sets avoided</h3><div class="big" id="impactNum">${impact}</div><p class="small muted">Estimate from demo data: each reissue of a released container counted as one single-use set not bought. Not a measured result.</p></div>
        </div>
      </div>`;
  }

  function screenPassport() {
    const stg = S.c.stage, L = S.lang, ar = L === 'ar';
    const state = ['released', 'stored', 'reissue', 'ready'].includes(stg) ? 'approved' : ['issued', 'delivered'].includes(stg) ? 'inUse' : ['returned', 'accepted', 'washed'].includes(stg) ? 'processing' : stg === 'retired' ? 'retired' : 'onHold';
    const seal = { approved: ['#1F7A55', '<path d="m8 16.5 5 5L24 10" fill="none" stroke="#fff" stroke-width="3.2"/>'], inUse: ['#2F5F82', '<path d="m8 16.5 5 5L24 10" fill="none" stroke="#fff" stroke-width="3.2"/>'], processing: ['#8E5A0E', '<circle cx="16" cy="16" r="8" fill="none" stroke="#fff" stroke-width="3"/><path d="M16 11v5l3 2" fill="none" stroke="#fff" stroke-width="2.5"/>'], onHold: ['#A63D2F', '<rect x="9" y="14.5" width="14" height="3.2" fill="#fff"/>'], retired: ['#5A6560', '<path d="m10 10 12 12M22 10 10 22" stroke="#fff" stroke-width="3"/>'] }[state];
    const relVal = state === 'approved' || state === 'inUse' ? t('authorized') : state === 'processing' ? t('pendingRel') : t('notAuth');
    const okRows = state === 'approved' || state === 'inUse';
    const evs = S.c.events.filter((e) => e.type !== 'reinspect').slice(-6).reverse();
    const card = `<div class="passport" dir="${ar ? 'rtl' : 'ltr'}" lang="${L}">
      <div class="pass-top"><div><div class="app-brand">MealLoop</div><div class="pass-sub">${t('passTitle')}</div></div><button class="lang" type="button" data-act="lang">${t('langBtn')}</button></div>
      <div class="pass-state"><div class="pass-seal" style="background:${seal[0]}"><svg viewBox="0 0 32 32" aria-hidden="true">${seal[1]}</svg></div><h3 style="color:${seal[0]}">${t(state)}</h3></div>
      <div class="pass-body"><dl class="kv">
        <dt>${t('container')}</dt><dd dir="ltr">ML-000482</dd>
        <dt>${t('batch')}</dt><dd dir="ltr">${S.c.lastBatch}</dd>
        <dt>${t('process')}</dt><dd>${okRows || state === 'processing' ? t('verified') : '—'}</dd>
        <dt>${t('condition')}</dt><dd>${okRows ? t('passed') : '—'}</dd>
        <dt>${t('release')}</dt><dd>${relVal}</dd>
        <dt>${t('uses')}</dt><dd>${S.c.uses}</dd></dl>
        <div class="pass-hist"><h4>${t('history')}</h4><ol class="timeline">${evs.map((e) => `<li class="tl ${EVENTS[e.type].tone || ''}"><div class="what">${EVENTS[e.type][L](e.p)}</div><div class="when">${fmtDate(e.at, L)}</div></li>`).join('')}</ol></div>
        <p class="pass-foot">${t('passFoot')}</p></div></div>`;
    let act;
    if (stg === 'stored') act = `<p>ML-000482 is in clean stock with a verified release. Mark it ready, and it goes back to the packing line for cycle ${S.c.uses + 1}.</p><div class="row-actions"><button class="btn btn-primary" type="button" data-act="readyReissue">Mark ready for reissue</button></div>`;
    else if (stg === 'reissue') act = `<p class="result-issued">${tick} Ready for reissue. One full loop complete.</p><div class="row-actions"><button class="btn btn-primary" type="button" data-act="toPacking">Send back to the packing line</button><button class="btn btn-line" type="button" data-act="reset">Start the demo over</button></div>`;
    else { const w = whereIs(); act = `<p class="muted">Reissue becomes available once ML-000482 is released and stored.</p><div class="row-actions"><button class="btn btn-line" type="button" data-act="go" data-v="${w.step}">${w.label}</button></div>`; }
    return head('Hygiene Passport, public page', 'What a scan of the QR shows', 'Anyone who scans the container, customer or inspector, sees the latest verified wash batch, condition and use count.') + `
      <div class="pass-wrap">${card}<div><div class="panel"><h3>Shown and not shown</h3><dl class="kv" style="grid-template-columns:1fr 1fr"><dt><b style="color:var(--c-clean)">Shown</b></dt><dd style="text-align:start"><b style="color:var(--c-quar)">Never shown</b></dd><dt>Latest verified wash batch</dt><dd style="text-align:start;font-weight:400">Customer names or addresses</dd><dt>Condition and release</dt><dd style="text-align:start;font-weight:400">Order numbers</dd><dt>Completed uses</dt><dd style="text-align:start;font-weight:400">Previous customers</dd></dl><p class="note">If a problem is found after dispatch, Connect traces every affected container and order internally and starts the agreed quarantine and recall procedure.</p></div>
      <div class="panel"><h3>Reissue</h3>${act}</div></div></div>`;
  }

  /* ---------- render ---------- */
  function render() {
    const step = STEPS[S.stepIdx];
    const view = step.view;
    const key = view + ':' + S.stepIdx;
    const html = { stamper: screenStamper, customer: screenCustomer, dock: screenDock, wash: screenWash, connect: screenConnect, passport: screenPassport }[view]();
    const changed = key !== lastView;
    main.innerHTML = `<section class="screen" aria-labelledby="h">${html}</section>`;
    if (!changed) main.firstElementChild.style.animation = 'none';
    const h1 = main.querySelector('h1'); if (h1) h1.id = 'h';
    if (changed) { window.scrollTo({ top: 0, behavior: 'auto' }); main.scrollTop = 0; }
    lastView = key;
    if (view === 'connect' && !S.impactShown) countUp();
    S.pointsFlash = view === 'customer' ? S.pointsFlash : S.pointsFlash;
    S.exceptions.forEach((e) => { if (view === 'connect') e.isNew = false; });
    updateRing(); renderSide();
    $('#prevBtn').disabled = S.stepIdx === 0; $('#nextBtn').disabled = S.stepIdx === 8;
  }
  function countUp() {
    S.impactShown = true;
    const el = $('#impactNum'); const target = S.impact; const t0 = performance.now(); const dur = 900;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { el.textContent = n(target); return; }
    const f = (now) => { const p = Math.min(1, (now - t0) / dur); const e = 1 - Math.pow(1 - p, 3); const node = $('#impactNum'); if (node) node.textContent = n(Math.round(target * e)); if (p < 1) requestAnimationFrame(f); };
    requestAnimationFrame(f);
  }

  /* ---------- events ---------- */
  document.addEventListener('click', (ev) => {
    const el = ev.target.closest('[data-act]');
    if (!el || el.tagName === 'INPUT') return;
    const act = el.dataset.act;
    if (!A[act]) return;
    if (demo.on && ev.isTrusted && !el.closest('.caption')) stopDemo();
    if (act === 'decide' && el.getAttribute('aria-disabled') === 'true') { toast('Confirm the rim check first, or choose Quarantine.'); return; }
    A[act](el.dataset.v);
    if (act !== 'scan' && act !== 'runWash') render();
  });
  document.addEventListener('change', (ev) => {
    const el = ev.target; if (!el.dataset || !el.dataset.act || !A[el.dataset.act]) return;
    A[el.dataset.act](el.checked); render();
  });
  document.addEventListener('submit', (ev) => {
    if (ev.target.dataset.form === 'scan') { ev.preventDefault(); A.scan(); }
  });
  document.addEventListener('keydown', (ev) => {
    const g = ev.target.closest && ev.target.closest('.ring-node');
    if (g && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); A.go(g.dataset.v); render(); return; }
    if (['INPUT', 'TEXTAREA'].includes(ev.target.tagName) || $('#about').open) return;
    if (ev.key === 'ArrowRight') { $('#nextBtn').click(); }
    if (ev.key === 'ArrowLeft') { $('#prevBtn').click(); }
  });
  $('#prevBtn').addEventListener('click', () => { stopDemo(); A.go(S.stepIdx - 1); render(); });
  $('#nextBtn').addEventListener('click', () => { stopDemo(); A.go(S.stepIdx + 1); render(); });
  $('#resetBtn').addEventListener('click', () => { A.reset(); render(); });
  $('#aboutBtn').addEventListener('click', () => { $('#about').showModal(); });
  $('#openPassport').addEventListener('click', () => { stopDemo(); A.passport(); render(); });

  /* ---------- demo mode ---------- */
  const demo = { on: false, paused: false, token: 0 };
  const SCRIPT = [
    ['Meet ML-000482. It was registered once, in March, with a permanent ID. It has completed 46 uses.', () => { A.go(0); }],
    ['At the packing line, the Stamper reads the ID: valid, clean and released.', () => { A.go(1); A.scan('ML-000482'); }],
    ['It is linked to order #D-10391 and issued. The passport timeline starts a new cycle.', () => { A.issue(); }],
    ['An unknown ID stops the line and is diverted. It never gets a fresh identity.', () => { A.scan('ML-084213'); }],
    ['The customer gets their meals as usual, with a reminder to return the empties next delivery.', () => { A.go(2); A.received(); }],
    ['Empties go in a closed return bag. The driver records one handover, not every box.', () => { A.go(3); A.handover(); }],
    ['At the Dock, the camera flags a possible rim defect. Uncertain results go to a person.', () => { A.go(4); }],
    ['The operator checks the rim with the gauge and accepts. The return is verified: +30 points.', () => { A.rim(true); A.decide('accept'); }],
    ['ML-000482 joins wash batch WB-0318. Every parameter is recorded against the batch.', () => { A.go(5); A.runWash(); }],
    ['Release gate: ID, condition, cleanliness, dryness and records all pass. Released.', () => { A.go(6); A.release(); }],
    ['Connect shows stock by status. Tomorrow needs 3,000 and the clean forecast is 2,600: 400 short.', () => { A.go(7); }],
    ['Deploy 400 from the emergency reserve. Unverified batches never count as available.', () => { A.deploy(); A.putAway(); }],
    ['Scan the QR: the Hygiene Passport shows the latest verified wash, condition and use count. No customer data.', () => { A.go(8); A.readyReissue(); }],
    ['One container, one full loop, every step on record. Ready for cycle 48.', () => {}],
  ];
  const STEP_MS = 6600;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  async function wait(ms, tok) { let left = ms; while (left > 0) { if (tok !== demo.token) return false; await sleep(100); if (!demo.paused) left -= 100; } return tok === demo.token; }
  async function playDemo() {
    A.reset(); render();
    demo.on = true; demo.paused = false; const tok = ++demo.token;
    $('#caption').hidden = false; $('#pauseBtn').textContent = 'Pause'; $('#playBtn').querySelector('span').textContent = 'Restart demo';
    for (let i = 0; i < SCRIPT.length; i++) {
      if (tok !== demo.token) return;
      $('#captionText').textContent = SCRIPT[i][0];
      $('#captionProgress').style.width = `${((i + 1) / SCRIPT.length) * 100}%`;
      SCRIPT[i][1](); render();
      if (!(await wait(STEP_MS, tok))) return;
    }
    stopDemo();
    toast('Demo finished. Click any step to explore.');
  }
  function stopDemo() {
    if (!demo.on) return;
    demo.on = false; demo.token++;
    $('#caption').hidden = true; $('#playBtn').querySelector('span').textContent = 'Play demo';
  }
  $('#playBtn').addEventListener('click', () => { playDemo(); });
  $('#pauseBtn').addEventListener('click', () => { demo.paused = !demo.paused; $('#pauseBtn').textContent = demo.paused ? 'Resume' : 'Pause'; });
  $('#stopBtn').addEventListener('click', () => stopDemo());

  buildRing();
  render();
  if (new URLSearchParams(location.search).get('demo') === '1') playDemo();
})();
