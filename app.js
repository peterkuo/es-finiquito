'use strict';

const el = id => document.getElementById(id);
const storageKey = 'es-finiquito.language';
const stateKey = 'es-finiquito.state.v1';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

const DEFAULT_STATE = Object.freeze({
  schemaVersion: 1,
  monthlyGross: 2200,
  numPagas: 14,
  pagaAccrual: 'semestral',
  dismissalType: 'unfair',
  startDate: '2022-03-01',
  endDate: '2026-06-15',
  vacAnnualDays: 30,
  vacTakenDays: 5,
  irpfPct: 15
});

let state = loadState();
let lastUndoSnapshot = null;
let toastTimer = 0;

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  const durationMs = options.durationMs ?? 1800;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (options.canUndo && undoBtn) {
    undoBtn.hidden = false;
    toast.classList.add('has-action');
  } else if (undoBtn) {
    undoBtn.hidden = true;
    toast.classList.remove('has-action');
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show', 'has-action');
    if (undoBtn) undoBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

function loadState() {
  try {
    const raw = localStorage.getItem(stateKey);
    if (!raw) return normalizeConfig(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return normalizeConfig(DEFAULT_STATE);
    return normalizeConfig(parsed);
  } catch {
    return normalizeConfig(DEFAULT_STATE);
  }
}

function saveState() {
  try {
    localStorage.setItem(stateKey, JSON.stringify({ ...state, schemaVersion: 1 }));
  } catch {
    // Ignore storage quota or private mode restrictions cleanly.
  }
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(storageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function formatEur(amount) {
  const val = Number.isFinite(amount) ? amount : 0;
  return '€' + val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatEurShort(amount) {
  const val = Number.isFinite(amount) ? amount : 0;
  return '€' + Math.round(val).toLocaleString('en-US');
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle;
  el('appTitle').textContent = t.appTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) {
    const node = el(id);
    if (node) node.setAttribute('aria-label', t[id]);
  }
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  const moreApps = el('moreApps');
  if (moreApps) moreApps.setAttribute('aria-label', t.moreAppsAria);
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'es-finiquito', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  render();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(storageKey, choice);
    else localStorage.removeItem(storageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

const shareBtn = el('share');
if (shareBtn) {
  shareBtn.onclick = async () => {
    const code = currentLang();
    const t = messages[code];
    const url = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
    const title = document.title;
    const summary = url ? `${title} — ${url}` : title;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(url ? { title, text: title, url } : { title, text: title });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(summary);
        showToast(t.shareCopied);
        return;
      } catch {}
    }
    try {
      const area = document.createElement('textarea');
      area.value = summary;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.append(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      showToast(ok ? t.shareCopied : t.shareFailed);
    } catch {
      showToast(t.shareFailed);
    }
  };
}

function svgEl(tag, attrs = {}, text = '') {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  if (text) node.textContent = text;
  return node;
}

function renderBreakdownBar(res) {
  const svg = el('breakdownSvg');
  if (!svg) return;
  const W = 640;
  const H = 52;
  const barY = 12;
  const barH = 28;
  const total = res.totalGross;
  const nodes = [];

  if (total <= 0) {
    nodes.push(svgEl('rect', { x: 0, y: barY, width: W, height: barH, rx: 8, fill: '#e2e0d5' }));
    svg.replaceChildren(...nodes);
    return;
  }

  const parts = [
    { val: res.remainingSalary, color: '#4d6b7a' },
    { val: res.vacationPay, color: '#b8822c' },
    { val: res.pagasExtras, color: '#9c5b43' },
    { val: res.indemnity, color: '#2f5746' }
  ].filter(p => p.val > 0);

  nodes.push(svgEl('rect', { x: 0, y: barY, width: W, height: barH, rx: 8, fill: '#e2e0d5' }));

  const clip = svgEl('clipPath', { id: 'barClip' });
  clip.appendChild(svgEl('rect', { x: 0, y: barY, width: W, height: barH, rx: 8 }));
  const defs = svgEl('defs');
  defs.appendChild(clip);
  nodes.push(defs);

  const g = svgEl('g', { 'clip-path': 'url(#barClip)' });
  let x = 0;
  for (let i = 0; i < parts.length; i++) {
    const w = i === parts.length - 1 ? Math.max(0, W - x) : (parts[i].val / total) * W;
    if (w > 0.5) {
      g.appendChild(svgEl('rect', { x: x.toFixed(2), y: barY, width: w.toFixed(2), height: barH, fill: parts[i].color }));
      if (i > 0) {
        g.appendChild(svgEl('line', { x1: x.toFixed(2), y1: barY, x2: x.toFixed(2), y2: barY + barH, stroke: '#fffef9', 'stroke-width': 2 }));
      }
    }
    x += w;
  }
  nodes.push(g);
  svg.replaceChildren(...nodes);
}

function render() {
  const code = currentLang();
  const t = messages[code];
  const res = computeFiniquito(state);
  state = res.config;

  // Hero card
  const pill = el('statusPill');
  if (res.dateInvalid) {
    pill.dataset.status = 'error';
    pill.textContent = t.statusDateError;
  } else if (state.dismissalType === 'voluntary') {
    pill.dataset.status = 'finiquito';
    pill.textContent = t.statusFiniquitoOnly;
  } else if (state.dismissalType === 'temp_end') {
    pill.dataset.status = 'taxed';
    pill.textContent = t.statusTaxedIndemnity;
  } else {
    pill.dataset.status = 'exempt';
    pill.textContent = t.statusExempt;
  }

  el('totalGrossValue').textContent = formatEur(res.totalGross);
  el('netApprox').textContent = t.netApprox
    .replace('{net}', formatEur(res.totalNet))
    .replace('{ss}', (res.ssRate * 100).toFixed(2))
    .replace('{irpf}', String(state.irpfPct));

  el('heroFiniquito').textContent = formatEur(res.finiquitoGross);
  el('heroIndemnityLabel').textContent = state.dismissalType === 'temp_end'
    ? t.heroIndemnityTaxed
    : t.heroIndemnity;
  el('heroIndemnity').textContent = formatEur(res.indemnity);

  // Segmented controls
  for (const btn of document.querySelectorAll('[data-type]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.type === state.dismissalType));
  }
  for (const btn of document.querySelectorAll('[data-pagas]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.pagas) === state.numPagas));
  }
  for (const btn of document.querySelectorAll('[data-accrual]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.accrual === state.pagaAccrual));
  }

  // Inputs sync
  const salInput = el('monthlyGross');
  if (document.activeElement !== salInput) salInput.value = String(state.monthlyGross);
  el('annualEquiv').textContent = t.annualEquiv
    .replace('{annual}', formatEurShort(res.annualGross))
    .replace('{daily}', formatEur(res.dailySalary));

  const irpfInput = el('irpfPct');
  if (document.activeElement !== irpfInput) irpfInput.value = String(state.irpfPct);
  el('ssNote').textContent = t.ssNote.replace('{ss}', (res.ssRate * 100).toFixed(2));

  const startInput = el('startDate');
  if (document.activeElement !== startInput) startInput.value = state.startDate;
  const endInput = el('endDate');
  if (document.activeElement !== endInput) endInput.value = state.endDate;

  if (res.dateInvalid) {
    el('tenureNote').textContent = t.tenureInvalid;
  } else {
    const years = Math.floor(res.totalMonths / 12);
    const remMonths = res.totalMonths % 12;
    const tpl = (state.dismissalType === 'unfair' && res.usedPre2012Tranche)
      ? t.tenurePre2012
      : t.tenureNote;
    el('tenureNote').textContent = tpl
      .replace('{years}', String(years))
      .replace('{remMonths}', String(remMonths))
      .replace('{months}', String(res.totalMonths));
  }

  const vacAnnualInput = el('vacAnnual');
  if (document.activeElement !== vacAnnualInput) vacAnnualInput.value = String(state.vacAnnualDays);
  const vacTakenInput = el('vacTaken');
  if (document.activeElement !== vacTakenInput) vacTakenInput.value = String(state.vacTakenDays);

  if (res.vacExcessDays > 0) {
    el('vacNote').textContent = t.vacExcessNote.replace('{excess}', res.vacExcessDays.toFixed(1));
  } else {
    el('vacNote').textContent = t.vacNote
      .replace('{pending}', res.vacPendingDays.toFixed(1))
      .replace('{accrued}', res.vacAccruedDays.toFixed(1));
  }

  // Breakdown grid
  el('bdSalary').textContent = formatEur(res.remainingSalary);
  el('bdSalarySub').textContent = t.bdSalarySub
    .replace('{worked}', String(res.workedDaysInMonth))
    .replace('{dim}', String(res.daysInExitMonth));

  el('bdVac').textContent = formatEur(res.vacationPay);
  el('bdVacSub').textContent = t.bdVacSub.replace('{days}', res.vacPendingDays.toFixed(1));

  el('bdPagas').textContent = formatEur(res.pagasExtras);
  el('bdPagasSub').textContent = state.numPagas === 14 ? t.bdPagasSub14 : t.bdPagasSub12;

  el('bdIndemnity').textContent = formatEur(res.indemnity);
  el('bdIndemnitySub').textContent = (res.indemnityCapped ? t.bdIndemnityCapped : t.bdIndemnitySub)
    .replace('{days}', res.indemnityDays.toFixed(1));

  // Comparison strip
  el('compObjective').textContent = formatEur(res.compObjective);
  el('compUnfair').textContent = formatEur(res.compUnfair);
  el('compDelta').textContent = '+' + formatEur(res.compDelta);

  renderBreakdownBar(res);
}

// Event wiring
for (const btn of document.querySelectorAll('[data-type]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, dismissalType: btn.dataset.type });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-pagas]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, numPagas: Number(btn.dataset.pagas) });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-accrual]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, pagaAccrual: btn.dataset.accrual });
    saveState();
    render();
  };
}

function updateField(key, val) {
  state = normalizeConfig({ ...state, [key]: val });
  saveState();
  render();
}

el('salaryDown').onclick = () => updateField('monthlyGross', state.monthlyGross - 100);
el('salaryUp').onclick = () => updateField('monthlyGross', state.monthlyGross + 100);
el('monthlyGross').oninput = () => {
  const v = Number(el('monthlyGross').value);
  if (Number.isFinite(v) && v >= 500) updateField('monthlyGross', v);
};
el('monthlyGross').onblur = () => { el('monthlyGross').value = String(state.monthlyGross); };

el('irpfDown').onclick = () => updateField('irpfPct', state.irpfPct - 1);
el('irpfUp').onclick = () => updateField('irpfPct', state.irpfPct + 1);
el('irpfPct').oninput = () => {
  const v = Number(el('irpfPct').value);
  if (Number.isFinite(v) && v >= 0 && v <= 47) updateField('irpfPct', v);
};
el('irpfPct').onblur = () => { el('irpfPct').value = String(state.irpfPct); };

el('startDate').onchange = () => updateField('startDate', el('startDate').value);
el('endDate').onchange = () => updateField('endDate', el('endDate').value);

el('vacAnnualDown').onclick = () => updateField('vacAnnualDays', state.vacAnnualDays - 1);
el('vacAnnualUp').onclick = () => updateField('vacAnnualDays', state.vacAnnualDays + 1);
el('vacAnnual').oninput = () => {
  const v = Number(el('vacAnnual').value);
  if (Number.isFinite(v) && v >= 20) updateField('vacAnnualDays', v);
};
el('vacAnnual').onblur = () => { el('vacAnnual').value = String(state.vacAnnualDays); };

el('vacTakenDown').onclick = () => updateField('vacTakenDays', state.vacTakenDays - 1);
el('vacTakenUp').onclick = () => updateField('vacTakenDays', state.vacTakenDays + 1);
el('vacTaken').oninput = () => {
  const v = Number(el('vacTaken').value);
  if (Number.isFinite(v) && v >= 0) updateField('vacTakenDays', v);
};
el('vacTaken').onblur = () => { el('vacTaken').value = String(state.vacTakenDays); };

el('copySummary').onclick = async () => {
  const code = currentLang();
  const t = messages[code];
  const res = computeFiniquito(state);
  const typeLabels = {
    unfair: t.typeUnfair,
    objective: t.typeObjective,
    temp_end: t.typeTempEnd,
    voluntary: t.typeVoluntary
  };
  const text = t.summaryTemplate
    .replace('{type}', typeLabels[state.dismissalType])
    .replace('{start}', state.startDate)
    .replace('{end}', state.endDate)
    .replace('{months}', String(res.totalMonths))
    .replace('{pagas}', String(state.numPagas))
    .replace('{sal}', formatEur(res.remainingSalary))
    .replace('{vac}', formatEur(res.vacationPay))
    .replace('{extras}', formatEur(res.pagasExtras))
    .replace('{fin}', formatEur(res.finiquitoGross))
    .replace('{ind}', formatEur(res.indemnity))
    .replace('{gross}', formatEur(res.totalGross))
    .replace('{net}', formatEur(res.totalNet));
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      showToast(t.copied);
    } else {
      showToast(t.copyFallback);
    }
  } catch {
    showToast(t.copyFallback);
  }
};

el('resetBtn').onclick = () => {
  lastUndoSnapshot = { ...state };
  state = normalizeConfig(DEFAULT_STATE);
  saveState();
  render();
  showToast(messages[currentLang()].resetDone, { durationMs: 4200, canUndo: true });
};

undoBtn.onclick = () => {
  if (!lastUndoSnapshot) return;
  state = normalizeConfig(lastUndoSnapshot);
  lastUndoSnapshot = null;
  saveState();
  render();
  clearTimeout(toastTimer);
  toast.classList.remove('show', 'has-action');
  undoBtn.hidden = true;
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
};

// Global keyboard shortcut '?' to open Help when not typing in an input
document.addEventListener('keydown', event => {
  if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (!dialog.open) {
      event.preventDefault();
      dialog.showModal();
    }
  }
});

// Global error boundary fallback
window.addEventListener('error', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});
window.addEventListener('unhandledrejection', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});

translate();
