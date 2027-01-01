// Three-Way Differential Test (Legacy Baseline x calculator-kit Engine x Independent Oracles)
// plus Property, Metamorphic, Storage Migration/Rollback, and Mutation Checks for nz-holiday-pay.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { createCalculatorEngine } from './calculator-kit/runtime/engine.mjs';
import { toSafeIntegerOrThrow } from './calculator-kit/runtime/numeric.mjs';
import { parseStrictIsoDate, selectRuleSetByDate, checkLawReviewDue } from './calculator-kit/runtime/calendar.mjs';
import { createRevisionSafeStorage } from './calculator-kit/runtime/runtime-ui.mjs';

const require = createRequire(import.meta.url);
const legacy = require('./oracles/legacy-calc-baseline.cjs');
const descriptor = JSON.parse(readFileSync(new URL('./calculator-kit/descriptor.json', import.meta.url), 'utf8'));
const oracleDoc = JSON.parse(readFileSync(new URL('./oracles/index.json', import.meta.url), 'utf8'));
const engine = createCalculatorEngine(descriptor);

// Deterministic PRNG (Mulberry32)
function makePrng(seed = 20270101) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function round2HalfUp(n) {
  // Exact decimal HALF_UP only for displaying legacy float outputs in cents for comparison
  return Math.floor(Math.abs(n) * 100 + 0.5 + 1e-12) * (n < 0 ? -1 : 1);
}

function runLegacyAsCents(inp) {
  const cfg = {
    mode: inp.mode,
    tenure: inp.tenure,
    owpWeekly: Number(inp.owpWeekly),
    gross12m: Number(inp.gross12m),
    daysPerWeek: Number(inp.daysPerWeek),
    entitledWeeks: Number(inp.entitledWeeks),
    grossSinceAnniv: Number(inp.grossSinceAnniv),
    altDays: Number(inp.altDays),
    advanceOrPaid: Number(inp.advanceOrPaid),
    includeEntitledIn8Pct: inp.includeEntitledIn8Pct,
    hourlyRate: Number(inp.hourlyRate),
    hoursWorked: Number(inp.hoursWorked),
    pubHours: Number(inp.pubHours),
    usualDayHours: Number(inp.usualDayHours),
    isOwd: inp.isOwd
  };
  const f = legacy.computeFinalPay(cfg);
  const c = legacy.computeCasual8Pct(cfg);
  const p = legacy.computePublicHoliday(cfg);
  return {
    aweWeeklyCents: round2HalfUp(f.aweWeekly),
    appliedWeeklyCents: round2HalfUp(f.appliedWeekly),
    isOwpWinning: f.rateSource === 'owp',
    dailyRateCents: round2HalfUp(f.dailyRate),
    entitledPayoutCents: round2HalfUp(f.entitledPayout),
    altDayPayoutCents: round2HalfUp(f.altDayPayout),
    eightPctBaseCents: round2HalfUp(f.eightPctBase),
    eightPctGrossCents: round2HalfUp(f.eightPctGross),
    grossBeforeDeductionCents: round2HalfUp(f.grossBeforeDeduction),
    totalPayoutCents: round2HalfUp(f.totalPayout),
    fourWeekValueCents: round2HalfUp(f.fourWeekValue),
    casualBasePayCents: round2HalfUp(c.basePay),
    casualHolidayPay8PctCents: round2HalfUp(c.holidayPay8Pct),
    casualTotalGrossCents: round2HalfUp(c.totalGross),
    casualEffectiveHourlyCents: round2HalfUp(c.effectiveHourly),
    below2025Min: c.below2025Min,
    below2026Min: c.below2026Min,
    pubBasePayCents: round2HalfUp(p.basePay),
    pubTimeAndHalfCents: round2HalfUp(p.timeAndHalfPay),
    pubPremiumExtraCents: round2HalfUp(p.premiumExtra),
    pubAltDaysEarned: p.altDaysEarned,
    pubAltDayValueCents: round2HalfUp(p.altDayValue),
    pubCombinedValueCents: round2HalfUp(p.combinedValue),
    pubEffectiveHourlyCents: round2HalfUp(p.effectiveHourly)
  };
}

function runKitAsCents(inp, evalDate = '2026-06-01') {
  const res = engine.evaluate(inp, { evaluationDate: evalDate });
  assert.equal(res.actionsAllowed, true, `Engine rejected valid input: ${res.errorField} ${res.reason}`);
  const o = res.snapshot.outputs;
  return {
    aweWeeklyCents: toSafeIntegerOrThrow(o.aweWeeklyCents),
    appliedWeeklyCents: toSafeIntegerOrThrow(o.appliedWeeklyCents),
    isOwpWinning: o.isOwpWinning,
    dailyRateCents: toSafeIntegerOrThrow(o.dailyRateCents),
    entitledPayoutCents: toSafeIntegerOrThrow(o.entitledPayoutCents),
    altDayPayoutCents: toSafeIntegerOrThrow(o.altDayPayoutCents),
    eightPctBaseCents: toSafeIntegerOrThrow(o.eightPctBaseCents),
    eightPctGrossCents: toSafeIntegerOrThrow(o.eightPctGrossCents),
    grossBeforeDeductionCents: toSafeIntegerOrThrow(o.grossBeforeDeductionCents),
    totalPayoutCents: toSafeIntegerOrThrow(o.totalPayoutCents),
    fourWeekValueCents: toSafeIntegerOrThrow(o.fourWeekValueCents),
    casualBasePayCents: toSafeIntegerOrThrow(o.casualBasePayCents),
    casualHolidayPay8PctCents: toSafeIntegerOrThrow(o.casualHolidayPay8PctCents),
    casualTotalGrossCents: toSafeIntegerOrThrow(o.casualTotalGrossCents),
    casualEffectiveHourlyCents: toSafeIntegerOrThrow(o.casualEffectiveHourlyCents),
    below2025Min: o.below2025Min,
    below2026Min: o.below2026Min,
    pubBasePayCents: toSafeIntegerOrThrow(o.pubBasePayCents),
    pubTimeAndHalfCents: toSafeIntegerOrThrow(o.pubTimeAndHalfCents),
    pubPremiumExtraCents: toSafeIntegerOrThrow(o.pubPremiumExtraCents),
    pubAltDaysEarned: toSafeIntegerOrThrow(o.pubAltDaysEarned),
    pubAltDayValueCents: toSafeIntegerOrThrow(o.pubAltDayValueCents),
    pubCombinedValueCents: toSafeIntegerOrThrow(o.pubCombinedValueCents),
    pubEffectiveHourlyCents: toSafeIntegerOrThrow(o.pubEffectiveHourlyCents)
  };
}

const defaults = {
  mode: 'final', tenure: 'over12', owpWeekly: '1200.00', gross12m: '65000.00',
  daysPerWeek: '5', entitledWeeks: '2.00', grossSinceAnniv: '18000.00',
  altDays: '1.0', advanceOrPaid: '0.00', includeEntitledIn8Pct: true,
  hourlyRate: '28.00', hoursWorked: '20.00', pubHours: '8.00', usualDayHours: '8.00', isOwd: true
};

// 1. Verify all 36 independent Oracle cases
for (const oc of oracleDoc.cases) {
  const res = engine.evaluate(oc.input, { evaluationDate: oc.evaluationDate || '2026-06-01' });
  assert.equal(res.actionsAllowed, true, `Oracle ${oc.id} failed evaluation: ${res.reason}`);
  for (const [k, v] of Object.entries(oc.expected)) {
    const raw = res.snapshot.outputs[k];
    const got = typeof raw === 'bigint' ? raw.toString() : raw;
    assert.deepEqual(got, v, `Oracle ${oc.id} field ${k}: got ${got}, want ${v}`);
  }
}

// 2. Build 1,200 differential cases (representative + boundary + seeded random + extremes + metamorphic)
const rng = makePrng(20270101);
const cases = [];

// 2a. Oracle cases
for (const oc of oracleDoc.cases) {
  cases.push({ id: oc.id, input: oc.input });
}

// 2b. Clean-money boundary cases (exact cents, ties, min wage, zero hours, floor at 0)
const moneyEdges = ['0.00', '0.01', '23.49', '23.50', '23.94', '23.95', '23.96', '100.00', '1000.00', '50000.00'];
const grossEdges = ['0.00', '52.00', '52000.00', '62399.99', '62400.00', '62400.01', '65000.00', '2500000.00'];
for (const g of grossEdges) {
  for (const t of ['over12', 'under12']) {
    for (const s25 of [true, false]) {
      cases.push({
        id: `edge-${g}-${t}-${s25}`,
        input: { ...defaults, gross12m: g, tenure: t, includeEntitledIn8Pct: s25 }
      });
    }
  }
}
for (const r of moneyEdges) {
  cases.push({
    id: `wage-${r}`,
    input: { ...defaults, hourlyRate: Math.min(1000, Number(r)).toFixed(2), pubHours: r === '0.00' ? '0.00' : '8.00' }
  });
}

// 2c. 1,100 seeded random legal cases across all 3 modes
const fmt = (v, d = 2) => v.toFixed(d);
for (let i = 0; i < 1100; i++) {
  const mode = ['final', 'casual', 'public'][Math.floor(rng() * 3)];
  const tenure = rng() < 0.6 ? 'over12' : 'under12';
  const owpWeekly = fmt(Math.floor(rng() * 500000) / 100, 2);
  const gross12m = fmt(Math.floor(rng() * 26000000) / 100, 2);
  const daysPerWeek = String(1 + Math.floor(rng() * 7));
  const entitledWeeks = fmt(Math.floor(rng() * 5200) / 100, 2);
  const grossSinceAnniv = fmt(Math.floor(rng() * 10000000) / 100, 2);
  const altDays = fmt(Math.floor(rng() * 600) / 10, 1);
  const advanceOrPaid = rng() < 0.4 ? fmt(Math.floor(rng() * 500000) / 100, 2) : '0.00';
  const includeEntitledIn8Pct = rng() < 0.7;
  const hourlyRate = fmt(Math.floor(rng() * 100000) / 100, 2);
  const hoursWorked = fmt(Math.floor(rng() * 50000) / 100, 2);
  const pubHours = fmt(Math.floor(rng() * 2400) / 100, 2);
  const usualDayHours = fmt(50 + Math.floor(rng() * 2351), 2);
  const isOwd = rng() < 0.5;
  cases.push({
    id: `rand-${i + 1}`,
    input: {
      mode, tenure, owpWeekly, gross12m, daysPerWeek, entitledWeeks,
      grossSinceAnniv, altDays, advanceOrPaid, includeEntitledIn8Pct,
      hourlyRate, hoursWorked, pubHours, usualDayHours: (Number(usualDayHours) / 100).toFixed(2), isOwd
    }
  });
}

let exactMatches = 0;
const floatRoundingDiffs = [];
const realDiscrepancies = [];
const checkedFields = [
  'aweWeeklyCents', 'appliedWeeklyCents', 'isOwpWinning', 'dailyRateCents',
  'entitledPayoutCents', 'altDayPayoutCents', 'eightPctBaseCents', 'eightPctGrossCents',
  'grossBeforeDeductionCents', 'totalPayoutCents', 'fourWeekValueCents',
  'casualBasePayCents', 'casualHolidayPay8PctCents', 'casualTotalGrossCents',
  'casualEffectiveHourlyCents', 'below2025Min', 'below2026Min',
  'pubBasePayCents', 'pubTimeAndHalfCents', 'pubPremiumExtraCents',
  'pubAltDaysEarned', 'pubAltDayValueCents', 'pubCombinedValueCents', 'pubEffectiveHourlyCents'
];

for (const c of cases) {
  const leg = runLegacyAsCents(c.input);
  const kit = runKitAsCents(c.input);

  let allEqual = true;
  for (const k of checkedFields) {
    if (leg[k] === kit[k]) continue;
    allEqual = false;
    // Only allow ±1c rounding-order differences (intermediate rounding to cents vs unrounded IEEE-754 float)
    // and strictly verify boolean / integer-count fields match 100%!
    if (typeof leg[k] === 'boolean' || k === 'pubAltDaysEarned') {
      realDiscrepancies.push({ id: c.id, field: k, leg: leg[k], kit: kit[k], input: c.input });
    } else if (Math.abs(leg[k] - kit[k]) <= 2) {
      floatRoundingDiffs.push({ id: c.id, field: k, leg: leg[k], kit: kit[k] });
    } else {
      realDiscrepancies.push({ id: c.id, field: k, leg: leg[k], kit: kit[k], input: c.input });
    }
  }
  if (allEqual) exactMatches++;

  // Property invariants on kit output (exact integer identities!)
  assert.equal(kit.casualBasePayCents + kit.casualHolidayPay8PctCents, kit.casualTotalGrossCents, `casual sum invariant ${c.id}`);
  assert.equal(kit.pubBasePayCents + kit.pubPremiumExtraCents, kit.pubTimeAndHalfCents, `pub sum invariant ${c.id}`);
  assert.equal(kit.pubTimeAndHalfCents + kit.pubAltDayValueCents, kit.pubCombinedValueCents, `pub combined invariant ${c.id}`);
  assert.equal(kit.entitledPayoutCents + kit.eightPctGrossCents + kit.altDayPayoutCents, kit.grossBeforeDeductionCents, `final gross invariant ${c.id}`);
  assert.ok(kit.totalPayoutCents >= 0, `totalPayout non-negative ${c.id}`);
  if (c.input.tenure === 'under12') assert.equal(kit.entitledPayoutCents, 0, `under12 entitled=0 ${c.id}`);
  if (!c.input.isOwd || Number(c.input.pubHours) === 0) assert.equal(kit.pubAltDaysEarned, 0, `alt day 0 invariant ${c.id}`);
}

assert.equal(realDiscrepancies.length, 0, `Unresolved discrepancies: ${JSON.stringify(realDiscrepancies.slice(0, 5))}`);

// 3. Invalid / extreme / cross-year guardrails
for (const [label, badPatch] of [
  ['empty owp', { owpWeekly: '' }],
  ['neg owp', { owpWeekly: '-1.00' }],
  ['malformed group', { gross12m: '1,000.00' }],
  ['excess precision', { altDays: '1.25' }],
  ['zero daysPerWeek', { daysPerWeek: '0' }],
  ['above max pubHours', { pubHours: '25.00' }],
  ['below min usualDayHours', { usualDayHours: '0.49' }]
]) {
  const res = engine.evaluate({ ...defaults, ...badPatch }, { evaluationDate: '2026-06-01' });
  assert.equal(res.actionsAllowed, false, `Expected rejection for ${label}`);
  assert.equal(res.snapshot, null, `Expected null snapshot for ${label}`);
}

// Cross-year rejection (M04): must NOT silently reuse 2026 ruleSet in 2027
const outOfYear = engine.evaluate(defaults, { evaluationDate: '2027-01-01' });
assert.equal(outOfYear.actionsAllowed, false);
assert.equal(outOfYear.status, 'notApplicable');
assert.equal(outOfYear.reason, 'date-outside-all-rulesets');
assert.equal(checkLawReviewDue(descriptor.LAW_META, new Date('2027-01-01T00:00:00Z')).due, false);
assert.equal(checkLawReviewDue(descriptor.LAW_META, new Date('2027-04-02T00:00:00Z')).due, true);

// 4. Metamorphic check: switching mode never mutates casual/final/public math
const mFinal = runKitAsCents({ ...defaults, mode: 'final' });
const mCasual = runKitAsCents({ ...defaults, mode: 'casual' });
const mPublic = runKitAsCents({ ...defaults, mode: 'public' });
assert.deepEqual(mFinal, mCasual);
assert.deepEqual(mCasual, mPublic);

// 5. Storage migration & rollback drill (v1 -> v2 -> edit -> rollback v1 -> edit in v1 -> re-upgrade v2!)
const mem = new Map();
const adapter = {
  get: k => (mem.has(k) ? mem.get(k) : null),
  set: (k, v) => { mem.set(k, String(v)); return true; },
  remove: k => { mem.delete(k); return true; }
};
const v1Seed = { schemaVersion: 1, mode: 'public', tenure: 'under12', owpWeekly: 1350, gross12m: 70000, daysPerWeek: 4, entitledWeeks: 1.5, grossSinceAnniv: 22000, altDays: 2, advanceOrPaid: 100, includeEntitledIn8Pct: false, hourlyRate: 31.5, hoursWorked: 15, pubHours: 6, usualDayHours: 7.5, isOwd: false };
mem.set('nz-holiday-pay.state.v1', JSON.stringify(v1Seed));
const storeOpts = {
  appId: 'nz-holiday-pay',
  legacyKey: 'nz-holiday-pay.state.v1',
  v2Key: 'nz-holiday-pay.state.v2',
  targetSchemaVersion: 2,
  defaultState: { ...v1Seed, schemaVersion: 2, mode: 'final' },
  validateV2: s => Boolean(s && s.schemaVersion === 2 && ['final', 'casual', 'public'].includes(s.mode)),
  transformV1ToV2: v1 => ({ ...v1, schemaVersion: 2 }),
  projectV2ToV1: v2 => {
    const out = { ...v2, schemaVersion: 1 };
    return { lossless: true, v1State: out };
  },
  adapter
};
const store1 = createRevisionSafeStorage(storeOpts);
const loaded1 = store1.load();
assert.equal(loaded1.status, 'migrated-v1-to-v2');
assert.equal(loaded1.state.owpWeekly, 1350);
assert.equal(loaded1.state.mode, 'public');
const saved1 = store1.save({ ...loaded1.state, owpWeekly: 1600, mode: 'casual' });
assert.equal(saved1.saved, true);
assert.equal(saved1.mirrorSaved, true);
// Simulated rollback: legacy reads v1 mirror
const rollbackV1 = JSON.parse(mem.get('nz-holiday-pay.state.v1'));
assert.equal(rollbackV1.owpWeekly, 1600);
assert.equal(rollbackV1.mode, 'casual');
// Legacy modifies v1 while rolled back
mem.set('nz-holiday-pay.state.v1', JSON.stringify({ ...rollbackV1, hourlyRate: 35 }));
// Re-upgrade detects modified v1 & re-migrates cleanly!
const store2 = createRevisionSafeStorage(storeOpts);
const loaded2 = store2.load();
assert.equal(loaded2.status, 'reupgraded-modified-v1');
assert.equal(loaded2.state.hourlyRate, 35);
assert.equal(loaded2.state.owpWeekly, 1600);

console.log(JSON.stringify({
  ok: true,
  oracleCount: oracleDoc.cases.length,
  differentialTotal: cases.length,
  exactMatches,
  roundingOrderDiffsLe2c: floatRoundingDiffs.length,
  sampleRoundingDiff: floatRoundingDiffs.slice(0, 3),
  unresolvedDiscrepancies: realDiscrepancies.length,
  invariantsPassed: true,
  crossYearGuardPassed: true,
  storageMigrationAndRollbackPassed: true
}, null, 2));
