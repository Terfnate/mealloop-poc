// The whole mockup is one short story: intro, seven steps, ending. All data is demo data.
// The steps follow the loop in the technical description:
// register + issue (Pack) → deliver → return → inspect → wash + release → store → reissue (ending).

export type SceneId = 'intro' | 'pack' | 'deliver' | 'return' | 'inspect' | 'wash' | 'store' | 'passport' | 'end';

export type Slide = { id: SceneId; step?: string; title: string; line: string };

export const SLIDES: Slide[] = [
  { id: 'intro', title: 'Meal boxes that come back.', line: 'Meal companies send out new plastic boxes every day. MealLoop collects them, cleans them and sends them out again.' },
  { id: 'pack', step: 'Pack', title: 'Every box gets a QR code.', line: 'It is scanned and linked to an order when the meal is packed.' },
  { id: 'deliver', step: 'Deliver', title: 'The meal arrives in a reusable box.', line: 'The customer keeps the empty box for the next delivery.' },
  { id: 'return', step: 'Return', title: 'Customers hand back the empties.', line: 'The driver collects them. The customer earns points.' },
  { id: 'inspect', step: 'Inspect', title: 'Every box is inspected.', line: 'A camera flags damage. A person decides: accept, quarantine or retire.' },
  { id: 'wash', step: 'Wash', title: 'Washed and released in batches.', line: 'If any check fails, the whole batch is held.' },
  { id: 'store', step: 'Store', title: 'The kitchen never runs short.', line: 'Clean boxes wait on the shelf. MealLoop plans tomorrow’s stock.' },
  { id: 'passport', step: 'Passport', title: 'Scan any box to see it is clean.', line: 'Latest wash, condition and uses. No personal data.' },
  { id: 'end', title: 'Then it goes out again.', line: 'This box has carried 47 meals. That is 47 single-use boxes never needed.' },
];

export const UI = {
  start: 'See how it works', next: 'Next', back: 'Back', play: 'Play', pause: 'Pause', replay: 'Watch again',
  demo: 'Demo data', about: 'About', stepOf: (n: number, t: number) => `Step ${n} of ${t}`,
  estimate: 'Meals carried by this box. Demo data.',
  // scene labels
  verified: 'Linked to order D-10391',
  delivered: 'Meal delivered', keep: 'Keep the empty box. We collect it next time.',
  bag: 'Empties handed back', handed: 'Return verified', points: 'points',
  camera: 'Camera check', flag: 'No damage found', decisions: ['Accept', 'Quarantine', 'Retire'],
  checks: ['Washed', 'All checks passed', 'Batch released'], batch: 'Batch WB-0318',
  clean: 'Clean', withCustomers: 'With customers', washing: 'Washing',
  tomorrow: 'Tomorrow', need: 'Need', ready: 'Ready', covered: 'Covered from reserve',
  passTitle: 'Hygiene Passport', approved: 'Approved for reuse', lastWash: 'Last wash', condition: 'Condition', good: 'Good', uses: 'Uses',
  noData: 'No customer data',
  loop: ['Pack', 'Deliver', 'Return', 'Inspect', 'Wash', 'Store'],
};
export type UIText = typeof UI;
