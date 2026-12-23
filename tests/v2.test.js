'use strict';
/* Headless Node test harness for Azeem OS v2.
   Run: node tests/v2.test.js
   Loads assets/app.js in a vm with a minimal localStorage stub (no DOM),
   then exercises every view render + the pure helpers. */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const code = fs.readFileSync(path.join(__dirname, '..', 'assets', 'app.js'), 'utf8');
const store = {};
const sandbox = {
  console, setTimeout, clearTimeout,
  localStorage: {
    getItem: k => (k in store ? store[k] : null),
    setItem: (k, v) => { store[k] = String(v); },
    removeItem: k => { delete store[k]; },
  },
  navigator: {},
};
sandbox.globalThis = sandbox;
vm.createContext(sandbox);
vm.runInContext(code, sandbox, { filename: 'assets/app.js' });
const A = sandbox.AzeemOS;
assert(A, 'AzeemOS helpers exported');

let passed = 0;
function check(name, fn) {
  try { fn(); passed++; console.log('  ok -', name); }
  catch (e) { console.error('  FAIL -', name, '\n   ', e.message); process.exitCode = 1; }
}
const eq=(a,b)=>assert.strictEqual(JSON.stringify(a),JSON.stringify(b));
const today = new Date().toISOString().slice(0, 10);
const emptyState = () => Object.fromEntries(A.COLLECTIONS.map(c => [c, []]));

console.log('Views render (seed data):');
A._setState(A.seed());
for (const [id] of A.VIEWS) {
  check('view: ' + id, () => {
    const html = A.RENDER[id]();
    assert.strictEqual(typeof html, 'string');
    assert(html.length > 100, 'html too short: ' + html.length);
  });
}
check('dashboard is simple: greeting, 4 big cards, due now, quick actions', () => {
  A._setState(A.seed());
  const html = A.RENDER.dashboard();
  for (const word of ['Money left','Who owes me','Tasks due','Active projects','Due now',
    'No balances yet','+ Add money','+ Add task','+ Add project'])
    assert(html.includes(word), 'dashboard missing: ' + word);
  assert.strictEqual((html.match(/class="card dash-card"/g) || []).length, 4, 'exactly 4 big cards');
  for (const gone of ['Reel views','Shares tracked','Money In vs Money Out','>Goals<','commandInput'])
    assert(!html.includes(gone), 'dashboard should not show: ' + gone);
  assert(html.includes('data-quick="money-in"') && html.includes('data-quick="task"')
    && html.includes('data-quick="project"'));
  assert(!html.includes('SAMPLE'));
  const css = fs.readFileSync(path.join(__dirname, '..', 'assets', 'styles.css'), 'utf8');
  assert(css.includes('body[data-view="dashboard"] .command-wrap{display:none}'),
    'command bar hidden on dashboard only');
});
check('money view keeps income/expense values with plain labels', () => {
  const html = A.RENDER.money();
  assert(html.includes('value="income"') && html.includes('Money In'));
  assert(html.includes('value="expense"') && html.includes('Money Out'));
});
check('advance pending wording preserved (not received)', () => {
  const st = emptyState();
  st.projects = [{ name: 'P', client: 'C', stage: 'advance', price: 30000, advance: 10000, advanceStatus: 'pending', progress: 0, notes: '' }];
  st.invoices = [{ number: 'INV-1', client: 'C', item: 'CRM', qty: 1, rate: 30000, advance: 10000, status: 'advance pending', date: '2026-12-15' }];
  A._setState(st);
  assert(A.RENDER.projects().includes('not received'));
  assert(A.RENDER.invoices().includes('not received'));
  A._setState(A.seed());
});

console.log('Views render (empty data -> friendly empty states):');
A._setState(emptyState());
for (const [id] of A.VIEWS) {
  check('empty view: ' + id, () => {
    const html = A.RENDER[id]();
    assert(html.length > 100);
  });
}
check('empty states have explanation + add button', () => {
  assert(A.RENDER.money().includes('empty-state'));
  assert(A.RENDER.crm().includes('Add a client'));
  assert(A.RENDER.calendar().includes('Nothing due this month'));
  assert(A.RENDER.reports().includes('Export CSV'));
  assert(A.RENDER.search().includes('Type something to search'));
});

console.log('Totals / reminders:');
check('totals math', () => {
  const s = emptyState();
  s.transactions = [
    { type: 'income', amount: 10000 }, { type: 'income', amount: 5000 },
    { type: 'expense', amount: 2500 }];
  s.projects = [{ price: 30000, advance: 10000, advanceStatus: 'pending' }];
  const t = A.totalsOf(s);
  eq(t, { inc: 15000, exp: 2500, profit: 12500, pending: 20000, advPending: 10000 });
});
check('reminders cover overdue/follow-up/advance/deadline/content + view targets', () => {
  const s = emptyState();
  s.tasks = [{ title: 'Old task', due: '2000-01-01', done: false },
             { title: 'Today task', due: today, done: false },
             { title: 'Done task', due: '2000-01-01', done: true }];
  s.clients = [{ name: 'Lead', followUp: today }];
  s.projects = [{ name: 'CRM', advance: 10000, advanceStatus: 'pending', deadline: '2000-01-01', stage: 'building' }];
  s.content = [{ title: 'Reel', account: '@ai.videosgen', status: 'scheduled', date: today }];
  const r = A.remindersOf(s);
  assert.strictEqual(r.length, 6, JSON.stringify(r));
  assert(r.every(x => x.view && x.text && x.level));
  assert(r.some(x => x.text.includes('not confirmed received')));
});

console.log('Command parser:');
check('expense / income / money in / money out', () => {
  eq(A.parseCommand('add expense 2500 food'),
    { action: 'transaction', type: 'expense', amount: 2500, title: 'food' });
  assert.strictEqual(A.parseCommand('add income 10,000 website').amount, 10000);
  assert.strictEqual(A.parseCommand('add money in 5000 portfolio').type, 'income');
  assert.strictEqual(A.parseCommand('add money out 1500 internet').type, 'expense');
});
check('task tomorrow / remind me / client / project / search / summary / owes', () => {
  const t = A.parseCommand('task call client tomorrow');
  assert.strictEqual(t.action, 'task'); assert.strictEqual(t.title, 'call client');
  assert(t.due > today);
  assert.strictEqual(A.parseCommand('remind me check reels tomorrow').action, 'task');
  assert.strictEqual(A.parseCommand('add client Nimal').name, 'Nimal');
  assert.strictEqual(A.parseCommand('add project Cafe site').name, 'Cafe site');
  eq(A.parseCommand('search Halid'), { action: 'search', query: 'Halid' });
  assert.strictEqual(A.parseCommand('weekly summary').action, 'summary');
  assert.strictEqual(A.parseCommand('who owes me').action, 'owes');
});
check('invalid amount + unknown command', () => {
  assert.strictEqual(A.parseCommand('add expense 0 food').action, 'invalid');
  assert.strictEqual(A.parseCommand('dance for me').action, 'unknown');
});

console.log('Search:');
check('grouped results across collections', () => {
  const st = emptyState();
  st.projects = [{ name: 'CRM job', client: 'Test', stage: 'building', notes: '' }];
  st.invoices = [{ number: 'INV-1', client: 'Test', item: 'CRM system', status: 'advance pending' }];
  st.clients = [{ name: 'Halid', status: 'lead', contact: '', notes: '' }];
  A._setState(st);
  const groups = A.searchAll(A._getState(), 'crm');
  const cols = groups.map(g => g.collection);
  assert(cols.includes('projects') && cols.includes('invoices'), cols.join(','));
  assert(groups.every(g => g.items.length && g.items[0].view));
});
check('search Halid, empty query, no match', () => {
  assert(A.searchAll(A._getState(), 'halid').length >= 1);
  eq(A.searchAll(A._getState(), '  '), []);
  eq(A.searchAll(A._getState(), 'zzzznope'), []);
});

console.log('Calendar events:');
check('tasks/follow-ups/deadlines/scheduled content only', () => {
  const s = emptyState();
  s.tasks = [{ title: 'T', due: today, done: false }];
  s.clients = [{ name: 'C', followUp: today }];
  s.projects = [{ name: 'P', deadline: today }];
  s.content = [{ title: 'Scheduled', account: '@a', status: 'scheduled', date: today },
               { title: 'Idea only', account: '@a', status: 'idea', date: today }];
  const ev = A.calendarEvents(s);
  assert.strictEqual(ev.length, 4);
  assert(ev.some(e => e.kind === 'Client follow-up' && e.view === 'crm'));
});

console.log('Reports + CSV:');
check('monthly profit aggregation', () => {
  const s = emptyState();
  s.transactions = [
    { date: '2026-11-05', type: 'income', amount: 5000 },
    { date: '2026-11-20', type: 'expense', amount: 2000 },
    { date: '2026-12-01', type: 'income', amount: 10000 },
    { date: 'bad-date', type: 'income', amount: 999 }];
  const r = A.monthlyProfitReport(s);
  eq(r.rows, [
    { month: '2026-11', moneyIn: 5000, moneyOut: 2000, profit: 3000 },
    { month: '2026-12', moneyIn: 10000, moneyOut: 0, profit: 10000 }]);
  eq(r.total, { month: 'TOTAL', moneyIn: 15000, moneyOut: 2000, profit: 13000 });
});
check('client + content reports', () => {
  const s = emptyState();
  s.clients = [{ name: 'B', status: 'lead', value: 10000, followUp: '2026-12-25', contact: 'DM' },
               { name: 'A', status: 'quotation', value: 30000, followUp: '2026-12-24', contact: 'WhatsApp' }];
  const cl = A.clientReport(s);
  assert.strictEqual(cl[0].name, 'A'); assert.strictEqual(cl[0].status, 'Price sent');
  s.content = [{ account: '@ai.videosgen', views: 100, likes: 5, shares: 2, follows: 1 },
               { account: '@ai.videosgen', views: 50, likes: 1, shares: 0, follows: 0 },
               { account: '@aztechnovacom', views: 10, likes: 0, shares: 0, follows: 0 }];
  const ct = A.contentReport(s);
  eq(ct[0], { account: '@ai.videosgen', posts: 2, views: 150, likes: 6, shares: 2, follows: 1 });
});
check('CSV generation + escaping', () => {
  assert.strictEqual(A.toCSV(['A', 'B'], [['x,y', 'he said "hi"'], ['line\nbreak', 5]]),
    'A,B\r\n"x,y","he said ""hi"""\r\n"line\nbreak",5');
  const s = emptyState();
  s.transactions = [{ date: '2026-12-01', type: 'income', amount: 5000 }];
  const out = A.reportCSV(s, 'monthly');
  assert(out.filename.endsWith('.csv'));
  assert(out.csv.includes('Month,Money In (Rs.),Money Out (Rs.),Profit (Rs.)'));
  assert(out.csv.includes('2026-12,5000,0,5000'));
  assert(A.reportCSV(s, 'clients').csv.startsWith('Client,Status'));
  assert(A.reportCSV(s, 'content').csv.startsWith('Account,Posts'));
});

console.log('Validation:');
check('required fields + amount > 0', () => {
  assert(A.validateItem('transactions', { title: '', amount: 0 }).length === 2);
  eq(A.validateItem('transactions', { title: 'Food', amount: 2500, date: today }), []);
  assert(A.validateItem('clients', { name: ' ' }).length === 1);
  assert(A.validateItem('tasks', {}).length === 1);
});
check('invoice qty/rate > 0', () => {
  const bad = A.validateItem('invoices', { number: 'X', client: 'Y', qty: 0, rate: -5 });
  assert.strictEqual(bad.length, 2);
  eq(A.validateItem('invoices', { number: 'X', client: 'Y', qty: 1, rate: 30000, advance: 10000 }), []);
});
check('progress 0-100, negatives, real dates', () => {
  assert(A.validateItem('projects', { name: 'P', progress: 150 }).length === 1);
  assert(A.validateItem('goals', { title: 'G', progress: -1 }).length === 1);
  eq(A.validateItem('goals', { title: 'G', progress: 100 }), []);
  assert(A.validateItem('clients', { name: 'C', value: -100 }).length === 1);
  assert(A.validateItem('tasks', { title: 'T', due: '2026-02-30' }).length === 1);
  assert(A.validateItem('tasks', { title: 'T', due: 'not-a-date' }).length === 1);
  eq(A.validateItem('tasks', { title: 'T', due: '' }), []);
  assert.strictEqual(A.isValidDateStr('2024-02-29'), true);
  assert.strictEqual(A.isValidDateStr('2026-02-29'), false);
});

console.log('Undo delete helpers:');
check('remove + restore at original index, no duplicates', () => {
  const s = emptyState();
  s.tasks = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
  const removed = A.removeItem(s, 'tasks', 'b');
  eq(s.tasks.map(t => t.id), ['a', 'c']);
  assert.strictEqual(A.restoreItem(s, 'tasks', removed.item, removed.index), true);
  eq(s.tasks.map(t => t.id), ['a', 'b', 'c']);
  assert.strictEqual(A.restoreItem(s, 'tasks', removed.item, 0), false);
  assert.strictEqual(A.removeItem(s, 'tasks', 'missing'), null);
});

console.log('Seed / v1 preservation:');
check('seed is clean zero: no clients/projects/data, only settings prices', () => {
  const s = A.seed();
  for (const c of A.COLLECTIONS) { assert(Array.isArray(s[c]), c); assert.strictEqual(s[c].length, 0, c + ' must start empty'); }
  assert(!JSON.stringify(s).includes('SAMPLE'));
  const t = A.totalsOf(s);
  assert.strictEqual(t.inc, 0); assert.strictEqual(t.advPending, 0); assert.strictEqual(t.pending, 0); assert.strictEqual(t.profit, 0);
  assert.strictEqual(A.LS_KEY, 'azeem_os_data_v5_zero');
});
check('settings: defaults, persistence, theme, privacy mode, prices, currency', () => {
  assert.strictEqual(A.DEFAULT_SETTINGS.theme, 'dark');
  assert.strictEqual(A.DEFAULT_SETTINGS.pricePortfolio, 5000);
  assert.strictEqual(A.DEFAULT_SETTINGS.priceLanding, 10000);
  assert.strictEqual(A.DEFAULT_SETTINGS.priceAdvertising, 15000);
  A.updateSetting('theme', 'light');
  assert.strictEqual(A.settings().theme, 'light');
  assert.strictEqual(JSON.parse(store[A.SETTINGS_KEY]).theme, 'light', 'persisted to localStorage');
  A.updateSetting('privacyMode', true);
  A._setState(A.seed());
  assert(A.RENDER.dashboard().includes('••••'), 'money hidden in privacy mode');
  A.updateSetting('privacyMode', false);
  A.updateSetting('currency', 'USD');
  assert(A.RENDER.dashboard().includes('$'), 'USD symbol applied');
  A.updateSetting('currency', 'LKR');
  A.updateSetting('theme', 'dark');
  const html = A.RENDER.settings();
  for (const word of ['Profile','Appearance','Light','Language &amp; region','Money &amp; business','Notifications &amp; reminders','Content','Security','Privacy mode','Data','Reset to zero (clean start)','Clear all data','About','AZ TechNova'])
    assert(html.includes(word), 'settings missing: ' + word);
  assert(!html.includes('SAMPLE'));
});
check('help view documents shortcuts + commands', () => {
  A._setState(A.seed());
  const html = A.RENDER.help();
  assert(html.includes('Alt+1') && html.includes('add expense 2500 food'));
  assert(html.includes('welcome checklist'));
});

console.log('Floating tabs + side menu:');
check('mobile floating tile has exactly 5 main tabs', () => {
  eq(A.MOBILE_TABS.map(t => t[2]), ['Home','Money','Projects','Tasks','Settings']);
  const html = A.mobileTabsHtml();
  assert.strictEqual((html.match(/class="tab-btn/g) || []).length, 5);
  assert(html.includes('data-tab="dashboard"') && html.includes('data-tab="settings"'));
  assert(!html.includes('data-tab="more"') && !html.includes('>Menu<'));
  eq(A.MOBILE_TABS.map(t => t[0]), ['dashboard','money','projects','tasks','settings']);
});
check('side menu groups contain every view exactly once', () => {
  const ids = A.SIDE_GROUPS.flatMap(g => g[1]);
  eq([...ids].sort(), A.VIEWS.map(v => v[0]).sort());
  const html = A.sideMenuHtml();
  for (const [id] of A.VIEWS) assert(html.includes(`data-view="${id}"`), 'missing in side menu: ' + id);
  for (const g of ['Main','Business','Personal','App']) assert(html.includes(g), 'missing group ' + g);
});
check('Settings tab active in Settings, no tab active for side-menu views', () => {
  A._setView('settings');
  assert(A.mobileTabsHtml().includes('tab-btn active" data-tab="settings"'));
  A._setView('crm');
  assert(!A.mobileTabsHtml().includes('tab-btn active'));
  A._setView('money');
  assert(A.mobileTabsHtml().includes('tab-btn active" data-tab="money"'));
  A._setView('dashboard');
});

console.log('Floating avatar overlay:');
check('avatar size + bottom reserve clear tile/quick-add', () => {
  eq(A.avatarSizeFor(390), { w: 76, h: 130 });
  eq(A.avatarSizeFor(1440), { w: 93, h: 160 });
  assert(A.avatarBottomReserve(390) >= 160, 'phone reserve clears tile + quick-add');
  assert(A.avatarBottomReserve(1440) >= 90);
});
check('clamp keeps avatar inside viewport', () => {
  const ph = A.avatarSizeFor(390);
  eq(A.clampAvatarPos(-50, -50, 390, 844, ph, 168), { x: 8, y: 8 });
  const c = A.clampAvatarPos(9999, 9999, 390, 844, ph, 168);
  assert.strictEqual(c.x, 390 - 76 - 8);
  assert.strictEqual(c.y, 844 - 130 - 168);
});
check('snap goes to nearest side edge, above tile at bottom', () => {
  const ph = A.avatarSizeFor(390), dk = A.avatarSizeFor(1440);
  const left = A.snapAvatarPos(40, 400, 390, 844, ph);
  assert.strictEqual(left.side, 'left'); assert.strictEqual(left.x, 10);
  const right = A.snapAvatarPos(300, 9999, 390, 844, ph);
  assert.strictEqual(right.side, 'right'); assert.strictEqual(right.x, 390 - 76 - 14);
  assert(right.y + 130 <= 844 - 168, 'snapped bottom clears tile/quick-add: ' + right.y);
  const desk = A.snapAvatarPos(1300, 9999, 1440, 900, dk);
  assert.strictEqual(desk.x, 1440 - 93 - 14);
  assert(desk.y + 160 <= 900 - 96);
});
check('default position is right edge above quick-add', () => {
  const d = A.avatarDefaultPos(390, 844, A.avatarSizeFor(390));
  assert.strictEqual(d.side, 'right'); assert.strictEqual(d.x, 390 - 76 - 14);
  assert(d.y + 130 <= 844 - 168);
});
check('avatar position persists in localStorage', () => {
  A.saveAvatarPos({ x: 12, y: 300, side: 'left' });
  eq(A.loadAvatarPos(), { x: 12, y: 300, side: 'left' });
  assert(store[A.AVATAR_POS_KEY].includes('"left"'));
});
check('greeting bar is text-only; floating avatar is the main one', () => {
  A._setState(A.seed());
  const html = A.greetingBarHtml();
  assert(html.includes('greeting-text'));
  assert(!html.includes('avatar.jpg'), 'no duplicate avatar in greeting bar');
  assert(!A.RENDER.dashboard().includes('data-avatar-btn'));
  assert(html.includes('assets/azeem.png'), 'hero photo present');
  for (const gone of ['Build. Grow. Succeed.','AZ TechNova —','Small steps every day'])
    assert(!html.includes(gone), 'hero is date-only, no tagline: ' + gone);
  assert(/\w{3}, \d{1,2} \w{3} \d{4}/.test(html), 'hero shows date');
  const css = fs.readFileSync(path.join(__dirname, '..', 'assets', 'styles.css'), 'utf8');
  assert(css.includes('.hero-photo{width:130px;height:165px'), 'hero photo bigger 130x165');
});
check('settings keeps avatar toggle + reset position', () => {
  const html = A.RENDER.settings();
  assert(html.includes('Show assistant avatar (Preity + parrot)'));
  assert(html.includes('id="resetAvatarPos"'));
  assert(html.includes('Drag her anywhere'));
  assert.strictEqual(A.DEFAULT_SETTINGS.showAvatar, true);
});
check('settings is a collapsible accordion, single-open, searchable', () => {
  A.setSettingsOpen('profile');
  const html = A.RENDER.settings();
  assert(html.includes('id="settingsSearch"'), 'settings search present');
  const sections = html.match(/data-settings-section="/g) || [];
  assert.strictEqual(sections.length, 9, '9 settings sections: ' + sections.length);
  assert.strictEqual((html.match(/settings-section open/g) || []).length, 1, 'only one open');
  assert(html.includes('data-settings-section="profile"') &&
    html.includes('aria-expanded="true"'));
  assert((html.match(/aria-expanded="false"/g) || []).length === 8, 'rest collapsed');
  for (const id of ['profile','appearance','language','business','notifications',
    'content','security','data','about'])
    assert(html.includes(`data-settings-toggle="${id}"`), 'missing toggle ' + id);
  for (const word of ['Show assistant avatar','Reset avatar position','Change password',
    'Export JSON backup','Privacy mode','Install app (PWA)'])
    assert(html.includes(word), 'settings content preserved: ' + word);
  A.setSettingsOpen('appearance');
  assert.strictEqual(A.getSettingsOpen(), 'appearance');
  assert.strictEqual(JSON.parse(store[A.SETTINGS_OPEN_KEY] ? JSON.stringify(store[A.SETTINGS_OPEN_KEY]) : 'null'),
    'appearance', 'last open section remembered');
  const html2 = A.RENDER.settings();
  assert(html2.includes('settings-section open" data-settings-section="appearance"'));
  const css = fs.readFileSync(path.join(__dirname, '..', 'assets', 'styles.css'), 'utf8');
  assert(css.includes('.settings-body-wrap{display:grid;grid-template-rows:0fr'));
  assert(css.includes('.settings-section.open .settings-body-wrap{grid-template-rows:1fr'));
  A.setSettingsOpen('profile');
});
check('landscape/wide sidebar is fixed, only main scrolls', () => {
  const css = fs.readFileSync(path.join(__dirname, '..', 'assets', 'styles.css'), 'utf8');
  assert(css.includes('@media(min-width:761px)'));
  assert(css.includes('.sidebar{position:fixed;left:0;top:0;bottom:0;width:250px;height:auto'));
  assert(css.includes('.sidebar #nav{flex:1 1 auto;min-height:0;overflow-y:auto'));
  assert(css.includes('.main{grid-column:2'));
});
check('overlay markup + animation CSS present, real photo only', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  const css = fs.readFileSync(path.join(__dirname, '..', 'assets', 'styles.css'), 'utf8');
  for (const id of ['floatAvatar', 'floatBubble', 'floatMenu', 'floatBadge', 'floatHideBtn', 'floatResetBtn'])
    assert(html.includes(id), 'missing #' + id);
  assert(html.includes('assets/avatar-full.png'), 'full figure cutout used');
  assert(!html.includes('float-ring'), 'no circle ring on floating avatar');
  for (const name of ['avatarBreathe', 'avatarHeadTilt', 'avatarSkirtSway',
    'avatarDupattaSway', 'avatarParrotBob', 'avatarTapTwirl', 'avatarPageRise',
    'avatarSettle', 'avatarBadgePulse', 'sleepZ', 'touch-action:none', 'prefers-reduced-motion'])
    assert(css.includes(name), 'missing CSS: ' + name);
  for (const shake of ['avatarWiggle', 'avatarHop', 'avatarLand', 'avatarPerch', 'avatarIdle'])
    assert(!css.includes(shake), 'shaking animation must be gone: ' + shake);
  for (const layer of ['avatar-head.png','avatar-torso.png','avatar-skirt.png',
    'avatar-dupatta.png','avatar-parrot.png'])
    assert(html.includes(layer), 'missing avatar layer: ' + layer);
  assert(html.includes('layer-head') && html.includes('layer-parrot'));
  assert(css.includes('html[data-reduce-motion="1"] .float-figure'));
  assert(css.includes('.float-figure{') && css.includes('border-radius:0'), 'figure alone, no circle');
  assert(!css.includes('SAMPLE') && !html.includes('SAMPLE'));
  assert(!html.includes('class="sparkle') && !css.includes('.sparkle'), 'no sparkle particles');
});

check('perch target sits on card top edge, clear of tile', () => {
  const ph = A.avatarSizeFor(390);
  const rect = { left: 16, right: 374, top: 300, bottom: 430, width: 358 };
  const right = A.perchTarget(rect, 390, 844, ph, 'right');
  assert.strictEqual(right.x, 374 - 76 - 10);
  assert.strictEqual(right.y + 130, 306, 'her base rests on card top edge: ' + right.y);
  assert.strictEqual(right.perched, true);
  const left = A.perchTarget(rect, 390, 844, ph, 'left');
  assert.strictEqual(left.x, 26);
  assert.strictEqual(A.perchTarget({ left: 16, right: 374, top: 40, bottom: 160, width: 358 }, 390, 844, ph, 'right'), null);
  assert.strictEqual(A.perchTarget({ left: 16, right: 374, top: 760, bottom: 860, width: 358 }, 390, 844, ph, 'right'), null);
});

check('stay signed in: session persists, auto-enter decision, lock clears', () => {
  assert.strictEqual(A.DEFAULT_SETTINGS.staySignedIn, true);
  assert.strictEqual(A.DEFAULT_SETTINGS.autoLockMinutes, 0, 'auto-lock never by default');
  A.updateSetting('staySignedIn', true);
  A.saveSession('demo');
  eq(A.loadSession(), { mode: 'demo', at: A.loadSession().at });
  assert.strictEqual(A.autoEnterDecision(A.loadSession(), true, false, false), 'demo');
  assert.strictEqual(A.autoEnterDecision({mode:'api'}, true, true, true), 'api');
  assert.strictEqual(A.autoEnterDecision({mode:'api'}, true, true, false), 'login', 'expired/no token -> login');
  assert.strictEqual(A.autoEnterDecision({mode:'demo'}, false, false, false), 'login', 'toggle off -> login');
  assert.strictEqual(A.autoEnterDecision(null, true, false, false), 'login');
  A.clearSession();
  assert.strictEqual(A.loadSession(), null);
  assert(!store[A.SESSION_KEY] && !store['azeem_os_token'], 'logout/lock clears session+token');
});
check('security settings: stay signed in, auto-lock choices, lock now', () => {
  const html = A.RENDER.settings();
  for (const w of ['Stay signed in on this device','Auto-lock','Never','After 15 minutes','After 1 hour','Lock now','data-lock'])
    assert(html.includes(w), 'security missing: ' + w);
});
check('triple-tap avatar toggles theme and persists', () => {
  const t = Date.now();
  assert.strictEqual(A.registerAvatarTap(t), 'tap');
  assert.strictEqual(A.registerAvatarTap(t + 200), 'tap');
  assert.strictEqual(A.registerAvatarTap(t + 400), 'triple');
  assert.strictEqual(A.registerAvatarTap(t + 5000), 'tap', 'slow taps do not trigger');
  A.updateSetting('theme', 'dark');
  assert.strictEqual(A.toggleThemeFromAvatar(), 'light');
  assert.strictEqual(JSON.parse(store[A.SETTINGS_KEY]).theme, 'light', 'theme persisted');
  assert.strictEqual(A.toggleThemeFromAvatar(), 'dark');
  A.updateSetting('theme', 'dark');
});
check('native professional polish: no web tells, splash, sheets, switches, svg icons', () => {
  const css = fs.readFileSync(path.join(__dirname, '..', 'assets', 'styles.css'), 'utf8');
  for (const w of ['-webkit-tap-highlight-color:transparent','overscroll-behavior:none',
    'user-select:none','::-webkit-scrollbar{width:0','.ripple','viewIn','sheetUp',
    '#splash','input[type="checkbox"]:checked','.ico-svg','env(safe-area-inset-top)'])
    assert(css.includes(w), 'native css missing: ' + w);
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  assert(html.includes('id="splash"') && html.includes('user-scalable=no'));
  assert(!html.includes('🔔'), 'no emoji bell icon');
  assert(A.iconSvg('dashboard').includes('<svg') && A.iconSvg('settings').includes('<svg'));
  const app = fs.readFileSync(path.join(__dirname, '..', 'assets', 'app.js'), 'utf8');
  assert(app.includes('__azeemBack') && app.includes('backButton'), 'android back handling');
});

/* ---- Fake-DOM smoke test: boot, login, render, welcome, bell, keys ---- */
(async () => {
  console.log('DOM smoke (fake DOM):');
  const els = {};
  const mkEl = () => ({ children: [], dataset: {}, style: {}, value: '', textContent: '', innerHTML: '',
    classList: { _s: new Set(['hidden']), add(c){this._s.add(c)}, remove(c){this._s.delete(c)},
      toggle(c,f){ f ? this._s.add(c) : this._s.delete(c) }, contains(c){ return this._s.has(c) } },
    appendChild(c){ this.children.push(c); return c; }, setAttribute(){}, addEventListener(){},
    querySelector(){ return null; }, querySelectorAll(){ return []; }, focus(){}, scrollIntoView(){}, click(){} });
  const keyHandlers = [];
  const store2 = {};
  const sb = { console, setTimeout, clearTimeout, navigator: {},
    localStorage: { getItem: k => (k in store2 ? store2[k] : null),
      setItem: (k, v) => { store2[k] = String(v); }, removeItem: k => { delete store2[k]; } },
    fetch: () => Promise.reject(new Error('offline')),
    document: { querySelector: sel => (els[sel] = els[sel] || mkEl()),
      querySelectorAll: () => [], createElement: () => mkEl(),
      addEventListener: (ev, fn) => { if (ev === 'keydown') keyHandlers.push(fn); } },
    window: { addEventListener(){}, scrollTo(){}, print(){} },
    location: { reload(){} } };
  sb.globalThis = sb;
  vm.createContext(sb);
  vm.runInContext(code, sb, { filename: 'assets/app.js' });
  const $el = sel => sb.document.querySelector(sel);
  await new Promise(r => setTimeout(r, 20)); // detectApi settles -> demo mode
  $el('#password').value = 'azeem123';
  await $el('#loginForm').onsubmit({ preventDefault(){} });
  check('login with demo password opens app + dashboard renders', () => {
    assert(!$el('#app').classList.contains('hidden'));
    assert($el('#view').innerHTML.includes('Money left'));
    assert.strictEqual($el('#pageTitle').textContent, 'Dashboard');
  });
  check('login remembered on device (reopen needs no password)', () => {
    const sess = JSON.parse(store2['azeem_os_session_v1']);
    assert.strictEqual(sess.mode, 'demo');
  });
  check('first-run welcome checklist shows', () => {
    assert(!$el('#welcomeModal').classList.contains('hidden'));
    assert($el('#welcomeModal').innerHTML.includes('Quick start checklist'));
  });
  check('bell badge is zero on clean start', () => {
    assert.strictEqual(Number($el('#bellBadge').textContent), 0, $el('#bellBadge').textContent);
  });
  const key = (k, extra = {}) => keyHandlers.forEach(fn =>
    fn({ key: k, target: { tagName: 'BODY' }, preventDefault(){}, ...extra }));
  key('Escape');
  check('Esc closes welcome; ? opens Help; Alt+2 opens Money', () => {
    assert($el('#welcomeModal').classList.contains('hidden'));
    key('?'); assert.strictEqual($el('#pageTitle').textContent, 'Help');
    key('2', { altKey: true }); assert.strictEqual($el('#pageTitle').textContent, 'Money In & Out');
  });
  check('shortcuts pause while typing; n toggles quick menu', () => {
    keyHandlers.forEach(fn => fn({ key: '?', target: { tagName: 'INPUT' }, preventDefault(){} }));
    assert.strictEqual($el('#pageTitle').textContent, 'Money In & Out');
    $el('#quickMenu').classList.add('hidden');
    key('n'); assert(!$el('#quickMenu').classList.contains('hidden'));
    key('n'); assert($el('#quickMenu').classList.contains('hidden'));
  });
  check('data persisted to localStorage v5 zero key', () => {
    const saved = JSON.parse(store2['azeem_os_data_v5_zero']);
    assert(saved && saved.clients.length === 0 && saved.projects.length === 0);
    assert.strictEqual(saved.transactions.length, 0);
  });
  console.log(`\n${passed} checks passed${process.exitCode ? ' (with FAILURES above)' : ''}.`);
})().catch(e => { console.error('DOM smoke crashed:', e); process.exitCode = 1; });
