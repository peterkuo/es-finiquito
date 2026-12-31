import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { createCalculatorEngine } from './calculator-kit/runtime/engine.mjs';
import { validateDirectoryNames } from './directory-names.mjs';

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

const calc = require(path.join(root, 'calc.js'));
const shell = require(path.join(root, 'calc-shell.js'));
const descriptor = require(path.join(root, 'calc-descriptor.js'));
const descriptorJson = JSON.parse(read('tools/calculator-kit/descriptor.json'));
const oracles = JSON.parse(read('tools/oracles/index.json'));
const { messages } = require(path.join(root, 'locales.js'));

const BASE_DEFAULTS = Object.fromEntries(descriptor.inputs.map(f => [f.id, String(f.default)]));

test('R219 test scope is versioned, linked and confirmed', () => {
  const profile = JSON.parse(read('tools/test-profile.json'));
  assert.equal(profile.status, 'confirmed');
  assert.equal(profile.checkedVersion, 'v003');
  assert.ok(Array.isArray(profile.tasks) && profile.tasks.length >= 1);
  assert.match(read('docs/HANDOFF.md'), /test-profile\.json/);
  validateDirectoryNames(JSON.parse(read('tools/directory-names.json')));
});

test('HTML invariants, zero inline styles, mobile first-screen 3 metrics, manual copy box, and SHA-256 CSP offline bundle', () => {
  const html = read('index.html');
  assert.match(html, /<html\b[^>]*\blang="es"[^>]*\bdata-region="ES"/);
  assert.doesNotMatch(html, /\sstyle="/);
  assert.match(html, /<dialog\b[^>]*\bid="aboutDialog"[^>]*\baria-labelledby="aboutTitle"/);
  assert.match(html, /id="msTotalVal"/);
  assert.match(html, /id="msSeveranceVal"/);
  assert.match(html, /id="msNetVal"/);
  assert.match(html, /id="manualCopyBox"/);
  const offline = read('offline.html');
  assert.match(offline, /Content-Security-Policy/);
  assert.match(offline, /sha256-/);
  assert.doesNotMatch(offline, /unsafe-inline/i);
  assert.deepStrictEqual(descriptor, descriptorJson);
});

test('Trilingual es + en + zh-TW dictionary completeness (including update & recovery keys)', () => {
  const esKeys = Object.keys(messages.es).sort();
  const enKeys = Object.keys(messages.en).sort();
  const zhKeys = Object.keys(messages['zh-TW']).sort();
  assert.deepStrictEqual(enKeys, esKeys);
  assert.deepStrictEqual(zhKeys, esKeys);
  const html = read('index.html');
  for (const [, field] of html.matchAll(/data-text="([^"]+)"/g)) {
    assert.ok(messages.es[field], `Missing es.${field}`);
    assert.ok(messages.en[field], `Missing en.${field}`);
    assert.ok(messages['zh-TW'][field], `Missing zh-TW.${field}`);
  }
  for (const k of ['checking', 'latest', 'updated', 'updateFailed', 'conflictNotice', 'corruptNotice', 'clearFailedNotice', 'clearCorruptOnly', 'manualCopyLabel']) {
    assert.ok(messages.es[k] && messages.en[k] && messages['zh-TW'][k], `missing key ${k}`);
  }
});

test('T1-URGENT statutory regression guards: exact 12m objetivo cap (1x annual) & 24m improcedente cap (2x annual)', () => {
  const c1 = calc.computeEsFiniquito({ ...BASE_DEFAULTS, grossAnnualSalaryEur: '36500.00', serviceYears: '5.00', terminationType: 'improcedente' }, { evaluationDate: '2026-06-01' });
  assert.equal(c1.ok, true);
  assert.equal(c1.severanceEur, 1650000, 'Case 1: 5y improcedente on €36,500/yr must equal €16,500.00');

  const c2 = calc.computeEsFiniquito({ ...BASE_DEFAULTS, grossAnnualSalaryEur: '36500.00', serviceYears: '5.00', terminationType: 'objetivo' }, { evaluationDate: '2026-06-01' });
  assert.equal(c2.ok, true);
  assert.equal(c2.severanceEur, 1000000, 'Case 2: 5y objetivo on €36,500/yr must equal €10,000.00');

  const c3 = calc.computeEsFiniquito({ ...BASE_DEFAULTS, grossAnnualSalaryEur: '36500.00', serviceYears: '25.00', terminationType: 'objetivo' }, { evaluationDate: '2026-06-01' });
  assert.equal(c3.ok, true);
  assert.equal(c3.severanceEur, 3650000, 'Case 3: 25y objetivo cap must equal 12m = 1x annual (€36,500.00, NOT €36,000)');
  assert.equal(c3.isCapped, true);

  const c4 = calc.computeEsFiniquito({ ...BASE_DEFAULTS, grossAnnualSalaryEur: '36500.00', serviceYears: '30.00', terminationType: 'improcedente' }, { evaluationDate: '2026-06-01' });
  assert.equal(c4.ok, true);
  assert.equal(c4.severanceEur, 7300000, 'Case 4: 30y improcedente cap must equal 24m = 2x annual (€73,000.00, NOT €72,000)');
  assert.equal(c4.isCapped, true);

  const c5 = calc.computeEsFiniquito({ ...BASE_DEFAULTS, grossAnnualSalaryEur: '36500.00', serviceYears: '10.00', terminationType: 'voluntaria' }, { evaluationDate: '2026-06-01' });
  assert.equal(c5.ok, true);
  assert.equal(c5.severanceEur, 0, 'Case 5: voluntary resignation must equal €0.00 severance');
});

test('All 34 independent-hand-calculation Oracles match BOTH computeEsFiniquito AND native descriptor engine', () => {
  const engine = createCalculatorEngine(descriptor);
  assert.ok(oracles.cases.length >= 34);
  for (const c of oracles.cases) {
    assert.equal(c.origin, 'independent-hand-calculation');
    const opt = { evaluationDate: c.evaluationDate };
    const a = calc.computeEsFiniquito(c.input, opt);
    assert.equal(a.ok, true, `calc.js failed on ${c.id}: ${a.reason}`);
    const bRes = engine.evaluate(c.input, opt);
    assert.ok(bRes && bRes.snapshot && bRes.snapshot.outputs, `descriptor engine failed on ${c.id}`);
    const b = bRes.snapshot.outputs;
    for (const [k, exp] of Object.entries(c.expected)) {
      if (typeof exp === 'number') {
        assert.strictEqual(typeof a[k], 'number', `calc.js type mismatch ${c.id}.${k} (got ${typeof a[k]})`);
        assert.strictEqual(a[k], exp, `calc.js mismatch ${c.id}.${k}`);
        assert.strictEqual(Number(b[k]), exp, `descriptor mismatch ${c.id}.${k}`);
      } else {
        assert.strictEqual(a[k], exp, `calc.js mismatch ${c.id}.${k}`);
        assert.strictEqual(b[k], exp, `descriptor mismatch ${c.id}.${k}`);
      }
    }
  }
});

test('Dual-layer input validation rejects malformed dates, out-of-window dates, grouped/3-decimal EUR, out-of-range fields, and invalid enums', () => {
  const engine = createCalculatorEngine(descriptor);

  const badCases = [
    [{ ...BASE_DEFAULTS, grossAnnualSalaryEur: '0.00' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, grossAnnualSalaryEur: '-1.00' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, grossAnnualSalaryEur: '10000000.01' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, grossAnnualSalaryEur: '36,500.00' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, grossAnnualSalaryEur: '36500.123' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, serviceYears: '-0.01' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, serviceYears: '60.01' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, terminationType: 'unfair' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, unpaidDays: '32' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, unusedVacationDays: '60.1' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, proratedPagasEur: '-1.00' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, irpfPct: '47.01' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS }, '2026-02-30'],
    [{ ...BASE_DEFAULTS }, '2012-02-11'],
    [{ ...BASE_DEFAULTS }, '2027-01-01']
  ];

  for (const [inp, dt] of badCases) {
    assert.equal(calc.computeEsFiniquito(inp, { evaluationDate: dt }).ok, false, `calc.js should reject ${JSON.stringify(inp)} @ ${dt}`);
    assert.equal(engine.evaluate(inp, { evaluationDate: dt }).actionsAllowed, false, `native engine should reject ${JSON.stringify(inp)} @ ${dt}`);
  }
});

test('Shell CSV formula-injection guard, clean share URL, and V2 storage opt-in/clear invariants', () => {
  assert.equal(shell.escapeCsvCell('=1+1'), `"'=1+1"`);
  assert.equal(shell.escapeCsvCell('+SUM(A1)'), `"'+SUM(A1)"`);
  assert.equal(shell.getCleanShareUrl('es-finiquito', { protocol: 'file:', origin: 'null', pathname: '/x' }), 'https://peterkuo.github.io/es-finiquito/');
  assert.equal(shell.getCleanShareUrl('es-finiquito', { protocol: 'https:', origin: 'https://example.test', pathname: '/es-finiquito/' }), 'https://example.test/es-finiquito/');
  assert.equal(calc.isValidStateV2(null), false);
  assert.equal(calc.isValidStateV2({ ...BASE_DEFAULTS, terminationType: 'invalid' }), false);
  assert.equal(calc.isValidStateV2(BASE_DEFAULTS), true);
  assert.equal(Object.keys(calc.PRESETS).length, 4);
  for (const [k, p] of Object.entries(calc.PRESETS)) {
    assert.equal(calc.computeEsFiniquito(p).ok, true, `Preset ${k} must evaluate cleanly`);
  }
});
