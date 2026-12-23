'use strict';
/* An Noor Masjid System — starter for admin/committee checking (AZ TechNova).
   Vanilla JS, no external CDN. Demo data in localStorage, labelled SAMPLE.
   For admin/committee to check first; people view is a view-only preview. */
const CONFIG = {
 title:'An Noor Masjid System', branch:'system-masjid', lsKey:'az_masjid_v1',
 roles:['Committee Admin','People (view only)'], readOnlyRoles:['People (view only)'],
 langs:[['en','English'],['ta','தமிழ்']],
 demoNote:'Starter for the An Noor Masjid committee to check. Prayer times and all records are SAMPLE — replace them with real times and real records. People view is view-only.',
 views:[
  ['dashboard','⌂','Dashboard','Prayer times, announcements and donation totals in one look.'],
  ['prayer','◐','Prayer Times','Today\'s prayer times. Committee can edit them; people only view.'],
  ['announcements','✦','Announcements','News for the village people. Write it here, then share it.'],
  ['members','◎','Members','Masjid members list for the committee.'],
  ['donations','Rs','Donations In & Out','Money received and money spent, with totals.'],
  ['help','?','Help','How to use this system, in simple words.'],
  ['settings','⚙','Settings','Password, backup and sample data.']],
 i18n:{
  view_dashboard:{en:'Dashboard',ta:'முகப்பு'}, view_prayer:{en:'Prayer Times',ta:'தொழுகை நேரங்கள்'},
  view_announcements:{en:'Announcements',ta:'அறிவிப்புகள்'}, view_members:{en:'Members',ta:'உறுப்பினர்கள்'},
  view_donations:{en:'Donations In & Out',ta:'நன்கொடைகள்'}, view_help:{en:'Help',ta:'உதவி'},
  view_settings:{en:'Settings',ta:'அமைப்புகள்'},
  prayer_today:{en:'Prayer times today (SAMPLE)',ta:'இன்றைய தொழுகை நேரங்கள் (மாதிரி)'},
  latest:{en:'Latest announcements',ta:'சமீபத்திய அறிவிப்புகள்'}},
 collections:{
  announcements:{label:'Announcements',help:'Write the announcement in simple words. People see it in People view.',
   listHelp:'Search announcements. Copy button copies the text so you can paste it to WhatsApp.',
   filter:'audience',columns:['title','date','audience','body'],
   fields:[['title','Title','text'],['date','Date','date'],['audience','For whom','select',['Everyone','Committee','Members']],
    ['body','Announcement text','textarea']]},
  members:{label:'Members',help:'One row per member. Phone is optional — sample numbers are placeholders, never real.',
   listHelp:'Search by name or area. Filter by status.',
   filter:'status',columns:['name','area','phone','status','joined'],
   fields:[['name','Full name','text'],['area','Area / village','text'],['phone','Phone (optional)','text'],
    ['status','Status','select',['Active','Committee','Inactive']],['joined','Joined date','date']]},
  donations:{label:'Donations',help:'Money In = donations received. Money Out = masjid expenses. Totals update automatically.',
   listHelp:'Search by donor, purpose or category. Export CSV for the committee report.',
   filter:'type',columns:['date','type','category','name','amount','method'],
   fields:[['date','Date','date'],['type','Money In or Out','select',[['in','Money In (donation)'],['out','Money Out (expense)']]],
    ['category','Category','select',['General donation','Jummah collection','Zakat','Building fund','Electricity','Water','Cleaning','Other']],
    ['name','Donor / paid to','text'],['amount','Amount (Rs.)','money'],['method','Method','select',['Cash','Bank transfer','Other']]]}},
 help:['Committee Admin can add and change everything. People (view only) can only look — use the role box at the top to check both views.',
  'Prayer Times: committee edits the SAMPLE times to the real times, then Save. People see the same times.',
  'Donations: choose Money In for donations received, Money Out for expenses. Dashboard shows totals and balance.',
  'Language: use the English / தமிழ் box at the top to switch key headings.',
  'This demo saves only in this browser. Export a backup in Settings. Production needs a real database and real logins (see README).']};
const PRAYERS=[['Fajr','ஃபஜ்ர்'],['Sunrise','சூரிய உதயம்'],['Dhuhr','ளுஹர்'],['Asr','அஸர்'],['Maghrib','மஃரிப்'],['Isha','இஷா'],['Jummah (Friday)','ஜும்மா']];
function seedData(){ return { settings:{role:'Committee Admin',lang:'en'},
 extra:{ prayer:{Fajr:'04:45',Sunrise:'06:05',Dhuhr:'12:15',Asr:'15:30',Maghrib:'18:20',Isha:'19:45','Jummah (Friday)':'12:30'} },
 collections:{
  announcements:[
   {id:uid(),sample:true,title:'SAMPLE: Jummah bayan this Friday',date:today(),audience:'Everyone',body:'SAMPLE announcement. Jummah bayan starts before the khutbah. Please come early.'},
   {id:uid(),sample:true,title:'SAMPLE: Committee meeting',date:addDays(today(),3),audience:'Committee',body:'SAMPLE announcement. Committee meeting after Isha to check this system.'}],
  members:[
   {id:uid(),sample:true,name:'Sample Member One',area:'Mawathupola (SAMPLE)',phone:'07X XXX XXXX (SAMPLE)',status:'Committee',joined:today()},
   {id:uid(),sample:true,name:'Sample Member Two',area:'Village (SAMPLE)',phone:'07X XXX XXXX (SAMPLE)',status:'Active',joined:today()},
   {id:uid(),sample:true,name:'Sample Member Three',area:'Village (SAMPLE)',phone:'',status:'Active',joined:today()}],
  donations:[
   {id:uid(),sample:true,date:today(),type:'in',category:'Jummah collection',name:'SAMPLE collection',amount:25000,method:'Cash'},
   {id:uid(),sample:true,date:today(),type:'in',category:'General donation',name:'SAMPLE donor',amount:10000,method:'Bank transfer'},
   {id:uid(),sample:true,date:today(),type:'out',category:'Electricity',name:'SAMPLE electricity bill',amount:8500,method:'Cash'}]}}; }
function donationTotals(rows){ const list=rows||state.collections.donations;
 const inn=list.filter(d=>d.type==='in').reduce((a,d)=>a+(+d.amount||0),0);
 const out=list.filter(d=>d.type==='out').reduce((a,d)=>a+(+d.amount||0),0);
 return {inn,out,balance:inn-out}; }
function dashboardStats(){ const t=donationTotals();
 return [['Members',state.collections.members.length,'people on the list'],
  ['Donations In',money(t.inn),'total received (SAMPLE)'],['Money Out',money(t.out),'total spent (SAMPLE)'],
  ['Balance',money(t.balance),'in minus out']]; }
function prayerTable(){ const p=state.extra.prayer||{};
 return '<div class="table-wrap"><table><thead><tr><th>Prayer</th><th>தொழுகை</th><th>Time</th></tr></thead><tbody>'+
 PRAYERS.map(([en,ta])=>'<tr><td><strong>'+esc(en)+'</strong></td><td>'+esc(ta)+'</td><td>'+esc(p[en]||'—')+'</td></tr>').join('')+
 '</tbody></table></div>'; }
function dashboardExtra(){ const ann=state.collections.announcements.slice(0,3);
 return '<div class="grid2"><div class="card"><h3>'+esc(t('prayer_today'))+'</h3>'+prayerTable()+'</div>'+
 '<div class="card"><h3>'+esc(t('latest'))+'</h3><div class="list">'+
 (ann.length?ann.map(a=>'<div class="item"><strong>'+esc(a.title)+'</strong>'+sampleBadge(a)+'<p class="muted">'+esc(a.body)+'</p><span class="pill">'+esc(a.date)+'</span> <span class="pill">'+esc(a.audience)+'</span></div>').join(''):'<p class="muted">No announcements yet.</p>')+
 '</div></div></div>'; }
const customViews={ prayer(){ const p=state.extra.prayer||{};
 if(isReadOnly()) return '<div class="card"><h3>'+esc(t('prayer_today'))+'</h3>'+helpP('View only. The committee updates these times.')+prayerTable()+'</div>';
 return '<div class="card"><h3>'+esc(t('prayer_today'))+'</h3>'+helpP('These are SAMPLE times. Change them to the real prayer times and press Save.')+prayerTable()+
 '<form id="prayerForm"><div class="form-grid">'+PRAYERS.map(([en,ta])=>'<label>'+esc(en)+' · '+esc(ta)+'<input name="'+esc(en)+'" type="time" value="'+esc(p[en]||'')+'"></label>').join('')+
 '</div><div class="actions"><button class="btn primary" type="submit">Save prayer times</button></div></form></div>'; } };
function bindCustom(view){ if(view!=='prayer')return; const f=$('#prayerForm'); if(!f)return;
 f.onsubmit=e=>{ e.preventDefault(); state.extra.prayer=state.extra.prayer||{};
  PRAYERS.forEach(([en])=>{ state.extra.prayer[en]=f.elements[en].value; });
  saveState(); toast('Prayer times saved.'); render(); }; }

/* ===== Shared core (same pattern as Azeem OS: vanilla JS, localStorage demo, login) ===== */
const HAS_DOM = typeof document !== 'undefined' && !!document.querySelector;
const $ = s => HAS_DOM ? document.querySelector(s) : null;
const $$ = s => HAS_DOM ? [...document.querySelectorAll(s)] : [];
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const today = () => new Date().toISOString().slice(0, 10);
const addDays = (d, n) => { const x = new Date(d || today()); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); };
const money = n => 'Rs. ' + Number(n || 0).toLocaleString('en-LK');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LS_KEY = CONFIG.lsKey, PW_KEY = CONFIG.lsKey + '_pw';
let state = null, currentView = 'dashboard', editing = {}, searchQ = {}, filterQ = {};
function loadState(){ try{ state = JSON.parse(localStorage.getItem(LS_KEY)); }catch(e){}
  if(!state || !state.collections){ state = seedData(); saveState(); }
  Object.keys(CONFIG.collections).forEach(c => state.collections[c] = state.collections[c] || []);
  state.settings = state.settings || {}; state.extra = state.extra || {}; }
function saveState(){ try{ localStorage.setItem(LS_KEY, JSON.stringify(state)); }catch(e){} }
function role(){ return (state && state.settings.role) || (CONFIG.roles && CONFIG.roles[0]) || 'Admin'; }
function lang(){ return (state && state.settings.lang) || (CONFIG.langs && CONFIG.langs[0][0]) || 'en'; }
function isReadOnly(){ return (CONFIG.readOnlyRoles || []).includes(role()); }
function t(key){ const m = (CONFIG.i18n || {})[key]; if(!m) return key; return m[lang()] || m.en || key; }
function viewLabel(v){ const m = (CONFIG.i18n || {})['view_' + v[0]]; return m ? (m[lang()] || m.en || v[2]) : v[2]; }
function sampleBadge(x){ return x && x.sample ? ' <span class="badge sample">SAMPLE</span>' : ''; }
function helpP(text){ return text ? '<p class="help-text">' + esc(text) + '</p>' : ''; }
let toastTimer = null;
function toast(msg){ if(!HAS_DOM) return; const el = $('#toast'); if(!el) return;
  el.textContent = msg; el.classList.remove('hidden');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.add('hidden'), 4200); }
function copyText(text, label){ const done = () => toast((label || 'Text') + ' copied. Paste it where you need it.');
  if(typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText)
    navigator.clipboard.writeText(text).then(done).catch(() => toast('Copy failed — select the text and copy manually.'));
  else toast('Copy not available here — select the text and copy manually.'); }
function toCSV(rows, cols){ const q = v => '"' + String(v ?? '').replace(/"/g, '""') + '"';
  return [cols.map(q).join(',')].concat(rows.map(r => cols.map(c => q(r[c])).join(','))).join('\n'); }
function downloadCSV(name, rows, cols){ if(!HAS_DOM) return;
  const blob = new Blob([toCSV(rows, cols)], {type:'text/csv'});
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 500); toast('CSV downloaded: ' + name); }
function printHtml(title, html){ if(!HAS_DOM) return;
  $('#printArea').innerHTML = '<h1>' + esc(title) + '</h1><p>' + esc(CONFIG.title) + ' · ' + today() + '</p>' + html;
  window.print(); }
function fieldLabel(coll, key){ const f = (CONFIG.collections[coll].fields || []).find(f => f[0] === key); return f ? f[1] : key; }
function fmtVal(coll, key, v){ if(v === true) return 'Yes'; if(v === false || v === '' || v == null) return '—';
  const f = (CONFIG.collections[coll].fields || []).find(f => f[0] === key);
  if(f && f[2] === 'money') return money(v); return String(v); }
function filtered(coll){ let rows = state.collections[coll].slice();
  const q = (searchQ[coll] || '').toLowerCase();
  if(q) rows = rows.filter(r => Object.values(r).join(' ').toLowerCase().includes(q));
  const cfg = CONFIG.collections[coll];
  if(cfg.filter && filterQ[coll]) rows = rows.filter(r => String(r[cfg.filter]) === filterQ[coll]);
  return rows; }
function tableHtml(coll, rows){ const cfg = CONFIG.collections[coll]; const cols = cfg.columns;
  if(!rows.length) return '<div class="item"><strong>Nothing here yet.</strong><p class="muted">Add your first record with the form above, or clear the search.</p></div>';
  return '<div class="table-wrap"><table><thead><tr>' + cols.map(c => '<th>' + esc(fieldLabel(coll, c)) + '</th>').join('') +
    (isReadOnly() ? '' : '<th>Actions</th>') + '</tr></thead><tbody>' +
    rows.map(r => '<tr>' + cols.map((c, i) => '<td>' + esc(fmtVal(coll, c, r[c])) + (i === 0 ? sampleBadge(r) : '') + '</td>').join('') +
      (isReadOnly() ? '' : '<td><div class="row-actions">' +
        (r.body ? '<button class="btn sm" data-copy="' + r.id + '" data-coll="' + coll + '">Copy</button>' : '') +
        '<button class="btn sm" data-edit="' + r.id + '" data-coll="' + coll + '">Edit</button>' +
        '<button class="btn sm danger" data-del="' + r.id + '" data-coll="' + coll + '">Delete</button></div></td>') + '</tr>').join('') +
    '</tbody></table></div>'; }
function formHtml(coll){ if(isReadOnly()) return '<div class="banner">You are in <strong>' + esc(role()) + '</strong> view — view only. Switch the role at the top to add or change records.</div>';
  const cfg = CONFIG.collections[coll]; const item = editing[coll] || {};
  const inputs = cfg.fields.map(f => { const [k, label, type, options] = f; const v = item[k] ?? '';
    const span = (type === 'textarea') ? ' class="span3"' : '';
    if(type === 'select') return '<label' + span + '>' + esc(label) + '<select name="' + k + '">' +
      (options || []).map(o => { const val = Array.isArray(o) ? o[0] : o, lab = Array.isArray(o) ? o[1] : o;
        return '<option value="' + esc(val) + '"' + (String(v) === String(val) ? ' selected' : '') + '>' + esc(lab) + '</option>'; }).join('') + '</select></label>';
    if(type === 'checkbox') return '<label class="check"><input type="checkbox" name="' + k + '"' + (v ? ' checked' : '') + '> ' + esc(label) + '</label>';
    if(type === 'textarea') return '<label' + span + '>' + esc(label) + '<textarea name="' + k + '">' + esc(v) + '</textarea></label>';
    const inputType = type === 'money' || type === 'number' ? 'number' : (type || 'text');
    return '<label' + span + '>' + esc(label) + '<input name="' + k + '" type="' + inputType + '" value="' + esc(v) + '"></label>'; }).join('');
  return '<div class="card"><h3>' + (item.id ? 'Edit' : 'Add new') + ' — ' + esc(cfg.label) + '</h3>' + helpP(cfg.help) +
    '<form class="crud-form" data-coll="' + coll + '"><div class="form-grid">' + inputs + '</div>' +
    '<div class="actions"><button class="btn primary" type="submit">' + (item.id ? 'Save changes' : 'Add') + '</button>' +
    (item.id ? '<button class="btn" type="button" data-cancel="' + coll + '">Cancel edit</button>' : '') + '</div></form></div>'; }
function crudView(coll){ const cfg = CONFIG.collections[coll]; const rows = filtered(coll);
  const filterField = cfg.filter ? (cfg.fields || []).find(f => f[0] === cfg.filter) : null;
  const filterHtml = filterField ? '<select data-filter="' + coll + '"><option value="">All ' + esc(filterField[1]) + '</option>' +
    (filterField[3] || []).map(o => { const val = Array.isArray(o) ? o[0] : o;
      return '<option value="' + esc(val) + '"' + (filterQ[coll] === val ? ' selected' : '') + '>' + esc(val) + '</option>'; }).join('') + '</select>' : '';
  return formHtml(coll) + '<div class="card"><h3>' + esc(cfg.label) + ' (' + rows.length + ')</h3>' + helpP(cfg.listHelp) +
    '<div class="toolbar"><input data-search="' + coll + '" placeholder="Search…" value="' + esc(searchQ[coll] || '') + '">' + filterHtml +
    '<button class="btn" data-csv="' + coll + '">Export CSV</button><button class="btn" data-print="' + coll + '">Print</button></div>' +
    tableHtml(coll, rows) + '</div>'; }
function dashboardView(){ const stats = (typeof dashboardStats === 'function') ? dashboardStats() : [];
  return '<div class="banner"><strong>SAMPLE demo.</strong> ' + esc(CONFIG.demoNote || '') + '</div>' +
    '<div class="grid">' + stats.map(s => '<div class="card"><div class="muted small">' + esc(s[0]) + '</div><div class="stat">' + esc(s[1]) + '</div><div class="muted small">' + esc(s[2] || '') + '</div></div>').join('') + '</div>' +
    ((typeof dashboardExtra === 'function') ? dashboardExtra() : ''); }
function settingsView(){ return '<div class="card"><h3>Settings</h3>' + helpP('Demo settings for this device only. In production, real login and a real database replace this.') +
  '<form id="pwForm"><div class="form-grid"><label>New demo password<input name="pw" type="password" required minlength="6"></label></div>' +
  '<div class="actions"><button class="btn primary" type="submit">Change password</button></div></form>' +
  '<div class="actions"><button class="btn" id="exportBtn">Export backup (JSON)</button>' +
  '<label class="btn">Import backup<input id="importFile" type="file" accept=".json" class="hidden"></label>' +
  '<button class="btn" id="deleteSamplesBtn">Delete SAMPLE items</button>' +
  '<button class="btn danger" id="resetBtn">Reset to sample data</button></div>' +
  '<p class="muted small">Branch: ' + esc(CONFIG.branch) + ' · Temporary demo password was <strong>azeem123</strong> until you change it here. Never use it in production.</p></div>'; }
function helpView(){ return '<div class="card"><h3>Help — in simple words</h3><div class="list">' +
  (CONFIG.help || []).map(h => '<div class="item">' + esc(h) + '</div>').join('') + '</div></div>'; }
function renderNav(){ const html = CONFIG.views.map(v =>
  '<button class="nav-btn ' + (currentView === v[0] ? 'active' : '') + '" data-view="' + v[0] + '"><span class="ico">' + v[1] + '</span>' + esc(viewLabel(v)) + '</button>').join('');
  $('#nav').innerHTML = html; $('#mobileNav').innerHTML = html;
  $$('.nav-btn').forEach(b => b.onclick = () => { currentView = b.dataset.view; editing = {}; render(); window.scrollTo({top:0}); }); }
function render(){ if(!HAS_DOM) return; renderNav();
  const v = CONFIG.views.find(x => x[0] === currentView) || CONFIG.views[0];
  $('#pageTitle').textContent = viewLabel(v); $('#pageSub').textContent = v[3] || '';
  const roleSel = $('#roleSel'), langSel = $('#langSel');
  if(CONFIG.roles && CONFIG.roles.length > 1){ roleSel.classList.remove('hidden');
    roleSel.innerHTML = CONFIG.roles.map(r => '<option' + (r === role() ? ' selected' : '') + '>' + esc(r) + '</option>').join('');
  } else roleSel.classList.add('hidden');
  if(CONFIG.langs && CONFIG.langs.length > 1){ langSel.classList.remove('hidden');
    langSel.innerHTML = CONFIG.langs.map(l => '<option value="' + l[0] + '"' + (l[0] === lang() ? ' selected' : '') + '>' + esc(l[1]) + '</option>').join('');
  } else langSel.classList.add('hidden');
  let html;
  if(currentView === 'dashboard') html = dashboardView();
  else if(currentView === 'settings') html = settingsView();
  else if(currentView === 'help') html = helpView();
  else if(typeof customViews !== 'undefined' && customViews[currentView]) html = customViews[currentView]();
  else if(CONFIG.collections[currentView]) html = crudView(currentView);
  else html = dashboardView();
  $('#view').innerHTML = html; bind(); }
function bind(){ $$('.crud-form').forEach(form => form.onsubmit = e => { e.preventDefault();
    const coll = form.dataset.coll; const cfg = CONFIG.collections[coll]; const item = Object.assign({}, editing[coll] || {});
    cfg.fields.forEach(f => { const el = form.elements[f[0]]; if(!el) return;
      item[f[0]] = f[2] === 'checkbox' ? el.checked : (f[2] === 'number' || f[2] === 'money') ? Number(el.value || 0) : el.value.trim(); });
    const first = cfg.fields[0][0];
    if(!String(item[first] ?? '').trim()){ toast('Please fill in: ' + cfg.fields[0][1] + '.'); return; }
    if(!item.id){ item.id = uid(); item.sample = false; state.collections[coll].unshift(item); }
    else { const i = state.collections[coll].findIndex(x => x.id === item.id); if(i >= 0) state.collections[coll][i] = item; }
    editing[coll] = null; saveState(); toast('Saved.'); render(); });
  $$('[data-edit]').forEach(b => b.onclick = () => { const coll = b.dataset.coll;
    editing[coll] = Object.assign({}, state.collections[coll].find(x => x.id === b.dataset.edit)); render();
    window.scrollTo({top:0, behavior:'smooth'}); });
  $$('[data-del]').forEach(b => b.onclick = () => { const coll = b.dataset.coll;
    state.collections[coll] = state.collections[coll].filter(x => x.id !== b.dataset.del);
    saveState(); toast('Deleted.'); render(); });
  $$('[data-cancel]').forEach(b => b.onclick = () => { editing[b.dataset.cancel] = null; render(); });
  $$('[data-copy]').forEach(b => b.onclick = () => { const item = state.collections[b.dataset.coll].find(x => x.id === b.dataset.copy);
    if(item) copyText(item.body || '', 'Message'); });
  $$('[data-search]').forEach(inp => inp.oninput = () => { const coll = inp.dataset.search; searchQ[coll] = inp.value; render();
    const again = document.querySelector('[data-search="' + coll + '"]');
    if(again){ again.focus(); again.setSelectionRange(again.value.length, again.value.length); } });
  $$('[data-filter]').forEach(sel => sel.onchange = () => { filterQ[sel.dataset.filter] = sel.value; render(); });
  $$('[data-csv]').forEach(b => b.onclick = () => { const coll = b.dataset.csv;
    downloadCSV(CONFIG.branch + '-' + coll + '.csv', filtered(coll), CONFIG.collections[coll].columns); });
  $$('[data-print]').forEach(b => b.onclick = () => { const coll = b.dataset.print;
    printHtml(CONFIG.collections[coll].label, tableHtml(coll, filtered(coll))); });
  const pwForm = $('#pwForm'); if(pwForm) pwForm.onsubmit = e => { e.preventDefault();
    try{ localStorage.setItem(PW_KEY, pwForm.elements.pw.value); }catch(err){}
    toast('Demo password changed on this device.'); };
  const exp = $('#exportBtn'); if(exp) exp.onclick = () => { if(!HAS_DOM) return;
    const blob = new Blob([JSON.stringify(state, null, 2)], {type:'application/json'});
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    a.download = CONFIG.branch + '-backup.json'; a.click(); };
  const imp = $('#importFile'); if(imp) imp.onchange = () => { const f = imp.files[0]; if(!f) return;
    f.text().then(txt => { try{ const data = JSON.parse(txt); if(!data.collections) throw new Error('bad file');
      state = data; saveState(); toast('Backup imported.'); render(); }catch(e){ toast('Import failed: not a valid backup file.'); } }); };
  const delS = $('#deleteSamplesBtn'); if(delS) delS.onclick = () => {
    Object.keys(state.collections).forEach(c => state.collections[c] = state.collections[c].filter(x => !x.sample));
    saveState(); toast('SAMPLE items deleted.'); render(); };
  const reset = $('#resetBtn'); if(reset) reset.onclick = () => { state = seedData(); saveState(); toast('Sample data restored.'); render(); };
  if(typeof bindCustom === 'function') bindCustom(currentView); }
function currentPassword(){ try{ return localStorage.getItem(PW_KEY) || 'azeem123'; }catch(e){ return 'azeem123'; } }
function init(){ loadState();
  const showApp = () => { $('#login').classList.add('hidden'); $('#app').classList.remove('hidden'); render(); };
  let logged = false; try{ logged = sessionStorage.getItem(CONFIG.lsKey + '_in') === '1'; }catch(e){}
  if(logged) showApp();
  $('#loginForm').onsubmit = e => { e.preventDefault();
    if($('#password').value === currentPassword()){ try{ sessionStorage.setItem(CONFIG.lsKey + '_in', '1'); }catch(err){} showApp(); }
    else $('#loginError').textContent = 'Wrong password. Hint: the temporary demo password is in the README.'; };
  const lock = () => { try{ sessionStorage.removeItem(CONFIG.lsKey + '_in'); }catch(e){}
    $('#app').classList.add('hidden'); $('#login').classList.remove('hidden'); };
  $('#logoutBtn').onclick = lock; $('#logoutBtn2').onclick = lock;
  $('#roleSel').onchange = e => { state.settings.role = e.target.value; saveState(); toast('Now viewing as: ' + e.target.value); render(); };
  $('#langSel').onchange = e => { state.settings.lang = e.target.value; saveState(); render(); }; }
if(HAS_DOM) init();
if(typeof module !== 'undefined' && module.exports) module.exports = { CONFIG, seedData, esc, money, toCSV,
  checkEligibility: typeof checkEligibility !== 'undefined' ? checkEligibility : undefined,
  quizScore: typeof quizScore !== 'undefined' ? quizScore : undefined,
  donationTotals: typeof donationTotals !== 'undefined' ? donationTotals : undefined,
  pipelineCounts: typeof pipelineCounts !== 'undefined' ? pipelineCounts : undefined };
