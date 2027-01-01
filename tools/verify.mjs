import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import { fixedHTML } from './history.mjs';
import { offlineHTML } from './offline.mjs';
import { isAllowedPreviewFile } from './preview.mjs';
import { validateDirectoryNames } from './directory-names.mjs';

const { messages, detectLanguage } = createRequire(import.meta.url)('../locales.js');
const calc = createRequire(import.meta.url)('../calc.js');
const read = file => readFileSync(file, 'utf8').replaceAll('\r\n', '\n');

test('manual update instructions require a visible update control', () => {
  const page = read('index.html');
  assert.match(page, /id="update"[^>]*hidden[^>]*>[^<]*<\/button>\s*<p data-text="browserUpdates"/);
  assert.match(read('style.css'), /#update\[hidden\]\s*\{\s*display:\s*none/);
  assert.match(page, /id="offline"[\s\S]*?<\/a>\s*<p data-text="downloadHelp"/);
  assert.doesNotMatch(read('offline.html'), /data-text="(?:updates|browserUpdates|downloadHelp)"/);
});

test('(A)-class NZ-only en UI, complete labels and primary language fallback', () => {
  assert.deepEqual(Object.keys(messages).sort(), ['en']);
  for (const [lang, t] of Object.entries(messages)) {
    assert.equal(detectLanguage([lang]), lang);
    for (const field of Object.keys(messages.en)) assert.ok(t[field]?.trim(), lang + ' ' + field);
    for (const [, field] of read('index.html').matchAll(/data-text="([^"]+)"/g)) assert.ok(t[field], lang + ' ' + field);
  }
  assert.equal(detectLanguage(['en-NZ', 'en-US']), 'en');
  assert.equal(detectLanguage(['zh-TW', 'en']), 'en');
  assert.equal(detectLanguage(['ja-JP']), 'en');
  assert.equal(detectLanguage(['pl-PL', 'fr-FR']), 'en');
  assert.equal(detectLanguage([], 'mi-NZ'), 'en');
});

test('NZ Holidays Act calculation accuracy across final pay, OWP vs AWE, 8%, and 1.5x public holidays', () => {
  // 1. Over 12m: AWE > OWP (65000 / 52 = 1250 > 1200)
  const f1 = calc.computeFinalPay({
    tenure: 'over12',
    owpWeekly: 1200,
    gross12m: 65000,
    daysPerWeek: 5,
    entitledWeeks: 2,
    grossSinceAnniv: 18000,
    altDays: 1,
    advanceOrPaid: 0,
    includeEntitledIn8Pct: true
  });
  assert.equal(f1.aweWeekly, 1250);
  assert.equal(f1.appliedWeekly, 1250);
  assert.equal(f1.rateSource, 'awe');
  assert.equal(f1.entitledPayout, 2500);
  assert.equal(f1.altDayPayout, 240);
  assert.equal(f1.eightPctBase, 18000 + 2500 + 240);
  assert.ok(Math.abs(f1.eightPctGross - 20740 * 0.08) < 1e-6);
  assert.ok(Math.abs(f1.totalPayout - (2500 + 240 + 20740 * 0.08)) < 1e-6);
  assert.equal(f1.fourWeekValue, 5000);

  // 2. OWP > AWE + s.25 toggle OFF + deduction floor at 0
  const f2 = calc.computeFinalPay({
    tenure: 'over12',
    owpWeekly: 1500,
    gross12m: 52000,
    daysPerWeek: 5,
    entitledWeeks: 1,
    grossSinceAnniv: 10000,
    altDays: 0,
    advanceOrPaid: 500,
    includeEntitledIn8Pct: false
  });
  assert.equal(f2.rateSource, 'owp');
  assert.equal(f2.appliedWeekly, 1500);
  assert.equal(f2.eightPctBase, 10000);
  assert.equal(f2.eightPctGross, 800);
  assert.equal(f2.totalPayout, 1500 + 800 - 500);

  const floored = calc.computeFinalPay({
    tenure: 'under12',
    owpWeekly: 1000,
    grossSinceAnniv: 2000,
    altDays: 0,
    advanceOrPaid: 9999
  });
  assert.equal(floored.entitledPayout, 0);
  assert.equal(floored.totalPayout, 0);

  // 3. Casual 8% + 2025/2026 minimum wage boundary checks
  const c25 = calc.computeCasual8Pct({ hourlyRate: 23.50, hoursWorked: 20 });
  assert.equal(c25.basePay, 470);
  assert.ok(Math.abs(c25.holidayPay8Pct - 37.6) < 1e-6);
  assert.ok(Math.abs(c25.totalGross - 507.6) < 1e-6);
  assert.equal(c25.below2025Min, false);
  assert.equal(c25.below2026Min, true);

  const c26 = calc.computeCasual8Pct({ hourlyRate: 23.95, hoursWorked: 10 });
  assert.equal(c26.below2025Min, false);
  assert.equal(c26.below2026Min, false);

  // 4. Public holiday 1.5x + OWD alternative day vs non-OWD
  const pOwd = calc.computePublicHoliday({ hourlyRate: 30, pubHours: 6, usualDayHours: 8, isOwd: true });
  assert.equal(pOwd.timeAndHalfPay, 270);
  assert.equal(pOwd.altDaysEarned, 1);
  assert.equal(pOwd.altDayValue, 240);
  assert.equal(pOwd.combinedValue, 510);

  const pNoOwd = calc.computePublicHoliday({ hourlyRate: 30, pubHours: 6, usualDayHours: 8, isOwd: false });
  assert.equal(pNoOwd.timeAndHalfPay, 270);
  assert.equal(pNoOwd.altDaysEarned, 0);
  assert.equal(pNoOwd.altDayValue, 0);
  assert.equal(pNoOwd.combinedValue, 270);
});

test('one portable file with same version, full license, and dual traffic placement', () => {
  const html = read('offline.html');
  assert.equal(html, offlineHTML(), 'Rebuild with node tools/offline.mjs');
  assert.ok(html.includes(read('LICENSE').trimEnd()));
  assert.match(read('version.js').trim(), /^const RELEASE = 'v(?:\d{3}|[1-9]\d{3,})';$/);
  assert.ok(html.includes(read('version.js').trim()));
  const stripped = html
    .replace(/<a id="moreApps" href="https:\/\/peterkuo\.github\.io\/webApps\/" target="_blank" rel="noopener noreferrer" data-text="moreApps">[^<]*<\/a>/g, '')
    .replace(/<a id="feedback" href="https:\/\/peterkuo\.github\.io\/webApps\/feedback\/\?[^"]*" target="_blank" rel="noopener noreferrer" data-text="feedback">[^<]*<\/a>/g, '');
  assert.doesNotMatch(stripped, /(?:href|src)\s*=|goatcounter|google-site-verification/i);
  assert.match(html, /id="moreApps" href="https:\/\/peterkuo\.github\.io\/webApps\/" target="_blank" rel="noopener noreferrer"/);
  assert.match(html, /id="feedback" href="https:\/\/peterkuo\.github\.io\/webApps\/feedback\/\?app=nz-holiday-pay&amp;lang=en"/);
  assert.match(read('index.html'), /<dialog\b[^>]*aria-labelledby="guide"[\s\S]*?id="share"[\s\S]*?id="moreApps"[\s\S]*?<\/dialog>/);
  assert.doesNotMatch(read('index.html').replace(/<dialog\b[\s\S]*?<\/dialog>/, ''), /id="moreApps"|https:\/\/peterkuo\.github\.io\/webApps\//);
  assert.doesNotMatch(read('style.css'), /@import\b|url\(/i);
  assert.match(read('index.html'), /href="\.\/offline\.html" download=/);
  assert.match(read('index.html'), /data-region="NZ"/);
});

test('keyboard shortcuts trigger the download link', () => {
  let keydown, calls = 0;
  runInNewContext(read('download.js'), { document: {
    addEventListener(type, fn) { if (type === 'keydown') keydown = fn; },
    getElementById(id) { assert.equal(id, 'offline'); return { click() { calls++; } }; }
  } });
  for (const [ctrlKey, metaKey] of [[false, true], [true, false], [false, false]]) {
    keydown({ ctrlKey, metaKey, key: 's', cancelable: true, preventDefault() {} });
  }
  assert.equal(calls, 2);
});

test('cache and home screen assets are local', () => {
  const files = new Set();
  const self = { registration: { scope: 'https://example.org/project/' }, addEventListener() {} };
  runInNewContext(read('sw.js') + '\nfor (const f of files) seen.add(f);',
    { self, seen: files, importScripts() {}, RELEASE: 'test' });
  for (const f of files) assert.ok(f.startsWith('./') && existsSync(f), f);
  for (const [, url] of read('index.html').matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) assert.ok(files.has(url), url);
  const manifest = JSON.parse(read('manifest.webmanifest'));
  assert.equal(manifest.scope, './');
  assert.equal(manifest.start_url, './');
  for (const icon of manifest.icons) assert.ok(files.has(icon.src), icon.src);
});

test('Help distinguishes browser and installed updates from fixed offline files', () => {
  const page = read('index.html');
  const file = read('offline.html');
  assert.match(page, /id="update".*data-text="checkUpdate"/);
  assert.match(page, /id="update"[\s\S]*?data-text="browserUpdates"[\s\S]*?id="offline"[\s\S]*?data-text="downloadHelp"/);
  assert.match(file, /data-text="fixedVersion"/);
  assert.doesNotMatch(file, /data-text="updates"|serviceWorker|location\.reload|id="offline"|id="update"|\bfetch\(/);
  for (const t of Object.values(messages)) {
    for (const key of ['checking', 'latest', 'updated', 'updateFailed', 'checkUpdate']) assert.ok(t[key]?.trim());
    assert.ok(t.updates.includes(t.checkUpdate) && t.downloadHelp.includes('HTML'));
    assert.ok(t.updates && t.browserUpdates && t.updates !== t.browserUpdates && t.fixedVersion.includes('HTML'));
  }
  assert.match(page, /<dialog\b(?:(?!<\/dialog>)[\s\S])*id="update"/);
});

test('a download keeps the blank HTML for the displayed release', async () => {
  const file = read('offline.html');
  for (const match of [true, false]) {
    const link = { href: './offline.html' };
    const urls = [];
    runInNewContext(read('version.js') + '\n' + read('download.js'), {
      document: { getElementById: () => link, addEventListener() {} },
      installedMode: true, window: { caches: {} }, navigator: { serviceWorker: { ready: Promise.resolve({ scope: 'https://example.org/app/' }) } },
      caches: { match: async (url, options) => {
        assert.equal(options.cacheName, 'webapp:https://example.org/app/:manual');
        return new Response(match ? file : file.replace(read('version.js').trim(), "const RELEASE = 'other';"));
      } },
      URL: { createObjectURL(blob) { urls.push(blob); return 'blob:snapshot'; } }
    });
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(link.href, match ? 'blob:snapshot' : './offline.html');
    if (match) assert.equal(await urls[0].text(), file);
  }
});

test('opening and worker replacement keep the installed release until a manual request', async () => {
  const events = {}, calls = [], replies = [];
  let online = 2, installed = 2;
  const version = n => new Response("const RELEASE = 'v00" + n + "';");
  const cache = {
    match: async () => version(installed),
    addAll: async requests => {
      calls.push('install');
      assert.ok(requests.length > 5);
      if (online === 4) throw Error('incomplete download');
      installed = online;
    }
  };
  const self = { registration: { scope: 'https://example.org/app/' },
    addEventListener(type, fn) { events[type] = fn; }, skipWaiting() {}, clients: { claim() {} } };
  runInNewContext(read('sw.js'), { self, Request: class {},
    caches: { open: async () => cache, keys: async () => ['webapp:https://example.org/other/:manual'] },
    fetch: async url => { calls.push(url); return version(online); } });
  let ready;
  const event = { waitUntil(p) { ready = p; }, ports: [{ postMessage: n => replies.push(n) }] };
  for (const stage of ['install', 'activate']) {
    events[stage](event);
    await ready;
  }
  assert.deepEqual(calls, []);
  for (online of [2, 3, 4]) {
    events.message({ ...event, data: 'check-and-update' });
    await ready;
  }
  assert.deepEqual(calls, ['./version.js', './version.js', 'install', './version.js', 'install']);
  assert.deepEqual(replies, [2, 3, null]);
  assert.equal(installed, 3);
});

test('only a click checks for updates and reloads only when dialog is open', async () => {
  for (const dialogOpen of [true, false]) {
    let checks = 0, reloads = 0;
    const hint = { dataset: { text: 'browserUpdates' } };
    const elements = { update: {}, updateStatus: { dataset: {} }, language: { addEventListener() {} } };
    const document = { documentElement: { lang: 'en' }, visibilityState: 'visible',
      getElementById: id => elements[id],
      querySelector: q => q === '[data-text="browserUpdates"]' ? hint : q === 'dialog' ? { open: dialogOpen } : null };
    const active = { postMessage(message, [port]) {
      assert.equal(message, 'check-and-update');
      checks++;
      port.postMessage(10);
    } };
    const navigator = { standalone: true, serviceWorker: { controller: active, register: async () => ({}), ready: Promise.resolve({ active }) } };
    runInNewContext(read('site.js'), { document, navigator, messages, RELEASE: 'v009',
      matchLanguage: () => null, URLSearchParams, MessageChannel, setTimeout, clearTimeout,
      location: { protocol: 'https:', search: '', reload: () => reloads++ } });
    assert.equal(hint.dataset.text, 'updates');
    assert.equal(hint.textContent, messages.en.updates);
    assert.equal(checks, 0);
    await elements.update.onclick();
    assert.equal(checks, 1);
    assert.equal(reloads, dialogOpen ? 1 : 0);
    assert.equal(elements.updateStatus.textContent, messages.en.updated);
  }
});

test('reserve extra space below the top inset', () => {
  assert.match(read('index.html'), /viewport-fit=cover/);
  const css = read('style.css');
  assert.match(css, /calc\(env\(safe-area-inset-top,\s*0px\) \+ var\(--top-gap\)\)/);
  assert.match(css, /--top-gap:\s*[1-9]\d*px/);
});

test('localized public directory names cover all 18 languages', () => {
  const names = JSON.parse(read('tools/directory-names.json'));
  assert.deepEqual(Object.keys(names).sort(),
    'en zh-TW zh-CN ja ko es pt fr de it ru tr ar hi bn id vi th'.split(' ').sort());
  validateDirectoryNames(names, 'nz-holiday-pay');
});

test('browser launches advance independently from installed windows, including offline retries', async () => {
  const scope = 'https://example.org/app/';
  const events = {}, state = { manual: 1, browser: 1 };
  let online = 2, checks = 0, broken = false;
  const version = n => new Response("const RELEASE = 'v00" + n + "';");
  const mode = key => key.split(':').at(-1);
  const caches = {
    open: async key => ({
      match: async () => version(state[mode(key)]),
      addAll: async () => { if (broken) throw Error('offline'); state[mode(key)] = online; }
    }),
    match: async (file, { cacheName }) => new Response('<head></head><script src="./app.js"></script>' + state[mode(cacheName)])
  };
  const self = { registration: { scope }, addEventListener(k, fn) { events[k] = fn; } };
  runInNewContext(read('sw.js'), { self, caches, Request: class {}, Response, URL, setTimeout, clearTimeout,
    fetch: async () => { checks++; return version(online); } });
  async function open(search) {
    let result;
    events.fetch({ request: { url: scope + search, mode: 'navigate', method: 'GET' }, respondWith(p) { result = p; } });
    return (await result).text();
  }
  assert.match(await open('?lang=ja'), /navigator.standalone/);
  assert.match(await open('?__launch=installed'), /__assets=installed.*1$/);
  assert.equal(checks, 0);
  assert.match(await open('?__launch=browser'), /__assets=browser.*2$/);
  assert.equal(checks, 1);
  online = 3; broken = true;
  assert.match(await open('?__launch=browser'), /__assets=browser.*2$/);
  assert.equal(checks, 2);
  broken = false;
  assert.match(await open('?__launch=installed'), /__assets=installed.*1$/);
  assert.equal(checks, 2);
  assert.match(await open('?__launch=browser'), /__assets=browser.*3$/);
  assert.deepEqual(state, { manual: 1, browser: 3 });
});

test('one public GoatCounter visit, isolated from private URLs and offline use', () => {
  const entry = 'https://peterkuo.github.io/nz-holiday-pay/';
  const code = read('site.js').split('// Count public page visits only.')[1].split('// End page count.')[0];
  function simulate(url, online = true, frame = false) {
    const hits = [], handlers = new Set();
    const document = {
      visibilityState: 'hidden', title: 'private',
      addEventListener: (_, fn) => handlers.add(fn),
      removeEventListener: (_, fn) => handlers.delete(fn)
    };
    const self = {};
    runInNewContext(code.slice(code.indexOf('\n')), {
      location: new URL(url), navigator: { onLine: online }, window: { self, top: frame ? {} : self },
      document, fetch: (u, options) => { hits.push([new URL(u), options]); return Promise.reject(Error('blocked')); }
    });
    assert.equal(hits.length, 0);
    document.visibilityState = 'visible';
    for (let i = 0; i < 2; i++) for (const fn of handlers) fn();
    return hits;
  }
  for (const suffix of ['?lang=ja&room=private#private', 'index.html']) {
    const hits = simulate(entry + suffix);
    assert.equal(hits.length, 1);
    const [[u, options]] = hits;
    assert.equal(u.origin + u.pathname, 'https://taione.goatcounter.com/count');
    assert.deepEqual([...u.searchParams.keys()], ['p', 't', 'rnd']);
    assert.equal(u.searchParams.get('p'), '/nz-holiday-pay/');
    assert.equal(u.searchParams.get('t'), 'nz-holiday-pay');
    assert.equal(options.credentials, 'omit');
    assert.equal(options.referrerPolicy, 'origin');
  }
  for (const addr of ['file:///nz-holiday-pay/index.html', 'http://localhost/nz-holiday-pay/',
    'https://example.org/nz-holiday-pay/', entry + 'other.html', entry + 'offline.html', entry + 'nested/']) {
    assert.equal(simulate(addr).length, 0);
  }
  assert.equal(simulate(entry, false).length, 0);
  assert.equal(simulate(entry, true, true).length, 0);
});

test('history stays on demand, separate from offline files and automatic upgrades', () => {
  const page = read('index.html'), worker = read('sw.js');
  assert.match(page, /<dialog\b[^>]*aria-labelledby="guide"[\s\S]*?id="versions"[\s\S]*?<\/dialog>/);
  assert.match(page, /src="\.\/versions\.js"/);
  assert.ok(worker.includes("'./versions.js'"));
  assert.doesNotMatch(worker, /\.\/history\//);
  assert.doesNotMatch(read('offline.html'), /id="versions"|\.\/history\/|src="\.\/versions\.js"/);
  for (const t of Object.values(messages)) {
    for (const key of ['pastTitle', 'pastCurrent', 'pastHint', 'openPast', 'savePast', 'pastAll',
        'pastLoading', 'pastEmpty', 'pastUnavailable']) assert.ok(t[key]?.trim(), key);
  }
});

test('archive index is complete, newest first, with isolated, fixed, licensed copies', () => {
  const rows = JSON.parse(read('history/index.json'));
  const blocked = JSON.parse(read('tools/blocked-versions.json'));
  assert.ok(Array.isArray(rows) && Array.isArray(blocked));
  const files = ['index.json'];
  let previous = Infinity;
  for (const version of blocked) assert.match(version, /^v\d{3,}$/);
  for (const { version, date, commit } of rows) {
    assert.match(version, /^v\d{3,}$/);
    assert.ok(!blocked.includes(version), version + ' is blocked');
    assert.match(date, /^\d{4}-\d{2}-\d{2}$/);
    assert.match(commit, /^[0-9a-f]{40}$/);
    const number = Number(version.slice(1));
    assert.ok(number > 0 && number < previous);
    previous = number;
    const file = version + '.html';
    files.push(file);
    const html = read('history/' + file);
    assert.ok(html.includes("const RELEASE = '" + version + "';"));
    assert.match(html, /Content-Security-Policy.*default-src 'none'/);
    assert.match(html, /MIT License/);
    assert.doesNotMatch(html, /serviceWorker|goatcounter|indexedDB|sessionStorage|\bfetch\s*\(/i);
    for (const call of html.matchAll(/localStorage\.\w+\((.*)/g)) {
      assert.ok(call[1].startsWith("'archive:nz-holiday-pay:" + version + ":' + "), file);
    }
  }
  assert.deepEqual(readdirSync('history').sort(), files.sort());
});

test('archive builder refuses networked, unlicensed or unsupported storage copies', () => {
  const html = read('offline.html'), license = read('LICENSE');
  const version = html.match(/const RELEASE = '(v\d+)';/)[1];
  assert.match(fixedHTML(html, version, license), /Content-Security-Policy/);
  assert.throws(() => fixedHTML(html + 'fetch(url)', version, license));
  assert.throws(() => fixedHTML(html, version, ''));
  assert.throws(() => fixedHTML(html + 'localStorage.clear()', version, license));
});

test('preview server allows every local asset referenced by index.html and sw.js', () => {
  const files = new Set();
  const self = { registration: { scope: 'https://example.org/project/' }, addEventListener() {} };
  runInNewContext(read('sw.js') + '\nfor (const f of files) seen.add(f);',
    { self, seen: files, importScripts() {}, RELEASE: 'test' });
  for (const [, url] of read('index.html').matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) files.add(url);
  for (const f of files) {
    if (f === './') continue;
    const rel = f.replace(/^\.\//, '');
    assert.ok(isAllowedPreviewFile(rel), 'preview.mjs must allow ' + rel);
  }
});

test('interactive controls with ids in index.html are wired in scripts', () => {
  const html = read('index.html');
  const scripts = readdirSync('.').filter(f => f.endsWith('.js') && f !== 'sw.js').map(read).join('\n');
  const dialogFormCloseIds = new Set(
    [...html.matchAll(/<form[^>]*method="dialog"[^>]*>[\s\S]*?<\/form>/gi)]
      .flatMap(m => [...m[0].matchAll(/<button\b[^>]*\bid="([^"]+)"/gi)].map(b => b[1]))
  );
  for (const [, tag, id] of html.matchAll(/<(button|select|input)\b[^>]*\bid="([^"]+)"/gi)) {
    if (dialogFormCloseIds.has(id)) continue;
    const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const wired = new RegExp(`(['"\`#])${escaped}\\b`).test(scripts);
    assert.ok(wired, `Orphan <${tag} id="${id}"> in index.html is never referenced by any script`);
  }
});

test('LAW_META completeness and reviewDue warning logic (R130/R196)', () => {
  for (const key of ['region', 'taxYear', 'effectiveFrom', 'reviewDue', 'authority', 'officialUrl', 'timeZone']) {
    assert.ok(calc.LAW_META[key], `LAW_META missing ${key}`);
  }
  assert.equal(calc.LAW_META.region, 'NZ');
  assert.equal(calc.LAW_META.reviewDue, '2027-04-01');
  assert.equal(calc.checkReviewDue(new Date('2027-01-01T00:00:00Z')).due, false);
  assert.equal(calc.checkReviewDue(new Date('2027-04-02T00:00:00Z')).due, true);
  assert.match(read('index.html'), /id="reviewBanner"/);
});

test('calculator-kit adapter satisfies all independent oracle cases and exact cent identities', () => {
  const oracleDoc = JSON.parse(read('tools/oracles/index.json'));
  assert.ok(oracleDoc.cases.length >= 30);
  for (const oc of oracleDoc.cases) {
    const res = calc.evaluateWithKit(oc.input, { evaluationDate: oc.evaluationDate || '2026-06-01' });
    assert.equal(res.actionsAllowed, true, `${oc.id} rejected: ${res.reason}`);
    for (const [k, v] of Object.entries(oc.expected)) {
      const raw = res.snapshot.outputs[k];
      assert.deepEqual(typeof raw === 'bigint' ? raw.toString() : raw, v, `${oc.id}.${k}`);
    }
  }
  const outOfYear = calc.evaluateWithKit(oracleDoc.cases[0].input, { evaluationDate: '2027-01-01' });
  assert.equal(outOfYear.actionsAllowed, false);
  assert.equal(outOfYear.status, 'notApplicable');
  assert.equal(calc.computeCasual8Pct({ hourlyRate: 26, hoursWorked: 40 }).annualEquiv, 80);
});

test('revision-safe storage migrates v1 to v2, mirrors back for rollback, and survives corrupt storage', () => {
  const kit = createRequire(import.meta.url)('../calc-kit.js');
  const mem = new Map();
  const adapter = {
    get: k => (mem.has(k) ? mem.get(k) : null),
    set: (k, v) => { mem.set(k, String(v)); return true; },
    remove: k => { mem.delete(k); return true; }
  };
  mem.set('nz-holiday-pay.state.v1', JSON.stringify({
    schemaVersion: 1, mode: 'casual', tenure: 'under12', owpWeekly: 1400, gross12m: 72800,
    daysPerWeek: 4, entitledWeeks: 1, grossSinceAnniv: 12000, altDays: 2, advanceOrPaid: 0,
    includeEntitledIn8Pct: false, hourlyRate: 30, hoursWorked: 16, pubHours: 8, usualDayHours: 8, isOwd: true
  }));
  const opts = {
    appId: 'nz-holiday-pay',
    legacyKey: 'nz-holiday-pay.state.v1',
    v2Key: 'nz-holiday-pay.state.v2',
    targetSchemaVersion: 2,
    defaultState: { ...calc.normalizeConfig({}), schemaVersion: 2 },
    validateV2: s => Boolean(s && s.schemaVersion === 2 && ['final', 'casual', 'public'].includes(s.mode)),
    transformV1ToV2: v1 => ({ ...calc.normalizeConfig(v1), schemaVersion: 2 }),
    projectV2ToV1: v2 => ({ lossless: true, v1State: calc.normalizeConfig(v2) }),
    adapter
  };
  const s1 = kit.createRevisionSafeStorage(opts);
  const loaded = s1.load();
  assert.equal(loaded.status, 'migrated-v1-to-v2');
  assert.equal(loaded.state.mode, 'casual');
  assert.equal(loaded.state.hourlyRate, 30);
  const saved = s1.save({ ...loaded.state, hourlyRate: 32.5, mode: 'public' });
  assert.equal(saved.saved, true);
  assert.equal(saved.mirrorSaved, true);
  assert.equal(JSON.parse(mem.get('nz-holiday-pay.state.v1')).hourlyRate, 32.5);
  mem.set('nz-holiday-pay.state.v2', '{corrupt');
  const s2 = kit.createRevisionSafeStorage(opts);
  assert.equal(s2.load().status, 'corrupt-v2-preserved');
});
