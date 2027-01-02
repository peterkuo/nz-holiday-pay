'use strict';

const el = id => document.getElementById(id);
const storageKey = 'nz-holiday-pay.language';
const stateKey = 'nz-holiday-pay.state.v1';
const stateV2Key = 'nz-holiday-pay.state.v2';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');
const reviewBanner = el('reviewBanner');

const kitRef = typeof globalThis !== 'undefined' ? globalThis.CalculatorKit : null;

const DEFAULT_STATE = Object.freeze({
  schemaVersion: 1,
  mode: 'final',
  tenure: 'over12',
  owpWeekly: 1200,
  gross12m: 65000,
  daysPerWeek: 5,
  entitledWeeks: 2,
  grossSinceAnniv: 18000,
  altDays: 1,
  advanceOrPaid: 0,
  includeEntitledIn8Pct: true,
  hourlyRate: 28,
  hoursWorked: 20,
  pubHours: 8,
  usualDayHours: 8,
  isOwd: true
});

function isValidStateObject(obj) {
  return Boolean(
    obj &&
    typeof obj === 'object' &&
    !Array.isArray(obj) &&
    ['final', 'casual', 'public'].includes(obj.mode) &&
    ['over12', 'under12'].includes(obj.tenure)
  );
}

const revisionStore = kitRef && typeof kitRef.createRevisionSafeStorage === 'function'
  ? kitRef.createRevisionSafeStorage({
      appId: 'nz-holiday-pay',
      legacyKey: stateKey,
      v2Key: stateV2Key,
      targetSchemaVersion: 2,
      defaultState: { ...DEFAULT_STATE, schemaVersion: 2 },
      validateV2: obj => Boolean(obj && obj.schemaVersion === 2 && isValidStateObject(obj)),
      transformV1ToV2: v1 => ({ ...normalizeConfig(v1), schemaVersion: 2 }),
      projectV2ToV1: v2 => ({ lossless: true, v1State: normalizeConfig(v2) })
    })
  : null;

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
  if (revisionStore) {
    try {
      const loaded = revisionStore.load();
      return normalizeConfig(loaded && loaded.state ? loaded.state : DEFAULT_STATE);
    } catch {
      return normalizeConfig(DEFAULT_STATE);
    }
  }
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
  if (revisionStore) {
    try {
      const res = revisionStore.save({ ...state, schemaVersion: 2 });
      if (res && res.conflict && res.reason === 'external-tab-conflict' && res.externalState) {
        return res;
      }
      return res;
    } catch {
      return null;
    }
  }
  try {
    localStorage.setItem(stateKey, JSON.stringify({ ...state, schemaVersion: 1 }));
  } catch {
    // Ignore storage quota or private mode restrictions cleanly.
  }
  return null;
}

window.addEventListener('storage', event => {
  if (!revisionStore) return;
  if (event.key === stateV2Key || event.key === stateKey || event.key === null) {
    const loaded = revisionStore.reloadFromExternal();
    if (loaded && loaded.state) {
      state = normalizeConfig(loaded.state);
      render();
    }
  }
});

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(storageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function fmtMoney(n) {
  return Number(n).toLocaleString('en-NZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function fmtNzd(n) {
  return 'NZ$' + fmtMoney(n);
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
    const params = new URLSearchParams({ app: 'nz-holiday-pay', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  if (reviewBanner && typeof LAW_META !== 'undefined' && LAW_META.reviewDue) {
    const reviewStatus = typeof checkReviewDue === 'function'
      ? checkReviewDue(new Date())
      : { due: new Date().toISOString().slice(0, 10) > LAW_META.reviewDue };
    reviewBanner.hidden = !reviewStatus.due;
    reviewBanner.textContent = reviewStatus.due
      ? t.reviewDueNotice.replace('{due}', LAW_META.reviewDue)
      : '';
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

function renderBarChart(rows) {
  const svg = el('comparisonSvg');
  if (!svg) return;
  const W = 640;
  const left = 158;
  const right = 132;
  const barW = W - left - right;
  const maxVal = Math.max(1, ...rows.map(r => r.value));
  const nodes = [];

  rows.forEach((row, idx) => {
    const y = 16 + idx * 40;
    const w = Math.max(row.value > 0 ? 4 : 0, (row.value / maxVal) * barW);
    nodes.push(svgEl('text', {
      x: left - 12, y: y + 18,
      'text-anchor': 'end', fill: '#5b665e', 'font-size': 16.5, 'font-weight': 600
    }, row.label));
    nodes.push(svgEl('rect', {
      x: left, y, width: barW, height: 26, rx: 6,
      fill: '#ebe8dd'
    }));
    if (w > 0) {
      nodes.push(svgEl('rect', {
        x: left, y, width: w, height: 26, rx: 6,
        fill: row.accent ? '#2f5746' : row.warn ? '#9a5b13' : '#96a097'
      }));
    }
    nodes.push(svgEl('text', {
      x: left + barW + 12, y: y + 18,
      'text-anchor': 'start', fill: row.accent ? '#2f5746' : '#252f28',
      'font-size': 16.5, 'font-weight': 700
    }, fmtNzd(row.value)));
  });

  svg.replaceChildren(...nodes);
}

function syncInputValue(id, value) {
  const input = el(id);
  if (input && document.activeElement !== input) input.value = String(value);
}

function render() {
  const code = currentLang();
  const t = messages[code];
  state = normalizeConfig(state);

  for (const btn of document.querySelectorAll('[data-mode]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.mode === state.mode));
  }
  el('panelFinal').hidden = state.mode !== 'final';
  el('panelCasual').hidden = state.mode !== 'casual';
  el('panelPublic').hidden = state.mode !== 'public';

  el('s25Toggle').checked = state.includeEntitledIn8Pct;

  const pill = el('statusPill');

  if (state.mode === 'final') {
    const res = computeFinalPay(state);
    el('heroLabel').textContent = t.heroLabelFinal;
    el('heroValue').textContent = fmtNzd(res.totalPayout);

    if (state.tenure === 'under12') {
      pill.dataset.status = 'warn';
      pill.textContent = t.statusUnder12;
      el('heroSub').textContent = t.heroSubFinalUnder12.replace('{alt}', String(state.altDays));
    } else {
      pill.dataset.status = 'safe';
      if (res.owpWeekly > res.aweWeekly) pill.textContent = t.statusOwpWins;
      else if (res.aweWeekly > res.owpWeekly) pill.textContent = t.statusAweWins;
      else pill.textContent = t.statusEqualRate;
      el('heroSub').textContent = t.heroSubFinalOver12
        .replace('{rate}', fmtMoney(res.appliedWeekly))
        .replace('{source}', res.rateSource.toUpperCase())
        .replace('{alt}', String(state.altDays));
    }

    el('heroFootLabel').textContent = t.heroFootFinalLabel;
    el('heroFootValue').textContent = fmtNzd(res.fourWeekValue);

    for (const btn of document.querySelectorAll('[data-tenure]')) {
      btn.setAttribute('aria-pressed', String(btn.dataset.tenure === state.tenure));
    }
    for (const btn of document.querySelectorAll('[data-dpw]')) {
      btn.setAttribute('aria-pressed', String(Number(btn.dataset.dpw) === state.daysPerWeek));
    }

    el('entitledWeeksField').hidden = state.tenure === 'under12';
    el('grossSinceLabel').textContent = state.tenure === 'under12' ? t.grossSinceStartLabel : t.grossSinceAnnivLabel;
    el('aweHint').textContent = t.aweHint.replace('{awe}', fmtMoney(res.aweWeekly));

    syncInputValue('owpWeekly', state.owpWeekly);
    syncInputValue('gross12m', state.gross12m);
    syncInputValue('entitledWeeks', state.entitledWeeks);
    syncInputValue('grossSinceAnniv', state.grossSinceAnniv);
    syncInputValue('altDays', state.altDays);
    syncInputValue('advanceOrPaid', state.advanceOrPaid);

    el('chartTitle').textContent = t.chartTitleFinal;
    renderBarChart([
      { label: 'OWP / week', value: res.owpWeekly, accent: state.tenure === 'over12' && res.rateSource === 'owp' },
      { label: 'AWE / week', value: res.aweWeekly, accent: state.tenure === 'over12' && res.rateSource === 'awe' },
      { label: 'Final payout', value: res.totalPayout, accent: true }
    ]);

    el('bd1Label').textContent = t.bd1Final;
    el('bd1Value').textContent = fmtNzd(res.entitledPayout);
    el('bd2Label').textContent = t.bd2Final;
    el('bd2Value').textContent = fmtNzd(res.eightPctGross);
    el('bd3Label').textContent = t.bd3Final;
    el('bd3Value').textContent = fmtNzd(res.altDayPayout);
    el('bd4Label').textContent = t.bd4Final;
    el('bd4Value').textContent = res.deduction > 0 ? '−' + fmtNzd(res.deduction) : fmtNzd(0);
  } else if (state.mode === 'casual') {
    const res = computeCasual8Pct(state);
    el('heroLabel').textContent = t.heroLabelCasual;
    el('heroValue').textContent = fmtNzd(res.totalGross);
    el('heroSub').textContent = t.heroSubCasual
      .replace('{eff}', fmtMoney(res.effectiveHourly))
      .replace('{base}', fmtMoney(state.hourlyRate));

    if (res.below2025Min) {
      pill.dataset.status = 'warn';
      pill.textContent = t.statusBelowMin25;
    } else if (res.below2026Min) {
      pill.dataset.status = 'warn';
      pill.textContent = t.statusBelowMin26;
    } else {
      pill.dataset.status = 'safe';
      pill.textContent = t.statusCasualOk;
    }

    el('heroFootLabel').textContent = t.heroFootCasualLabel;
    el('heroFootValue').textContent = fmtNzd(res.holidayPay8Pct);

    syncInputValue('casualRate', state.hourlyRate);
    syncInputValue('casualHours', state.hoursWorked);

    for (const btn of document.querySelectorAll('[data-rate-preset]')) {
      btn.setAttribute('aria-pressed', String(Number(btn.dataset.ratePreset) === state.hourlyRate));
    }

    el('chartTitle').textContent = t.chartTitleCasual;
    renderBarChart([
      { label: 'Base wages', value: res.basePay, accent: false },
      { label: '+8% Holiday pay', value: res.holidayPay8Pct, warn: true },
      { label: 'Total gross', value: res.totalGross, accent: true }
    ]);

    el('bd1Label').textContent = t.bd1Casual;
    el('bd1Value').textContent = fmtNzd(res.basePay);
    el('bd2Label').textContent = t.bd2Casual;
    el('bd2Value').textContent = fmtNzd(res.holidayPay8Pct);
    el('bd3Label').textContent = t.bd3Casual;
    el('bd3Value').textContent = fmtNzd(res.effectiveHourly) + '/h';
    el('bd4Label').textContent = t.bd4Casual;
    el('bd4Value').textContent = fmtNzd(res.annualEquiv);
  } else {
    const res = computePublicHoliday(state);
    el('heroLabel').textContent = t.heroLabelPublic;
    el('heroValue').textContent = fmtNzd(res.timeAndHalfPay);

    if (res.altDaysEarned) {
      pill.dataset.status = 'safe';
      pill.textContent = t.statusPubAlt;
      el('heroSub').textContent = t.heroSubPublicAlt
        .replace('{val}', fmtMoney(res.altDayValue))
        .replace('{h}', String(state.usualDayHours));
    } else {
      pill.dataset.status = 'muted';
      pill.textContent = state.isOwd ? t.statusPubZeroHours : t.statusPubNoAlt;
      el('heroSub').textContent = state.isOwd ? t.heroSubPublicZeroHours : t.heroSubPublicNoAlt;
    }

    el('heroFootLabel').textContent = t.heroFootPublicLabel;
    el('heroFootValue').textContent = fmtNzd(res.combinedValue);

    el('usualDayField').hidden = !state.isOwd;
    for (const btn of document.querySelectorAll('[data-owd]')) {
      btn.setAttribute('aria-pressed', String((btn.dataset.owd === 'true') === state.isOwd));
    }
    for (const btn of document.querySelectorAll('[data-pub-preset]')) {
      btn.setAttribute('aria-pressed', String(Number(btn.dataset.pubPreset) === state.hourlyRate));
    }

    syncInputValue('pubRate', state.hourlyRate);
    syncInputValue('pubHours', state.pubHours);
    syncInputValue('usualDayHours', state.usualDayHours);

    el('chartTitle').textContent = t.chartTitlePublic;
    renderBarChart([
      { label: '1.0× Base', value: res.basePay, accent: false },
      { label: '1.5× Worked', value: res.timeAndHalfPay, accent: true },
      { label: 'Pay + Alt. day', value: res.combinedValue, accent: res.altDaysEarned > 0 }
    ]);

    el('bd1Label').textContent = t.bd1Public;
    el('bd1Value').textContent = fmtNzd(res.basePay);
    el('bd2Label').textContent = t.bd2Public;
    el('bd2Value').textContent = fmtNzd(res.premiumExtra);
    el('bd3Label').textContent = t.bd3Public;
    el('bd3Value').textContent = fmtNzd(res.timeAndHalfPay);
    el('bd4Label').textContent = t.bd4Public;
    el('bd4Value').textContent = res.altDaysEarned ? fmtNzd(res.altDayValue) : 'NZ$0.00';
  }
}

function patchState(partial) {
  state = normalizeConfig({ ...state, ...partial });
  saveState();
  render();
}

for (const btn of document.querySelectorAll('[data-mode]')) {
  btn.onclick = () => patchState({ mode: btn.dataset.mode });
}
for (const btn of document.querySelectorAll('[data-tenure]')) {
  btn.onclick = () => patchState({ tenure: btn.dataset.tenure });
}
for (const btn of document.querySelectorAll('[data-dpw]')) {
  btn.onclick = () => patchState({ daysPerWeek: Number(btn.dataset.dpw) });
}
for (const btn of document.querySelectorAll('[data-rate-preset]')) {
  btn.onclick = () => patchState({ hourlyRate: Number(btn.dataset.ratePreset) });
}
for (const btn of document.querySelectorAll('[data-pub-preset]')) {
  btn.onclick = () => patchState({ hourlyRate: Number(btn.dataset.pubPreset) });
}
for (const btn of document.querySelectorAll('[data-owd]')) {
  btn.onclick = () => patchState({ isOwd: btn.dataset.owd === 'true' });
}

el('s25Toggle').onchange = () => patchState({ includeEntitledIn8Pct: el('s25Toggle').checked });

function wireNumberField(inputId, downId, upId, key, step, min = 0) {
  const input = el(inputId);
  el(downId).onclick = () => patchState({ [key]: Math.max(min, state[key] - step) });
  el(upId).onclick = () => patchState({ [key]: state[key] + step });
  input.oninput = () => {
    const v = Number(input.value);
    if (Number.isFinite(v) && v >= min) patchState({ [key]: v });
  };
  input.onblur = () => { input.value = String(state[key]); };
}

wireNumberField('owpWeekly', 'owpDown', 'owpUp', 'owpWeekly', 50, 0);
wireNumberField('gross12m', 'gross12mDown', 'gross12mUp', 'gross12m', 1000, 0);
wireNumberField('entitledWeeks', 'weeksDown', 'weeksUp', 'entitledWeeks', 0.5, 0);
wireNumberField('grossSinceAnniv', 'annivDown', 'annivUp', 'grossSinceAnniv', 500, 0);
wireNumberField('altDays', 'altDown', 'altUp', 'altDays', 1, 0);
wireNumberField('advanceOrPaid', 'advDown', 'advUp', 'advanceOrPaid', 200, 0);
wireNumberField('casualRate', 'casualRateDown', 'casualRateUp', 'hourlyRate', 1, 0);
wireNumberField('casualHours', 'casualHoursDown', 'casualHoursUp', 'hoursWorked', 2, 0);
wireNumberField('pubRate', 'pubRateDown', 'pubRateUp', 'hourlyRate', 1, 0);
wireNumberField('pubHours', 'pubHoursDown', 'pubHoursUp', 'pubHours', 1, 0);
wireNumberField('usualDayHours', 'usualDown', 'usualUp', 'usualDayHours', 0.5, 0.5);

el('copySummary').onclick = async () => {
  const code = currentLang();
  const t = messages[code];
  let text = '';
  if (state.mode === 'final') {
    const res = computeFinalPay(state);
    text = t.summaryFinal
      .replace('{tenure}', state.tenure === 'over12' ? t.tenureOver12 : t.tenureUnder12)
      .replace('{owp}', fmtMoney(res.owpWeekly))
      .replace('{awe}', fmtMoney(res.aweWeekly))
      .replace('{applied}', fmtMoney(res.appliedWeekly))
      .replace('{wks}', String(state.entitledWeeks))
      .replace('{entitled}', fmtMoney(res.entitledPayout))
      .replace('{eight}', fmtMoney(res.eightPctGross))
      .replace('{alt}', String(state.altDays))
      .replace('{altPay}', fmtMoney(res.altDayPayout))
      .replace('{total}', fmtMoney(res.totalPayout));
  } else if (state.mode === 'casual') {
    const res = computeCasual8Pct(state);
    text = t.summaryCasual
      .replace('{rate}', fmtMoney(state.hourlyRate))
      .replace('{hrs}', String(state.hoursWorked))
      .replace('{base}', fmtMoney(res.basePay))
      .replace('{eight}', fmtMoney(res.holidayPay8Pct))
      .replace('{total}', fmtMoney(res.totalGross))
      .replace('{eff}', fmtMoney(res.effectiveHourly));
  } else {
    const res = computePublicHoliday(state);
    text = t.summaryPublic
      .replace('{rate}', fmtMoney(state.hourlyRate))
      .replace('{hrs}', String(state.pubHours))
      .replace('{pay}', fmtMoney(res.timeAndHalfPay))
      .replace('{altText}', res.altDaysEarned ? `+1 paid day (approx. NZ$${fmtMoney(res.altDayValue)})` : state.isOwd ? t.altTextZeroHours : t.altTextNoOwd);
  }
  let copied = false;
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      copied = true;
    }
  } catch {}
  if (!copied) {
    try {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.append(area);
      area.select();
      copied = Boolean(document.execCommand && document.execCommand('copy'));
      area.remove();
    } catch {
      copied = false;
    }
  }
  showToast(copied ? t.copied : t.copyFallback);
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

/* taione-share-result-v1 */
;(function () {
  if (typeof document === 'undefined' || typeof window === 'undefined' || typeof document.getElementById !== 'function') return;
  function getFields() {
    var form = (document.querySelector && (document.querySelector('main form') || document.querySelector('form') || document.querySelector('main'))) || document.body;
    if (!form || typeof form.querySelectorAll !== 'function') return [];
    var out = [];
    var nodes = form.querySelectorAll('input, select');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!el || !el.id || el.id === 'langSelect' || el.id === 'manualCopyArea' || el.id === 'manualCopyInput') continue;
      if (el.type === 'hidden' || el.type === 'file' || el.type === 'button' || el.type === 'submit' || el.type === 'reset') continue;
      out.push(el);
    }
    return out;
  }
  function encodeState() {
    var fields = getFields();
    var obj = {};
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (el.type === 'checkbox') obj[el.id] = el.checked ? 1 : 0;
      else if (el.type === 'radio') { if (el.checked) obj[el.id] = 1; }
      else if (el.value !== '') obj[el.id] = el.value;
    }
    try { return encodeURIComponent(JSON.stringify(obj)); } catch (_) { return ''; }
  }
  function applyHashState() {
    if (typeof location === 'undefined') return;
    var h = location.hash || '';
    if (h.indexOf('#s=') !== 0) return;
    var raw = h.slice(3);
    if (!raw || raw.length > 4096) return;
    var data;
    try { data = JSON.parse(decodeURIComponent(raw)); } catch (_) { return; }
    if (!data || typeof data !== 'object' || Array.isArray(data)) return;
    var fields = getFields();
    var changed = false;
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (!Object.prototype.hasOwnProperty.call(data, el.id)) continue;
      var val = data[el.id];
      if (el.type === 'checkbox') {
        el.checked = Boolean(val);
        if (typeof el.dispatchEvent === 'function' && typeof Event === 'function') el.dispatchEvent(new Event('change', { bubbles: true }));
        changed = true;
      } else if (el.type === 'radio') {
        if (val) { el.checked = true; if (typeof el.dispatchEvent === 'function' && typeof Event === 'function') el.dispatchEvent(new Event('change', { bubbles: true })); changed = true; }
      } else if (typeof val === 'string' || typeof val === 'number') {
        el.value = String(val);
        if (typeof el.dispatchEvent === 'function' && typeof Event === 'function') el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
        changed = true;
      }
    }
    if (changed && typeof window.recalc === 'function') { try { window.recalc(); } catch (_) {} }
  }
  function buildSummary() {
    var lines = [document.title || 'TaiOne'];
    for (var i = 0; i < 4; i++) {
      var v = document.getElementById('kpi' + i + 'Val');
      if (!v) continue;
      var txt = (v.textContent || '').trim();
      if (!txt || txt === '—' || txt === '-') continue;
      var card = typeof v.closest === 'function' ? v.closest('.kpi, .kpi-card, .metric, div') : null;
      var lblEl = card && typeof card.querySelector === 'function' ? card.querySelector('.kpi-label, .label, dt, small, span') : null;
      var lbl = lblEl && lblEl !== v ? (lblEl.textContent || '').trim() : '';
      lines.push(lbl ? (lbl + ': ' + txt) : txt);
    }
    if (lines.length === 1 && typeof document.querySelectorAll === 'function') {
      var dts = document.querySelectorAll('main dt');
      for (var j = 0; j < Math.min(4, dts.length); j++) {
        var dd = dts[j].nextElementSibling;
        if (dd && dd.tagName === 'DD' && (dd.textContent || '').trim() && (dd.textContent || '').trim() !== '—') {
          lines.push((dts[j].textContent || '').trim() + ': ' + (dd.textContent || '').trim());
        }
      }
    }
    var isHttp = typeof location !== 'undefined' && /^https?:$/.test(location.protocol || '');
    var url = '';
    if (isHttp) {
      var enc = encodeState();
      url = location.origin + location.pathname + (location.search || '') + (enc ? '#s=' + enc : '');
      lines.push(url);
    }
    return { title: document.title || 'TaiOne', text: lines.join('\n'), url: url };
  }
  function getMsg(key, fallback) {
    var lang = (document.documentElement && document.documentElement.lang) || 'en';
    var M = (typeof messages === 'object' && messages) ? messages : (window.messages || null);
    if (M) {
      var d = M[lang] || M[lang.split('-')[0]] || M.en;
      if (d && d[key]) return d[key];
    }
    return fallback;
  }
  function initShareResult() {
    applyHashState();
    var btn = document.getElementById('shareResultBtn');
    if (!btn || typeof btn.addEventListener !== 'function') return;
    var copyBtn = document.getElementById('copyBtn');
    if (copyBtn && typeof MutationObserver !== 'undefined') {
      try {
        btn.disabled = !!copyBtn.disabled;
        new MutationObserver(function () { btn.disabled = !!copyBtn.disabled; })
          .observe(copyBtn, { attributes: true, attributeFilter: ['disabled'] });
      } catch (_) {}
    }
    btn.addEventListener('click', function () {
      var payload = buildSummary();
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        var shareData = payload.url ? { title: payload.title, text: payload.text, url: payload.url } : { title: payload.title, text: payload.text };
        navigator.share(shareData).catch(function (err) {
          if (err && err.name === 'AbortError') return;
          fallbackCopy(payload.text, btn);
        });
        return;
      }
      fallbackCopy(payload.text, btn);
    });
  }
  function fallbackCopy(text, btn) {
    var orig = btn.textContent;
    var okMsg = getMsg('shareCopied', 'Copied');
    var showOk = function () {
      btn.textContent = okMsg;
      setTimeout(function () { btn.textContent = getMsg('shareResult', orig); }, 1800);
    };
    if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(showOk).catch(function () { showManual(text); });
    } else {
      showManual(text);
    }
  }
  function showManual(text) {
    var box = document.getElementById('manualCopyBox');
    var area = document.getElementById('manualCopyArea') || document.getElementById('manualCopyInput');
    if (box && area) {
      area.value = text;
      box.hidden = false;
      if (typeof area.focus === 'function') area.focus();
      if (typeof area.select === 'function') area.select();
    }
  }
  try {
    if (document.readyState === 'loading' && typeof document.addEventListener === 'function') {
      document.addEventListener('DOMContentLoaded', initShareResult);
    } else {
      initShareResult();
    }
  } catch (_) {}
})();
