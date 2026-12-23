'use strict';
/* Foreign Employment Agency — starter (AZ TechNova). Vanilla JS, no CDN.
   Demo data in localStorage, labelled SAMPLE. NO real phone numbers anywhere:
   the WhatsApp button is a placeholder until the agency adds its real number.
   Eligibility rule mirrors the Nithin site: Female + age 21–39. */
const CONFIG = {
 title:'Foreign Employment Agency', branch:'system-foreign-employment', lsKey:'az_foreign_emp_v1',
 roles:['Agency Admin'], readOnlyRoles:[],
 langs:[['en','English'],['ta','தமிழ்'],['si','සිංහල']],
 demoNote:'Starter for checking. Vacancies and candidates are SAMPLE. The WhatsApp button is a placeholder — no real phone number is stored in this demo.',
 views:[
  ['dashboard','⌂','Dashboard','Vacancies, candidates, applications and pending documents.'],
  ['vacancies','▦','Vacancies','Jobs available overseas.'],
  ['candidates','◎','Candidates','People who applied for overseas jobs.'],
  ['applications','▤','Applications','Each application and its stage.'],
  ['pipeline','▶','Pipeline Board','Applications grouped by stage.'],
  ['documents','✓','Document Checklist','Passport, medical and other documents per candidate.'],
  ['eligibility','✦','Eligibility Quick Check','Quick check: female, age 21–39.'],
  ['help','?','Help','How to use this system, in simple words.'],
  ['settings','⚙','Settings','Password, backup and sample data.']],
 i18n:{
  view_dashboard:{en:'Dashboard',ta:'முகப்பு',si:'මුල් පිටුව'},
  view_vacancies:{en:'Vacancies',ta:'வேலை வாய்ப்புகள்',si:'රැකියා ඇබෑර්තු'},
  view_candidates:{en:'Candidates',ta:'விண்ணப்பதாரர்கள்',si:'අයදුම්කරුවන්'},
  view_applications:{en:'Applications',ta:'விண்ணப்பங்கள்',si:'අයදුම්පත්'},
  view_pipeline:{en:'Pipeline Board',ta:'நிலை பலகை',si:'අදියර පුවරුව'},
  view_documents:{en:'Document Checklist',ta:'ஆவண பட்டியல்',si:'ලේඛන ලැයිස්තුව'},
  view_eligibility:{en:'Eligibility Quick Check',ta:'தகுதி சோதனை',si:'සුදුසුකම් පරීක්ෂාව'},
  view_help:{en:'Help',ta:'உதவி',si:'උපකාරය'},
  view_settings:{en:'Settings',ta:'அமைப்புகள்',si:'සැකසුම්'}},
 collections:{
  vacancies:{label:'Vacancies',help:'One row per overseas job. Keep salary and slots honest and up to date.',
   listHelp:'Search vacancies, or filter by status.',filter:'status',
   columns:['title','country','salary','slots','status'],
   fields:[['title','Job title','text'],['country','Country','text'],['salary','Salary (example Rs. 180,000 / month)','text'],
    ['slots','Open slots','number'],['status','Status','select',['Open','Closing soon','Filled','Closed']],
    ['requirements','Requirements','textarea']]},
  candidates:{label:'Candidates',help:'One row per candidate. Sample phones are placeholders — never type a real number into sample data.',
   listHelp:'Search candidates, or filter by status.',filter:'status',
   columns:['name','gender','age','phone','status','vacancy'],
   fields:[['name','Candidate name','text'],['gender','Gender','select',['Female','Male']],
    ['age','Age','number'],['phone','Phone (placeholder in demo)','text'],
    ['status','Status','select',['New','Screening','Documents','Medical','Visa','Ready to travel','Not eligible']],
    ['vacancy','Interested vacancy','text']]},
  applications:{label:'Applications',help:'Connect a candidate to a vacancy and move the stage as things progress.',
   listHelp:'Search applications, or filter by stage.',filter:'stage',
   columns:['candidate','vacancy','stage','date'],
   fields:[['candidate','Candidate name','text'],['vacancy','Vacancy title','text'],
    ['stage','Stage','select',['Applied','Screening','Documents','Medical','Visa','Ready to travel','Rejected']],
    ['date','Applied date','date'],['notes','Notes','textarea']]},
  documents:{label:'Document Checklist',help:'One row per document per candidate. Mark Ready only when you have seen the real document.',
   listHelp:'Search documents, or filter by status.',filter:'status',
   columns:['candidate','document','status','expiry'],
   fields:[['candidate','Candidate name','text'],
    ['document','Document','select',['Passport','National ID','Birth certificate','Police report','Medical report','Photo','Other']],
    ['status','Status','select',['Pending','Ready','Expired','Not needed']],['expiry','Expiry date','date']]}},
 help:['Vacancies: add overseas jobs with country, salary and open slots.',
  'Candidates + Applications: add the person, then an application connecting them to a vacancy. Move the stage on the Pipeline Board.',
  'Document Checklist: track passport, medical, police report and more for each candidate.',
  'Eligibility Quick Check: female and age 21–39 passes (same rule as the Nithin website). The WhatsApp button is only a placeholder in this demo — no real number.',
  'Language: switch key headings between English, தமிழ் and සිංහල at the top.',
  'This demo saves only in this browser. Production needs real logins, document file storage and a database (see README).']};
const STAGES=['Applied','Screening','Documents','Medical','Visa','Ready to travel','Rejected'];
function checkEligibility(gender,age){ const a=Number(age);
 const eligible=String(gender).toLowerCase()==='female'&&Number.isFinite(a)&&a>=21&&a<=39;
 return {eligible,reason:eligible?'Female and age 21–39 — eligible for the quick check.'
  :'Not eligible for this quick check. Rule: female, age 21 to 39.'}; }
function seedData(){ return { settings:{role:'Agency Admin',lang:'en'}, extra:{}, collections:{
 vacancies:[
  {id:uid(),sample:true,title:'SAMPLE: Hospitality & Facility Vacancy',country:'Sample Country',salary:'Rs. 180,000 / month (SAMPLE)',slots:10,status:'Open',requirements:'SAMPLE requirements. Female, age 21–39. Passport required.'},
  {id:uid(),sample:true,title:'SAMPLE: Care Assistant Vacancy',country:'Sample Country',salary:'Rs. 200,000 / month (SAMPLE)',slots:5,status:'Closing soon',requirements:'SAMPLE requirements. Experience is an advantage.'}],
 candidates:[
  {id:uid(),sample:true,name:'Sample Candidate One',gender:'Female',age:28,phone:'07X XXX XXXX (SAMPLE)',status:'Documents',vacancy:'SAMPLE: Hospitality & Facility Vacancy'},
  {id:uid(),sample:true,name:'Sample Candidate Two',gender:'Female',age:34,phone:'07X XXX XXXX (SAMPLE)',status:'Medical',vacancy:'SAMPLE: Care Assistant Vacancy'},
  {id:uid(),sample:true,name:'Sample Candidate Three',gender:'Female',age:24,phone:'07X XXX XXXX (SAMPLE)',status:'New',vacancy:'SAMPLE: Hospitality & Facility Vacancy'}],
 applications:[
  {id:uid(),sample:true,candidate:'Sample Candidate One',vacancy:'SAMPLE: Hospitality & Facility Vacancy',stage:'Documents',date:today(),notes:'SAMPLE application.'},
  {id:uid(),sample:true,candidate:'Sample Candidate Two',vacancy:'SAMPLE: Care Assistant Vacancy',stage:'Medical',date:today(),notes:'SAMPLE application.'},
  {id:uid(),sample:true,candidate:'Sample Candidate Three',vacancy:'SAMPLE: Hospitality & Facility Vacancy',stage:'Applied',date:today(),notes:'SAMPLE application.'}],
 documents:[
  {id:uid(),sample:true,candidate:'Sample Candidate One',document:'Passport',status:'Ready',expiry:addDays(today(),900)},
  {id:uid(),sample:true,candidate:'Sample Candidate One',document:'Police report',status:'Pending',expiry:''},
  {id:uid(),sample:true,candidate:'Sample Candidate Two',document:'Medical report',status:'Pending',expiry:''},
  {id:uid(),sample:true,candidate:'Sample Candidate Two',document:'Passport',status:'Ready',expiry:addDays(today(),1200)}]}}; }
function pipelineCounts(rows){ const list=rows||state.collections.applications; const out={};
 STAGES.forEach(s=>out[s]=list.filter(a=>a.stage===s).length); return out; }
function dashboardStats(){ const open=state.collections.vacancies.filter(v=>v.status==='Open'||v.status==='Closing soon').length;
 const pending=state.collections.documents.filter(d=>d.status==='Pending').length;
 return [['Open vacancies',open,'jobs accepting candidates (SAMPLE)'],
  ['Candidates',state.collections.candidates.length,'on the list (SAMPLE)'],
  ['Applications',state.collections.applications.length,'in the pipeline'],
  ['Documents pending',pending,'still to collect']]; }
function dashboardExtra(){ const counts=pipelineCounts();
 return '<div class="card"><h3>Application pipeline</h3><div>'+STAGES.map(s=>'<span class="pill">'+esc(s)+': <strong>'+counts[s]+'</strong></span>').join(' ')+'</div>'+
 '<p class="help-text">Eligibility rule: female, age 21–39 (same as the Nithin website). WhatsApp button is a placeholder — no real number in this demo.</p></div>'; }
const customViews={
 pipeline(){ return '<div class="card"><h3>Pipeline Board</h3>'+helpP('Applications grouped by stage. Move an application forward when the candidate completes that step.')+
  '<div class="pipe">'+STAGES.map(s=>'<div class="pipe-col"><h4>'+esc(s)+' ('+state.collections.applications.filter(a=>a.stage===s).length+')</h4>'+
   state.collections.applications.filter(a=>a.stage===s).map(a=>'<div class="item" style="margin-bottom:8px"><strong>'+esc(a.candidate)+'</strong>'+sampleBadge(a)+
    '<div class="muted small">'+esc(a.vacancy)+' · '+esc(a.date)+'</div>'+
    (STAGES.indexOf(s)<STAGES.length-2?'<button class="btn sm" data-move="'+a.id+'">Move to next stage →</button>':'')+'</div>').join('')+
   '</div>').join('')+'</div></div>'; },
 eligibility(){ return '<div class="card"><h3>'+esc(t('view_eligibility'))+'</h3>'+
  helpP('Quick check only — the agency still checks real documents. Rule: female, age 21 to 39.')+
  '<form id="eligForm"><div class="form-grid">'+
  '<label>Gender<select name="gender"><option>Female</option><option>Male</option></select></label>'+
  '<label>Age<input name="age" type="number" min="1" max="99" placeholder="Example: 28" required></label></div>'+
  '<div class="actions"><button class="btn primary" type="submit">Check eligibility</button></div></form>'+
  '<div id="eligResult" style="margin-top:14px"></div></div>'; } };
function bindCustom(view){
 if(view==='pipeline'){ $$('[data-move]').forEach(b=>b.onclick=()=>{
   const a=state.collections.applications.find(x=>x.id===b.dataset.move); if(!a)return;
   const i=STAGES.indexOf(a.stage); if(i>=0&&i<STAGES.length-2){a.stage=STAGES[i+1];saveState();toast(a.candidate+' moved to '+a.stage+'.');render();} }); }
 if(view==='eligibility'){ const f=$('#eligForm'); if(!f)return;
  f.onsubmit=e=>{ e.preventDefault(); const r=checkEligibility(f.elements.gender.value,f.elements.age.value);
   $('#eligResult').innerHTML=r.eligible
    ? '<div class="banner"><strong>Eligible ✓</strong> '+esc(r.reason)+'<div class="actions"><a class="btn primary" href="#" onclick="return false" aria-disabled="true">WhatsApp the agency (placeholder — add real number later)</a></div><p class="muted small">Demo placeholder only. No real phone number is stored or shown.</p></div>'
    : '<div class="banner"><strong>Not eligible for this check.</strong> '+esc(r.reason)+' Please contact the agency to ask about other vacancies.</div>'; }; } }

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
