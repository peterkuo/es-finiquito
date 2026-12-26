'use strict';

// Spanish Finiquito & Dismissal Indemnity Calculation Engine (2025-2026)
// Based on Estatuto de los Trabajadores (RDLeg 2/2015), DT 11ª (2012 reform), Art. 7.e LIRPF, TGSS 2026.

const DISMISSAL_TYPES = ['unfair', 'objective', 'temp_end', 'voluntary'];
const REFORM_CUTOFF_MS = Date.UTC(2012, 1, 12); // 2012-02-12
const REFORM_PREV_DAY_MS = Date.UTC(2012, 1, 11); // 2012-02-11
const TAX_EXEMPT_CAP_EUR = 180000;
const MS_PER_DAY = 86400000;

function clampNumber(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function isValidIsoDate(str) {
  if (typeof str !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(str)) return false;
  const [y, m, d] = str.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

function parseIsoUtc(str, fallback) {
  const s = isValidIsoDate(str) ? str : fallback;
  const [y, m, d] = s.split('-').map(Number);
  return { str: s, y, m, d, ms: Date.UTC(y, m - 1, d) };
}

function isLeapYear(y) {
  return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
}

function daysInMonthUtc(y, m) {
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}

function daysBetweenInclusive(startMs, endMs) {
  if (endMs < startMs) return 0;
  return Math.floor((endMs - startMs) / MS_PER_DAY) + 1;
}

// Under Spanish Supreme Court (TS / CGPJ) doctrine, any fraction of a month counts as 1 full month.
function monthsRoundedUp(startMs, endMs) {
  if (endMs < startMs) return 0;
  const s = new Date(startMs);
  const e = new Date(endMs);
  let months = (e.getUTCFullYear() - s.getUTCFullYear()) * 12 + (e.getUTCMonth() - s.getUTCMonth());
  if (e.getUTCDate() > s.getUTCDate()) months += 1;
  return Math.max(1, months);
}

function normalizeConfig(input = {}) {
  const monthlyGross = clampNumber(input.monthlyGross, 500, 30000, 2200);
  const numPagas = Number(input.numPagas) === 12 ? 12 : 14;
  const pagaAccrual = input.pagaAccrual === 'anual' ? 'anual' : 'semestral';
  const dismissalType = DISMISSAL_TYPES.includes(input.dismissalType) ? input.dismissalType : 'unfair';
  const start = parseIsoUtc(input.startDate, '2022-03-01');
  const end = parseIsoUtc(input.endDate, '2026-06-15');
  const vacAnnualDays = clampNumber(input.vacAnnualDays, 20, 45, 30);
  const vacTakenDays = clampNumber(input.vacTakenDays, 0, 45, 5);
  const irpfPct = clampNumber(input.irpfPct, 0, 47, 15);

  return {
    monthlyGross,
    numPagas,
    pagaAccrual,
    dismissalType,
    startDate: start.str,
    endDate: end.str,
    vacAnnualDays,
    vacTakenDays,
    irpfPct
  };
}

function computeIndemnityForType(type, dailySalary, startMs, endMs) {
  if (endMs < startMs || type === 'voluntary') {
    return {
      amount: 0,
      days: 0,
      monthsPre2012: 0,
      monthsPost2012: 0,
      capped: false,
      usedPre2012Tranche: false
    };
  }

  if (type === 'temp_end') {
    const months = monthsRoundedUp(startMs, endMs);
    const days = (months / 12) * 12;
    return {
      amount: days * dailySalary,
      days,
      monthsPre2012: 0,
      monthsPost2012: months,
      capped: false,
      usedPre2012Tranche: false
    };
  }

  if (type === 'objective') {
    const months = monthsRoundedUp(startMs, endMs);
    const rawDays = (months / 12) * 20;
    const capDays = 360; // 12 mensualidades * 30d
    const days = Math.min(capDays, rawDays);
    return {
      amount: days * dailySalary,
      days,
      monthsPre2012: 0,
      monthsPost2012: months,
      capped: rawDays > capDays,
      usedPre2012Tranche: false
    };
  }

  // Unfair dismissal (Improcedente): DT 11ª ET (45d pre-2012-02-12 + 33d post-2012-02-12)
  let monthsPre = 0;
  let monthsPost = 0;
  if (startMs < REFORM_CUTOFF_MS && endMs >= REFORM_CUTOFF_MS) {
    monthsPre = monthsRoundedUp(startMs, REFORM_PREV_DAY_MS);
    monthsPost = monthsRoundedUp(REFORM_CUTOFF_MS, endMs);
  } else if (endMs < REFORM_CUTOFF_MS) {
    monthsPre = monthsRoundedUp(startMs, endMs);
  } else {
    monthsPost = monthsRoundedUp(startMs, endMs);
  }

  const tramo1Days = (monthsPre / 12) * 45;
  const tramo2Days = (monthsPost / 12) * 33;
  let days;
  let capped = false;
  if (tramo1Days > 720) {
    days = Math.min(1260, tramo1Days);
    capped = tramo1Days > 1260;
  } else {
    const combined = tramo1Days + tramo2Days;
    days = Math.min(720, combined);
    capped = combined > 720;
  }

  return {
    amount: days * dailySalary,
    days,
    monthsPre2012: monthsPre,
    monthsPost2012: monthsPost,
    capped,
    usedPre2012Tranche: monthsPre > 0
  };
}

function computePagasExtras(cfg, startMs, end) {
  if (cfg.numPagas !== 14 || end.ms < startMs) {
    return { total: 0, summer: 0, christmas: 0 };
  }

  const ey = end.y;
  const em = end.m;

  if (cfg.pagaAccrual === 'anual') {
    const sumStart = em <= 6 ? Date.UTC(ey - 1, 6, 1) : Date.UTC(ey, 6, 1);
    const sumEnd = em <= 6 ? Date.UTC(ey, 5, 30) : Date.UTC(ey + 1, 5, 30);
    const sumTotal = daysBetweenInclusive(sumStart, sumEnd);
    const sumFrom = Math.max(startMs, sumStart);
    const sumWorked = end.ms >= sumFrom ? daysBetweenInclusive(sumFrom, end.ms) : 0;
    const summer = cfg.monthlyGross * (sumWorked / sumTotal);

    const xmasStart = Date.UTC(ey, 0, 1);
    const xmasEnd = Date.UTC(ey, 11, 31);
    const xmasTotal = daysBetweenInclusive(xmasStart, xmasEnd);
    const xmasFrom = Math.max(startMs, xmasStart);
    const xmasWorked = end.ms >= xmasFrom ? daysBetweenInclusive(xmasFrom, end.ms) : 0;
    const christmas = cfg.monthlyGross * (xmasWorked / xmasTotal);

    return { total: summer + christmas, summer, christmas };
  }

  // Semestral accrual (standard ET/convenio): H1 (Jan 1 - Jun 30) summer, H2 (Jul 1 - Dec 31) christmas
  if (em <= 6) {
    const h1Start = Date.UTC(ey, 0, 1);
    const h1End = Date.UTC(ey, 5, 30);
    const h1Total = daysBetweenInclusive(h1Start, h1End);
    const from = Math.max(startMs, h1Start);
    const worked = end.ms >= from ? daysBetweenInclusive(from, end.ms) : 0;
    const summer = cfg.monthlyGross * (worked / h1Total);
    return { total: summer, summer, christmas: 0 };
  }

  const h2Start = Date.UTC(ey, 6, 1);
  const h2End = Date.UTC(ey, 11, 31);
  const h2Total = daysBetweenInclusive(h2Start, h2End);
  const from = Math.max(startMs, h2Start);
  const worked = end.ms >= from ? daysBetweenInclusive(from, end.ms) : 0;
  const christmas = cfg.monthlyGross * (worked / h2Total);
  return { total: christmas, summer: 0, christmas };
}

function computeFiniquito(input = {}) {
  const cfg = normalizeConfig(input);
  const start = parseIsoUtc(cfg.startDate, '2022-03-01');
  const end = parseIsoUtc(cfg.endDate, '2026-06-15');
  const dateInvalid = end.ms < start.ms;

  const annualGross = cfg.monthlyGross * cfg.numPagas;
  const dailySalary = annualGross / 365;
  const totalMonths = dateInvalid ? 0 : monthsRoundedUp(start.ms, end.ms);

  // 1. Remaining salary for exit month
  const daysInExitMonth = daysInMonthUtc(end.y, end.m);
  let workedDaysInMonth = 0;
  if (!dateInvalid) {
    const firstDay = (start.y === end.y && start.m === end.m) ? start.d : 1;
    workedDaysInMonth = Math.max(0, end.d - firstDay + 1);
  }
  const remainingSalary = cfg.monthlyGross * (workedDaysInMonth / daysInExitMonth);

  // 2. Unused vacation days YTD
  const daysInExitYear = isLeapYear(end.y) ? 366 : 365;
  const yearStartMs = Date.UTC(end.y, 0, 1);
  const vacFromMs = Math.max(start.ms, yearStartMs);
  const daysInYearWorked = (!dateInvalid && end.ms >= vacFromMs) ? daysBetweenInclusive(vacFromMs, end.ms) : 0;
  const vacAccruedDays = (daysInYearWorked / daysInExitYear) * cfg.vacAnnualDays;
  const vacPendingDays = Math.max(0, vacAccruedDays - cfg.vacTakenDays);
  const vacExcessDays = Math.max(0, cfg.vacTakenDays - vacAccruedDays);
  const vacationPay = vacPendingDays * dailySalary;

  // 3. Prorated 14th-month pagas extras
  const pagas = computePagasExtras(cfg, start.ms, end);

  // 4. Dismissal indemnity
  const indemnity = computeIndemnityForType(cfg.dismissalType, dailySalary, start.ms, end.ms);
  const compObjective = computeIndemnityForType('objective', dailySalary, start.ms, end.ms);
  const compUnfair = computeIndemnityForType('unfair', dailySalary, start.ms, end.ms);

  // 5. Totals & 2026 TGSS / LIRPF net estimation
  const finiquitoGross = remainingSalary + vacationPay + pagas.total;
  const ssRate = cfg.dismissalType === 'temp_end' ? 0.0655 : 0.0650;
  const finiquitoSS = finiquitoGross * ssRate;
  const finiquitoIRPF = finiquitoGross * (cfg.irpfPct / 100);
  const finiquitoNet = Math.max(0, finiquitoGross - finiquitoSS - finiquitoIRPF);

  // Statutory dismissal indemnity (objective/unfair) is IRPF-exempt up to €180,000 (Art. 7.e LIRPF);
  // temp contract end indemnity (12d/yr) is SS-exempt but subject to IRPF.
  let indemnityTaxable = 0;
  if (cfg.dismissalType === 'temp_end') {
    indemnityTaxable = indemnity.amount;
  } else if (cfg.dismissalType === 'objective' || cfg.dismissalType === 'unfair') {
    indemnityTaxable = Math.max(0, indemnity.amount - TAX_EXEMPT_CAP_EUR);
  }
  const indemnityIRPF = indemnityTaxable * (cfg.irpfPct / 100);
  const indemnityNet = Math.max(0, indemnity.amount - indemnityIRPF);

  const totalGross = finiquitoGross + indemnity.amount;
  const totalNet = finiquitoNet + indemnityNet;

  return {
    config: cfg,
    dateInvalid,
    annualGross,
    dailySalary,
    totalMonths,
    workedDaysInMonth,
    daysInExitMonth,
    remainingSalary,
    vacAccruedDays,
    vacPendingDays,
    vacExcessDays,
    vacationPay,
    pagasExtras: pagas.total,
    pagasSummer: pagas.summer,
    pagasChristmas: pagas.christmas,
    indemnity: indemnity.amount,
    indemnityDays: indemnity.days,
    indemnityCapped: indemnity.capped,
    usedPre2012Tranche: indemnity.usedPre2012Tranche,
    finiquitoGross,
    finiquitoSS,
    finiquitoIRPF,
    finiquitoNet,
    indemnityIRPF,
    indemnityNet,
    ssRate,
    totalGross,
    totalNet,
    compObjective: compObjective.amount,
    compUnfair: compUnfair.amount,
    compDelta: Math.max(0, compUnfair.amount - compObjective.amount)
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    DISMISSAL_TYPES,
    normalizeConfig,
    monthsRoundedUp,
    computeIndemnityForType,
    computeFiniquito
  };
}
