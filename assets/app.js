'use strict';
/* WhatsApp CRM — starter (AZ TechNova). Vanilla JS, no external CDN.
   DEMO ONLY: no real WhatsApp connection, nothing is sent from here.
   WhatsApp API charges, hosting, server and domain are the CLIENT's side,
   not part of the building fee. Sample data labelled SAMPLE. */
const CONFIG = {
 title:'WhatsApp CRM', branch:'system-whatsapp-crm', lsKey:'az_whatsapp_crm_v1',
 roles:['Admin'], readOnlyRoles:[], langs:[['en','English']],
 demoNote:'Demo only — this does NOT connect to real WhatsApp and sends nothing. WhatsApp API charges, hosting, server and domain are the client side. SAMPLE price context: Rs. 30,000 total, Rs. 10,000 advance PENDING (not received), Rs. 20,000 balance after delivery.',
 views:[
  ['dashboard','⌂','Dashboard','Contacts, unread chats, follow-ups due and pipeline value.'],
  ['contacts','◎','Contacts','Customers and leads, with tags and pipeline stage.'],
  ['conversations','✉','Conversations','Sample chat list. Real chats need the WhatsApp API (client side).'],
  ['followups','✓','Follow-ups','Who to message again, and when.'],
  ['broadcast','▶','Broadcast List','Build a list by tag and copy it. Demo only — nothing is sent.'],
  ['templates','▤','Message Templates','Ready messages. Tap Copy, paste into WhatsApp.'],
  ['pipeline','▦','Pipeline','Contacts grouped by stage, from new lead to customer.'],
  ['help','?','Help','How to use this CRM, in simple words.'],
  ['settings','⚙','Settings','Password, backup and sample data.']],
 collections:{
  contacts:{label:'Contacts',help:'One row per customer or lead. Tags help you build broadcast lists (example: vip, new-lead). Phone samples are placeholders.',
   listHelp:'Search contacts, or filter by pipeline stage.',
   filter:'stage',columns:['name','phone','tag','stage','followUp','value'],
   fields:[['name','Name','text'],['phone','Phone / WhatsApp','text'],['tag','Tag','text'],
    ['stage','Pipeline stage','select',['New lead','Talked','Price sent','Advance pending','Customer','Not interested']],
    ['followUp','Follow-up date','date'],['value','Value (Rs.)','money'],['notes','Notes','textarea']]},
  conversations:{label:'Conversations (SAMPLE chats)',help:'Sample chat list only. A real inbox needs the official WhatsApp Business API, paid by the client.',
   listHelp:'Search sample conversations.',
   filter:'status',columns:['contact','lastMessage','time','unread','status'],
   fields:[['contact','Contact name','text'],['lastMessage','Last message','text'],['time','Time','text'],
    ['unread','Unread count','number'],['status','Status','select',['Needs reply','Replied','Closed']]]},
  followups:{label:'Follow-ups',help:'Write who to follow up and when. Tick Done after you message them.',
   listHelp:'Search follow-ups.',
   columns:['contact','due','task','done'],
   fields:[['contact','Contact name','text'],['due','Due date','date'],['task','What to do','text'],['done','Done','checkbox']]},
  templates:{label:'Message Templates',help:'Ready messages for copy-paste. Use {name} where the customer name goes.',
   listHelp:'Tap Copy on a template, then paste it into WhatsApp.',
   filter:'category',columns:['title','category','body'],
   fields:[['title','Template name','text'],['category','Category','select',['Greeting','Price','Follow-up','Thank you','Other']],
    ['body','Message text','textarea']]}},
 help:['This is a DEMO. It does not connect to real WhatsApp and cannot send messages. Copy text from here and paste it into WhatsApp yourself.',
  'WhatsApp API charges, hosting, server and domain are paid by the client — they are not part of the building fee.',
  'Contacts: add customers, give each a tag (example vip) and a pipeline stage. Follow-up date reminds you who to message.',
  'Broadcast List: choose a tag, check the matching contacts, copy the list and your message. Sending needs the real WhatsApp API in production.',
  'SAMPLE price context: Rs. 30,000 total, Rs. 10,000 advance pending — not received. Do not start real work until the advance is confirmed.']};
const STAGES=['New lead','Talked','Price sent','Advance pending','Customer','Not interested'];
function seedData(){ return { settings:{role:'Admin',lang:'en'}, extra:{}, collections:{
 contacts:[
  {id:uid(),sample:true,name:'Sample Client (CRM enquiry)',phone:'07X XXX XXXX (SAMPLE)',tag:'crm-lead',stage:'Advance pending',followUp:addDays(today(),2),value:30000,notes:'SAMPLE: Rs. 30,000 total · Rs. 10,000 advance PENDING, not received · Rs. 20,000 balance after delivery. WhatsApp API/hosting/domain are client side.'},
  {id:uid(),sample:true,name:'Sample Shop Owner',phone:'07X XXX XXXX (SAMPLE)',tag:'vip',stage:'Price sent',followUp:today(),value:15000,notes:'SAMPLE contact. Asked about advertising website.'},
  {id:uid(),sample:true,name:'Sample New Lead',phone:'07X XXX XXXX (SAMPLE)',tag:'new-lead',stage:'New lead',followUp:today(),value:10000,notes:'SAMPLE contact. Asked about landing page.'}],
 conversations:[
  {id:uid(),sample:true,contact:'Sample Client (CRM enquiry)',lastMessage:'SAMPLE chat: Ok, I will check and reply.',time:'10:30 AM',unread:1,status:'Needs reply'},
  {id:uid(),sample:true,contact:'Sample Shop Owner',lastMessage:'SAMPLE chat: Please send the price list.',time:'Yesterday',unread:2,status:'Needs reply'},
  {id:uid(),sample:true,contact:'Sample New Lead',lastMessage:'SAMPLE chat: Thank you!',time:'Yesterday',unread:0,status:'Replied'}],
 followups:[
  {id:uid(),sample:true,contact:'Sample Client (CRM enquiry)',due:addDays(today(),2),task:'SAMPLE: Ask about advance. Do not start work until advance is confirmed.',done:false},
  {id:uid(),sample:true,contact:'Sample Shop Owner',due:today(),task:'SAMPLE: Send price list again, politely.',done:false}],
 templates:[
  {id:uid(),sample:true,title:'Friendly greeting',category:'Greeting',body:'Hello {name}, thank you for messaging AZ TechNova. How can I help you today?'},
  {id:uid(),sample:true,title:'Price reply',category:'Price',body:'Hello {name}, our prices: Portfolio Rs. 5,000 · Landing Page Rs. 10,000 · Advertising Rs. 15,000 (one-time). Which one do you need?'},
  {id:uid(),sample:true,title:'Gentle follow-up',category:'Follow-up',body:'Hello {name}, just checking — did you get time to look at my last message? I am happy to explain in simple words.'},
  {id:uid(),sample:true,title:'Thank you',category:'Thank you',body:'Thank you {name}! We will update you on the next step soon.'}]}}; }
function pipelineCounts(rows){ const list=rows||state.collections.contacts; const out={};
 STAGES.forEach(s=>out[s]=list.filter(c=>c.stage===s).length); return out; }
function dashboardStats(){ const unread=state.collections.conversations.reduce((a,c)=>a+(+c.unread||0),0);
 const due=state.collections.followups.filter(f=>!f.done&&f.due&&f.due<=today()).length;
 const value=state.collections.contacts.reduce((a,c)=>a+(+c.value||0),0);
 return [['Contacts',state.collections.contacts.length,'customers + leads (SAMPLE)'],
  ['Unread chats',unread,'sample conversations'],['Follow-ups due',due,'today or overdue'],
  ['Pipeline value',money(value),'total contact value (SAMPLE)']]; }
function dashboardExtra(){ const counts=pipelineCounts();
 return '<div class="card"><h3>Pipeline at a glance</h3><div>'+STAGES.map(s=>'<span class="pill">'+esc(s)+': <strong>'+counts[s]+'</strong></span>').join(' ')+'</div>'+
 '<p class="help-text">SAMPLE price context: Rs. 30,000 total · Rs. 10,000 advance pending (not received) · WhatsApp API / hosting / domain are client side.</p></div>'; }
const customViews={
 broadcast(){ const tags=[...new Set(state.collections.contacts.map(c=>c.tag).filter(Boolean))];
  const tag=(state.extra.broadcastTag)||tags[0]||'';
  const matches=state.collections.contacts.filter(c=>!tag||c.tag===tag);
  return '<div class="card"><h3>Broadcast list builder</h3>'+helpP('Demo only — nothing is sent from here. Choose a tag, check the list, then copy it. Real broadcast sending needs the official WhatsApp Business API, paid by the client.')+
  '<div class="toolbar"><select id="bcTag"><option value="">All contacts</option>'+tags.map(tg=>'<option'+(tg===tag?' selected':'')+'>'+esc(tg)+'</option>').join('')+'</select>'+
  '<button class="btn" id="bcCopyList">Copy contact list</button></div>'+
  '<p><strong>'+matches.length+'</strong> contact(s) match.</p><div class="list">'+
  matches.map(c=>'<div class="item"><strong>'+esc(c.name)+'</strong>'+sampleBadge(c)+' <span class="pill">'+esc(c.tag||'no tag')+'</span> <span class="pill">'+esc(c.stage)+'</span><div class="muted small">'+esc(c.phone)+'</div></div>').join('')+
  '</div><label style="display:block;margin-top:14px">Broadcast message<textarea id="bcMsg" placeholder="Write your message here…">Hello {name}, we have a new offer for you. Reply to learn more.</textarea></label>'+
  '<div class="actions"><button class="btn primary" id="bcCopyMsg">Copy message</button></div></div>'; },
 pipeline(){ return '<div class="card"><h3>Pipeline</h3>'+helpP('Contacts grouped by stage. Use Move to next stage when a customer moves forward.')+
  '<div class="pipe">'+STAGES.map(s=>'<div class="pipe-col"><h4>'+esc(s)+' ('+state.collections.contacts.filter(c=>c.stage===s).length+')</h4>'+
   state.collections.contacts.filter(c=>c.stage===s).map(c=>'<div class="item" style="margin-bottom:8px"><strong>'+esc(c.name)+'</strong>'+sampleBadge(c)+
    '<div class="muted small">'+money(c.value)+' · follow up '+esc(c.followUp||'—')+'</div>'+
    (STAGES.indexOf(s)<STAGES.length-2?'<button class="btn sm" data-move="'+c.id+'">Move to next stage →</button>':'')+'</div>').join('')+
   '</div>').join('')+'</div></div>'; } };
function bindCustom(view){
 if(view==='broadcast'){ const sel=$('#bcTag'); if(sel)sel.onchange=()=>{state.extra.broadcastTag=sel.value;saveState();render();};
  const cl=$('#bcCopyList'); if(cl)cl.onclick=()=>{ const tag=state.extra.broadcastTag||'';
   const matches=state.collections.contacts.filter(c=>!tag||c.tag===tag);
   copyText(matches.map(c=>c.name+' — '+c.phone).join('\n'),'Contact list'); };
  const cm=$('#bcCopyMsg'); if(cm)cm.onclick=()=>copyText($('#bcMsg').value,'Broadcast message'); }
 if(view==='pipeline'){ $$('[data-move]').forEach(b=>b.onclick=()=>{
   const c=state.collections.contacts.find(x=>x.id===b.dataset.move); if(!c)return;
   const i=STAGES.indexOf(c.stage); if(i>=0&&i<STAGES.length-2){c.stage=STAGES[i+1];saveState();toast(c.name+' moved to '+c.stage+'.');render();} }); } }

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
