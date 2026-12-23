'use strict';
/* Azeem OS v2 — Advanced Personal System (AZ TechNova)
   Vanilla JS, no external CDN. Demo mode = localStorage on this device.
   Connected mode = Cloudflare Pages Functions API (/api) with D1 + R2.
   v2 adds: plain-English labels, help + welcome tour, global search,
   calendar, reports (print/CSV), reminders bell, quick-add, keyboard
   shortcuts, undo delete and friendly validation. v1 data model,
   localStorage keys and demo password are unchanged. */
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const HAS_DOM=typeof document!=='undefined'&&!!document.querySelector;
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const today=()=>new Date().toISOString().slice(0,10);
const money=n=>{try{if(typeof settings!=='undefined'&&settings.privacyMode)return '••••';const cur=(typeof settings!=='undefined'&&settings.currency==='USD')?'$ ':'Rs. ';return cur+Number(n||0).toLocaleString('en-LK')}catch(e){return 'Rs. '+Number(n||0).toLocaleString('en-LK')}};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const addDays=(d,n)=>{const x=new Date(d||today());x.setDate(x.getDate()+n);return x.toISOString().slice(0,10)};

const COLLECTIONS=['transactions','clients','projects','invoices','tasks','goals','content','documents','habits','journal','learning','licence'];
function seed(){return {
 transactions:[],
 clients:[
  {id:uid(),name:'Halid',contact:'WhatsApp',status:'advance pending',followUp:'',notes:'WhatsApp CRM client. Invoice AZT-INV-2026-001 given, he replied ok. Rs. 30,000 total, Rs. 10,000 advance PENDING — not received, Rs. 20,000 balance after delivery. WhatsApp API, hosting, server and domain are client side. Do not start until advance is confirmed.',value:30000},
  {id:uid(),name:'Nithin Foreign Employment',contact:'Website client',status:'support',followUp:'',notes:'Trilingual website (English / Tamil / Sinhala) live at nithinforeignemployment.site. Headline: Overseas Hospitality & Facility Vacancies. Quick Eligibility Check shows WhatsApp buttons only for Female + age 21-39. No phone numbers stored here.',value:0},
  {id:uid(),name:'AZ TechNova',contact:'My business',status:'active',followUp:'',notes:'My packages: Portfolio Rs. 5,000, Landing Page Rs. 10,000, Advertising Rs. 15,000. One-time, 5 revision rounds each. Also CRM and LMS systems.',value:0}],
 projects:[
  {id:uid(),name:'WhatsApp CRM for Halid',client:'Halid',stage:'advance',deadline:'',progress:10,price:30000,advance:10000,advanceStatus:'pending',notes:'Rs. 30,000 total. Rs. 10,000 advance PENDING — not received. Rs. 20,000 balance after delivery. Invoice AZT-INV-2026-001 given, he replied ok. Do not start until advance is confirmed.'},
  {id:uid(),name:'Nithin Foreign Employment website',client:'Nithin Foreign Employment',stage:'support',deadline:'',progress:100,price:0,advance:0,advanceStatus:'n/a',notes:'Live trilingual website with eligibility check and WhatsApp buttons. Support stage.'},
  {id:uid(),name:'Azeem OS',client:'AZ TechNova',stage:'support',deadline:'',progress:100,price:0,advance:0,advanceStatus:'n/a',notes:'My advanced personal system: web, Windows EXE and Android APK. Money, clients, projects, invoices, tasks, reels, documents, learning, reminders and settings.'},
  {id:uid(),name:'@ai.videosgen growth',client:'AZ TechNova',stage:'building',deadline:'2026-12-24',progress:35,price:0,advance:0,advanceStatus:'n/a',notes:'Views and followers first. Hook-first Tanglish, clash/joke/reveal in first frame, cliffhanger series, design for shares, one either/or caption question. Post Tue/Thu/Sat 6-9 PM, judge after 72 hours. Approval before every post.'},
  {id:uid(),name:'An Noor Masjid system prototype',client:'An Noor Masjid committee',stage:'quotation',deadline:'',progress:60,price:0,advance:0,advanceStatus:'n/a',notes:'Prototype for committee to check: admin/committee file and people-view preview, essential-only, English with Tamil. Committee feedback pending.'}],
 invoices:[{id:uid(),number:'AZT-INV-2026-001',date:'2026-12-15',client:'Halid',item:'WhatsApp CRM system',qty:1,rate:30000,advance:10000,status:'advance pending'}],
 tasks:[
  {id:uid(),title:'Wait for Halid advance update',due:'',priority:'high',done:false,notes:'Rs. 10,000 advance is pending, not received. Do not start WhatsApp CRM work until Azeem confirms the advance. Follow up only when he updates.'},
  {id:uid(),title:'Dec 24, 8:50 PM: check @ai.videosgen and prepare Jinwoo vs Goku',due:'2026-12-24',priority:'high',done:false,notes:'Check Jinwoo vs Gojo and Jinwoo vs Madara results, then generate/prepare the 60-second Jinwoo vs Goku video after the reset. Show for approval before posting.'},
  {id:uid(),title:'English practice — simple sentences',due:today(),priority:'medium',done:false,notes:'Practise slowly with gentle corrections. Model: I liked ___ because ___.'},
  {id:uid(),title:'Driving licence: NTMI medical first step',due:'',priority:'medium',done:false,notes:'Motorcycle Class A + three-wheeler Class B1. First step is the NTMI medical aptitude certificate.'},
  {id:uid(),title:'Post price card / proof of work for AZ TechNova',due:'',priority:'medium',done:false,notes:'Inbound only. No cold calls, no paid ads. Portfolio Rs. 5,000, Landing Page Rs. 10,000, Advertising Rs. 15,000.'}],
 goals:[
  {id:uid(),title:'First paying AZ TechNova client',progress:40,targetDate:'',notes:'Inbound channels and proof of work. No cold calls, no paid ads.'},
  {id:uid(),title:'Grow @ai.videosgen views and followers',progress:25,targetDate:'',notes:'Hook-first Tanglish, series with cliffhangers, shares, either/or caption question.'},
  {id:uid(),title:'Motorcycle + three-wheeler licence (A + B1)',progress:10,targetDate:'',notes:'NTMI medical, then learner permit, wait 3 months, practical test.'},
  {id:uid(),title:'Communicate better with my partner',progress:20,targetDate:'',notes:'Gentle and private. Listen well, speak clearly and kindly.'},
  {id:uid(),title:'English speaking practice',progress:15,targetDate:'',notes:'Simple sentences, slow practice, gentle corrections.'}],
 content:[
  {id:uid(),account:'@ai.videosgen',title:'Jinwoo vs Gojo',status:'posted',date:'2026-12-22',views:140,likes:3,shares:0,follows:0,caption:'Shadow Monarch vs Strongest Sorcerer. Jinwoo or Gojo?'},
  {id:uid(),account:'@ai.videosgen',title:'Jinwoo vs Madara',status:'posted',date:'2026-12-22',views:111,likes:4,shares:0,follows:0,caption:'Shadow Monarch vs Ghost of the Uchiha. Jinwoo or Madara?'},
  {id:uid(),account:'@ai.videosgen',title:'Sheru Bhai before every exam',status:'posted',date:'2026-12-13',views:201,likes:5,shares:42,follows:0,caption:'Before every exam. Send this to your exam friend!'},
  {id:uid(),account:'@ai.videosgen',title:'Sheru Bhai lion concert — Veezha Veera',status:'posted',date:'2026-12-16',views:150,likes:4,shares:0,follows:0,caption:'Sheru Bhai live concert energy.'},
  {id:uid(),account:'@ai.videosgen',title:'Tiger skateboard',status:'posted',date:'2026-12-13',views:257,likes:4,shares:1,follows:0,caption:'Tiger on a skateboard.'},
  {id:uid(),account:'@ai.videosgen',title:'Christmas tiny-world box',status:'posted',date:'2026-12-11',views:218,likes:7,shares:0,follows:0,caption:'Tiny world inside the Christmas box.'},
  {id:uid(),account:'@ai.videosgen',title:'Try Muse — referral code AC9O55',status:'posted',date:'2026-12-20',views:111,likes:2,shares:0,follows:0,caption:'Referral code AC9O55 (A C 9 letter O 5 5).'},
  {id:uid(),account:'@aztechnovacom',title:'AZ TechNova price card',status:'idea',date:'',views:0,likes:0,shares:0,follows:0,caption:'Portfolio Rs. 5,000. Landing Page Rs. 10,000. Advertising Rs. 15,000. One-time, 5 revision rounds.'}],
 documents:[
  {id:uid(),name:'whatsapp-crm-invoice-no-signature.png',category:'Invoice',date:'2026-12-15',size:'—',notes:'Invoice AZT-INV-2026-001 for Halid. No-signature version.'},
  {id:uid(),name:'az-technova-bank-details-no-signature.png',category:'Bank details',date:'2026-12-15',size:'—',notes:'Common bank-details sheet for any customer. Not an invoice.'}],
 habits:[
  {id:uid(),name:'English practice',streak:0,lastDone:'',target:'15 min daily'},
  {id:uid(),name:'Prepare one reel idea',streak:0,lastDone:'',target:'Daily idea, post only with approval'},
  {id:uid(),name:'Check money + tasks',streak:0,lastDone:'',target:'Morning'}],
 journal:[{id:uid(),date:today(),title:'Azeem OS — my main original system',text:'Today Azeem OS became my main original system with my real clients, projects, invoices, tasks and reels.',mood:'calm'}],
 learning:[{id:uid(),date:'2026-12-09',topic:'English speaking practice',minutes:15,notes:'Weak in grammar and speaking. Practise slowly, simple sentences, gentle corrections.'}],
 licence:[
  {id:uid(),step:'NTMI medical aptitude certificate',done:false,notes:'First step. Fee was Rs. 1,500 when checked 2026-12-18.'},
  {id:uid(),step:'DMT application — Class A + B1',done:false,notes:'Motorcycle above 100cc (A) + three-wheeler (B1). Apply together.'},
  {id:uid(),step:'Learner permit (L permit)',done:false,notes:'Wait at least 3 months before the practical test. Permit valid up to 18 months.'},
  {id:uid(),step:'Written test',done:false,notes:''},
  {id:uid(),step:'Practical test',done:false,notes:''},
  {id:uid(),step:'Driving licence issued',done:false,notes:''}]
}}


let state=null, apiMode=false, token=(typeof localStorage!=='undefined'&&localStorage.getItem('azeem_os_token'))||'', currentView='dashboard', editing={};
let pendingPrefill=null, searchQuery='', calCursor=null; // {year, month 0-11}
const LS_KEY='azeem_os_data_v3_original', PW_KEY='azeem_os_demo_password';
const WELCOME_KEY='azeem_os_welcome_seen_v3', WELCOME_CHECKS_KEY='azeem_os_welcome_checks_v3';

/* ---------- Settings (persisted, applied live) ---------- */
const SETTINGS_KEY='azeem_os_settings_v1';
const DEFAULT_SETTINGS={profileName:'Azeem',businessName:'AZ TechNova',profileEmail:'',profileWhatsApp:'',profileInitial:'A',
 theme:'dark',accent:'#b6ff00',fontSize:'normal',density:'comfortable',reduceAnimations:false,
 language:'en',currency:'LKR',dateFormat:'YYYY-MM-DD',timezone:'Asia/Colombo',
 pricePortfolio:5000,priceLanding:10000,priceAdvertising:15000,invoicePrefix:'AZT-INV-',taxPercent:0,paymentReminderDays:7,
 remindersOn:true,dailySummaryTime:'20:00',followUpReminderDays:1,overdueAlerts:true,
 defaultAccount:'@ai.videosgen',defaultHashtags:'#aivideo #tamil #anime',bestPostingTime:'Tue / Thu / Sat, 6–9 PM',
 autoLockMinutes:0,privacyMode:false,showAvatar:true};
let settings={...DEFAULT_SETTINGS};
function loadSettings(){try{const raw=localStorage.getItem(SETTINGS_KEY);if(raw)settings={...DEFAULT_SETTINGS,...JSON.parse(raw)}}catch(e){}return settings}
function saveSettings(){try{localStorage.setItem(SETTINGS_KEY,JSON.stringify(settings))}catch(e){}}
function effectiveTheme(){if(settings.theme==='auto'){try{return matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'}catch(e){return 'dark'}}return settings.theme==='light'?'light':'dark'}
function applySettings(){loadSettings();
 if(typeof document!=='undefined'&&document.documentElement){
  const el=document.documentElement;el.dataset.theme=effectiveTheme();el.dataset.density=settings.density;
  el.dataset.reduceMotion=settings.reduceAnimations?'1':'0';el.dataset.showAvatar=settings.showAvatar===false?'0':'1';el.lang=settings.language==='ta'?'ta':settings.language==='si'?'si':'en';
  el.style.setProperty('--lime',settings.accent||'#b6ff00');
  el.style.fontSize=settings.fontSize==='small'?'14px':settings.fontSize==='large'?'18px':'16px';
  const meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.setAttribute('content',effectiveTheme()==='light'?'#f7f7f2':'#050505');}
 return settings}
function updateSetting(key,value){settings[key]=value;saveSettings();applySettings();return settings}
const GREETINGS={en:'Welcome',ta:'வணக்கம்',si:'ආයුබෝවන්'};
const SETTINGS_TITLES={en:'Settings',ta:'அமைப்புகள்',si:'සැකසුම්'};
loadSettings();

function loadLocal(){try{state=JSON.parse(localStorage.getItem(LS_KEY))}catch(e){} if(!state){state=seed();saveLocal()} COLLECTIONS.forEach(c=>state[c]=state[c]||[])}
function saveLocal(){localStorage.setItem(LS_KEY,JSON.stringify(state))}
async function api(path,opts={}){const r=await fetch('/api'+path,{...opts,headers:{'Content-Type':'application/json',Authorization:'Bearer '+token,...(opts.headers||{})}});if(!r.ok)throw new Error((await r.text()).slice(0,200));return r.json()}
async function detectApi(){try{const r=await fetch('/api/health');apiMode=r.ok}catch(e){apiMode=false}
 if(!HAS_DOM)return;
 $('#modeNote').textContent=apiMode?'Connected mode: Cloudflare API detected. Use your production password.':'Demo mode: works on this device with local storage. Temporary demo password is in the README — change it in Settings.';
 $('#modeBadge').textContent=apiMode?'CLOUDFLARE':'DEMO';$$('.side-mode').forEach(el=>el.textContent=apiMode?'CLOUDFLARE':'DEMO');}
async function loadApiState(){const data=await api('/state');state=data.state||{};COLLECTIONS.forEach(c=>state[c]=state[c]||[]);
 if(!COLLECTIONS.some(c=>state[c].length)){state=seed();await api('/state',{method:'PUT',body:JSON.stringify({state})})}}
async function persist(collection,item,action='upsert'){saveLocal();
 if(apiMode){try{if(action==='delete')await api('/records/'+collection+'/'+item.id,{method:'DELETE'});
  else await api('/records/'+collection,{method:'POST',body:JSON.stringify(item)})}catch(e){toast('Saved locally. Cloud sync failed: '+e.message)}}}

/* Toast with optional action button (used for Undo delete). */
let toastTimer=null;
function toast(msg,opts={}){if(!HAS_DOM)return;const t=$('#toast');if(!t)return;
 if(toastTimer){clearTimeout(toastTimer);toastTimer=null}
 t.innerHTML='';
 const span=document.createElement('span');span.textContent=msg;t.appendChild(span);
 if(opts.actionLabel&&typeof opts.onAction==='function'){
  const btn=document.createElement('button');btn.type='button';btn.className='btn sm primary toast-action';btn.textContent=opts.actionLabel;
  btn.onclick=()=>{if(toastTimer){clearTimeout(toastTimer);toastTimer=null}t.classList.add('hidden');opts.onAction()};
  t.appendChild(btn);}
 t.classList.remove('hidden');
 toastTimer=setTimeout(()=>{t.classList.add('hidden');toastTimer=null},opts.duration||4500)}

/* ---------- Plain-English labels (stored values stay the same) ---------- */
const TYPE_LABELS={income:'Money In',expense:'Money Out'};
const typeLabel=t=>TYPE_LABELS[t]||t;
const STAGE_LABELS={enquiry:'Just asked',quotation:'Price sent',advance:'Waiting for advance',building:'Building now',delivery:'Delivering',balance:'Waiting for balance',support:'Support / finished'};
const stageLabel=s=>STAGE_LABELS[s]||s;
const CLIENT_STATUS_LABELS={lead:'New lead',contacted:'Talked to them',quotation:'Price sent','advance pending':'Advance pending — not received',active:'Working now',support:'Support / finished',lost:'Not interested'};
const INVOICE_STATUS_LABELS={draft:'Draft (not sent)',sent:'Sent to client','advance pending':'Advance pending — not received','advance received':'Advance received',paid:'Fully paid'};
const CONTENT_STATUS_LABELS={idea:'Idea',ready:'Ready to post',scheduled:'Scheduled',posted:'Posted'};
const TX_STATUS_LABELS={paid:'Paid / done',pending:'Waiting',waiting2:'Waiting'};
const ADVANCE_STATUS_LABELS={pending:'Pending — not received',received:'Received','n/a':'No advance needed'};
const PRIORITY_LABELS={high:'Important',medium:'Normal',low:'Low'};
const opts=(map)=>Object.entries(map).map(([value,label])=>({value,label}));
const labelOf=(map,v)=>map[v]||v||'';

const VIEWS=[
 ['dashboard','⌂','Dashboard','Your day in one look.'],
 ['money','Rs','Money In & Out','Write down money you receive and money you spend. See who still owes you.'],
 ['crm','◎','Clients & Leads','People who asked about your work. Follow up on time, with ready-made replies.'],
 ['projects','▦','Projects','Each job from first enquiry to finished. Price, advance and balance are clear.'],
 ['invoices','▤','Invoices','Make a bill for a client, then print it or save it as PDF.'],
 ['tasks','✓','Tasks & Goals','What to do today, and the big goals you are moving towards.'],
 ['calendar','▦','Calendar','See tasks, follow-ups, deadlines and planned posts day by day.'],
 ['content','▶','Content (Reels)','Reel ideas, captions you can copy-paste, and views / shares / follows.'],
 ['documents','▣','Documents','Your private file vault — invoices, bank details and client files.'],
 ['life','✦','Learning & Life','English practice, driving licence steps, daily habits and your journal.'],
 ['reports','▥','Reports','Monthly profit, client list and reel results. Print them or download CSV.'],
 ['search','⌕','Search','Find anything fast — clients, tasks, money, reels, documents and more.'],
 ['automation','⚡','Reminders','Things that need your attention now, plus your weekly summary.'],
 ['help','?','Help','How to use every part of Azeem OS, in simple words.'],
 ['settings','⚙','Settings','Profile, appearance, language, business, notifications, security, data and about.']];
/* Mobile: floating tile with ONLY the 5 main tabs. Everything else
   lives in the slide-in side menu (hamburger ☰ in the topbar). Desktop keeps
   the full sidebar. */
const MOBILE_TABS=[['dashboard','⌂','Home'],['money','Rs','Money'],['projects','▦','Projects'],['tasks','✓','Tasks'],['settings','⚙','Settings']];
const SIDE_GROUPS=[['Main',['dashboard','money','crm','projects','tasks']],
 ['Business',['invoices','calendar','content','documents','reports']],
 ['Personal',['life','search','automation']],
 ['App',['help','settings']]];
const viewById=id=>VIEWS.find(v=>v[0]===id);
function navBtnHtml(id){const v=viewById(id);if(!v)return'';
 return `<button class="nav-btn ${currentView===id?'active':''}" data-view="${id}"${currentView===id?' aria-current="page"':''}><span class="ico">${v[1]}</span>${v[2]}</button>`}
function sideMenuHtml(){return SIDE_GROUPS.map(([label,ids])=>
 `<div class="side-group"><div class="side-group-label">${label}</div>${ids.map(navBtnHtml).join('')}</div>`).join('')}
function mobileTabsHtml(){
 return MOBILE_TABS.map(([id,ico,label])=>{const active=currentView===id;
  return `<button class="tab-btn ${active?'active':''}" data-tab="${id}" aria-label="${label}"${active?' aria-current="page"':''}><span class="tab-ico">${ico}</span><span class="tab-label">${label}</span></button>`}).join('')}
let sideMenuOpen=false;
function toggleSideMenu(force){sideMenuOpen=force!=null?!!force:!sideMenuOpen;
 const menu=$('#sideMenu'),back=$('#sideBackdrop'),btn=$('#menuBtn');
 if(menu){menu.classList.toggle('open',sideMenuOpen);menu.setAttribute('aria-hidden',sideMenuOpen?'false':'true')}
 if(back)back.classList.toggle('hidden',!sideMenuOpen);
 if(btn)btn.setAttribute('aria-expanded',sideMenuOpen?'true':'false');
 if(typeof document!=='undefined'&&document.body&&document.body.classList)
  document.body.classList.toggle('side-open',sideMenuOpen);
 return sideMenuOpen}
let _navCache='';function renderNav(){if(_navCache===currentView&&$('#nav').innerHTML)return;_navCache=currentView;
 $('#nav').innerHTML=VIEWS.map(([id])=>navBtnHtml(id)).join('');
 const side=$('#sideNav');if(side)side.innerHTML=sideMenuHtml();
 const mob=$('#mobileNav');if(mob)mob.innerHTML=mobileTabsHtml();
 $$('#nav .nav-btn, #sideNav .nav-btn').forEach(b=>b.onclick=()=>{toggleSideMenu(false);gotoView(b.dataset.view)});
 $$('#mobileNav .tab-btn').forEach(b=>b.onclick=()=>{toggleSideMenu(false);gotoView(b.dataset.tab)});
 initFloatAvatar();
 const mb=$('#menuBtn');if(mb)mb.classList.toggle('active',!MOBILE_TABS.some(([id])=>id===currentView))}
function gotoView(view,focusCollection){toggleSideMenu(false);currentView=view;editing={};render();
 if(focusCollection)focusForm(focusCollection);else window.scrollTo({top:0,behavior:'smooth'})}
function focusForm(collection,fieldName){const form=document.querySelector(`.crud-form[data-collection="${collection}"]`);
 if(!form)return;form.scrollIntoView({behavior:'smooth',block:'start'});
 const input=(fieldName&&form.querySelector(`[name="${fieldName}"]`))||form.querySelector('input:not([type=checkbox]),select,textarea');
 if(input)setTimeout(()=>input.focus(),250)}
function helpP(text){return `<p class="help-text">${esc(text)}</p>`}
function emptyState(title,text,btnLabel,view,focusCollection){
 return `<div class="empty-state"><strong>${esc(title)}</strong><p class="muted">${esc(text)}</p>
 ${btnLabel?`<button class="btn primary sm" data-goto="${esc(view||currentView)}"${focusCollection?` data-focus="${esc(focusCollection)}"`:''}>${esc(btnLabel)}</button>`:''}</div>`}

/* ---------- Pure helpers (also used by the Node test harness) ---------- */
function totalsOf(s){const inc=s.transactions.filter(t=>t.type==='income').reduce((a,t)=>a+(+t.amount||0),0);
 const exp=s.transactions.filter(t=>t.type==='expense').reduce((a,t)=>a+(+t.amount||0),0);
 const pending=s.projects.reduce((a,p)=>a+Math.max(0,(+p.price||0)-(+p.advance||0)),0);
 const advPending=s.projects.filter(p=>p.advanceStatus==='pending').reduce((a,p)=>a+(+p.advance||0),0);
 return{inc,exp,profit:inc-exp,pending,advPending}}
function totals(){return totalsOf(state)}
function invoiceTotal(i){return (+i.qty||0)*(+i.rate||0)}
function isValidDateStr(v){if(!/^\d{4}-\d{2}-\d{2}$/.test(String(v||'')))return false;
 const[y,m,d]=v.split('-').map(Number);const dt=new Date(Date.UTC(y,m-1,d));
 return dt.getUTCFullYear()===y&&dt.getUTCMonth()===m-1&&dt.getUTCDate()===d}

const FIELD_LABELS={title:'Title',name:'Name',amount:'Amount',number:'Invoice number',client:'Client',qty:'Quantity',rate:'Rate (price for one)',
 topic:'Topic',step:'Step',date:'Date',due:'Due date',deadline:'Deadline',followUp:'Follow-up date',targetDate:'Target date',
 progress:'Progress',price:'Price',advance:'Advance',value:'Value',views:'Views',likes:'Likes',shares:'Shares',follows:'Follows',minutes:'Minutes',streak:'Streak'};
const REQUIRED={transactions:['title'],clients:['name'],projects:['name'],invoices:['number','client'],tasks:['title'],
 goals:['title'],content:['title'],documents:['name'],habits:['name'],journal:['title'],learning:['topic'],licence:['step']};
const DATE_FIELDS=['date','due','deadline','followUp','targetDate'];
const NON_NEGATIVE=['price','advance','value','views','likes','shares','follows','minutes','streak'];
/* Friendly validation. Returns an array of error strings (empty = OK). */
function validateItem(collection,item){const errors=[];item=item||{};
 (REQUIRED[collection]||[]).forEach(f=>{if(!String(item[f]??'').trim())errors.push(`Please fill in: ${FIELD_LABELS[f]||f}.`)});
 if(collection==='transactions'){const a=Number(item.amount);
  if(!Number.isFinite(a)||a<=0)errors.push('Amount must be more than Rs. 0. Example: 2500.')}
 if(collection==='invoices'){const q=Number(item.qty),r=Number(item.rate);
  if(!Number.isFinite(q)||q<=0)errors.push('Quantity must be more than 0. Example: 1.');
  if(!Number.isFinite(r)||r<=0)errors.push('Rate (price for one) must be more than Rs. 0.')}
 if('progress'in item&&item.progress!==''&&item.progress!=null){const p=Number(item.progress);
  if(!Number.isFinite(p)||p<0||p>100)errors.push('Progress must be between 0 and 100. Example: 50 means half done.')}
 NON_NEGATIVE.forEach(f=>{if(f in item&&item[f]!==''&&item[f]!=null){const n=Number(item[f]);
  if(!Number.isFinite(n)||n<0)errors.push(`${FIELD_LABELS[f]||f} cannot be below 0.`)}});
 DATE_FIELDS.forEach(f=>{if(item[f]&&!isValidDateStr(item[f]))errors.push(`${FIELD_LABELS[f]||f} is not a real date. Please pick a date from the calendar.`)});
 return errors}

/* Delete / undo helpers (pure — they only touch the passed state). */
function removeItem(s,collection,id){const idx=s[collection].findIndex(x=>x.id===id);
 if(idx<0)return null;const[item]=s[collection].splice(idx,1);return{item,index:idx}}
function restoreItem(s,collection,item,index){if(!item)return false;
 if(s[collection].some(x=>x.id===item.id))return false;
 s[collection].splice(Math.max(0,Math.min(index??s[collection].length,s[collection].length)),0,item);return true}

/* Global search across the main collections. Returns grouped results. */
const SEARCH_DEFS=[
 ['clients','Clients & Leads','crm',c=>c.name,c=>`${labelOf(CLIENT_STATUS_LABELS,c.status)} · ${c.contact||''} · ${money(c.value)}`,c=>[c.name,c.contact,c.status,c.notes]],
 ['projects','Projects','projects',p=>p.name,p=>`${p.client||''} · ${stageLabel(p.stage)} · Balance ${money(Math.max(0,(+p.price||0)-(+p.advance||0)))}`,p=>[p.name,p.client,p.stage,p.notes]],
 ['tasks','Tasks','tasks',t=>t.title,t=>`Due ${t.due||'—'} · ${labelOf(PRIORITY_LABELS,t.priority)}${t.done?' · Done':''}`,t=>[t.title,t.notes,t.priority]],
 ['invoices','Invoices','invoices',i=>`${i.number} — ${i.client}`,i=>`${i.item||''} · ${money(invoiceTotal(i))} · ${labelOf(INVOICE_STATUS_LABELS,i.status)}`,i=>[i.number,i.client,i.item,i.status]],
 ['content','Content (Reels)','content',c=>c.title,c=>`${c.account} · ${labelOf(CONTENT_STATUS_LABELS,c.status)} · ${(+c.views||0).toLocaleString()} views`,c=>[c.title,c.account,c.caption,c.status]],
 ['documents','Documents','documents',d=>d.name,d=>`${d.category||''} · ${d.date||''}`,d=>[d.name,d.category,d.notes]],
 ['journal','Journal','life',j=>j.title,j=>`${j.date||''} · ${j.mood||''}`,j=>[j.title,j.text,j.mood]],
 ['learning','Learning','life',l=>l.topic,l=>`${l.date||''} · ${l.minutes||0} min`,l=>[l.topic,l.notes]],
 ['transactions','Money In & Out','money',t=>t.title,t=>`${typeLabel(t.type)} · ${money(t.amount)} · ${t.date||''}`,t=>[t.title,t.category,t.client,t.type]],
 ['goals','Goals','tasks',g=>g.title,g=>`${+g.progress||0}% · Target ${g.targetDate||'—'}`,g=>[g.title,g.notes]]];
function searchAll(s,query){const q=String(query||'').trim().toLowerCase();if(!q)return[];
 const groups=[];
 for(const[collection,label,view,titleFn,subFn,fieldsFn]of SEARCH_DEFS){
  const items=(s[collection]||[]).filter(x=>fieldsFn(x).join(' ').toLowerCase().includes(q))
   .map(x=>({id:x.id,title:String(titleFn(x)||'(no title)'),subtitle:String(subFn(x)||''),view,collection}));
  if(items.length)groups.push({collection,label,view,items});}
 return groups}

/* Calendar events from tasks, follow-ups, deadlines, scheduled content. */
function calendarEvents(s){const ev=[];
 (s.tasks||[]).forEach(t=>{if(t.due)ev.push({date:t.due,kind:t.done?'Task (done)':'Task due',title:t.title,view:'tasks'})});
 (s.clients||[]).forEach(c=>{if(c.followUp)ev.push({date:c.followUp,kind:'Client follow-up',title:c.name,view:'crm'})});
 (s.projects||[]).forEach(p=>{if(p.deadline)ev.push({date:p.deadline,kind:'Project deadline',title:p.name,view:'projects'})});
 (s.content||[]).forEach(c=>{if(c.date&&c.status==='scheduled')ev.push({date:c.date,kind:'Content to post',title:`${c.title} (${c.account})`,view:'content'})});
 return ev.sort((a,b)=>a.date.localeCompare(b.date)||a.kind.localeCompare(b.kind))}

/* ---------- Reports (pure aggregation + CSV) ---------- */
function monthlyProfitReport(s){const months={};
 (s.transactions||[]).forEach(x=>{const m=String(x.date||'').slice(0,7);if(!/^\d{4}-\d{2}$/.test(m))return;
  months[m]=months[m]||{month:m,moneyIn:0,moneyOut:0};months[m][x.type==='income'?'moneyIn':'moneyOut']+=+x.amount||0});
 const rows=Object.values(months).sort((a,b)=>a.month.localeCompare(b.month))
  .map(r=>({...r,profit:r.moneyIn-r.moneyOut}));
 const total=rows.reduce((a,r)=>({month:'TOTAL',moneyIn:a.moneyIn+r.moneyIn,moneyOut:a.moneyOut+r.moneyOut,profit:a.profit+r.profit}),
  {month:'TOTAL',moneyIn:0,moneyOut:0,profit:0});
 return{rows,total}}
function clientReport(s){return[...(s.clients||[])]
 .sort((a,b)=>String(a.followUp||'9999').localeCompare(String(b.followUp||'9999')))
 .map(c=>({name:c.name||'',status:labelOf(CLIENT_STATUS_LABELS,c.status),value:+c.value||0,
  followUp:c.followUp||'',contact:c.contact||''}))}
function contentReport(s){const by={};
 (s.content||[]).forEach(c=>{const a=c.account||'(no account)';
  by[a]=by[a]||{account:a,posts:0,views:0,likes:0,shares:0,follows:0};
  by[a].posts++;by[a].views+=+c.views||0;by[a].likes+=+c.likes||0;by[a].shares+=+c.shares||0;by[a].follows+=+c.follows||0});
 return Object.values(by).sort((a,b)=>b.views-a.views)}
function csvCell(v){const s=String(v??'');return /[",\n\r]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s}
function toCSV(headers,rows){return[headers,...rows].map(r=>r.map(csvCell).join(',')).join('\r\n')}
function reportCSV(s,kind){
 if(kind==='monthly'){const r=monthlyProfitReport(s);
  return{filename:'azeem-os-monthly-profit.csv',csv:toCSV(['Month','Money In (Rs.)','Money Out (Rs.)','Profit (Rs.)'],
   [...r.rows,r.total].map(x=>[x.month,x.moneyIn,x.moneyOut,x.profit]))}}
 if(kind==='clients'){return{filename:'azeem-os-clients.csv',csv:toCSV(['Client','Status','Value (Rs.)','Follow-up date','Contact'],
  clientReport(s).map(c=>[c.name,c.status,c.value,c.followUp,c.contact]))}}
 return{filename:'azeem-os-content.csv',csv:toCSV(['Account','Posts','Views','Likes','Shares','Follows'],
  contentReport(s).map(c=>[c.account,c.posts,c.views,c.likes,c.shares,c.follows]))}}

/* Reminders — each item also says which view to open when clicked. */
function remindersOf(s){if(typeof settings!=='undefined'&&settings.remindersOn===false)return[];const items=[];const t=today();
 s.tasks.filter(x=>!x.done&&x.due&&x.due<t).forEach(x=>items.push({level:'danger',view:'tasks',text:`Overdue task: ${x.title} (due ${x.due})`}));
 s.tasks.filter(x=>!x.done&&x.due===t).forEach(x=>items.push({level:'warn',view:'tasks',text:`Task due today: ${x.title}`}));
 s.clients.filter(c=>c.followUp&&c.followUp<=t).forEach(c=>items.push({level:'warn',view:'crm',text:`Follow-up due: ${c.name} (${c.followUp})`}));
 s.projects.filter(p=>p.advanceStatus==='pending').forEach(p=>items.push({level:'warn',view:'projects',text:`Advance pending: ${p.name} — ${money(p.advance)} not confirmed received`}));
 s.projects.filter(p=>p.deadline&&p.deadline<t&&p.stage!=='support').forEach(p=>items.push({level:'danger',view:'projects',text:`Project deadline passed: ${p.name} (${p.deadline})`}));
 s.content.filter(c=>c.status==='scheduled'&&c.date&&c.date<=t).forEach(c=>items.push({level:'warn',view:'content',text:`Content due to post (approval needed): ${c.title} on ${c.account}`}));
 return items}
function reminders(){return remindersOf(state)}
function weeklySummary(){const t=totals(),weekAgo=addDays(today(),-7);
 const tx=state.transactions.filter(x=>x.date>=weekAgo);
 return `AZEEM OS — WEEKLY SUMMARY (${weekAgo} to ${today()})
Money In (7 days): ${money(tx.filter(x=>x.type==='income').reduce((a,x)=>a+(+x.amount||0),0))}
Money Out (7 days): ${money(tx.filter(x=>x.type==='expense').reduce((a,x)=>a+(+x.amount||0),0))}
Total profit tracked: ${money(t.profit)}
Who owes me: ${money(t.pending)} (advance pending ${money(t.advPending)})
Active projects: ${state.projects.filter(p=>p.stage!=='support').length}
Open tasks: ${state.tasks.filter(x=>!x.done).length}
Reel views tracked: ${state.content.reduce((a,c)=>a+(+c.views||0),0).toLocaleString()} · Shares: ${state.content.reduce((a,c)=>a+(+c.shares||0),0)}
Reminders: ${reminders().length}`}

/* Rule-based command parser (pure). Returns an action object. */
function parseCommand(raw){const text=String(raw||'').trim();const s=text.toLowerCase();
 let m=s.match(/^add (expense|income|money in|money out)\s+([\d,]+)\s*(.*)$/);
 if(m){const type=(m[1]==='income'||m[1]==='money in')?'income':'expense';
  const amount=Number(m[2].replace(/,/g,''));
  if(!Number.isFinite(amount)||amount<=0)return{action:'invalid',message:'Amount must be more than Rs. 0. Example: "add expense 2500 food".'};
  return{action:'transaction',type,amount,title:(m[3]||typeLabel(type)).trim()}}
 if(m=text.match(/^(?:task|add task|remind me(?: to)?)\s+(.+)/i)){let title=m[1].trim(),due=today();
  if(/\btomorrow\b/i.test(title)){due=addDays(today(),1);title=title.replace(/\btomorrow\b/gi,'').trim()}
  return{action:'task',title:title||'Reminder',due}}
 if(m=text.match(/^add client\s+(.+)/i))return{action:'client',name:m[1].trim()};
 if(m=text.match(/^add project\s+(.+)/i))return{action:'project',name:m[1].trim()};
 if(m=text.match(/^search\s+(.+)/i))return{action:'search',query:m[1].trim()};
 if(/weekly summary|summary/.test(s))return{action:'summary'};
 if(/who owes|pending|balance/.test(s))return{action:'owes'};
 return{action:'unknown'}}

function barChart(title,rows,help){const max=Math.max(1,...rows.map(r=>r.value));
 return `<div class="card"><h3>${esc(title)}</h3>${help?helpP(help):''}${rows.map(r=>`<div style="margin:10px 0"><div style="display:flex;justify-content:space-between"><span>${esc(r.label)}</span><strong>${esc(r.display??r.value)}</strong></div><div class="progress"><i style="width:${Math.round(r.value/max*100)}%"></i></div></div>`).join('')||'<p class="muted">No data yet. Add some entries and the chart will appear here.</p>'}</div>`}

/* Generic CRUD form/list helpers */
function fieldHtml(f,val=''){const req=f.required?'required':'';
 if(f.type==='select')return `<label class="${f.cls||''}">${f.label}<select name="${f.name}" ${req}>${f.options.map(o=>{const opt=typeof o==='string'?{value:o,label:o}:o;return `<option value="${esc(opt.value)}" ${String(opt.value)===String(val)?'selected':''}>${esc(opt.label)}</option>`}).join('')}</select></label>`;
 if(f.type==='textarea')return `<label class="${f.cls||'span3'}">${f.label}<textarea name="${f.name}" ${req} placeholder="${esc(f.placeholder||'')}">${esc(val)}</textarea></label>`;
 if(f.type==='checkbox')return `<label class="check"><input type="checkbox" name="${f.name}" ${val?'checked':''}> ${f.label}</label>`;
 return `<label class="${f.cls||''}">${f.label}<input name="${f.name}" type="${f.type||'text'}" value="${esc(val)}" ${req} ${f.step?`step="${f.step}"`:''} ${f.min!=null?`min="${f.min}"`:''} ${f.max!=null?`max="${f.max}"`:''} placeholder="${esc(f.placeholder||'')}"></label>`}
function crudForm(collection,fields,title,help){const item=editing[collection]?state[collection].find(x=>x.id===editing[collection]):null;
 const pre=(!item&&pendingPrefill&&pendingPrefill.collection===collection)?pendingPrefill.values:{};
 return `<div class="card"><h3>${item?'Edit':'Add'} ${esc(title)}</h3>${help?helpP(help):''}
 <form class="crud-form" data-collection="${collection}" novalidate>
 <div class="form-error hidden" role="alert"></div>
 <div class="form-grid">${fields.map(f=>fieldHtml(f,item?item[f.name]:(f.name in pre?pre[f.name]:(f.default??'')))).join('')}</div>
 <div class="actions"><button class="btn primary" type="submit">${item?'Save changes':'Add'}</button>
 ${item?`<button class="btn" type="button" data-cancel="${collection}">Cancel edit</button>`:''}</div></form></div>`}
function bindCrud(){$$('.crud-form').forEach(form=>form.onsubmit=async e=>{e.preventDefault();
 const c=form.dataset.collection,fd=new FormData(form),item={};
 for(const [k,v] of fd.entries())item[k]=v;
 form.querySelectorAll('input[type=checkbox]').forEach(cb=>item[cb.name]=cb.checked);
 ['amount','value','price','advance','qty','rate','progress','views','likes','shares','follows','minutes','streak'].forEach(k=>{if(k in item)item[k]=Number(item[k]||0)});
 const errors=validateItem(c,item);
 const errBox=form.querySelector('.form-error');
 if(errors.length){if(errBox){errBox.textContent=errors.join(' ');errBox.classList.remove('hidden')}
  toast(errors[0]);return}
 if(errBox)errBox.classList.add('hidden');
 if(editing[c]){const old=state[c].find(x=>x.id===editing[c]);Object.assign(old,item);await persist(c,old);editing[c]=null;toast('Saved.')}
 else{item.id=uid();state[c].unshift(item);await persist(c,item);toast('Added.')}
 render()});
 $$('[data-edit]').forEach(b=>b.onclick=()=>{editing[b.dataset.edit]=b.dataset.id;render();window.scrollTo({top:0,behavior:'smooth'})});
 $$('[data-del]').forEach(b=>b.onclick=async()=>{const c=b.dataset.del,id=b.dataset.id;
  const removed=removeItem(state,c,id);if(!removed)return;
  await persist(c,removed.item,'delete');render();
  toast('Deleted. You can bring it back:',{actionLabel:'Undo',duration:8000,onAction:async()=>{
   if(restoreItem(state,c,removed.item,removed.index)){await persist(c,removed.item);render();toast('Restored.')}}})});
 $$('[data-cancel]').forEach(b=>b.onclick=()=>{editing[b.dataset.cancel]=null;render()})}
function rowActions(c,id,extra=''){return `<div class="row-actions">${extra}<button class="btn sm" data-edit="${c}" data-id="${id}">Edit</button><button class="btn sm danger" data-del="${c}" data-id="${id}">Delete</button></div>`}
async function copyText(t){try{await navigator.clipboard.writeText(t);toast('Copied — ready to paste.')}catch(e){prompt('Copy this:',t)}}

function avatarGreeting(){const h=new Date().getHours();const g=h<12?'Good morning':h<17?'Good afternoon':'Good evening';
 const t=typeof state!=='undefined'&&state?totals():{advPending:0};const due=typeof state!=='undefined'&&state?state.tasks.filter(x=>!x.done&&x.due&&x.due<=today()).length:0;
 const line=t.advPending>0?`Advance pending: ${money(t.advPending)} — not received yet.`:due>0?`${due} task${due>1?'s':''} due now.`:'All clear. Nothing overdue.';
 return {title:`${g}, ${settings.profileName||'Azeem'}`,line}}
function avatarHtml(cls){if(settings.showAvatar===false)return'';
 return `<button type="button" class="avatar-btn ${cls||''}" data-avatar-btn aria-label="Assistant avatar — tap for greeting"><span class="avatar-ring"><img src="assets/avatar.jpg" alt="Preity with her green parrot" width="512" height="512"></span></button>`}
function greetingBarHtml(){const g=avatarGreeting();
 return `<div class="card greeting-bar"><div class="greeting-text"><strong>${esc(g.title)}</strong><span class="muted">${esc(g.line)}</span></div><span class="hero-photo"><img src="assets/azeem.jpg" alt="Azeem" width="150" height="150"></span></div>`}
function viewDashboard(){const t=totals(),due=state.tasks.filter(x=>!x.done&&x.due&&x.due<=today());
 const active=state.projects.filter(p=>p.stage!=='support').length;
 const card=(icon,label,value,sub,view,cls)=>`<button type="button" class="card dash-card" data-goto="${view}"><span class="dash-card-top"><span class="dash-icon" aria-hidden="true">${icon}</span><span class="muted dash-label">${esc(label)}</span></span><span class="stat dash-stat ${cls||''}">${value}</span>${sub?`<small class="muted">${esc(sub)}</small>`:''}</button>`;
 return `<div class="dash-simple">${greetingBarHtml()}
 <div class="dash-grid">
  ${card('Rs','Money left',money(t.profit),'Money in minus money out','money',t.profit>=0?'lime':'danger')}
  ${card('◐','Who owes me',money(t.pending),`Advance pending: ${money(t.advPending)}`,'money','warn')}
  ${card('✓','Tasks due',due.length,due.length?'Due today or late':'Nothing due. Good.','tasks')}
  ${card('▦','Active projects',active,'Jobs you are working on','projects')}
 </div>
 <div class="card dash-due"><h3>Due now</h3><div class="list">${due.slice(0,3).map(x=>`<div class="item"><strong>${esc(x.title)}</strong><div class="muted">${esc(x.due)}</div></div>`).join('')||'<p class="muted">Nothing due. Good.</p>'}</div>
 ${due.length>3?`<button type="button" class="btn sm" data-goto="tasks">See all ${due.length} tasks</button>`:''}</div>
 <div class="dash-actions">
  <button type="button" class="btn primary dash-action" data-quick="money-in">+ Add money</button>
  <button type="button" class="btn dash-action" data-quick="task">+ Add task</button>
  <button type="button" class="btn dash-action" data-quick="project">+ Add project</button>
 </div></div>`}

function viewMoney(){const t=totals();const owes=state.projects.filter(p=>(+p.price||0)>(+p.advance||0));
 return `<div class="grid3"><div class="card"><div class="muted">Money In (all time)</div><div class="stat lime">${money(t.inc)}</div></div>
 <div class="card"><div class="muted">Money Out (all time)</div><div class="stat">${money(t.exp)}</div></div>
 <div class="card"><div class="muted">Profit (money left)</div><div class="stat">${money(t.profit)}</div></div></div><div style="height:14px"></div>
 ${crudForm('transactions',[{name:'date',label:'Date',type:'date',default:today()},{name:'type',label:'Money in or out?',type:'select',options:opts(TYPE_LABELS)},{name:'amount',label:'Amount (Rs.)',type:'number',required:1,min:0,placeholder:'Example: 5000'},
 {name:'title',label:'What was it for?',required:1,cls:'span2',placeholder:'Example: Portfolio website payment'},{name:'category',label:'Category',placeholder:'Website, Tools, Food…'},{name:'client',label:'Client (if any)'},{name:'status',label:'Status',type:'select',options:opts(TX_STATUS_LABELS)} ],'money entry','Money In = money you received. Money Out = money you spent. Amount must be more than Rs. 0.')}
 <div style="height:14px"></div><div class="grid2">
 <div class="card"><h3>Who owes me</h3>${helpP('Clients who still have a balance to pay you, from your Projects.')}<div class="list">${owes.map(p=>`<div class="item"><strong>${esc(p.client||p.name)}</strong><div>${esc(p.name)}</div><div class="warn">Balance ${money((+p.price||0)-(+p.advance||0))} · Advance ${money(p.advance)} (${esc(labelOf(ADVANCE_STATUS_LABELS,p.advanceStatus))})</div></div>`).join('')||emptyState('Nobody owes you','When a project has a balance left to pay, the client will show here.','Add a project','projects','projects')}</div></div>
 <div class="card"><h3>All money entries</h3>${helpP('Newest first. Edit or delete any entry — delete can be undone.')}
 ${state.transactions.length?`<div class="table-wrap"><table><tr><th>Date</th><th>What</th><th>In / Out</th><th>Amount</th><th></th></tr>
 ${state.transactions.map(x=>`<tr><td>${esc(x.date)}</td><td><strong>${esc(x.title)}</strong><br><small class="muted">${esc(x.category||'')} ${esc(x.client||'')}</small></td><td>${esc(typeLabel(x.type))}</td><td class="${x.type==='income'?'lime':''}">${money(x.amount)}</td><td>${rowActions('transactions',x.id)}</td></tr>`).join('')}</table></div>`
 :emptyState('No money entries yet','Add your first Money In or Money Out above. Example: Money In, Rs. 5,000, portfolio website.','Add money entry','money','transactions')}</div></div>`}

function viewCrm(){return `${crudForm('clients',[{name:'name',label:'Name',required:1},{name:'contact',label:'How to contact them',placeholder:'WhatsApp, Instagram DM…'},{name:'status',label:'Where are they now?',type:'select',options:opts(CLIENT_STATUS_LABELS)},
 {name:'followUp',label:'Follow up on (date)',type:'date'},{name:'value',label:'Possible value (Rs.)',type:'number',min:0},{name:'notes',label:'Notes',type:'textarea'}],'client / lead','A lead is someone who asked about your work but has not paid yet. Set a follow-up date so you do not forget them.')}
 <div style="height:14px"></div>${state.clients.length?`<div class="grid2">${state.clients.map(c=>`<div class="card"><div class="item-head"><div><h3>${esc(c.name)}</h3><span class="pill">${esc(labelOf(CLIENT_STATUS_LABELS,c.status))}</span> <span class="pill">Follow up ${esc(c.followUp||'—')}</span></div>${rowActions('clients',c.id)}</div>
 <p class="muted">${esc(c.contact||'')} · Possible value ${money(c.value)}</p><p>${esc(c.notes||'')}</p>
 <div class="actions"><button class="btn sm" data-copy="${esc(`Hi ${String(c.name)}, this is Azeem from AZ TechNova. Just following up on your website/system enquiry. Shall I share the details and price?`)}">Copy WhatsApp follow-up</button>
 <button class="btn sm" data-copy="${esc(`Hi, thank you for your enquiry. AZ TechNova packages: Portfolio ${money(settings.pricePortfolio)} · Landing Page ${money(settings.priceLanding)} · Advertising ${money(settings.priceAdvertising)} (one-time, 5 revision rounds). Tell me about your business and I will suggest the right one.`)}">Copy price reply</button></div></div>`).join('')}</div>`
 :emptyState('No clients or leads yet','When someone asks about a website, add them here with a follow-up date.','Add a client','crm','clients')}`}

function viewProjects(){const stages=Object.keys(STAGE_LABELS);
 return `${crudForm('projects',[{name:'name',label:'Project name',required:1},{name:'client',label:'Client'},{name:'stage',label:'Stage (where is the job now?)',type:'select',options:opts(STAGE_LABELS)},
 {name:'deadline',label:'Deadline',type:'date'},{name:'progress',label:'Progress % (0–100)',type:'number',min:0,max:100},{name:'price',label:'Full price (Rs.)',type:'number',min:0},
 {name:'advance',label:'Advance amount (Rs.)',type:'number',min:0},{name:'advanceStatus',label:'Advance status',type:'select',options:opts(ADVANCE_STATUS_LABELS)},{name:'notes',label:'Notes',type:'textarea'}],'project','Balance = full price minus advance. Only mark advance as Received after the money really comes to you.')}
 <div style="height:14px"></div>${state.projects.length?`<div class="grid2">${state.projects.map(p=>`<div class="card"><div class="item-head"><div><h3>${esc(p.name)}</h3><span class="pill">${esc(stageLabel(p.stage))}</span> <span class="pill">Deadline ${esc(p.deadline||'—')}</span></div>${rowActions('projects',p.id)}</div>
 <p class="muted">${esc(p.client||'')}</p><div class="progress"><i style="width:${+p.progress||0}%"></i></div>
 <p>${+p.progress||0}% · Price ${money(p.price)} · Advance ${money(p.advance)} (${esc(labelOf(ADVANCE_STATUS_LABELS,p.advanceStatus))}) · <strong class="warn">Balance ${money(Math.max(0,(+p.price||0)-(+p.advance||0)))}</strong></p><p>${esc(p.notes||'')}</p>
 <div class="actions">${stages.map(s=>`<button class="btn sm ${p.stage===s?'primary':''}" data-stage="${p.id}|${s}">${esc(stageLabel(s))}</button>`).join('')}</div></div>`).join('')}</div>`
 :emptyState('No projects yet','Add a job here to track its stage, deadline, advance and balance.','Add a project','projects','projects')}`}

function viewInvoices(){const next='AZT-INV-'+new Date().getFullYear()+'-'+String(state.invoices.length+1).padStart(3,'0');
 return `${crudForm('invoices',[{name:'number',label:'Invoice number',default:next,required:1},{name:'date',label:'Date',type:'date',default:today()},{name:'client',label:'Client name',required:1},
 {name:'item',label:'What are you charging for?',cls:'span2',placeholder:'Example: WhatsApp CRM system'},{name:'qty',label:'Quantity',type:'number',default:1,min:0},{name:'rate',label:'Rate — price for one (Rs.)',type:'number',min:0},
 {name:'advance',label:'Advance already agreed (Rs.)',type:'number',min:0},{name:'status',label:'Status',type:'select',options:opts(INVOICE_STATUS_LABELS)}],'invoice','Total = quantity × rate. Balance = total minus advance. Press Print to print or save as PDF.')}
 <div style="height:14px"></div><div class="card"><h3>Your invoices</h3>${helpP('Advance pending means the advance is not received yet.')}
 ${state.invoices.length?`<div class="table-wrap"><table><tr><th>Number</th><th>Client</th><th>Total</th><th>Advance</th><th>Balance</th><th>Status</th><th></th></tr>
 ${state.invoices.map(i=>`<tr><td>${esc(i.number)}</td><td>${esc(i.client)}<br><small class="muted">${esc(i.item||'')}</small></td><td>${money(invoiceTotal(i))}</td><td>${money(i.advance)}</td><td class="warn">${money(invoiceTotal(i)-(+i.advance||0))}</td><td>${esc(labelOf(INVOICE_STATUS_LABELS,i.status))}</td>
 <td>${rowActions('invoices',i.id,`<button class="btn sm" data-print="${i.id}">Print</button>`)}</td></tr>`).join('')}</table></div>`
 :emptyState('No invoices yet','Make your first invoice above. The number is filled in for you.','Add an invoice','invoices','invoices')}</div>`}
function printInvoice(id){const i=state.invoices.find(x=>x.id===id);if(!i)return;
 $('#printArea').innerHTML=`<div style="background:#000;color:#fff;padding:22px;border-radius:14px"><h1>AZ <span style="color:#b6ff00">TechNova</span></h1><p>Your Vision. Our Innovation.</p></div>
 <h2>INVOICE ${esc(i.number)}</h2><p>Date: ${esc(i.date)}<br>Billed to: <strong>${esc(i.client)}</strong></p>
 <table><tr><th>Item</th><th>Qty</th><th>Rate</th><th>Total</th></tr><tr><td>${esc(i.item)}</td><td>${esc(i.qty)}</td><td>${money(i.rate)}</td><td>${money(invoiceTotal(i))}</td></tr></table>
 <p>Advance: ${money(i.advance)}<br><strong>Balance: ${money(invoiceTotal(i)-(+i.advance||0))}</strong><br>Status: ${esc(labelOf(INVOICE_STATUS_LABELS,i.status))}</p><p>Thank you for choosing AZ TechNova.</p>`;
 window.print()}

function viewTasks(){return `<div class="grid2"><div>${crudForm('tasks',[{name:'title',label:'What do you need to do?',required:1,cls:'span2'},{name:'due',label:'Due date',type:'date',default:today()},
 {name:'priority',label:'How important?',type:'select',options:opts(PRIORITY_LABELS)},{name:'done',label:'Finished',type:'checkbox'},{name:'notes',label:'Notes',type:'textarea'}],'task','Small steps for today. Tick the box when a task is finished.')}
 <div style="height:14px"></div><div class="card"><h3>Tasks</h3>${helpP('Open tasks first, sorted by due date.')}<div class="list">
 ${state.tasks.length?[...state.tasks].sort((a,b)=>(a.done-b.done)||String(a.due).localeCompare(String(b.due))).map(t=>`<div class="item"><div class="item-head"><label class="check"><input type="checkbox" data-taskdone="${t.id}" ${t.done?'checked':''}><span style="${t.done?'text-decoration:line-through':''}"><strong>${esc(t.title)}</strong><br><small class="muted">${esc(t.due)} · ${esc(labelOf(PRIORITY_LABELS,t.priority))} · ${esc(t.notes||'')}</small></span></label>${rowActions('tasks',t.id)}</div></div>`).join('')
 :emptyState('No tasks yet','Add one small thing to do today. Example: follow up one lead.','Add a task','tasks','tasks')}</div></div></div>
 <div>${crudForm('goals',[{name:'title',label:'Big goal',required:1,cls:'span2'},{name:'progress',label:'Progress % (0–100)',type:'number',min:0,max:100},{name:'targetDate',label:'Target date',type:'date'},{name:'notes',label:'Notes',type:'textarea'}],'goal','Big targets. Move progress up a little every week.')}
 <div style="height:14px"></div><div class="card"><h3>Goals</h3>${helpP('Use −10% / +10% for quick updates.')}
 ${state.goals.length?state.goals.map(g=>`<div class="item" style="margin-bottom:10px"><div class="item-head"><strong>${esc(g.title)}</strong>${rowActions('goals',g.id)}</div>
 <div class="progress" style="margin:10px 0"><i style="width:${+g.progress||0}%"></i></div><small class="muted">${+g.progress||0}% · Target ${esc(g.targetDate||'—')} · ${esc(g.notes||'')}</small>
 <div class="actions"><button class="btn sm" data-goal="${g.id}|-10">−10%</button><button class="btn sm" data-goal="${g.id}|10">+10%</button></div></div>`).join('')
 :emptyState('No goals yet','Write one big goal, like your first paying client.','Add a goal','tasks','goals')}</div></div></div>`}

function viewContent(){const byAccount=a=>state.content.filter(c=>c.account===a);
 return `${crudForm('content',[{name:'account',label:'Account',type:'select',options:['@ai.videosgen','@aztechnovacom']},{name:'title',label:'Title / idea',required:1,cls:'span2'},
 {name:'status',label:'Status',type:'select',options:opts(CONTENT_STATUS_LABELS)},{name:'date',label:'Date',type:'date',default:today()},
 {name:'views',label:'Views',type:'number',min:0},{name:'likes',label:'Likes',type:'number',min:0},{name:'shares',label:'Shares',type:'number',min:0},{name:'follows',label:'New follows',type:'number',min:0},
 {name:'caption',label:'Caption + hashtags (copy-paste ready)',type:'textarea'}],'content item','Save the idea first. After posting, come back and write the views, likes, shares and follows.')}
 <div style="height:14px"></div><div class="grid2">${['@ai.videosgen','@aztechnovacom'].map(a=>`<div class="card"><h3>${a}</h3>
 <p class="muted">Views ${byAccount(a).reduce((s,c)=>s+(+c.views||0),0).toLocaleString()} · Shares ${byAccount(a).reduce((s,c)=>s+(+c.shares||0),0)} · Follows ${byAccount(a).reduce((s,c)=>s+(+c.follows||0),0)}</p>
 <div class="list">${byAccount(a).map(c=>`<div class="item"><div class="item-head"><div><strong>${esc(c.title)}</strong><div class="muted">${esc(labelOf(CONTENT_STATUS_LABELS,c.status))} · ${esc(c.date)} · ${(+c.views||0).toLocaleString()} views · ${c.likes||0} likes · ${c.shares||0} shares · ${c.follows||0} follows</div></div>${rowActions('content',c.id)}</div>
 <pre>${esc(c.caption||'')}</pre><button class="btn sm" data-copy="${esc(c.caption||'')}">Copy caption</button></div>`).join('')
 ||emptyState('No content here yet','Add a reel idea for '+a+' above, with a ready caption.','Add content idea','content','content')}</div></div>`).join('')}</div>
 <div style="height:14px"></div>${barChart('Reel views',state.content.map(c=>({label:c.title,value:+c.views||0,display:(+c.views||0).toLocaleString()})),'Longer bar = more views. Shares and follows matter more than likes.')}`}

function viewDocuments(){return `<div class="card"><h3>Upload document</h3>
 <p class="help-text">${apiMode?'Production: file uploads to Cloudflare R2 bucket (BUCKET binding).':'Demo: only file name/size metadata is saved on this device. Connect Cloudflare R2 for real file storage.'}</p>
 <div class="form-grid"><label>File<input id="docFile" type="file"></label><label>Category<select id="docCategory"><option>Invoice</option><option>Bank details</option><option>Client file</option><option>Logo / brand</option><option>Personal</option><option>Other</option></select></label>
 <label>Search documents<input id="docSearch" placeholder="Type to filter…"></label></div>
 <div class="actions"><button class="btn primary" id="docUploadBtn">Upload / add</button></div></div>
 <div style="height:14px"></div>${crudForm('documents',[{name:'name',label:'Document name',required:1,cls:'span2'},{name:'category',label:'Category'},{name:'date',label:'Date',type:'date',default:today()},{name:'size',label:'Size'},{name:'notes',label:'Notes',type:'textarea'}],'document record','Or write a record by hand, without uploading a file.')}
 <div style="height:14px"></div><div class="card"><h3>Vault</h3>${helpP('All your saved documents. Use search above to filter.')}<div class="list" id="docList">${docItems('')}</div></div>`}
function docItems(q){const rows=state.documents.filter(d=>JSON.stringify(d).toLowerCase().includes(q.toLowerCase()));
 if(!rows.length)return q?emptyState('No documents found','Nothing matches "'+q+'". Try a shorter word.','Clear search','documents')
  :emptyState('Vault is empty','Upload a file above, or add a document record by hand.','Add document record','documents','documents');
 return rows.map(d=>`<div class="item"><div class="item-head"><div><strong>${esc(d.name)}</strong><div class="muted">${esc(d.category||'')} · ${esc(d.date||'')} · ${esc(d.size||'')} ${d.r2Key?'· R2: '+esc(d.r2Key):''}</div><p>${esc(d.notes||'')}</p></div>${rowActions('documents',d.id)}</div></div>`).join('')}

function viewLife(){return `<div class="grid2"><div class="card"><h3>Driving licence checklist — Class A + B1</h3>${helpP('Tick each step when it is really finished.')}<div class="list">
 ${state.licence.map(l=>`<div class="item"><label class="check"><input type="checkbox" data-licence="${l.id}" ${l.done?'checked':''}><span><strong>${esc(l.step)}</strong><br><small class="muted">${esc(l.notes||'')}</small></span></label></div>`).join('')||emptyState('No licence steps','Steps will show here.','Open Help','help')}</div>
 <div class="progress" style="margin-top:14px"><i style="width:${state.licence.length?Math.round(state.licence.filter(l=>l.done).length/state.licence.length*100):0}%"></i></div></div>
 <div class="card"><h3>Habits & streaks</h3>${helpP('Press "Done today" every day to grow your streak.')}<div class="list">${state.habits.map(h=>`<div class="item"><div class="item-head"><div><strong>${esc(h.name)}</strong><div class="muted">${esc(h.target||'')} · Last done ${esc(h.lastDone||'—')}</div></div>
 <div><span class="stat lime">${h.streak||0}</span> <small>day streak</small></div></div>
 <div class="actions"><button class="btn sm primary" data-habit="${h.id}">Done today</button>${rowActions('habits',h.id)}</div></div>`).join('')
 ||emptyState('No habits yet','Add one small daily habit below. Example: English practice, 15 minutes.','Add a habit','life','habits')}</div>
 <div style="height:12px"></div>${crudForm('habits',[{name:'name',label:'Habit',required:1},{name:'target',label:'Target'},{name:'streak',label:'Streak',type:'number',default:0,min:0}],'habit','Small daily steps beat big rare efforts.')}</div></div>
 <div style="height:14px"></div><div class="grid2"><div>${crudForm('learning',[{name:'date',label:'Date',type:'date',default:today()},{name:'topic',label:'What did you learn?',required:1},{name:'minutes',label:'Minutes',type:'number',min:0},{name:'notes',label:'Notes',type:'textarea'}],'learning log','Write what you practised, even 10 minutes counts.')}
 <div style="height:14px"></div><div class="card"><h3>English / learning log</h3>${helpP('Your practice history. Total minutes: '+state.learning.reduce((a,l)=>a+(+l.minutes||0),0)+'.')}<div class="list">${state.learning.map(l=>`<div class="item"><div class="item-head"><div><strong>${esc(l.topic)}</strong><div class="muted">${esc(l.date)} · ${l.minutes||0} min</div><p>${esc(l.notes||'')}</p></div>${rowActions('learning',l.id)}</div></div>`).join('')
 ||emptyState('No learning logged yet','Add today\'s practice above. Simple sentences are fine.','Add learning log','life','learning')}</div></div></div>
 <div>${crudForm('journal',[{name:'date',label:'Date',type:'date',default:today()},{name:'title',label:'Title',required:1},{name:'mood',label:'Mood'},{name:'text',label:'Journal',type:'textarea'}],'journal entry','Write today in simple English: what did I do, what will I do tomorrow?')}
 <div style="height:14px"></div><div class="card"><h3>Journal</h3>${helpP('Your own words, private on this device / your Cloudflare.')}<div class="list">${state.journal.map(j=>`<div class="item"><div class="item-head"><div><strong>${esc(j.title)}</strong><div class="muted">${esc(j.date)} · ${esc(j.mood||'')}</div><p>${esc(j.text||'')}</p></div>${rowActions('journal',j.id)}</div></div>`).join('')
 ||emptyState('No journal entries yet','Write two simple sentences about today.','Write journal','life','journal')}</div></div></div></div>`}

/* ---------- Calendar ---------- */
const MONTH_NAMES=['January','February','March','April','May','June','July','August','September','October','November','December'];
function viewCalendar(){const now=new Date();
 if(!calCursor)calCursor={year:now.getFullYear(),month:now.getMonth()};
 const{year,month}=calCursor;
 const events=calendarEvents(state);
 const byDate={};events.forEach(e=>{(byDate[e.date]=byDate[e.date]||[]).push(e)});
 const first=new Date(year,month,1),startDay=first.getDay(),daysInMonth=new Date(year,month+1,0).getDate();
 const cells=[];
 for(let i=0;i<startDay;i++)cells.push('<div class="cal-cell other"></div>');
 for(let d=1;d<=daysInMonth;d++){const ds=`${year}-${String(month+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
  const dayEvents=byDate[ds]||[];
  cells.push(`<div class="cal-cell ${ds===today()?'today':''}"><div class="cal-day">${d}${ds===today()?' <span class="badge">TODAY</span>':''}</div>
  ${dayEvents.slice(0,3).map(e=>`<button class="cal-event" data-goto="${esc(e.view)}" title="${esc(e.kind)}: ${esc(e.title)}">${esc(e.kind)}: ${esc(e.title)}</button>`).join('')}
  ${dayEvents.length>3?`<small class="muted">+${dayEvents.length-3} more</small>`:''}</div>`)}
 const monthPrefix=`${year}-${String(month+1).padStart(2,'0')}`;
 const agenda=events.filter(e=>e.date.startsWith(monthPrefix));
 return `<div class="card"><div class="item-head"><div><h3>${MONTH_NAMES[month]} ${year}</h3>
 ${helpP('Tasks due, client follow-ups, project deadlines and scheduled content. Click any item to open it.')}</div>
 <div class="actions" style="margin-top:0"><button class="btn sm" data-cal="prev">‹ Previous month</button>
 <button class="btn sm primary" data-cal="today">Today</button>
 <button class="btn sm" data-cal="next">Next month ›</button></div></div>
 <div class="cal-grid cal-head">${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d=>`<div>${d}</div>`).join('')}</div>
 <div class="cal-grid">${cells.join('')}</div></div>
 <div style="height:14px"></div><div class="card"><h3>Agenda — ${MONTH_NAMES[month]} ${year}</h3>
 ${helpP('Everything due this month, in date order.')}
 <div class="list">${agenda.map(e=>`<button class="item agenda-item" data-goto="${esc(e.view)}"><strong>${esc(e.date)}</strong> · ${esc(e.kind)} — ${esc(e.title)}</button>`).join('')
 ||emptyState('Nothing due this month','Add a task with a due date, a client follow-up, or a project deadline and it will appear here.','Add a task','tasks','tasks')}</div></div>`}

/* ---------- Reports ---------- */
function reportTable(headers,rows){return `<div class="table-wrap"><table><tr>${headers.map(h=>`<th>${esc(h)}</th>`).join('')}</tr>
 ${rows.map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table></div>`}
function viewReports(){const mp=monthlyProfitReport(state),cl=clientReport(state),ct=contentReport(state);
 const card=(kind,title,help,body)=>`<div class="card"><h3>${esc(title)}</h3>${helpP(help)}${body}
 <div class="actions"><button class="btn primary sm" data-report-print="${kind}">Print report</button>
 <button class="btn sm" data-report-csv="${kind}">Export CSV</button></div></div>`;
 return `<div class="grid2">
 ${card('monthly','Monthly profit report','Money In, Money Out and profit for each month, from Money In & Out entries.',
  mp.rows.length?reportTable(['Month','Money In','Money Out','Profit'],
   [...mp.rows,mp.total].map(r=>[r.month,money(r.moneyIn),money(r.moneyOut),money(r.profit)]))
  :emptyState('No money entries yet','Add Money In / Money Out entries and this report will fill itself.','Add money entry','money','transactions'))}
 ${card('content','Content report (by account)','Reel results per Instagram account. Shares and follows show real growth.',
  ct.length?reportTable(['Account','Posts','Views','Likes','Shares','Follows'],
   ct.map(c=>[c.account,c.posts,c.views.toLocaleString(),c.likes,c.shares,c.follows]))
  :emptyState('No content tracked yet','Add reel ideas and their views/shares in Content (Reels).','Add content idea','content','content'))}
 </div><div style="height:14px"></div>
 ${card('clients','Client report','Every client and lead, with value and next follow-up date. Sorted by follow-up.',
  cl.length?reportTable(['Client','Status','Value','Follow-up','Contact'],
   cl.map(c=>[c.name,c.status,money(c.value),c.followUp||'—',c.contact||'—']))
  :emptyState('No clients yet','Add clients and leads, then this report lists them with follow-up dates.','Add a client','crm','clients'))}`}
function downloadCSV(kind){const{filename,csv}=reportCSV(state,kind);
 const blob=new Blob([csv],{type:'text/csv;charset=utf-8'});
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=filename;a.click();
 setTimeout(()=>URL.revokeObjectURL(a.href),2000);toast('CSV downloaded: '+filename)}
function printReport(kind){const titles={monthly:'Monthly profit report',clients:'Client report',content:'Content report (by account)'};
 let table='';
 if(kind==='monthly'){const mp=monthlyProfitReport(state);
  table=reportTable(['Month','Money In','Money Out','Profit'],[...mp.rows,mp.total].map(r=>[r.month,money(r.moneyIn),money(r.moneyOut),money(r.profit)]))}
 else if(kind==='clients'){table=reportTable(['Client','Status','Value','Follow-up','Contact'],
  clientReport(state).map(c=>[c.name,c.status,money(c.value),c.followUp||'—',c.contact||'—']))}
 else{table=reportTable(['Account','Posts','Views','Likes','Shares','Follows'],
  contentReport(state).map(c=>[c.account,c.posts,c.views.toLocaleString(),c.likes,c.shares,c.follows]))}
 $('#printArea').innerHTML=`<div style="background:#000;color:#fff;padding:22px;border-radius:14px"><h1>AZ <span style="color:#b6ff00">TechNova</span></h1><p>Azeem OS report · ${esc(today())}</p></div>
 <h2>${esc(titles[kind]||'Report')}</h2>${table}<p>Your main original Azeem OS data.</p>`;
 window.print()}

/* ---------- Search ---------- */
function searchResultsHtml(q){if(!String(q||'').trim())
  return emptyState('Type something to search','Try a client name, "CRM", "reel", "invoice" or a word from your journal. Results are grouped, and clicking one opens that section.','Open Help','help');
 const groups=searchAll(state,q);
 if(!groups.length)return emptyState('Nothing found for "'+q+'"','Check the spelling, or try a shorter word. Search looks in clients, projects, tasks, invoices, content, documents, journal, learning, money and goals.','Add a task','tasks','tasks');
 return groups.map(g=>`<div class="card" style="margin-bottom:14px"><h3>${esc(g.label)} <span class="pill">${g.items.length}</span></h3>
 <div class="list">${g.items.map(i=>`<button class="item agenda-item" data-goto="${esc(i.view)}"><strong>${esc(i.title)}</strong><div class="muted">${esc(i.subtitle)}</div></button>`).join('')}</div></div>`).join('')}
function viewSearch(){return `<div class="card"><h3>Search everything</h3>
 ${helpP('One search for clients, projects, tasks, invoices, content, documents, journal, learning and money. Tip: press / anywhere to jump here.')}
 <label>Search<input id="globalSearchInput" type="search" placeholder="Example: Halid, CRM, reel, invoice…" value="${esc(searchQuery)}" autocomplete="off"></label></div>
 <div style="height:14px"></div><div id="searchResults">${searchResultsHtml(searchQuery)}</div>`}

/* ---------- Reminders / automation ---------- */
function viewAutomation(){const r=reminders();
 return `<div class="grid2"><div class="card"><h3>Reminders — needs your attention</h3>
 <p class="help-text">Checks running in-app: overdue tasks, follow-ups due, advance pending, project deadlines, scheduled content. Click a reminder to open that section. In production, Cloudflare Cron can message these later.</p>
 <div class="list">${r.map(x=>`<button class="item agenda-item" data-goto="${esc(x.view)}"><span class="${x.level}">●</span> ${esc(x.text)}</button>`).join('')
 ||emptyState('All clear. Nothing overdue.','When something is due, it will show here and on the bell at the top.','Add a task','tasks','tasks')}</div></div>
 <div class="card"><h3>Weekly summary</h3>${helpP('Copy this and paste it anywhere — notes, WhatsApp to yourself, anywhere.')}<pre id="weeklyText">${esc(weeklySummary())}</pre>
 <div class="actions"><button class="btn primary" id="copyWeekly">Copy weekly summary</button><button class="btn" id="refreshWeekly">Regenerate</button></div>
 <h3 style="margin-top:22px">Try a command</h3>${helpP('Type commands in the box at the top, or tap one of these.')}
 <div class="actions">
 ${['add expense 2500 food','add income 10000 website','add money in 5000 portfolio','task call client tomorrow','remind me check reels tomorrow','search CRM','who owes','weekly summary'].map(c=>`<button class="btn sm" data-command="${esc(c)}">${esc(c)}</button>`).join('')}</div></div></div>`}

/* ---------- Help ---------- */
const HELP_MODULES=[
 ['Dashboard','Your home screen. Money In, Money Out, profit, who owes you, tasks due and reel views — one look, no typing.'],
 ['Money In & Out','Write every rupee in and out. Money In = received, Money Out = spent. "Who owes me" lists clients with a balance left, from Projects.'],
 ['Clients & Leads','Everyone who asked about your work. Set status (new lead → price sent → working now) and a follow-up date. Copy ready-made WhatsApp replies with one tap.'],
 ['Projects','Each job and its stage. Price minus advance = balance. Only mark advance Received after money really arrives — pending means not received.'],
 ['Invoices','Make a bill: client, what for, quantity × rate. Press Print to print or save as PDF. Advance pending is shown clearly.'],
 ['Tasks & Goals','Small steps for today plus big goals. Tick tasks when finished. Move goal progress with −10% / +10%.'],
 ['Calendar','Month view of tasks due, client follow-ups, project deadlines and scheduled content, plus an agenda list. Click any item to open it.'],
 ['Content (Reels)','Ideas and captions for @ai.videosgen and @aztechnovacom. After posting, write views, likes, shares and follows. Copy captions in one tap.'],
 ['Documents','Private vault for invoices, bank details and client files. Demo saves file details only; production uploads to Cloudflare R2.'],
 ['Learning & Life','English practice log, driving licence checklist (Class A + B1), daily habit streaks and your journal in simple English.'],
 ['Reports','Monthly profit, client list and content-by-account reports. Print each one or Export CSV to open in Excel/Sheets.'],
 ['Search','Find anything across the whole app. Press / on a keyboard to jump straight to search.'],
 ['Reminders','Overdue tasks, follow-ups due, advance pending and deadlines. The bell at the top shows the count. Also your copy-paste weekly summary.'],
 ['Settings','Profile, dark/light theme, accent colour, font size, language, currency, package prices, reminders, privacy mode, password, backup and reset to original data.']];
const SHORTCUTS=[['/','Open Search and start typing'],['n','Open the quick-add (+) menu'],['?','Open this Help page'],
 ['Esc','Close menus, reminders panel or welcome tour'],
 ...VIEWS.slice(0,10).map((v,i)=>[`Alt+${(i+1)%10}`,`Go to ${v[2]}`])];
function viewHelp(){return `<div class="card"><h3>Welcome to Azeem OS v2</h3>
 ${helpP('Simple words, big buttons. This is your main original data — your real clients, projects, invoices, tasks and reels.')}
 <div class="actions"><button class="btn primary" id="reopenWelcome">Show welcome checklist again</button>
 <button class="btn" data-goto="dashboard">Go to Dashboard</button></div></div>
 <div style="height:14px"></div><div class="grid2">
 ${HELP_MODULES.map(([t,d])=>`<div class="card"><h3>${esc(t)}</h3><p>${esc(d)}</p></div>`).join('')}
 </div><div style="height:14px"></div><div class="grid2">
 <div class="card"><h3>Command examples</h3>${helpP('Type these in the command box at the top and press Run (or Enter). Tap one to try it now.')}
 <div class="actions">${['add expense 2500 food','add income 10000 website','add money in 5000 portfolio','add money out 1500 internet','task call client tomorrow','remind me check reels tomorrow','add client Nimal','add project Landing page for cafe','search Halid','who owes','weekly summary'].map(c=>`<button class="btn sm" data-command="${esc(c)}">${esc(c)}</button>`).join('')}</div>
 <p class="muted small">Amounts must be more than Rs. 0. "tomorrow" sets the task due date to tomorrow.</p></div>
 <div class="card"><h3>Keyboard shortcuts</h3>${helpP('For computer keyboards. They pause while you are typing in a box.')}
 <div class="table-wrap"><table><tr><th>Keys</th><th>What it does</th></tr>
 ${SHORTCUTS.map(([k,d])=>`<tr><td><strong>${esc(k)}</strong></td><td>${esc(d)}</td></tr>`).join('')}</table></div></div>
 </div><div style="height:14px"></div><div class="card"><h3>Good to know</h3>
 <p>Delete is safe: after deleting, an <strong>Undo</strong> button appears for a few seconds.</p>
 <p>Advance <strong>pending</strong> always means <strong>not received yet</strong>. Do not start paid work until the advance is confirmed.</p>
 <p>Demo data lives only in this browser. Export a JSON backup in Settings regularly. In connected (Cloudflare) mode, data syncs to your D1 database.</p></div>`}

function settingField(label,inner,help){return `<label class="setting-field"><span>${esc(label)}</span>${inner}${help?`<small class="muted">${esc(help)}</small>`:''}</label>`}
function selSetting(key,options){return `<select data-setting="${key}">${options.map(([v,l])=>`<option value="${esc(v)}" ${String(settings[key])===String(v)?'selected':''}>${esc(l)}</option>`).join('')}</select>`}
function textSetting(key,ph='',type='text'){return `<input data-setting="${key}" type="${type}" value="${esc(settings[key]??'')}" placeholder="${esc(ph)}">`}
function numSetting(key){return `<input data-setting="${key}" data-setting-type="number" type="number" value="${esc(settings[key]??0)}">`}
function checkSetting(key,label){return `<label class="check setting-check"><input type="checkbox" data-setting="${key}" data-setting-type="checkbox" ${settings[key]?'checked':''}><span>${esc(label)}</span></label>`}
function storageUsage(){try{let n=0;for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);n+=(k||'').length+(localStorage.getItem(k)||'').length}return (n/1024).toFixed(1)+' KB on this device'}catch(e){return 'Not available'}}

const SETTINGS_OPEN_KEY='azeem_os_settings_open_v1';
let settingsOpenSection=null;
function getSettingsOpen(){if(settingsOpenSection!==null)return settingsOpenSection;
 try{settingsOpenSection=localStorage.getItem(SETTINGS_OPEN_KEY)||'profile'}catch(e){settingsOpenSection='profile'}
 return settingsOpenSection}
function setSettingsOpen(id){settingsOpenSection=id;
 try{localStorage.setItem(SETTINGS_OPEN_KEY,id)}catch(e){}return id}
function bindSettingsAccordion(){
 $$('[data-settings-toggle]').forEach(btn=>btn.onclick=()=>{
  const id=btn.dataset.settingsToggle;
  const open=getSettingsOpen()===id?'':id;setSettingsOpen(open);
  $$('.settings-section').forEach(sec=>{
   const isOpen=sec.dataset.settingsSection===open&&open!=='';
   sec.classList.toggle('open',isOpen);
   const head=sec.querySelector('[data-settings-toggle]');
   if(head)head.setAttribute('aria-expanded',isOpen?'true':'false')})});
 const search=$('#settingsSearch');
 if(search)search.oninput=()=>{
  const q=search.value.trim().toLowerCase();let firstMatch=null;
  $$('.settings-section').forEach(sec=>{
   const hit=!q||(sec.dataset.search||'').includes(q);
   sec.classList.toggle('hidden',!hit);
   if(hit&&q&&!firstMatch)firstMatch=sec.dataset.settingsSection});
  if(q&&firstMatch){setSettingsOpen(firstMatch);
   $$('.settings-section').forEach(sec=>{
    const isOpen=sec.dataset.settingsSection===firstMatch;
    sec.classList.toggle('open',isOpen);
    const head=sec.querySelector('[data-settings-toggle]');
    if(head)head.setAttribute('aria-expanded',isOpen?'true':'false')})}
  const none=$('#settingsNoMatch');
  if(none)none.classList.toggle('hidden',!(q&&!firstMatch))}}
function viewSettings(){const st=settings;
 const openId=getSettingsOpen();
 const card=(id,title,summary,help,body,terms)=>{const isOpen=openId===id;
  const searchText=(title+' '+summary+' '+help+' '+(terms||'')).toLowerCase();
  return `<section class="card settings-card settings-section${isOpen?' open':''}" data-settings-section="${id}" data-search="${esc(searchText)}">
  <button type="button" class="settings-head" data-settings-toggle="${id}" aria-expanded="${isOpen?'true':'false'}" aria-controls="settings-body-${id}">
   <span class="settings-head-text"><span class="settings-title">${esc(title)}</span><span class="settings-summary muted">${esc(summary)}</span></span>
   <span class="settings-chevron" aria-hidden="true">›</span></button>
  <div class="settings-body-wrap" id="settings-body-${id}"><div class="settings-body">${helpP(help)}<div class="settings-grid">${body}</div></div></div></section>`};
 return `<div class="settings-stack">
 <div class="settings-search"><input id="settingsSearch" type="search" placeholder="Search settings… e.g. theme, password, backup" aria-label="Search settings"></div>
 <p id="settingsNoMatch" class="muted hidden">No setting found. Try another word.</p>
 ${card('profile','Profile','Your name and business','Your name and business details shown in Azeem OS.',
  settingField('Your name',textSetting('profileName','Azeem'))+
  settingField('Business name',textSetting('businessName','AZ TechNova'))+
  settingField('Email (you fill this)',textSetting('profileEmail','you@example.com','email'))+
  settingField('WhatsApp display (you fill this)',textSetting('profileWhatsApp','Your WhatsApp number'))+
  settingField('Profile initial / avatar text',textSetting('profileInitial','A'))+
  `<div class="profile-preview"><span class="profile-avatar">${esc(st.profileInitial||'A')}</span><div><strong>${esc(st.profileName)}</strong><div class="muted">${esc(st.businessName)}</div></div></div>`)}
 ${card('appearance','Appearance','Theme, colour, avatar','Dark or light theme, colour, text size and spacing. Changes apply immediately.',
  settingField('Theme',selSetting('theme',[['dark','Dark'],['light','Light'],['auto','Auto (follow phone)']]))+
  settingField('Accent colour',selSetting('accent',[['#b6ff00','Neon lime (default)'],['#00d4ff','Sky blue'],['#ffcc00','Gold'],['#ff6ec7','Pink'],['#7c5cff','Purple']]))+
  settingField('Font size',selSetting('fontSize',[['small','Small'],['normal','Normal'],['large','Large']]))+
  settingField('Density',selSetting('density',[['comfortable','Comfortable'],['compact','Compact']]))+
  checkSetting('reduceAnimations','Reduce animations')+
  checkSetting('showAvatar','Show assistant avatar (Preity + parrot)')+
  `<div class="setting-field"><span>Floating avatar</span><button type="button" class="btn" id="resetAvatarPos">Reset avatar position</button><small class="muted">She floats over the app. Drag her anywhere — she snaps to the side and remembers her place. Tap her for a greeting.</small></div>`)}
 ${card('language','Language & region','Language, currency, date','Key headings and greeting change language. Most detailed text stays English for now.',
  settingField('Language',selSetting('language',[['en','English'],['ta','Tamil — தமிழ்'],['si','Sinhala — සිංහල']]))+
  settingField('Currency display',selSetting('currency',[['LKR','LKR — Rs.'],['USD','USD — $']]))+
  settingField('Date format',selSetting('dateFormat',[['YYYY-MM-DD','2026-12-23'],['DD/MM/YYYY','23/12/2026'],['DD MMM YYYY','23 Dec 2026']]))+
  settingField('Timezone',selSetting('timezone',[['Asia/Colombo','Asia/Colombo (Sri Lanka)'],['Asia/Kolkata','Asia/Kolkata']]))+
  `<p class="muted">${esc(GREETINGS[st.language]||'Welcome')}, ${esc(st.profileName)} · ${esc(SETTINGS_TITLES[st.language]||'Settings')}</p>`)}
 ${card('business','Money & business','Package prices, invoice','Your package prices are used in the copy-paste price reply.',
  settingField('Portfolio price',numSetting('pricePortfolio'))+
  settingField('Landing Page price',numSetting('priceLanding'))+
  settingField('Advertising price',numSetting('priceAdvertising'))+
  settingField('Invoice prefix',textSetting('invoicePrefix','AZT-INV-'))+
  settingField('Tax % default',numSetting('taxPercent'))+
  settingField('Payment reminder after (days)',numSetting('paymentReminderDays')))}
 ${card('notifications','Notifications & reminders','Reminders and alerts','In-app reminders shown on the bell and Reminders page.',
  checkSetting('remindersOn','Reminders on')+
  checkSetting('overdueAlerts','Overdue alerts')+
  settingField('Daily summary time',textSetting('dailySummaryTime','20:00','time'))+
  settingField('Follow-up reminder (days before)',numSetting('followUpReminderDays')))}
 ${card('content','Content','Instagram defaults','Defaults for your Instagram work.',
  settingField('Default Instagram account',selSetting('defaultAccount',[['@ai.videosgen','@ai.videosgen'],['@aztechnovacom','@aztechnovacom']]))+
  settingField('Default hashtags',textSetting('defaultHashtags','#aivideo #tamil'))+
  settingField('Best posting time',textSetting('bestPostingTime','Tue / Thu / Sat, 6–9 PM')))}
 ${card('security','Security','Password, auto-lock, privacy',apiMode?'Production password is set in Cloudflare. Temporary password still works on this device until you set your own.':'Change your password on this device. Temporary password is azeem123 until you change it.',
  `<form id="pwForm"><label>New password<input id="newPw" type="password" required minlength="6" placeholder="At least 6 characters"></label>
  <div class="actions"><button class="btn primary">Change password</button></div></form>
  <div class="settings-grid">${settingField('Auto-lock after (minutes, 0 = never)',numSetting('autoLockMinutes'))}
  ${checkSetting('privacyMode','Privacy mode — hide money amounts')}</div>`,'password lock privacy hide money')}
 ${card('data','Data','Backup, export, reset','Backup regularly. Export saves everything as one file.',
  `<p class="muted">Storage used: ${esc(storageUsage())}</p>
  <div class="actions"><button class="btn primary" id="exportBtn">Export JSON backup</button>
  <label class="btn">Import JSON<input id="importFile" type="file" accept="application/json" hidden></label>
  <button class="btn" id="exportCsvAllBtn">Export CSV (all)</button></div>
  <div class="actions"><button class="btn" id="resetBtn">Reset to original data</button>
  <button class="btn danger" id="clearAllBtn">Clear all data</button></div>
  <p class="muted small">Reset brings back your main original clients, projects, invoice, tasks and reels. Clear removes everything on this device.</p>`,'backup export import csv reset clear storage')}
 ${card('about','About','Version and install','About Azeem OS on this device.',
  `<p><strong>Azeem OS v2</strong> · Advanced Personal System · ${esc(st.businessName)}</p>
  <p class="muted">Mode: ${apiMode?'Cloudflare connected':'On this device'} · Theme: ${esc(effectiveTheme())} · Language: ${esc(st.language)} · Timezone: ${esc(st.timezone)}</p>
  <div class="actions"><button class="btn" id="installBtn">Install app (PWA)</button>
  <button class="btn" id="reopenWelcome2">Show welcome checklist</button>
  <button class="btn" data-goto="help">Open Help</button></div>`,'version install pwa welcome help')}
 </div>`}

const RENDER={dashboard:viewDashboard,money:viewMoney,crm:viewCrm,projects:viewProjects,invoices:viewInvoices,tasks:viewTasks,calendar:viewCalendar,content:viewContent,documents:viewDocuments,life:viewLife,reports:viewReports,search:viewSearch,automation:viewAutomation,help:viewHelp,settings:viewSettings};
function render(){if(typeof document!=='undefined'&&document.body)document.body.dataset.view=currentView;renderNav();const v=VIEWS.find(x=>x[0]===currentView);
 $('#pageTitle').textContent=v[2];$('#pageSub').textContent=v[3];
 $('#view').innerHTML=RENDER[currentView]();pendingPrefill=null;
 bindCrud();bindViewEvents();updateBell();syncFloatAvatar()}
function bindGoto(scope){(scope||document).querySelectorAll('[data-goto]').forEach(b=>b.onclick=()=>{
 closePanels();gotoView(b.dataset.goto,b.dataset.focus||null)})}
function bindViewEvents(){
 $$('[data-copy]').forEach(b=>b.onclick=()=>copyText(b.dataset.copy));
 $$('[data-print]').forEach(b=>b.onclick=()=>printInvoice(b.dataset.print));
 bindGoto(document);
 $$('[data-stage]').forEach(b=>b.onclick=async()=>{const[id,stage]=b.dataset.stage.split('|');const p=state.projects.find(x=>x.id===id);p.stage=stage;await persist('projects',p);render()});
 $$('[data-taskdone]').forEach(cb=>cb.onchange=async()=>{const t=state.tasks.find(x=>x.id===cb.dataset.taskdone);t.done=cb.checked;await persist('tasks',t);render()});
 $$('[data-goal]').forEach(b=>b.onclick=async()=>{const[id,d]=b.dataset.goal.split('|');const g=state.goals.find(x=>x.id===id);g.progress=Math.max(0,Math.min(100,(+g.progress||0)+ +d));await persist('goals',g);render()});
 $$('[data-licence]').forEach(cb=>cb.onchange=async()=>{const l=state.licence.find(x=>x.id===cb.dataset.licence);l.done=cb.checked;await persist('licence',l);render()});
 $$('[data-habit]').forEach(b=>b.onclick=async()=>{const h=state.habits.find(x=>x.id===b.dataset.habit);
  if(h.lastDone===today()){toast('Already done today. Streak kept.');return}
  h.streak=(h.lastDone===addDays(today(),-1)?(+h.streak||0)+1:1);h.lastDone=today();await persist('habits',h);toast('Habit done. Streak '+h.streak);render()});
 $$('[data-cal]').forEach(b=>b.onclick=()=>{const now=new Date();
  if(b.dataset.cal==='today')calCursor={year:now.getFullYear(),month:now.getMonth()};
  else{const d=new Date(calCursor.year,calCursor.month+(b.dataset.cal==='next'?1:-1),1);
   calCursor={year:d.getFullYear(),month:d.getMonth()}}
  render()});
 $$('[data-report-csv]').forEach(b=>b.onclick=()=>downloadCSV(b.dataset.reportCsv));
 $$('[data-report-print]').forEach(b=>b.onclick=()=>printReport(b.dataset.reportPrint));
 const gs=$('#globalSearchInput');
 if(gs){let _st;gs.oninput=()=>{clearTimeout(_st);_st=setTimeout(()=>{searchQuery=gs.value;const el=$('#searchResults');
  if(el){el.innerHTML=searchResultsHtml(searchQuery);bindGoto(el)}},160)}}
 const ds=$('#docSearch');if(ds)ds.oninput=()=>{$('#docList').innerHTML=docItems(ds.value);bindCrud();bindGoto($('#docList'))};
 const up=$('#docUploadBtn');if(up)up.onclick=uploadDocument;
 const cw=$('#copyWeekly');if(cw)cw.onclick=()=>copyText($('#weeklyText').textContent);
 const rw=$('#refreshWeekly');if(rw)rw.onclick=render;
 $$('[data-quick]').forEach(b=>b.onclick=()=>quickAdd(b.dataset.quick));
 bindSettingsAccordion();
 $$('[data-command]').forEach(b=>b.onclick=()=>{$('#commandInput').value=b.dataset.command;runCommand()});
 const w1=$('#reopenWelcome');if(w1)w1.onclick=()=>showWelcome(true);
 const w2=$('#reopenWelcome2');if(w2)w2.onclick=()=>showWelcome(true);
 const pw=$('#pwForm');if(pw)pw.onsubmit=e=>{e.preventDefault();localStorage.setItem(PW_KEY,$('#newPw').value);toast('Demo password changed on this device.')};
 const ex=$('#exportBtn');if(ex)ex.onclick=()=>{const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='azeem-os-backup-'+today()+'.json';a.click()};
 const imp=$('#importFile');if(imp)imp.onchange=async()=>{const f=imp.files[0];if(!f)return;
  try{const data=JSON.parse(await f.text());COLLECTIONS.forEach(c=>state[c]=Array.isArray(data[c])?data[c]:[]);saveLocal();
   if(apiMode)await api('/state',{method:'PUT',body:JSON.stringify({state})});toast('Backup imported.');render()}catch(e){alert('Import failed: '+e.message)}};
 $$('[data-setting]').forEach(el=>{const apply=()=>{const k=el.dataset.setting;let v=el.value;
   if(el.dataset.settingType==='checkbox')v=el.checked;else if(el.dataset.settingType==='number')v=Number(el.value)||0;
   updateSetting(k,v);toast('Setting saved.');if(['theme','accent','fontSize','density','privacyMode','currency','language','showAvatar'].includes(k))render()};
  el.onchange=apply;if(el.tagName==='INPUT'&&el.type==='text')el.onblur=apply});
 const csvAll=$('#exportCsvAllBtn');if(csvAll)csvAll.onclick=()=>{['monthly','clients','content'].forEach(k=>downloadCSV(k))};
 const rs=$('#resetBtn');if(rs)rs.onclick=async()=>{if(!confirm('Reset to your main original data? This replaces current data on this device.'))return;state=seed();saveLocal();
  if(apiMode)await api('/state',{method:'PUT',body:JSON.stringify({state})});render();toast('Original data restored.')};
 const ca=$('#clearAllBtn');if(ca)ca.onclick=async()=>{if(!confirm('Clear ALL data on this device? Export a backup first.'))return;
  COLLECTIONS.forEach(c=>state[c]=[]);saveLocal();
  if(apiMode)await api('/state',{method:'PUT',body:JSON.stringify({state})});render();toast('All data cleared.')};
 const rap=$('#resetAvatarPos');if(rap)rap.onclick=()=>{resetAvatarPosition();toast('Avatar position reset.')};
 const ib=$('#installBtn');if(ib)ib.onclick=async()=>{if(window._installPrompt){window._installPrompt.prompt()}else toast('Use browser menu → Add to Home screen / Install app.')}}
async function uploadDocument(){const f=$('#docFile').files[0];if(!f){toast('Choose a file first.');return}
 const item={id:uid(),name:f.name,category:$('#docCategory').value,date:today(),size:(f.size/1024).toFixed(1)+' KB',notes:apiMode?'Uploaded to R2.':'Demo metadata only — file itself stays on your device.'};
 if(apiMode){try{const fd=new FormData();fd.append('file',f);
   const r=await fetch('/api/upload',{method:'POST',headers:{Authorization:'Bearer '+token},body:fd});
   if(!r.ok)throw new Error(await r.text());const out=await r.json();item.r2Key=out.key}catch(e){toast('R2 upload failed, metadata saved: '+e.message)}}
 state.documents.unshift(item);await persist('documents',item);render();toast('Document added to vault.')}

/* ---------- Notifications bell + panel ---------- */
function updateBell(){if(!HAS_DOM)return;const badge=$('#bellBadge');if(!badge||!state)return;
 const n=reminders().length;badge.textContent=n;badge.classList.toggle('hidden',n===0);
 const btn=$('#bellBtn');if(btn)btn.setAttribute('aria-label',n?`Reminders: ${n} need attention`:'Reminders: all clear');
 syncFloatBadge()}
function toggleBellPanel(force){const panel=$('#bellPanel');if(!panel)return;
 const show=force!=null?force:panel.classList.contains('hidden');
 if(show){const r=reminders();
  panel.innerHTML=`<div class="panel-head"><strong>Reminders</strong><button class="btn sm ghost" id="bellClose">Close</button></div>
  <div class="list">${r.map(x=>`<button class="item agenda-item" data-goto="${esc(x.view)}"><span class="${x.level}">●</span> ${esc(x.text)}</button>`).join('')
  ||'<p class="lime">All clear. Nothing overdue.</p>'}</div>
  <div class="actions"><button class="btn sm" data-goto="automation">Open Reminders + weekly summary</button></div>`;
  panel.classList.remove('hidden');bindGoto(panel);
  const c=$('#bellClose');if(c)c.onclick=()=>toggleBellPanel(false);}
 else panel.classList.add('hidden')}

/* ---------- Floating avatar overlay (drag her anywhere) ---------- */
const AVATAR_POS_KEY='azeem_os_avatar_pos_v1';
function avatarSizeFor(vw){return vw<=760?{w:76,h:130}:{w:93,h:160}} /* full figure, tall aspect */
function avatarDims(size){return typeof size==='number'?{w:size,h:size}:size}
function avatarBottomReserve(vw){return vw<=760?168:96} /* keep snapped avatar clear of floating tile + quick-add */
function clampAvatarPos(x,y,vw,vh,size,bottomReserve){
 const d=avatarDims(size),m=8,maxX=Math.max(m,vw-d.w-m),maxY=Math.max(m,vh-d.h-(bottomReserve||0));
 return {x:Math.min(Math.max(x,m),maxX),y:Math.min(Math.max(y,m),maxY)}}
function snapAvatarPos(x,y,vw,vh,size){
 const reserve=avatarBottomReserve(vw),c=clampAvatarPos(x,y,vw,vh,size,reserve);
 const d=avatarDims(size),side=(c.x+d.w/2)<vw/2?'left':'right';
 return {x:side==='left'?10:Math.max(10,vw-d.w-14),y:c.y,side}}
function avatarDefaultPos(vw,vh,size){
 return snapAvatarPos(vw,Math.max(12,vh-avatarDims(size).h-avatarBottomReserve(vw)-8),vw,vh,size)}
function loadAvatarPos(){try{const p=JSON.parse(localStorage.getItem(AVATAR_POS_KEY));
 if(p&&isFinite(p.x)&&isFinite(p.y))return{x:+p.x,y:+p.y,side:p.side==='left'?'left':'right'}}catch(e){}return null}
function saveAvatarPos(pos){try{localStorage.setItem(AVATAR_POS_KEY,JSON.stringify(pos))}catch(e){}return pos}
let floatPos=null,floatDragging=false,floatBubbleTimer=null,floatLastView=null,floatSleepTimer=null,floatLongTimer=null,floatLongPressed=false;
let floatPerched=false,floatPerchTimer=null,floatPerchIndex=0;
function later(fn,ms){const t=setTimeout(fn,ms);if(t&&t.unref)t.unref();return t}
function floatViewport(){const w=typeof window!=='undefined'?window:{};
 return {vw:w.innerWidth||390,vh:w.innerHeight||844}}
function placeFloatAvatar(pos,animate){const el=$('#floatAvatar');if(!el)return;
 floatPos=pos;
 if(el.classList){el.classList.toggle('snapping',!!animate)}
 if(el.style)el.style.transform=`translate3d(${Math.round(pos.x)}px,${Math.round(pos.y)}px,0)`;
 positionFloatBubble()}
function positionFloatBubble(){const el=$('#floatAvatar'),b=$('#floatBubble');
 if(!el||!b||!floatPos||!el.classList)return;
 const {vw,vh}=floatViewport(),size=avatarSizeFor(vw);
 el.classList.toggle('bubble-left',floatPos.x+avatarDims(size).w/2>vw/2);
 el.classList.toggle('bubble-up',floatPos.y>vh/2)}
function hideFloatBubble(){const b=$('#floatBubble');if(b&&b.classList)b.classList.add('hidden');
 if(floatBubbleTimer){clearTimeout(floatBubbleTimer);floatBubbleTimer=null}}
function showFloatBubble(){const b=$('#floatBubble');if(!b)return;
 const g=avatarGreeting();
 b.innerHTML=`<strong>${esc(g.title)}</strong><span>${esc(g.line)}</span>`;
 if(b.classList)b.classList.remove('hidden');positionFloatBubble();
 if(floatBubbleTimer)clearTimeout(floatBubbleTimer);
 floatBubbleTimer=later(hideFloatBubble,5200)}
function twirlFloatAvatar(){const el=$('#floatAvatar');if(!el||!el.classList)return;
 el.classList.remove('twirling');void(el.offsetWidth||0);el.classList.add('twirling');
 later(()=>{if(el.classList)el.classList.remove('twirling')},1650)}
function hideFloatMenu(){const m=$('#floatMenu');if(m&&m.classList)m.classList.add('hidden');
 if(floatLongTimer){clearTimeout(floatLongTimer);floatLongTimer=null}}
function showFloatMenu(){hideFloatBubble();const m=$('#floatMenu');
 if(m&&m.classList)m.classList.remove('hidden');positionFloatBubble()}
function wakeFloatAvatar(){const el=$('#floatAvatar');
 if(el&&el.classList)el.classList.remove('sleeping');
 if(floatSleepTimer)clearTimeout(floatSleepTimer);
 floatSleepTimer=later(()=>{const e2=$('#floatAvatar');
  if(e2&&e2.classList&&!floatDragging)e2.classList.add('sleeping')},90000)}
function syncFloatBadge(){const el=$('#floatAvatar'),b=$('#floatBadge');
 if(!el||!b||!state)return;let n=0;try{n=reminders().length}catch(e){}
 if(el.classList)el.classList.toggle('has-reminder',n>0);
 b.textContent=n>9?'9+':String(n);
 if(b.classList)b.classList.toggle('hidden',n===0);
 if(el.setAttribute)el.setAttribute('aria-label',
  'Preity avatar — drag to move her anywhere, tap for greeting, long-press for options'+
  (n?`. ${n} reminder${n>1?'s':''} need attention`:''))}
function perchTarget(rect,vw,vh,size,side){
 const d=avatarDims(size);
 const x=side==='left'?rect.left+10:rect.right-d.w-10;
 const y=rect.top-d.h+6; /* her base/feet rest on the card's top edge */
 if(y<8||rect.top>vh-avatarBottomReserve(vw))return null;
 const c=clampAvatarPos(x,y,vw,vh,size,8);
 return {x:c.x,y:c.y,side:side==='left'?'left':'right',perched:true}}
function floatReduceMotion(){if(settings.reduceAnimations)return true;
 try{return typeof matchMedia!=='undefined'&&matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}}
function cancelPerch(reschedule){const el=$('#floatAvatar');
 floatPerched=false;
 if(el&&el.classList)el.classList.remove('perched','perch-move');
 if(floatPerchTimer){clearTimeout(floatPerchTimer);floatPerchTimer=null}
 if(reschedule)schedulePerch()}
function schedulePerch(){if(floatPerchTimer)clearTimeout(floatPerchTimer);
 if(settings.showAvatar===false||floatReduceMotion())return;
 floatPerchTimer=later(doPerch,floatPerched?17000:14000)}
function doPerch(){const el=$('#floatAvatar');
 if(!el||floatDragging||settings.showAvatar===false||floatReduceMotion())return;
 if(el.classList&&el.classList.contains('sleeping')){schedulePerch();return}
 const app=$('#app');if(app&&app.classList&&app.classList.contains('hidden'))return;
 const {vw,vh}=floatViewport(),size=avatarSizeFor(vw);
 let nodes=[];try{nodes=$$('#view .card, #view h3')}catch(e){}
 const cands=[];
 nodes.forEach(n=>{if(!n.getBoundingClientRect)return;const r=n.getBoundingClientRect();
  if(r.width>180&&r.top>avatarDims(size).h+16&&r.top<vh-avatarBottomReserve(vw)&&r.bottom>90)cands.push(r)});
 if(!cands.length){schedulePerch();return}
 floatPerchIndex=(floatPerchIndex+1)%cands.length;
 const rect=cands[floatPerchIndex];
 const side=floatPerchIndex%2?'left':'right';
 const pos=perchTarget(rect,vw,vh,size,side);
 if(!pos){schedulePerch();return}
 floatPerched=true;hideFloatBubble();hideFloatMenu();
 if(el.classList){el.classList.add('perch-move');el.classList.remove('snapping')}
 placeFloatAvatar(pos,false);
 later(()=>{if(el.classList&&floatPerched){
  el.classList.remove('perch-move');el.classList.add('perched')}},980);
 schedulePerch()}
function syncFloatAvatar(){const el=$('#floatAvatar');if(!el)return;
 const show=settings.showAvatar!==false;
 if(el.classList)el.classList.toggle('hidden',!show);
 if(!show){hideFloatBubble();return}
 const {vw,vh}=floatViewport(),size=avatarSizeFor(vw);
 if(!floatPos)floatPos=loadAvatarPos()||avatarDefaultPos(vw,vh,size);
 if(!floatDragging)placeFloatAvatar(snapAvatarPos(floatPos.x,floatPos.y,vw,vh,size),false);
 syncFloatBadge();
 if(floatLastView!==null&&floatLastView!==currentView&&el.classList){
  el.classList.remove('hop');void(el.offsetWidth||0);el.classList.add('hop');
  later(()=>{if(el.classList)el.classList.remove('hop')},1050);wakeFloatAvatar();cancelPerch(true)}
 floatLastView=currentView}
function resetAvatarPosition(){cancelPerch(false);const {vw,vh}=floatViewport(),size=avatarSizeFor(vw);
 const pos=avatarDefaultPos(vw,vh,size);saveAvatarPos(pos);placeFloatAvatar(pos,true);return pos}
function initFloatAvatar(){const el=$('#floatAvatar');if(!el||!el.addEventListener)return;
 let startX=0,startY=0,origX=0,origY=0,moved=0,startT=0,pointerId=null;
 el.addEventListener('pointerdown',e=>{
  if(e.button!=null&&e.button!==0)return;
  const {vw}=floatViewport();void vw;
  floatDragging=false;moved=0;startT=Date.now();pointerId=e.pointerId;
  startX=e.clientX;startY=e.clientY;floatLongPressed=false;wakeFloatAvatar();cancelPerch(false);
  origX=floatPos?floatPos.x:0;origY=floatPos?floatPos.y:0;
  if(floatLongTimer)clearTimeout(floatLongTimer);
  floatLongTimer=later(()=>{if(!floatDragging&&moved<8){
   floatLongPressed=true;showFloatMenu();
   if(typeof navigator!=='undefined'&&navigator.vibrate){try{navigator.vibrate(18)}catch(err){}}}},560);
  if(el.setPointerCapture&&e.pointerId!=null){try{el.setPointerCapture(e.pointerId)}catch(err){}}
  if(e.preventDefault)e.preventDefault()});
 el.addEventListener('pointermove',e=>{
  if(pointerId==null||(e.pointerId!=null&&e.pointerId!==pointerId))return;
  const dx=e.clientX-startX,dy=e.clientY-startY;
  moved=Math.max(moved,Math.hypot(dx,dy));
  if(moved<6&&!floatDragging)return;
  if(floatLongPressed)return;
  if(!floatDragging){floatDragging=true;hideFloatBubble();hideFloatMenu();
   if(el.classList){el.classList.add('dragging');el.classList.remove('snapping','hop')}}
  if(el.style)el.style.setProperty('--drag-tilt',
   Math.max(-5,Math.min(5,dx*0.02))+'deg');
  const {vw,vh}=floatViewport(),size=avatarSizeFor(vw);
  placeFloatAvatar(clampAvatarPos(origX+dx,origY+dy,vw,vh,size,8),false);
  if(e.preventDefault)e.preventDefault()});
 const finish=e=>{
  if(pointerId==null)return;
  if(floatLongTimer){clearTimeout(floatLongTimer);floatLongTimer=null}
  const wasDragging=floatDragging;pointerId=null;floatDragging=false;
  if(el.classList)el.classList.remove('dragging');
  if(el.style)el.style.setProperty('--drag-tilt','0deg');
  if(floatLongPressed){floatLongPressed=false;return}
  const {vw,vh}=floatViewport(),size=avatarSizeFor(vw);
  if(wasDragging&&floatPos){
   const pos=snapAvatarPos(floatPos.x,floatPos.y,vw,vh,size);
   saveAvatarPos(pos);placeFloatAvatar(pos,true);
   if(el.classList){el.classList.remove('landed');void(el.offsetWidth||0);
    later(()=>{if(el.classList)el.classList.add('landed')},330);
    later(()=>{if(el.classList)el.classList.remove('landed','snapping')},900)}}
  else if(moved<6&&Date.now()-startT<600){
   const b=$('#floatBubble');
   if(b&&b.classList&&!b.classList.contains('hidden'))hideFloatBubble();
   else{wakeFloatAvatar();twirlFloatAvatar();showFloatBubble()}
  schedulePerch()}};
 el.addEventListener('pointerup',finish);
 el.addEventListener('pointercancel',finish);
 el.addEventListener('keydown',e=>{
  const {vw,vh}=floatViewport(),size=avatarSizeFor(vw);
  if(e.key==='Enter'||e.key===' '){e.preventDefault();twirlFloatAvatar();showFloatBubble();return}
  const step=e.shiftKey?48:16;let{x,y}=floatPos||avatarDefaultPos(vw,vh,size);
  if(e.key==='ArrowLeft')x-=step;else if(e.key==='ArrowRight')x+=step;
  else if(e.key==='ArrowUp')y-=step;else if(e.key==='ArrowDown')y+=step;else return;
  e.preventDefault();const pos=snapAvatarPos(x,y,vw,vh,size);
  saveAvatarPos(pos);placeFloatAvatar(pos,true)});
 const hideBtn=$('#floatHideBtn'),resetBtn=$('#floatResetBtn'),closeBtn=$('#floatCloseBtn');
 if(hideBtn)hideBtn.onclick=e=>{e.stopPropagation();hideFloatMenu();
  updateSetting('showAvatar',false);syncFloatAvatar();
  toast('Avatar hidden. Turn her back on in Settings → Appearance.')};
 if(resetBtn)resetBtn.onclick=e=>{e.stopPropagation();hideFloatMenu();
  resetAvatarPosition();twirlFloatAvatar();toast('Avatar position reset.')};
 if(closeBtn)closeBtn.onclick=e=>{e.stopPropagation();hideFloatMenu()};
 document.addEventListener('pointerdown',e=>{
  const inside=el.contains&&el.contains(e.target);
  const b=$('#floatBubble');
  if(b&&b.classList&&!b.classList.contains('hidden')&&e.target!==el&&!inside)
   hideFloatBubble();
  const m=$('#floatMenu');
  if(m&&m.classList&&!m.classList.contains('hidden')&&!inside)hideFloatMenu()});
 wakeFloatAvatar();schedulePerch();
 if(typeof window!=='undefined'&&window.addEventListener)
  window.addEventListener('resize',()=>syncFloatAvatar());
 syncFloatAvatar()}

/* ---------- Quick-add floating button ---------- */
const QUICK_ADD={
 'money-in':{view:'money',collection:'transactions',values:{type:'income',date:today()},focus:'amount'},
 'money-out':{view:'money',collection:'transactions',values:{type:'expense',date:today()},focus:'amount'},
 'task':{view:'tasks',collection:'tasks',values:{due:today()},focus:'title'},
 'client':{view:'crm',collection:'clients',values:{status:'lead',followUp:addDays(today(),1)},focus:'name'},
 'project':{view:'projects',collection:'projects',values:{stage:'enquiry',advanceStatus:'pending'},focus:'name'},
 'content':{view:'content',collection:'content',values:{status:'idea',date:today()},focus:'title'}};
function quickAdd(kind){const q=QUICK_ADD[kind];if(!q)return;
 pendingPrefill={collection:q.collection,values:{...q.values}};
 currentView=q.view;editing={};closePanels();render();focusForm(q.collection,q.focus)}
function toggleQuickMenu(force){const m=$('#quickMenu');if(!m)return;
 m.classList.toggle('hidden',force!=null?!force:!m.classList.contains('hidden'))}
function closePanels(){toggleQuickMenu(false);toggleBellPanel(false);toggleSideMenu(false)}

/* ---------- First-run welcome checklist / tour ---------- */
const WELCOME_ITEMS=[
 ['money','Add one Money In or Money Out entry','money','transactions'],
 ['client','Add a client or lead with a follow-up date','crm','clients'],
 ['task','Add today\'s most important task','tasks','tasks'],
 ['calendar','Look at your Calendar for this month','calendar',null],
 ['reports','Check Reports — monthly profit at a glance','reports',null],
 ['search','Try Search (or press / on a keyboard)','search',null],
 ['help','Read Help — simple words for every section','help',null]];
function welcomeChecks(){try{return JSON.parse(localStorage.getItem(WELCOME_CHECKS_KEY))||{}}catch(e){return{}}}
function showWelcome(force){if(!HAS_DOM)return;const modal=$('#welcomeModal');if(!modal)return;
 if(!force&&localStorage.getItem(WELCOME_KEY))return;
 const checks=welcomeChecks();
 modal.innerHTML=`<div class="modal-card" role="dialog" aria-modal="true" aria-label="Welcome to Azeem OS">
 <div class="logo small-logo">AZ<span>OS</span></div>
 <h2>Welcome to Azeem OS v2, Azeem</h2>
 <p class="muted">Your money, clients, projects, tasks and reels in one place — in simple words.
 This is your main original data. Change theme, language and more any time in Settings.</p>
 <p><strong>Quick start checklist</strong> — tick as you go:</p>
 <div class="list">${WELCOME_ITEMS.map(([key,label,view,focus])=>`<div class="item welcome-item">
  <label class="check"><input type="checkbox" data-welcome-check="${key}" ${checks[key]?'checked':''}><span>${esc(label)}</span></label>
  <button class="btn sm primary" data-welcome-go="${view}" ${focus?`data-welcome-focus="${focus}"`:''}>Go</button></div>`).join('')}</div>
 <div class="actions"><button class="btn primary" id="welcomeDone">Got it — start using Azeem OS</button>
 <button class="btn" id="welcomeLater">Remind me later</button></div>
 <p class="muted small">You can open this again any time from Help.</p></div>`;
 modal.classList.remove('hidden');
 modal.querySelectorAll('[data-welcome-check]').forEach(cb=>cb.onchange=()=>{
  const c=welcomeChecks();c[cb.dataset.welcomeCheck]=cb.checked;
  localStorage.setItem(WELCOME_CHECKS_KEY,JSON.stringify(c))});
 modal.querySelectorAll('[data-welcome-go]').forEach(b=>b.onclick=()=>{
  hideWelcome(false);gotoView(b.dataset.welcomeGo,b.dataset.welcomeFocus||null)});
 const done=$('#welcomeDone');if(done)done.onclick=()=>hideWelcome(true);
 const later=$('#welcomeLater');if(later)later.onclick=()=>hideWelcome(false);}
function hideWelcome(markSeen){const modal=$('#welcomeModal');if(modal)modal.classList.add('hidden');
 if(markSeen)localStorage.setItem(WELCOME_KEY,'1')}

/* ---------- Command bar ---------- */
async function runCommand(){const raw=$('#commandInput').value.trim();if(!raw)return;
 const cmd=parseCommand(raw);let result='';
 if(cmd.action==='transaction'){const item={id:uid(),date:today(),type:cmd.type,amount:cmd.amount,title:cmd.title,category:cmd.title,client:'',status:'paid'};
  state.transactions.unshift(item);await persist('transactions',item);
  result=`Added ${typeLabel(item.type)}: ${money(item.amount)} — ${item.title}`;currentView='money'}
 else if(cmd.action==='task'){const item={id:uid(),title:cmd.title,due:cmd.due,priority:'medium',done:false,notes:'Created by command: '+raw};
  state.tasks.unshift(item);await persist('tasks',item);result=`Task added for ${cmd.due}: ${item.title}`;currentView='tasks'}
 else if(cmd.action==='client'){const item={id:uid(),name:cmd.name,contact:'',status:'lead',followUp:addDays(today(),1),notes:'Created by command.',value:0};
  state.clients.unshift(item);await persist('clients',item);result='Client/lead added: '+item.name;currentView='crm'}
 else if(cmd.action==='project'){const item={id:uid(),name:cmd.name,client:'',stage:'enquiry',deadline:'',progress:0,price:0,advance:0,advanceStatus:'pending',notes:'Created by command.'};
  state.projects.unshift(item);await persist('projects',item);result='Project added: '+item.name;currentView='projects'}
 else if(cmd.action==='search'){searchQuery=cmd.query;currentView='search';result='Search: '+cmd.query}
 else if(cmd.action==='summary'){result=weeklySummary();currentView='automation'}
 else if(cmd.action==='owes'){const t=totals();result=`Who owes me: ${money(t.pending)}. Advance pending ${money(t.advPending)}.`;currentView='money'}
 else if(cmd.action==='invalid'){result=cmd.message}
 else{result='I did not understand that yet. Try: "add expense 2500 food", "add money in 5000 portfolio", "task call client tomorrow", "add client Name", "search Halid", "weekly summary".'}
 $('#commandInput').value='';editing={};render();
 if(cmd.action==='search'){const gs=$('#globalSearchInput');if(gs)gs.focus()}
 toast(result)}

/* ---------- Keyboard shortcuts ---------- */
function onKeydown(e){const app=$('#app');if(!app||app.classList.contains('hidden'))return;
 if(e.key==='Escape'){closePanels();hideWelcome(false);return}
 const t=e.target,typing=t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.tagName==='SELECT'||t.isContentEditable);
 if(typing)return;
 if(e.altKey&&/^[0-9]$/.test(e.key)){e.preventDefault();
  const idx=e.key==='0'?9:Number(e.key)-1;if(VIEWS[idx])gotoView(VIEWS[idx][0]);return}
 if(e.metaKey||e.ctrlKey||e.altKey)return;
 if(e.key==='/'){e.preventDefault();gotoView('search');
  const gs=$('#globalSearchInput');if(gs)setTimeout(()=>gs.focus(),50)}
 else if(e.key==='?'){e.preventDefault();gotoView('help')}
 else if(e.key==='n'||e.key==='N'){e.preventDefault();toggleQuickMenu()}}

/* ---------- Login / boot ---------- */
async function enterApp(){loadLocal();
 if(apiMode){try{await loadApiState()}catch(e){apiMode=false;$('#modeBadge').textContent='DEMO';toast('Cloud load failed, using demo data: '+e.message)}}
 $('#login').classList.add('hidden');$('#app').classList.remove('hidden');render();showWelcome(false)}
function init(){applySettings();
 let lastActive=Date.now();['click','keydown','touchstart'].forEach(ev=>document.addEventListener(ev,()=>lastActive=Date.now(),{passive:true}));
 if(typeof setInterval!=='undefined')setInterval(()=>{if(settings.autoLockMinutes>0&&Date.now()-lastActive>settings.autoLockMinutes*60000&&!$('#app').classList.contains('hidden'))location.reload()},30000);
 $('#commandBtn').onclick=runCommand;
 $('#commandInput').addEventListener('keydown',e=>{if(e.key==='Enter')runCommand()});
 const bell=$('#bellBtn');if(bell)bell.onclick=e=>{e.stopPropagation();toggleQuickMenu(false);toggleBellPanel()};
 const fab=$('#quickBtn');if(fab)fab.onclick=e=>{e.stopPropagation();toggleBellPanel(false);toggleQuickMenu()};
 $$('#quickMenu [data-quick]').forEach(b=>b.onclick=()=>quickAdd(b.dataset.quick));
 document.addEventListener('click',e=>{
  const panel=$('#bellPanel'),menu=$('#quickMenu');
  if(panel&&!panel.classList.contains('hidden')&&!panel.contains(e.target))toggleBellPanel(false);
  if(menu&&!menu.classList.contains('hidden')&&!menu.contains(e.target))toggleQuickMenu(false)});
 document.addEventListener('keydown',onKeydown);
 $('#loginForm').onsubmit=async e=>{e.preventDefault();const pw=$('#password').value;$('#loginError').textContent='';
  if(apiMode){try{const out=await api('/login',{method:'POST',body:JSON.stringify({password:pw})});token=out.token;localStorage.setItem('azeem_os_token',token);await enterApp();return}
   catch(err){const expected=localStorage.getItem(PW_KEY)||'azeem123';
    if(pw===expected){apiMode=false;$('#modeNote').textContent='Demo mode: production password not set yet, so you are in with the temporary password on this device.';await enterApp();return}
    $('#loginError').textContent='Wrong password. Temporary password is azeem123 (8 characters) until you set your own.';return}}
  const expected=localStorage.getItem(PW_KEY)||'azeem123';
  if(pw===expected)await enterApp();else $('#loginError').textContent='Wrong demo password. Temporary demo password is in the README / final report.'};
 const lock=()=>{token='';localStorage.removeItem('azeem_os_token');location.reload()};
 $('#logoutBtn').onclick=lock;$$('[data-lock]').forEach(b=>b.onclick=lock);
 const mb=$('#menuBtn');if(mb)mb.onclick=e=>{e.stopPropagation();toggleQuickMenu(false);toggleBellPanel(false);toggleSideMenu()};
 const sb2=$('#sideBackdrop');if(sb2)sb2.onclick=()=>toggleSideMenu(false);
 const sc=$('#sideCloseBtn');if(sc)sc.onclick=()=>toggleSideMenu(false);
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();window._installPrompt=e});
 if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
 detectApi();}
if(HAS_DOM&&$('#loginForm'))init();

/* Exposed for the headless Node test harness (tests/v2.test.js).
   Harmless in the browser. */
globalThis.AzeemOS={COLLECTIONS,VIEWS,MOBILE_TABS,SIDE_GROUPS,sideMenuHtml,mobileTabsHtml,toggleSideMenu,RENDER,seed,totalsOf,invoiceTotal,isValidDateStr,validateItem,
 removeItem,restoreItem,searchAll,calendarEvents,monthlyProfitReport,clientReport,contentReport,
 toCSV,reportCSV,remindersOf,parseCommand,typeLabel,stageLabel,
 _setState:s=>{state=s},_getState:()=>state,_setView:v=>{currentView=v},settings:()=>settings,updateSetting,applySettings,loadSettings,DEFAULT_SETTINGS,SETTINGS_KEY,LS_KEY,
 AVATAR_POS_KEY,avatarSizeFor,avatarDims,avatarBottomReserve,clampAvatarPos,snapAvatarPos,avatarDefaultPos,loadAvatarPos,saveAvatarPos,avatarGreeting,greetingBarHtml,perchTarget,getSettingsOpen,setSettingsOpen,SETTINGS_OPEN_KEY};
