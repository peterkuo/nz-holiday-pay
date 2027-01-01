'use strict';

// Thin adapter delegating 100% of calculation math to the compiled calculator-kit
// deterministic BigInt DAG engine (calc-kit.js + calc-descriptor.js).
const _kitRef = typeof globalThis !== 'undefined' && globalThis.CalculatorKit
  ? globalThis.CalculatorKit
  : (typeof require === 'function' ? require('./calc-kit.js') : null);
const _descRef = typeof globalThis !== 'undefined' && globalThis.CalculatorDescriptor
  ? globalThis.CalculatorDescriptor
  : (typeof require === 'function' ? require('./calc-descriptor.js') : null);

if (!_kitRef || !_descRef) {
  throw new Error('Missing CalculatorKit or CalculatorDescriptor runtime.');
}

const _engine = _kitRef.createCalculatorEngine(_descRef);
const _params = _descRef.params[_descRef.ruleSets[0].paramsRef];

const LAW_META = Object.freeze({
  region: _descRef.LAW_META.region,
  jurisdiction: _descRef.LAW_META.jurisdiction,
  taxYear: _descRef.LAW_META.taxYear,
  effectiveFrom: _descRef.LAW_META.effectiveFrom,
  effectiveTo: _descRef.LAW_META.effectiveTo,
  reviewDue: _descRef.LAW_META.reviewDue,
  authority: _descRef.LAW_META.authority,
  officialUrl: _descRef.LAW_META.officialUrl,
  checkedAt: _descRef.LAW_META.checkedAt,
  timeZone: _descRef.LAW_META.timeZone
});

const NZ_CONSTANTS = Object.freeze({
  MIN_WAGE_2025: Number(_params.minWage2025Cents) / 100,
  MIN_WAGE_2026: Number(_params.minWage2026Cents) / 100,
  TRAINING_WAGE_2025: Number(_params.trainingWage2025Cents) / 100,
  TRAINING_WAGE_2026: Number(_params.trainingWage2026Cents) / 100,
  ANNUAL_WEEKS: Number(_params.annualLeaveWeeks),
  HOLIDAY_RATE_8PCT: Number(_params.holidayRatePct) / 100,
  PUBLIC_HOLIDAY_MULT: Number(_params.publicHolidayMultTenths) / 10,
  PUBLIC_HOLIDAYS_PER_YEAR: Number(_params.publicHolidaysPerYear)
});

function clampNum(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function normalizeConfig(raw = {}) {
  const mode = ['final', 'casual', 'public'].includes(raw.mode) ? raw.mode : 'final';
  const tenure = raw.tenure === 'under12' ? 'under12' : 'over12';
  return {
    schemaVersion: 1,
    mode,
    tenure,
    owpWeekly: Math.round(clampNum(raw.owpWeekly, 0, 50000, 1200) * 100) / 100,
    gross12m: Math.round(clampNum(raw.gross12m, 0, 2500000, 65000) * 100) / 100,
    daysPerWeek: Math.round(clampNum(raw.daysPerWeek, 1, 7, 5)),
    entitledWeeks: Math.round(clampNum(raw.entitledWeeks, 0, 52, 2.0) * 100) / 100,
    grossSinceAnniv: Math.round(clampNum(raw.grossSinceAnniv, 0, 1000000, 18000) * 100) / 100,
    altDays: Math.round(clampNum(raw.altDays, 0, 60, 1) * 10) / 10,
    advanceOrPaid: Math.round(clampNum(raw.advanceOrPaid, 0, 500000, 0) * 100) / 100,
    includeEntitledIn8Pct: typeof raw.includeEntitledIn8Pct === 'boolean' ? raw.includeEntitledIn8Pct : true,
    hourlyRate: Math.round(clampNum(raw.hourlyRate, 0, 1000, 28) * 100) / 100,
    hoursWorked: Math.round(clampNum(raw.hoursWorked, 0, 500, 20) * 100) / 100,
    pubHours: Math.round(clampNum(raw.pubHours, 0, 24, 8) * 100) / 100,
    usualDayHours: Math.round(clampNum(raw.usualDayHours, 0.5, 24, 8) * 100) / 100,
    isOwd: typeof raw.isOwd === 'boolean' ? raw.isOwd : true
  };
}

function toEngineInput(cfg) {
  return {
    mode: cfg.mode,
    tenure: cfg.tenure,
    owpWeekly: cfg.owpWeekly.toFixed(2),
    gross12m: cfg.gross12m.toFixed(2),
    daysPerWeek: String(cfg.daysPerWeek),
    entitledWeeks: cfg.entitledWeeks.toFixed(2),
    grossSinceAnniv: cfg.grossSinceAnniv.toFixed(2),
    altDays: cfg.altDays.toFixed(1),
    advanceOrPaid: cfg.advanceOrPaid.toFixed(2),
    includeEntitledIn8Pct: cfg.includeEntitledIn8Pct,
    hourlyRate: cfg.hourlyRate.toFixed(2),
    hoursWorked: cfg.hoursWorked.toFixed(2),
    pubHours: cfg.pubHours.toFixed(2),
    usualDayHours: cfg.usualDayHours.toFixed(2),
    isOwd: cfg.isOwd
  };
}

function centsToMajor(bigCents) {
  return _kitRef.toSafeIntegerOrThrow(bigCents) / 100;
}

function evaluateWithKit(rawInputs, options) {
  return _engine.evaluate(rawInputs, options);
}

function checkReviewDue(now = new Date()) {
  return _kitRef.checkLawReviewDue(LAW_META, now);
}

function evaluateNormalized(rawConfig) {
  const cfg = normalizeConfig(rawConfig);
  const res = _engine.evaluate(toEngineInput(cfg));
  if (!res.actionsAllowed || !res.snapshot) {
    throw new Error(`Calculation failed (${res.errorField || 'unknown'}): ${res.reason || 'invalid'}`);
  }
  return { cfg, out: res.snapshot.outputs };
}

function computeFinalPay(rawConfig) {
  const { cfg, out } = evaluateNormalized(rawConfig);
  return {
    config: cfg,
    annualLeaveWeeks: _kitRef.toSafeIntegerOrThrow(out.annualLeaveWeeks),
    owpWeekly: cfg.owpWeekly,
    aweWeekly: centsToMajor(out.aweWeeklyCents),
    appliedWeekly: centsToMajor(out.appliedWeeklyCents),
    rateSource: out.isOwpWinning ? 'owp' : 'awe',
    dailyRate: centsToMajor(out.dailyRateCents),
    entitledPayout: centsToMajor(out.entitledPayoutCents),
    altDayPayout: centsToMajor(out.altDayPayoutCents),
    eightPctBase: centsToMajor(out.eightPctBaseCents),
    eightPctGross: centsToMajor(out.eightPctGrossCents),
    deduction: cfg.advanceOrPaid,
    grossBeforeDeduction: centsToMajor(out.grossBeforeDeductionCents),
    totalPayout: centsToMajor(out.totalPayoutCents),
    fourWeekValue: centsToMajor(out.fourWeekValueCents)
  };
}

function computeCasual8Pct(rawConfig) {
  const { cfg, out } = evaluateNormalized(rawConfig);
  return {
    config: cfg,
    basePay: centsToMajor(out.casualBasePayCents),
    holidayPay8Pct: centsToMajor(out.casualHolidayPay8PctCents),
    totalGross: centsToMajor(out.casualTotalGrossCents),
    effectiveHourly: centsToMajor(out.casualEffectiveHourlyCents),
    annualEquiv: centsToMajor(out.casualAnnualEquivCents),
    below2025Min: out.below2025Min,
    below2026Min: out.below2026Min
  };
}

function computePublicHoliday(rawConfig) {
  const { cfg, out } = evaluateNormalized(rawConfig);
  return {
    config: cfg,
    basePay: centsToMajor(out.pubBasePayCents),
    timeAndHalfPay: centsToMajor(out.pubTimeAndHalfCents),
    premiumExtra: centsToMajor(out.pubPremiumExtraCents),
    altDaysEarned: _kitRef.toSafeIntegerOrThrow(out.pubAltDaysEarned),
    altDayValue: centsToMajor(out.pubAltDayValueCents),
    combinedValue: centsToMajor(out.pubCombinedValueCents),
    effectiveHourly: centsToMajor(out.pubEffectiveHourlyCents)
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    LAW_META,
    NZ_CONSTANTS,
    normalizeConfig,
    evaluateWithKit,
    checkReviewDue,
    computeFinalPay,
    computeCasual8Pct,
    computePublicHoliday
  };
}
