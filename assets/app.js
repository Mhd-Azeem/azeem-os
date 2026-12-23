'use strict';
/* LMS — Learning Management System starter (AZ TechNova).
   Vanilla JS, no external CDN. Demo data in localStorage, labelled SAMPLE. */
const CONFIG = {
 title:'LMS — Learning System', branch:'system-lms', lsKey:'az_lms_v1',
 roles:['Admin','Student (view only)'], readOnlyRoles:['Student (view only)'],
 langs:[['en','English']],
 demoNote:'Starter LMS for checking. Courses, students and the quiz are SAMPLE. Student view is view-only, but students can take the sample quiz.',
 views:[
  ['dashboard','⌂','Dashboard','Courses, students, progress and certificates in one look.'],
  ['courses','▦','Courses','All courses you teach.'],
  ['lessons','▶','Lessons','Lessons inside each course, in order.'],
  ['students','◎','Students','Students who joined.'],
  ['enrollments','✓','Enrollments & Progress','Who joined which course, and how far they went (%).'],
  ['quiz','?','Sample Quiz','Try the sample quiz and see your score.'],
  ['certificates','✦','Certificates','Certificates given to students who finished.'],
  ['help','?','Help','How to use this LMS, in simple words.'],
  ['settings','⚙','Settings','Password, backup and sample data.']],
 collections:{
  courses:{label:'Courses',help:'One row per course. Price can be 0 for a free course.',
   listHelp:'Search courses, or filter by status.',filter:'status',
   columns:['title','category','level','price','status'],
   fields:[['title','Course title','text'],['category','Category','text'],
    ['level','Level','select',['Beginner','Intermediate','Advanced']],
    ['price','Price (Rs.)','money'],['status','Status','select',['Draft','Published','Archived']],
    ['description','Description','textarea']]},
  lessons:{label:'Lessons',help:'Add lessons in order (1, 2, 3…). Video link is a placeholder in this demo.',
   listHelp:'Search lessons by course or title.',columns:['course','order','title','duration','video'],
   fields:[['course','Course title','text'],['order','Order number','number'],['title','Lesson title','text'],
    ['duration','Duration (example 12 min)','text'],['video','Video link (placeholder)','text']]},
  students:{label:'Students',help:'One row per student. Sample emails and phones are placeholders, never real.',
   listHelp:'Search students, or filter by status.',filter:'status',
   columns:['name','email','phone','status','joined'],
   fields:[['name','Student name','text'],['email','Email','text'],['phone','Phone (optional)','text'],
    ['status','Status','select',['Active','Finished','Paused']],['joined','Joined date','date']]},
  enrollments:{label:'Enrollments',help:'Connect a student to a course. Progress is a percent from 0 to 100.',
   listHelp:'Search enrollments, or filter by status.',filter:'status',
   columns:['student','course','progress','status','enrolled'],
   fields:[['student','Student name','text'],['course','Course title','text'],
    ['progress','Progress % (0–100)','number'],['status','Status','select',['Learning','Finished','Paused']],
    ['enrolled','Enrolled date','date']]},
  certificates:{label:'Certificates',help:'Give a certificate when a student finishes a course. Certificate number example: AZ-LMS-001.',
   listHelp:'Search certificates.',columns:['student','course','issued','certNo'],
   fields:[['student','Student name','text'],['course','Course title','text'],
    ['issued','Issued date','date'],['certNo','Certificate number','text']]}},
 help:['Admin can add and change everything. Student (view only) can look at courses and take the sample quiz — use the role box at the top.',
  'Order to set up: add a Course, add its Lessons, add Students, then Enrollments to connect them.',
  'Progress %: update it as the student learns. 100% means finished — then add a Certificate.',
  'Sample Quiz: answer all 5 questions and press Check my score. Attempts are saved on this device.',
  'This demo saves only in this browser. Production needs real student logins, video hosting and a database (see README).']};
const QUIZ=[
 {q:'SAMPLE Q1: What does HTML do?',options:['Makes the structure of a web page','Cooks rice','Sends WhatsApp messages'],answer:0},
 {q:'SAMPLE Q2: Which colour is AZ TechNova neon?',options:['Pink','Neon lime green','Brown'],answer:1},
 {q:'SAMPLE Q3: 5 + 7 = ?',options:['10','11','12'],answer:2},
 {q:'SAMPLE Q4: A landing page is mainly for…',options:['One offer or one action','Storing photos only','Playing games'],answer:0},
 {q:'SAMPLE Q5: Progress 100% means…',options:['Just started','Finished','Paused'],answer:1}];
function quizScore(answers){ let score=0; QUIZ.forEach((item,i)=>{ if(Number(answers[i])===item.answer)score++; });
 return {score,total:QUIZ.length,percent:Math.round(score/QUIZ.length*100)}; }
function seedData(){ return { settings:{role:'Admin',lang:'en'}, extra:{quizAttempts:[]}, collections:{
 courses:[
  {id:uid(),sample:true,title:'SAMPLE: Website Basics for Beginners',category:'Websites',level:'Beginner',price:5000,status:'Published',description:'SAMPLE course. Learn what a portfolio, landing page and advertising website are.'},
  {id:uid(),sample:true,title:'SAMPLE: English Speaking Starter',category:'English',level:'Beginner',price:0,status:'Published',description:'SAMPLE free course. Simple sentences, slow practice, gentle correction.'}],
 lessons:[
  {id:uid(),sample:true,course:'SAMPLE: Website Basics for Beginners',order:1,title:'What is a website?',duration:'10 min',video:'(video link placeholder)'},
  {id:uid(),sample:true,course:'SAMPLE: Website Basics for Beginners',order:2,title:'Portfolio vs landing page',duration:'12 min',video:'(video link placeholder)'},
  {id:uid(),sample:true,course:'SAMPLE: English Speaking Starter',order:1,title:'Introduce yourself in simple English',duration:'8 min',video:'(video link placeholder)'}],
 students:[
  {id:uid(),sample:true,name:'Sample Student One',email:'student1@example.com (SAMPLE)',phone:'07X XXX XXXX (SAMPLE)',status:'Active',joined:today()},
  {id:uid(),sample:true,name:'Sample Student Two',email:'student2@example.com (SAMPLE)',phone:'07X XXX XXXX (SAMPLE)',status:'Finished',joined:today()}],
 enrollments:[
  {id:uid(),sample:true,student:'Sample Student One',course:'SAMPLE: Website Basics for Beginners',progress:45,status:'Learning',enrolled:today()},
  {id:uid(),sample:true,student:'Sample Student Two',course:'SAMPLE: Website Basics for Beginners',progress:100,status:'Finished',enrolled:today()},
  {id:uid(),sample:true,student:'Sample Student One',course:'SAMPLE: English Speaking Starter',progress:20,status:'Learning',enrolled:today()}],
 certificates:[
  {id:uid(),sample:true,student:'Sample Student Two',course:'SAMPLE: Website Basics for Beginners',issued:today(),certNo:'AZ-LMS-SAMPLE-001'}]}}; }
function dashboardStats(){ const enr=state.collections.enrollments;
 const avg=enr.length?Math.round(enr.reduce((a,e)=>a+(+e.progress||0),0)/enr.length):0;
 return [['Courses',state.collections.courses.length,'published + draft (SAMPLE)'],
  ['Students',state.collections.students.length,'on the list (SAMPLE)'],
  ['Average progress',avg+'%','across all enrollments'],
  ['Certificates',state.collections.certificates.length,'given so far']]; }
function dashboardExtra(){ return '<div class="card"><h3>Student progress</h3><div class="list">'+
 state.collections.enrollments.map(e=>{ const p=Math.max(0,Math.min(100,+e.progress||0));
  return '<div class="item"><div class="item-head"><strong>'+esc(e.student)+'</strong>'+sampleBadge(e)+'<span class="pill">'+p+'%</span></div>'+
  '<div class="muted small">'+esc(e.course)+' · '+esc(e.status)+'</div><div class="progress" style="margin-top:8px"><i style="width:'+p+'%"></i></div></div>'; }).join('')+
 '</div></div>'; }
const customViews={ quiz(){ const attempts=state.extra.quizAttempts||[]; const last=attempts[attempts.length-1];
 return '<div class="card"><h3>Sample Quiz <span class="badge sample">SAMPLE</span></h3>'+
 helpP('Answer all 5 questions, then press Check my score. This works in Student view too.')+
 (last?'<div class="banner">Last attempt: <strong>'+last.score+' / '+last.total+' ('+last.percent+'%)</strong> on '+esc(last.date)+'.</div>':'')+
 '<form id="quizForm"><div class="list">'+QUIZ.map((item,i)=>'<div class="item"><strong>'+esc(item.q)+'</strong>'+
  item.options.map((o,j)=>'<label class="check" style="margin-top:8px"><input type="radio" name="q'+i+'" value="'+j+'" required> '+esc(o)+'</label>').join('')+'</div>').join('')+
 '</div><div class="actions"><button class="btn primary" type="submit">Check my score</button></div></form>'+
 '<div id="quizResult" style="margin-top:14px"></div></div>'; } };
function bindCustom(view){ if(view!=='quiz')return; const f=$('#quizForm'); if(!f)return;
 f.onsubmit=e=>{ e.preventDefault(); const answers=QUIZ.map((_,i)=>{ const el=f.querySelector('input[name="q'+i+'"]:checked'); return el?Number(el.value):-1; });
  const r=quizScore(answers); state.extra.quizAttempts=state.extra.quizAttempts||[];
  state.extra.quizAttempts.push({date:today(),score:r.score,total:r.total,percent:r.percent}); saveState();
  $('#quizResult').innerHTML='<div class="banner">Your score: <strong>'+r.score+' / '+r.total+' ('+r.percent+'%)</strong>. '+
   (r.percent>=60?'Well done!':'Keep practising — try again.')+'</div>'; toast('Quiz scored: '+r.percent+'%'); }; }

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
