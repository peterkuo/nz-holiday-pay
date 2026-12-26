'use strict';

const NZ_CONSTANTS = Object.freeze({
  MIN_WAGE_2025: 23.50,
  MIN_WAGE_2026: 23.95,
  TRAINING_WAGE_2025: 18.80,
  TRAINING_WAGE_2026: 19.16,
  ANNUAL_WEEKS: 4,
  HOLIDAY_RATE_8PCT: 0.08,
  PUBLIC_HOLIDAY_MULT: 1.5,
  PUBLIC_HOLIDAYS_PER_YEAR: 12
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

function computeFinalPay(rawConfig) {
  const cfg = normalizeConfig(rawConfig);
  const aweWeekly = cfg.gross12m / 52;
  const appliedWeekly = Math.max(cfg.owpWeekly, aweWeekly);
  const rateSource = cfg.owpWeekly >= aweWeekly ? 'owp' : 'awe';
  const dailyRate = cfg.owpWeekly / cfg.daysPerWeek;
  const altDayPayout = cfg.altDays * dailyRate;
  const entitledPayout = cfg.tenure === 'over12' ? cfg.entitledWeeks * appliedWeekly : 0;

  // Under NZ Holidays Act s.25(2), gross earnings for final 8% include entitled leave & alt-day payouts.
  const statutoryAddition = cfg.includeEntitledIn8Pct ? (entitledPayout + altDayPayout) : 0;
  const eightPctBase = cfg.grossSinceAnniv + statutoryAddition;
  const eightPctGross = eightPctBase * NZ_CONSTANTS.HOLIDAY_RATE_8PCT;

  const grossBeforeDeduction = entitledPayout + eightPctGross + altDayPayout;
  const totalPayout = Math.max(0, grossBeforeDeduction - cfg.advanceOrPaid);
  const fourWeekValue = NZ_CONSTANTS.ANNUAL_WEEKS * appliedWeekly;

  return {
    config: cfg,
    owpWeekly: cfg.owpWeekly,
    aweWeekly,
    appliedWeekly,
    rateSource,
    dailyRate,
    entitledPayout,
    altDayPayout,
    eightPctBase,
    eightPctGross,
    deduction: cfg.advanceOrPaid,
    grossBeforeDeduction,
    totalPayout,
    fourWeekValue
  };
}

function computeCasual8Pct(rawConfig) {
  const cfg = normalizeConfig(rawConfig);
  const basePay = cfg.hourlyRate * cfg.hoursWorked;
  const holidayPay8Pct = basePay * NZ_CONSTANTS.HOLIDAY_RATE_8PCT;
  const totalGross = basePay + holidayPay8Pct;
  const effectiveHourly = cfg.hourlyRate * (1 + NZ_CONSTANTS.HOLIDAY_RATE_8PCT);
  const below2025Min = cfg.hourlyRate > 0 && cfg.hourlyRate < NZ_CONSTANTS.MIN_WAGE_2025;
  const below2026Min = cfg.hourlyRate > 0 && cfg.hourlyRate < NZ_CONSTANTS.MIN_WAGE_2026;
  return {
    config: cfg,
    basePay,
    holidayPay8Pct,
    totalGross,
    effectiveHourly,
    below2025Min,
    below2026Min
  };
}

function computePublicHoliday(rawConfig) {
  const cfg = normalizeConfig(rawConfig);
  const basePay = cfg.hourlyRate * cfg.pubHours;
  const timeAndHalfPay = cfg.hourlyRate * NZ_CONSTANTS.PUBLIC_HOLIDAY_MULT * cfg.pubHours;
  const premiumExtra = timeAndHalfPay - basePay;
  const altDaysEarned = cfg.isOwd && cfg.pubHours > 0 ? 1 : 0;
  const altDayValue = altDaysEarned ? cfg.hourlyRate * cfg.usualDayHours : 0;
  const combinedValue = timeAndHalfPay + altDayValue;
  const effectiveHourly = cfg.hourlyRate * NZ_CONSTANTS.PUBLIC_HOLIDAY_MULT;
  return {
    config: cfg,
    basePay,
    timeAndHalfPay,
    premiumExtra,
    altDaysEarned,
    altDayValue,
    combinedValue,
    effectiveHourly
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    NZ_CONSTANTS,
    normalizeConfig,
    computeFinalPay,
    computeCasual8Pct,
    computePublicHoliday
  };
}
