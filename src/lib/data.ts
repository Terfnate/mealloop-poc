// All data in this prototype is simulated. Nothing here is a real customer, order or process record.

export type Stage =
  | 'ready' | 'issued' | 'delivered' | 'returned' | 'accepted' | 'washed'
  | 'released' | 'stored' | 'reissue' | 'quarantine' | 'retired' | 'held';
export type StatusKey = 'clean' | 'cust' | 'proc' | 'quar' | 'emer' | 'ret';
export type Lang = 'en' | 'ar';
export type View = 'stamper' | 'customer' | 'dock' | 'wash' | 'connect' | 'passport';

export const STEPS: { name: string; sys: string; view: View; tab?: 'register' | 'issue' }[] = [
  { name: 'Register', sys: 'Stamper', view: 'stamper', tab: 'register' },
  { name: 'Issue', sys: 'Stamper', view: 'stamper', tab: 'issue' },
  { name: 'Deliver', sys: 'Customer app', view: 'customer' },
  { name: 'Return', sys: 'Customer app', view: 'customer' },
  { name: 'Inspect', sys: 'Dock', view: 'dock' },
  { name: 'Wash', sys: 'Processing', view: 'wash' },
  { name: 'Release', sys: 'Quality gate', view: 'wash' },
  { name: 'Store', sys: 'Connect', view: 'connect' },
  { name: 'Reissue', sys: 'Hygiene Passport', view: 'passport' },
];

/** Ring node where the container sits at each stage. */
export const STAGE_NODE: Record<Stage, number> = {
  ready: 7, issued: 1, delivered: 2, returned: 3, accepted: 4, washed: 5, released: 6, stored: 7, reissue: 8,
  quarantine: 4, retired: 4, held: 6,
};
export const STAGE_STATUS: Record<Stage, StatusKey> = {
  ready: 'clean', issued: 'cust', delivered: 'cust', returned: 'proc', accepted: 'proc', washed: 'proc',
  released: 'clean', stored: 'clean', reissue: 'clean', quarantine: 'quar', held: 'quar', retired: 'ret',
};
export const OFF_LOOP: Stage[] = ['quarantine', 'retired', 'held'];
export const STATUS_LABEL: Record<StatusKey, string> = {
  clean: 'Clean', cust: 'With customer', proc: 'Dirty / processing', quar: 'Quarantine', emer: 'Emergency reserve', ret: 'Retired / lost',
};
export const BASE_COUNTS: Record<StatusKey, number> = { clean: 3200, cust: 3450, proc: 2350, quar: 38, emer: 900, ret: 112 };
export const BATCH_SIZE = 240;
export const CONTAINER = 'ML-000482';

export const LOCATION: Record<Stage, string> = {
  ready: 'Clean store, food company kitchen (example)', issued: 'Out for delivery', delivered: 'With customer',
  returned: 'Return carrier, Route 7', accepted: 'Dock, awaiting wash', washed: 'Wash line', released: 'Clean dispatch area',
  stored: 'Clean store, rack C-14', reissue: 'Clean store, rack C-14', quarantine: 'Quarantine cage', held: 'Quarantine cage',
  retired: 'Material recovery',
};

/** Where to send someone who is looking for the container on the wrong screen. */
export const WHERE_IS: Record<Stage, [number, string]> = {
  ready: [1, 'Go there'], issued: [2, 'Go there'], delivered: [3, 'Go there'],
  returned: [4, 'Go there'], accepted: [5, 'Go there'], washed: [6, 'Go there'], released: [7, 'Go there'],
  stored: [8, 'Go there'], reissue: [1, 'Go there'], quarantine: [4, 'Go there'],
  retired: [4, 'Go there'], held: [6, 'Go there'],
};

export const T = {
  en: {
    langBtn: 'العربية',
    onWay: 'Your meals are on the way', onWayBody: 'Order #{order}. 3 meals packed in MealLoop containers.', received: 'Mark as received',
    arrived: 'Your meals have arrived', arrivedBody: 'Enjoy. Rinse and keep the empty containers.',
    packing: 'Your next delivery is being packed', packingBody: 'You will see it here once it leaves the kitchen.',
    reminder: 'Return your empties at your next delivery, Tuesday.',
    returnTitle: 'Return your empties', returnBody: 'Put empties in the return bag. Hand it to the driver.',
    handover: 'Hand over return bag', pending: 'Received. Points come after the check.',
    credited: 'Return verified', points: 'Points balance', redeem: 'Use points on meals or subscription benefits.',
    boxes: 'Containers in this order', scan: 'Scan a container QR', viewPassport: 'View hygiene passport',
    noReturn: 'Nothing to return yet.',
    passTitle: 'Hygiene Passport', approved: 'Approved for reuse', inUse: 'In use. Latest verified record shown.',
    processing: 'Being processed. Not yet released.', onHold: 'On hold for review. Do not use.', retired: 'Retired from circulation',
    container: 'Container', batch: 'Latest wash batch', process: 'Process', verified: 'Verified', condition: 'Condition and dryness',
    passed: 'Passed', release: 'Release', authorized: 'Authorized', pendingRel: 'Pending', notAuth: 'Not authorized', uses: 'Completed uses',
    history: 'Verified history',
    passFoot: 'Demo record. No customer data. Not a food-safety certification.',
  },
  ar: {
    langBtn: 'English',
    onWay: 'وجباتك في الطريق', onWayBody: 'الطلب ‎#{order}. ثلاث وجبات في عبوات MealLoop.', received: 'تم الاستلام',
    arrived: 'وصلت وجباتك', arrivedBody: 'بالهناء. اشطف العبوات الفارغة واحتفظ بها.',
    packing: 'يجري تجهيز توصيلتك القادمة', packingBody: 'ستظهر هنا بمجرد خروجها من المطبخ.',
    reminder: 'سلّم العبوات الفارغة مع توصيلتك القادمة يوم الثلاثاء.',
    returnTitle: 'أعد العبوات الفارغة', returnBody: 'ضع العبوات الفارغة في كيس الإرجاع وسلّمه للسائق.',
    handover: 'سلّم كيس الإرجاع', pending: 'تم الاستلام. تُضاف النقاط بعد الفحص.',
    credited: 'تم التحقق من الإرجاع', points: 'رصيد النقاط', redeem: 'استخدم نقاطك في الوجبات أو مزايا الاشتراك.',
    boxes: 'العبوات في هذا الطلب', scan: 'امسح رمز QR على العبوة', viewPassport: 'اعرض جواز النظافة',
    noReturn: 'لا يوجد ما يُعاد بعد.',
    passTitle: 'جواز النظافة', approved: 'معتمدة لإعادة الاستخدام', inUse: 'قيد الاستخدام. يظهر آخر سجل موثّق.',
    processing: 'قيد المعالجة، ولم يُفرج عنها بعد.', onHold: 'موقوفة للمراجعة. لا تستخدمها.', retired: 'أُخرجت من التداول',
    container: 'العبوة', batch: 'آخر دفعة غسيل', process: 'عملية الغسيل', verified: 'موثّقة', condition: 'الحالة والجفاف',
    passed: 'ناجحة', release: 'الإفراج', authorized: 'مُصرّح به', pendingRel: 'قيد الانتظار', notAuth: 'غير مُصرّح', uses: 'مرات الاستخدام المكتملة',
    history: 'السجل الموثّق',
    passFoot: 'سجل تجريبي. لا بيانات للعملاء. ليس شهادة لسلامة الغذاء.',
  },
} as const;
export type TKey = keyof typeof T.en;

export type EvType =
  | 'registered' | 'history' | 'issued' | 'delivered' | 'returned' | 'accepted' | 'quarantined' | 'retired'
  | 'reinspect' | 'washed' | 'released' | 'held' | 'reprocess' | 'stored' | 'ready';
export type EvParams = { n?: number; batch?: string; cycle?: number };
type EvDef = { en: (p: EvParams) => string; ar: (p: EvParams) => string; tone?: 'past' | 'bad' | 'warn' };

export const EVENTS: Record<EvType, EvDef> = {
  registered: { en: () => 'Given its QR ID', ar: () => 'سُجّلت بمعرّف دائم', tone: 'past' },
  history: { en: (p) => `${p.n} uses so far`, ar: (p) => `${p.n} استخدامًا حتى الآن`, tone: 'past' },
  issued: { en: () => 'Sent out', ar: () => 'صُرفت من خط التعبئة' },
  delivered: { en: () => 'Delivered', ar: () => 'وصلت مع وجبة' },
  returned: { en: () => 'Returned', ar: () => 'أُعيدت في كيس إرجاع مغلق' },
  accepted: { en: () => 'Inspected: accepted', ar: () => 'فُحصت وقُبلت' },
  quarantined: { en: () => 'Set aside for review', ar: () => 'أوقفت في الحجر للمراجعة', tone: 'bad' },
  retired: { en: () => 'Taken out of use', ar: () => 'أُخرجت من التداول', tone: 'bad' },
  reinspect: { en: () => 'Inspection reopened', ar: () => 'أُعيد فتح الفحص', tone: 'warn' },
  washed: { en: (p) => `Washed (${p.batch})`, ar: (p) => `غُسلت (${p.batch})` },
  released: { en: () => 'Passed checks. Released.', ar: () => 'اجتازت فحوص الإفراج' },
  held: { en: (p) => `Batch ${p.batch} held`, ar: (p) => `أوقفت الدفعة ${p.batch} بعد فحص غير ناجح`, tone: 'bad' },
  reprocess: { en: () => 'Washing again', ar: () => 'أُعيدت لإعادة المعالجة', tone: 'warn' },
  stored: { en: () => 'On the clean shelf', ar: () => 'خُزّنت في المخزون النظيف' },
  ready: { en: () => 'Ready to reuse', ar: () => 'جاهزة لإعادة الصرف' },
};

/** Minutes after the loop start (Sat 5 Dec, 06:42) at which each event happens. */
export const EVENT_OFFSET: Partial<Record<EvType, number>> = {
  issued: 0, delivered: 333, returned: 4668, accepted: 5003, quarantined: 5003, retired: 5003, reinspect: 5010,
  washed: 5078, released: 5128, held: 5128, reprocess: 5140, stored: 5158, ready: 5688,
};

export const WEEK = {
  days: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  issued: [2980, 3040, 3110, 3020, 3150, 2890, 2760],
  returned: [2810, 2930, 2990, 2950, 3010, 2900, 2700],
};

export const WASH_PARAMS: [string, string, string][] = [
  ['Wash water temperature', '62 °C', '60 to 66 °C'],
  ['Final rinse temperature', '83 °C', '82 °C or more'],
  ['Contact time', '75 s', '60 s or more'],
  ['Detergent concentration', '0.30 %', '0.25 to 0.40 %'],
  ['Forced-air drying', '12 min', '10 min or more'],
  ['ATP sample, 8 of 240', '8 within limit', 'Indicator only'],
];

export const DEMO_SCRIPT_CAPTIONS = [
  'Meet ML-000482: one reusable meal container.',
  'Packing line: its QR is scanned. Clean and approved.',
  'It goes out with order #D-10391.',
  'An unknown code stops the line.',
  'The customer gets their meal as usual.',
  'Empties go back with the next delivery.',
  'Inspection: the camera flags the rim. A person checks.',
  'Accepted. The customer earns +30 points.',
  'Washed in batch WB-0318. Every step recorded.',
  'All checks pass. Released.',
  'Dashboard: tomorrow is 400 containers short.',
  'Covered from the reserve stock.',
  'Anyone can scan the QR and see it is clean.',
  'One container. One full loop. Ready again.',
]

const nf = new Intl.NumberFormat('en-US');
export const fmtN = (x: number) => nf.format(x);
export const fmtDate = (ms: number, lang: Lang = 'en') =>
  new Intl.DateTimeFormat(lang === 'ar' ? 'ar-QA-u-nu-latn' : 'en-GB', {
    weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Qatar',
  }).format(new Date(ms));
