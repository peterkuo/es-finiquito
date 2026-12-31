/* Auto-generated single-engine calc.js by webapp-kit/tools/compile-calc.mjs (v1.2).
 * Source of truth: tools/calculator-kit/descriptor.json -> calc-descriptor.js + calc-kit.js.
 */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.esFiniquitoCalc = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, (root) => {
  'use strict';

  const CK = (typeof module === 'object' && module.exports)
    ? require('./calc-kit.js')
    : root.CalculatorKit;
  const DESC = (typeof module === 'object' && module.exports)
    ? require('./calc-descriptor.js')
    : root.CalculatorDescriptor;

  if (!CK || !DESC) {
    throw new Error('es-finiquito: calc-kit.js and calc-descriptor.js must be loaded before calc.js');
  }

  const engine = CK.createCalculatorEngine(DESC);

  const LAW_META = Object.freeze({
    ruleSetId: "es-finiquito-2026",
    region: "ES",
    taxYear: 2026,
    effectiveFrom: "2012-02-12",
    effectiveTo: "2026-12-31",
    reviewDue: "2027-01-15",
    authority: "Boletín Oficial del Estado (BOE) & Consejo General del Poder Judicial (CGPJ) — Real Decreto Legislativo 2/2015 (Estatuto de los Trabajadores Arts. 38, 49, 53 & 56), Ley 35/2006 (LIRPF Art. 7.e €180,000 exemption), TGSS 2026",
    officialUrl: "https://www.boe.es/buscar/act.php?id=BOE-A-2015-11430",
    currency: "EUR",
    timeZone: "Europe/Madrid"
  });

  const STORAGE_KEYS = Object.freeze({
    stateV2: 'es-finiquito-state-v2',
    mirrorV2: 'es-finiquito-mirror-v2',
    optIn: 'es-finiquito-optin-v2',
    optInGen: 'es-finiquito-optingen-v2',
    lang: 'es-finiquito-lang-v1'
  });

  const DEFAULTS = Object.freeze({
  "grossAnnualSalaryEur": "36500.00",
  "serviceYears": "5.00",
  "terminationType": "improcedente",
  "unpaidDays": "0",
  "unusedVacationDays": "0.0",
  "proratedPagasEur": "0.00",
  "irpfPct": "15.00"
});

  const PRESETS = Object.freeze({
  "improcedente5y": {
    "grossAnnualSalaryEur": "36500.00",
    "serviceYears": "5.00",
    "terminationType": "improcedente",
    "unpaidDays": "0",
    "unusedVacationDays": "0.0",
    "proratedPagasEur": "0.00",
    "irpfPct": "15.00"
  },
  "objetivo5y": {
    "grossAnnualSalaryEur": "36500.00",
    "serviceYears": "5.00",
    "terminationType": "objetivo",
    "unpaidDays": "0",
    "unusedVacationDays": "0.0",
    "proratedPagasEur": "0.00",
    "irpfPct": "15.00"
  },
  "cap24m": {
    "grossAnnualSalaryEur": "36500.00",
    "serviceYears": "30.00",
    "terminationType": "improcedente",
    "unpaidDays": "0",
    "unusedVacationDays": "0.0",
    "proratedPagasEur": "0.00",
    "irpfPct": "15.00"
  },
  "voluntariaFin": {
    "grossAnnualSalaryEur": "36500.00",
    "serviceYears": "5.00",
    "terminationType": "voluntaria",
    "unpaidDays": "15",
    "unusedVacationDays": "10.0",
    "proratedPagasEur": "1500.00",
    "irpfPct": "15.00"
  }
});

  const DEFAULT_EVAL_DATE = '2026-06-01';

  function createDefaultRuntimeState() {
    return { ...DEFAULTS };
  }

  function normalizeOutputVal(v) {
    if (typeof v === 'bigint') {
      const n = Number(v);
      return Number.isSafeInteger(n) ? n : v.toString();
    }
    return v;
  }

  function evaluate(input, options) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) {
      return { ok: false, reason: 'invalid-input', errorField: null, errors: [] };
    }
    const evalDate = (options && Object.prototype.hasOwnProperty.call(options, 'evaluationDate') && options.evaluationDate !== undefined)
      ? options.evaluationDate
      : DEFAULT_EVAL_DATE;

    const res = engine.evaluate(input, { evaluationDate: evalDate });
    if (!res || !res.actionsAllowed) {
      const firstErr = Array.isArray(res?.errors) && res.errors.length ? res.errors[0] : null;
      return {
        ok: false,
        reason: res?.reason || firstErr?.code || 'validation-error',
        errorField: res?.errorField || firstErr?.field || (res?.reason === 'invalid-evaluation-date' ? 'evaluationDate' : null),
        errors: res?.errors || []
      };
    }

    const out = {
      ok: true,
      ruleSetId: res.snapshot.ruleSetId,
      evaluationDate: res.snapshot.evaluationDate
    };
    for (const [k, v] of Object.entries(res.snapshot.outputs || {})) {
      out[k] = normalizeOutputVal(v);
    }
    return out;
  }

  function evaluateRuntimeWithDrafts(state, drafts, options) {
    const merged = { ...(state || DEFAULTS), ...(drafts || {}) };
    return evaluate(merged, options);
  }

  function isValidStateV2(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false;
    for (const k of Object.keys(DEFAULTS)) {
      if (!Object.prototype.hasOwnProperty.call(raw, k)) return false;
      if (typeof raw[k] !== 'string' && typeof raw[k] !== 'number') return false;
    }
    return evaluate(raw).ok === true;
  }

  return Object.freeze({
    LAW_META,
    STORAGE_KEYS,
    DEFAULTS,
    PRESETS,
    DEFAULT_EVAL_DATE,
    createDefaultRuntimeState,
    isValidStateV2,
    compute: evaluate,
    computeEsFiniquito: evaluate,
    evaluateRuntimeWithDrafts
  });
});
