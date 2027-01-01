const icons={
grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
check:'<path d="m5 12 4 4L19 6"/>', tasks:'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="m8 12 3 3 5-6"/>',
habit:'<path d="M20 8a8 8 0 0 0-14-3L3 8m0-5v5h5M4 16a8 8 0 0 0 14 3l3-3m0 5v-5h-5"/>',
calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18"/>',
settings:'<path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z"/><path d="m10 3 4 0 1 3 3 1 3 3-1 4-3 1-2 3-4 2-3-2-3-1-2-4 2-3 1-3 3-1Z"/>',
sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M19 5l-2 2M7 17l-2 2"/>',
target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
plus:'<path d="M12 5v14M5 12h14"/>',arrow:'<path d="M5 12h14m-6-6 6 6-6 6"/>',
leaf:'<path d="M20 4C9 3 3 9 6 16s15 4 14-12ZM4 21c3-6 7-10 13-14"/>',
book:'<path d="M12 6c-3-3-7-3-10-2v14c4-1 7 0 10 3 3-3 6-4 10-3V4c-3-1-7-1-10 2Zm0 0v15"/>',
drop:'<path d="M12 2c-3 5-7 9-7 14a7 7 0 0 0 14 0c0-5-4-9-7-14Z"/>',
play:'<path d="m8 5 11 7-11 7Z"/>',pause:'<path d="M8 5v14m8-14v14"/>',
close:'<path d="m6 6 12 12M18 6 6 18"/>',trash:'<path d="M4 7h16M9 7V4h6v3m-9 0 1 14h10l1-14M10 10v7m4-7v7"/>',
spark:'<path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5Z"/>'
};
function icon(name,size=20){return '<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(icons[name]||icons.spark)+'</svg>'}
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dateKey=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const today=()=>dateKey();
const nice=(d,opts)=>new Date(d+'T12:00:00').toLocaleDateString('en-US',opts);
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const seed=()=>({name:'Alex',tasks:[
{id:uid(),title:'Plan priorities for the week',priority:'High',date:today(),done:false},
{id:uid(),title:'Review project notes',priority:'Medium',date:today(),done:false},
{id:uid(),title:'Reply to important emails',priority:'Low',date:today(),done:false},
{id:uid(),title:'Set up daily workspace',priority:'Low',date:today(),done:true}],
habits:[{id:uid(),title:'Drink water',icon:'drop',logs:[]},{id:uid(),title:'Read 20 minutes',icon:'book',logs:[]},{id:uid(),title:'Take a walk',icon:'leaf',logs:[]}],
events:[{id:uid(),title:'Morning planning',date:today(),time:'09:00'},{id:uid(),title:'Focus block',date:today(),time:'10:30'},{id:uid(),title:'Lunch break',date:today(),time:'12:30'}]});
const storageKey='dayframe-dashboard-v1';
let data;try{data=JSON.parse(localStorage.getItem(storageKey))||seed()}catch{data=seed()}
data.plans ||= [];
let toastTimeout;
function save(){try{localStorage.setItem(storageKey,JSON.stringify(data))}catch{toast('Unable to save in this browser')}}
save();
let page='Overview',filter='All',selectedDate=today(),remaining=25*60,running=false,deadline=0;
const app=document.getElementById('app'), modalRoot=document.getElementById('modal-root');

function toast(msg){const el=document.getElementById('toast');el.textContent=msg;el.classList.add('show');clearTimeout(toastTimeout);toastTimeout=setTimeout(()=>el.classList.remove('show'),2300)}
const navItems=[['Overview','grid'],['Planner','target'],['Calendar','calendar'],['Tasks','tasks'],['Habits','habit'],['Schedule','clock']];
function art(){return `<svg class="hero-art" viewBox="0 0 480 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#48756a"/><stop offset="1" stop-color="#254b46"/></linearGradient><linearGradient id="sunset" x2="0" y2="1"><stop stop-color="#f9be8b"/><stop offset="1" stop-color="#ef9270"/></linearGradient></defs>
<path fill="url(#sky)" d="M0 0h480v220H0z"/><circle cx="310" cy="67" r="43" fill="url(#sunset)"/>
<path d="M0 165Q67 114 132 143T255 138Q320 101 381 124T480 104V220H0Z" fill="#507b6d"/>
<path d="M0 185Q90 124 175 160T325 150Q404 124 480 144V220H0Z" fill="#376458"/>
<path d="M0 205Q90 147 170 176T315 177Q391 142 480 161V220H0Z" fill="#294f48"/>
<g fill="none" stroke="#b0c4a0" stroke-opacity=".43" stroke-width="1.1">
<path d="M0 174Q67 123 132 152T255 147Q320 110 381 133T480 113"/>
<path d="M0 184Q67 133 132 162T255 157Q320 120 381 143T480 123"/>
<path d="M0 195Q90 134 175 170T325 160Q404 134 480 154"/>
<path d="M0 207Q90 146 175 182T325 172Q404 146 480 166"/>
<path d="M0 219Q90 158 175 194T325 184Q404 158 480 178"/>
<path d="M40 220Q100 177 179 205T325 196Q404 170 480 190"/>
<path d="M113 220Q148 199 195 216T325 208Q404 182 480 202"/>
</g><g fill="#e6d6aa" opacity=".75"><circle cx="395" cy="36" r="1.5"/><circle cx="430" cy="62" r="1"/><circle cx="247" cy="27" r="1.2"/></g></svg>`}
function btn(action,label,cls='link-btn',ic='plus',extra=''){return `<button class="${cls}" data-action="${action}" ${extra}>${ic?icon(ic,15):''}${esc(label)}</button>`}
function shell(content){return `<div class="shell"><aside class="sidebar"><div class="brand"><div class="brandmark">${icon('spark',24)}</div>Dayframe</div><div class="nav-label">Workspace</div><nav class="nav" aria-label="Main navigation">${navItems.map(([n,i])=>`<button title="${n}" aria-label="${n}" data-page="${n}" class="${page===n?'active':''}" ${page===n?'aria-current="page"':''}>${icon(i)}<span>${n}</span></button>`).join('')}</nav><div class="side-bottom"><button class="side-settings ${page==='Settings'?'active':''}" data-page="Settings" title="Settings" aria-label="Settings">${icon('settings')}<span>Settings</span></button><div class="profile"><div class="avatar">${esc(data.name.charAt(0).toUpperCase())}</div><div><strong>${esc(data.name)}</strong><small>Personal workspace</small></div></div></div></aside><main class="main"><header class="topbar"><div class="breadcrumb">Workspace ${icon('arrow',13)} <strong>${page}</strong></div><div class="top-date">${icon('calendar',15)} ${nice(today(),{weekday:'short',month:'short',day:'numeric'})}</div></header>${content}</main></div>`}
function cardHead(title,sub,action){return `<div class="card-head"><div><h2>${title}</h2>${sub?`<div class="sub">${sub}</div>`:''}</div>${action||''}</div>`}
function taskRow(t){return `<div class="task-row"><button class="check ${t.done?'done':''}" data-action="toggle-task" data-id="${t.id}" aria-label="${t.done?'Reopen':'Complete'} ${esc(t.title)}" aria-pressed="${t.done}">${t.done?icon('check',14):''}</button><div class="row-main"><div class="row-title ${t.done?'done-text':''}">${esc(t.title)}</div><div class="row-meta">${t.date===today()?'Today':nice(t.date,{month:'short',day:'numeric'})}</div></div><span class="pill ${t.priority.toLowerCase()}">${esc(t.priority)}</span>${['Tasks','Calendar'].includes(page)?editBtns('task',t.id):''}</div>`}
function editBtns(type,id){return `<button class="delete" data-action="edit-${type}" data-id="${id}" aria-label="Edit ${type}">${icon('settings',15)}</button><button class="delete" data-action="delete-${type}" data-id="${id}" aria-label="Delete ${type}">${icon('trash',15)}</button>`}
function habitRow(h){let done=h.logs.includes(today());return `<div class="habit-row"><div class="habit-dot ${h.icon==='drop'?'lav':h.icon==='book'?'peach':'mint'}">${icon(h.icon,19)}</div><div class="row-main"><div class="row-title">${esc(h.title)}</div><div class="row-meta">${done?'Completed today':'Daily habit'}</div></div><button class="habit-toggle ${done?'done':''}" data-action="toggle-habit" data-id="${h.id}" aria-pressed="${done}">${done?'Done ✓':'Mark done'}</button>${page==='Habits'?editBtns('habit',h.id):''}</div>`}
function timeLabel(t){let [h,m]=t.split(':').map(Number);return (h%12||12)+':'+String(m).padStart(2,'0')+(h<12?' AM':' PM')}
function eventRow(e,i){return `<div class="event-row"><span class="event-time">${timeLabel(e.time)}</span><span class="event-bar ${['','peach','lav'][i%3]}"></span><div class="row-main"><div class="row-title">${esc(e.title)}</div></div>${['Schedule','Calendar'].includes(page)?editBtns('event',e.id):''}</div>`}
const eventsOn=d=>data.events.filter(e=>e.date===d).sort((a,b)=>a.time.localeCompare(b.time));
const rows=(arr,fn,empty)=>arr.length?arr.map(fn).join(''):`<div class="empty">${empty}</div>`;
function timerText(){return String(Math.floor(remaining/60)).padStart(2,'0')+':'+String(remaining%60).padStart(2,'0')}
function focusCard(){return `<section class="card focus-card">${cardHead('Focus timer','A quiet block for one thing.',icon('clock',20))}<div class="timer" id="timer">${timerText()}</div><div class="toolbar" style="margin:0;justify-content:flex-start"><button class="primary" data-action="timer-toggle" id="timer-toggle">${icon(running?'pause':'play',15)}${running?'Pause':'Start focus'}</button>${btn('timer-reset','Reset','secondary','')}</div></section>`}
function overview(){let tasks=data.tasks.filter(t=>t.date===today()), done=tasks.filter(t=>t.done).length, habits=data.habits.filter(h=>h.logs.includes(today())).length, ev=eventsOn(today());let hour=new Date().getHours();let greet=hour<12?'Good morning':hour<18?'Good afternoon':'Good evening';
return `<div class="intro"><div><h1>${greet}, ${esc(data.name)}.</h1><p>Here’s your personal dashboard for today.</p></div></div>
<section class="hero">${art()}<div class="hero-copy"><div class="eyebrow">${icon('sun',15)} Daily overview</div><h2>Make space for what matters.</h2><p>${tasks.length-done? `You have ${tasks.length-done} task${tasks.length-done===1?'':'s'} left today.`:'Your tasks for today are complete.'} Take it one step at a time.</p></div></section>
<div class="stats">${[['tasks','mint',done+'/'+tasks.length,'Tasks completed'],['habit','peach',habits+'/'+data.habits.length,'Habits today'],['calendar','lav',ev.length,'Events today']].map(([i,c,v,l])=>`<div class="stat"><div class="stat-icon ${c}">${icon(i,21)}</div><div><div class="stat-value">${v}</div><div class="stat-label">${l}</div></div></div>`).join('')}</div>
<div class="grid"><div class="stack"><section class="card">${cardHead('Today’s tasks','Your priorities for the day.',btn('add-task','Add task'))}${rows(tasks,taskRow,'No tasks for today yet. Add one to get started.')}<div class="progress"><span style="width:${tasks.length?done/tasks.length*100:0}%"></span></div><div class="sub">${done} of ${tasks.length} completed</div></section>
<section class="card">${cardHead('Habits','Small actions, every day.',btn('add-habit','Add'))}${rows(data.habits,habitRow,'No habits yet.')}</section></div><div class="stack"><section class="card">${cardHead('Daily schedule','Your agenda for today.',btn('add-event','Add'))}${rows(ev,eventRow,'Nothing scheduled for today.')}</section>${upcomingPlans()}${focusCard()}</div></div>`}
function heading(title,sub,action){return `<div class="intro"><div><h1>${title}</h1><p>${sub}</p></div>${action||''}</div>`}
function tasksPage(){let list=data.tasks.filter(t=>filter==='All'||(filter==='Open'?!t.done:t.done));return heading('Tasks','Manage your priorities and keep track of progress.',btn('add-task','Add task','primary'))+`<div class="toolbar"><span class="muted">${list.length} tasks</span><select id="task-filter" aria-label="Filter tasks">${['All','Open','Completed'].map(f=>`<option ${f===filter?'selected':''}>${f}</option>`).join('')}</select></div><section class="card">${rows(list,taskRow,'No matching tasks.')}</section>`}
function habitsPage(){return heading('Habits','Build a daily routine and track your consistency.',btn('add-habit','Add habit','primary'))+`<section class="card full-card">${cardHead('Daily habits',nice(today(),{weekday:'long',month:'long',day:'numeric'}))}${rows(data.habits,habitRow,'No habits yet.')}</section><section class="card full-card">${cardHead('Last seven days','Daily completions')}${Array.from({length:7},(_,i)=>{let d=new Date();d.setDate(d.getDate()-6+i);let k=dateKey(d),n=data.habits.filter(h=>h.logs.includes(k)).length;return `<div class="task-row"><div class="row-main">${nice(k,{weekday:'short',month:'short',day:'numeric'})}<div class="progress"><span style="width:${data.habits.length?n/data.habits.length*100:0}%"></span></div></div><span class="muted">${n}/${data.habits.length}</span></div>`}).join('')}</section>`}
function schedulePage(){return heading('Schedule','Plan the events that shape your day.',btn('add-event','Add event','primary'))+`<div class="toolbar"><label>Agenda date <input type="date" id="schedule-date" value="${selectedDate}"></label></div><section class="card">${cardHead(nice(selectedDate,{weekday:'long',month:'long',day:'numeric'}),'Daily agenda')}${rows(eventsOn(selectedDate),eventRow,'No events scheduled for this date.')}</section>`}
function settingsPage(){return heading('Settings','Personalize your workspace.')+`<section class="card settings-form"><h2 class="section-title">Profile</h2><form id="profile-form"><label class="field">Display name<input name="name" maxlength="40" required value="${esc(data.name)}"></label><button class="primary">Save profile</button></form><div class="sub" style="margin-top:20px">Your dashboard data is saved in this browser on this device.</div><div class="actions">${btn('export','Export data','secondary','')}</div></section>
 <section class="card settings-form full-card"><h2 class="section-title">Install Dayframe</h2><p class="muted">Add Dayframe to your Home Screen for an app-like experience.</p>${btn('install-app','Install instructions','secondary','')}</section>`}
let planFilter='All', calendarMonth=today().slice(0,7);
function upcomingPlans(){
 const plans=data.plans.filter(p=>p.status!=='Completed').sort((a,b)=>a.date.localeCompare(b.date)).slice(0,3);
 return `<section class="card">${cardHead('Your plans','Plans to keep in view.',btn('add-plan','Add'))}
 ${rows(plans,p=>`<div class="task-row"><div class="row-main"><div class="row-title">${esc(p.title)}</div><div class="row-meta">${esc(p.category)} · ${nice(p.date,{month:'short',day:'numeric'})}</div></div><span class="pill">${esc(p.status)}</span></div>`,'No plans yet. Create a plan to get started.')}
 <button class="link-btn" data-page="Planner" style="margin-top:10px">Open planner ${icon('arrow',14)}</button></section>`;
}
function planCard(p){
 const done=p.steps.filter(s=>s.done).length;
 return `<section class="card plan-card"><div class="card-head"><div><span class="pill">${esc(p.category)}</span><h2 class="plan-title">${esc(p.title)}</h2><div class="sub">${nice(p.date,{month:'short',day:'numeric',year:'numeric'})} · ${esc(p.status)}</div></div><div class="plan-actions">${editBtns('plan',p.id)}</div></div>
 ${p.notes?`<p class="plan-notes">${esc(p.notes)}</p>`:''}
 <div class="sub">Checklist · ${done}/${p.steps.length} complete</div>
 <div class="progress"><span style="width:${p.steps.length?done/p.steps.length*100:0}%"></span></div>
 ${p.steps.map(s=>`<div class="task-row"><button class="check ${s.done?'done':''}" data-action="toggle-step" data-id="${p.id}" data-step="${s.id}" aria-label="${s.done?'Reopen':'Complete'} ${esc(s.title)}" aria-pressed="${s.done}">${s.done?icon('check',14):''}</button><div class="row-main row-title ${s.done?'done-text':''}">${esc(s.title)}</div><button class="delete" data-action="remove-step" data-id="${p.id}" data-step="${s.id}" aria-label="Remove checklist item">${icon('close',15)}</button></div>`).join('')}
 <form class="step-form" data-plan="${p.id}"><input name="step" maxlength="100" required placeholder="Add a checklist item" aria-label="New checklist item"><button class="secondary" type="submit">${icon('plus',15)} Add</button></form></section>`;
}
function plannerPage(){
 const plans=data.plans.filter(p=>planFilter==='All'||p.status===planFilter).sort((a,b)=>a.date.localeCompare(b.date));
 return heading('Planner','Turn ideas into plans, with dates and actionable steps.',btn('add-plan','New plan','primary'))+
 `<div class="toolbar"><span class="muted">${plans.length} plan${plans.length===1?'':'s'}</span><select id="plan-filter" aria-label="Filter plans">${['All','Idea','In progress','Completed'].map(s=>`<option ${s===planFilter?'selected':''}>${s}</option>`).join('')}</select></div>
 <div class="plan-grid">${rows(plans,planCard,'No plans here yet. Select New plan to create one.')}</div>`;
}
function shiftMonth(amount){
 const d=new Date(calendarMonth+'-01T12:00:00');d.setMonth(d.getMonth()+amount);calendarMonth=dateKey(d).slice(0,7);
 selectedDate=calendarMonth+'-01';
}
function calendarPage(){
 const first=new Date(calendarMonth+'-01T12:00:00'),offset=first.getDay(),year=first.getFullYear(),month=first.getMonth();
 const count=new Date(year,month+1,0).getDate(),cells=Math.ceil((offset+count)/7)*7;
 const grid=Array.from({length:cells},(_,i)=>{
  const d=new Date(year,month,1+i-offset,12),key=dateKey(d),outside=d.getMonth()!==month;
  const entries=[...eventsOn(key).map(e=>({title:e.title,kind:'event'})),...data.tasks.filter(t=>t.date===key).map(t=>({title:t.title,kind:'task'})),...data.plans.filter(p=>p.date===key).map(p=>({title:p.title,kind:'plan'}))];
  return `<button class="calendar-cell ${outside?'outside':''} ${key===selectedDate?'selected':''}" data-action="calendar-day" data-date="${key}" aria-label="${nice(key,{weekday:'long',month:'long',day:'numeric'})}, ${entries.length} items" aria-pressed="${key===selectedDate}">
  <span class="day-number ${key===today()?'today':''}">${d.getDate()}</span>
  ${entries.slice(0,3).map(e=>`<span class="calendar-entry ${e.kind}"><i></i><span>${esc(e.title)}</span></span>`).join('')}
  ${entries.length>3?`<span class="calendar-more">+${entries.length-3} more</span>`:''}</button>`;
 }).join('');
 const ev=eventsOn(selectedDate),tasks=data.tasks.filter(t=>t.date===selectedDate),plans=data.plans.filter(p=>p.date===selectedDate);
 return heading('Calendar','See your month and select a day to view its details.',btn('add-event','Add event','primary'))+
 `<section class="card calendar-card"><div class="calendar-toolbar"><h2 class="section-title">${nice(calendarMonth+'-01',{month:'long',year:'numeric'})}</h2>
 <div class="calendar-controls">${btn('calendar-today','Today','secondary','')}<button class="icon-btn" data-action="calendar-prev" aria-label="Previous month">‹</button><button class="icon-btn" data-action="calendar-next" aria-label="Next month">›</button></div></div>
 <div class="calendar-scroll"><div class="calendar-grid">${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(n=>`<div class="weekday">${n}</div>`).join('')}${grid}</div></div>
 <div class="calendar-legend"><span><i class="event"></i>Events</span><span><i class="task"></i>Tasks</span><span><i class="plan"></i>Plans</span></div></section>
 <section class="card full-card">${cardHead(nice(selectedDate,{weekday:'long',month:'long',day:'numeric'}),'Selected day',btn('add-event','Add event'))}
 ${ev.length?ev.map(eventRow).join(''):''}${tasks.length?tasks.map(taskRow).join(''):''}
 ${plans.map(p=>`<div class="task-row"><div class="row-main"><div class="row-title">${esc(p.title)}</div><div class="row-meta">Plan · ${esc(p.status)}</div></div>${editBtns('plan',p.id)}</div>`).join('')}
 ${!ev.length&&!tasks.length&&!plans.length?'<div class="empty">Nothing planned for this day.</div>':''}</section>`;
}
function render(){app.innerHTML=shell(page==='Overview'?overview():page==='Planner'?plannerPage():page==='Calendar'?calendarPage():page==='Tasks'?tasksPage():page==='Habits'?habitsPage():page==='Schedule'?schedulePage():settingsPage())}

function openModal(type,id){
 const collection=data[type+'s'], item=collection.find(x=>x.id===id);
 const title=(item?'Edit ':'Add ')+type;
 let fields=`<label class="field">Name<input name="title" required maxlength="100" value="${esc(item?.title||'')}" placeholder="${type==='task'?'What needs to get done?':type==='habit'?'Name your daily habit':'Event name'}"></label>`;
 if(type==='task')fields+=`<label class="field">Due date<input type="date" name="date" required value="${item?.date||today()}"></label><label class="field">Priority<select name="priority">${['High','Medium','Low'].map(p=>`<option ${(item?.priority||'Medium')===p?'selected':''}>${p}</option>`).join('')}</select></label>`;
 if(type==='habit')fields+=`<label class="field">Icon<select name="icon">${[['leaf','Wellness'],['drop','Water'],['book','Reading'],['target','Focus'],['sun','Morning']].map(([v,l])=>`<option value="${v}" ${item?.icon===v?'selected':''}>${l}</option>`).join('')}</select></label>`;
 if(type==='event')fields+=`<label class="field">Date<input name="date" type="date" required value="${item?.date||(['Schedule','Calendar'].includes(page)?selectedDate:today())}"></label><label class="field">Time<input name="time" type="time" required value="${item?.time||'09:00'}"></label>`;
 if(type==='plan')fields+=`<label class="field">Target date<input type="date" name="date" required value="${item?.date||today()}"></label>
 <label class="field">Category<select name="category">${['Personal','Work','Health','Learning','Other'].map(v=>`<option ${item?.category===v?'selected':''}>${v}</option>`).join('')}</select></label>
 <label class="field">Status<select name="status">${['Idea','In progress','Completed'].map(v=>`<option ${(item?.status||'Idea')===v?'selected':''}>${v}</option>`).join('')}</select></label>
 <label class="field">Notes<textarea name="notes" rows="4" maxlength="2000" placeholder="What do you want to accomplish?">${esc(item?.notes||'')}</textarea></label>`;
 modalRoot.innerHTML=`<div class="overlay"><section class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><h2 id="modal-title">${title}</h2><form id="item-form" data-type="${type}" data-id="${id||''}">${fields}<div class="actions">${btn('close-modal','Cancel','secondary','')}<button class="primary" type="submit">Save ${type}</button></div></form></section></div>`;
 modalRoot.querySelector('input').focus();
}
function closeModal(){modalRoot.innerHTML=''}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.page){page=b.dataset.page;if(page==='Calendar')calendarMonth=selectedDate.slice(0,7);render();return}
 const a=b.dataset.action,id=b.dataset.id;if(!a)return;
 if(a==='install-app'){
  if(installPrompt){installPrompt.prompt();installPrompt=null;return}
  modalRoot.innerHTML=`<div class="overlay"><section class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><h2 id="modal-title">Install Dayframe</h2><p class="muted">On iPhone, open the hosted dashboard in Safari, tap Share, then Add to Home Screen. Turn on Open as Web App if shown, and tap Add.</p><p class="sub">Installation and offline access require an HTTPS address or localhost.</p><div class="actions">${btn('close-modal','Done','primary','')}</div></section></div>`;
  modalRoot.querySelector('button').focus();return
 }
 if(a==='calendar-prev'||a==='calendar-next'){shiftMonth(a==='calendar-prev'?-1:1);render();return}
 if(a==='calendar-today'){selectedDate=today();calendarMonth=selectedDate.slice(0,7);render();return}
 if(a==='calendar-day'){selectedDate=b.dataset.date;calendarMonth=selectedDate.slice(0,7);render();return}
 if(a==='toggle-step'||a==='remove-step'){
  const p=data.plans.find(p=>p.id===id);if(!p)return;
  const s=p.steps.find(s=>s.id===b.dataset.step);if(!s)return;
  if(a==='toggle-step')s.done=!s.done;else p.steps=p.steps.filter(x=>x.id!==s.id);
  save();render();return
 }
 if(a==='close-modal'){closeModal();return}
 if(a.startsWith('add-')||a.startsWith('edit-')){openModal(a.split('-')[1],id);return}
 if(a.startsWith('delete-')){
  const type=a.split('-')[1], list=data[type+'s'], item=list.find(x=>x.id===id);
  if(!item)return;
  modalRoot.innerHTML=`<div class="overlay"><section class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><h2 id="modal-title">Delete ${type}?</h2><p class="muted">Remove “${esc(item.title)}” from your dashboard?</p><div class="actions">${btn('close-modal','Cancel','secondary','')}${btn('confirm-delete','Delete','primary','trash',`data-type="${type}" data-id="${id}"`)}</div></section></div>`;
  modalRoot.querySelector('button').focus();return
 }
 if(a==='confirm-delete'){let key=b.dataset.type+'s';data[key]=data[key].filter(x=>x.id!==id);save();closeModal();render();toast('Deleted');return}
 if(a==='toggle-task'){let t=data.tasks.find(x=>x.id===id);if(t){t.done=!t.done;save();render();toast(t.done?'Task completed':'Task reopened')}return}
 if(a==='toggle-habit'){let h=data.habits.find(x=>x.id===id);if(h){let k=today();h.logs=h.logs.includes(k)?h.logs.filter(x=>x!==k):[...h.logs,k];save();render();toast(h.logs.includes(k)?'Habit completed':'Habit reopened')}return}
 if(a==='timer-toggle'){
  if(running){remaining=Math.max(0,Math.ceil((deadline-Date.now())/1000));running=false}
  else{if(!remaining)remaining=1500;deadline=Date.now()+remaining*1000;running=true}
  render();return
 }
 if(a==='timer-reset'){running=false;remaining=1500;render();return}
 if(a==='export'){
  const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));let link=document.createElement('a');link.href=url;link.download='dayframe-backup-'+today()+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);return
 }
});
document.addEventListener('submit',e=>{
 if(e.target.dataset?.plan){
  e.preventDefault();const p=data.plans.find(p=>p.id===e.target.dataset.plan);
  const title=new FormData(e.target).get('step').trim();if(!p||!title)return;
  p.steps.push({id:uid(),title,done:false});save();render();return
 }
 if(e.target.id==='item-form'){
  e.preventDefault();const f=e.target,type=f.dataset.type,id=f.dataset.id,values=Object.fromEntries(new FormData(f));values.title=values.title.trim();if(!values.title)return;
  let list=data[type+'s'],existing=list.find(x=>x.id===id);
  if(existing)Object.assign(existing,values);
  else list.push({id:uid(),...values,...(type==='task'?{done:false}:type==='habit'?{logs:[]}:type==='plan'?{steps:[]}: {})});
  if(type==='event'&&page==='Schedule')selectedDate=values.date;
  if(type==='event'&&page==='Calendar'){selectedDate=values.date;calendarMonth=selectedDate.slice(0,7)}
  save();closeModal();render();toast(existing?'Changes saved':type[0].toUpperCase()+type.slice(1)+' added');return
 }
 if(e.target.id==='profile-form'){e.preventDefault();let name=new FormData(e.target).get('name').trim();if(!name)return;data.name=name;save();render();toast('Profile saved')}
});
document.addEventListener('change',e=>{
 if(e.target.id==='plan-filter'){planFilter=e.target.value;render()}
 if(e.target.id==='task-filter'){filter=e.target.value;render()}
 if(e.target.id==='schedule-date'&&e.target.value){selectedDate=e.target.value;render()}
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&modalRoot.firstChild)closeModal()});
let lastDay=today();
setInterval(()=>{
 if(today()!==lastDay){lastDay=today();render()}
 if(!running)return;
 let next=Math.max(0,Math.ceil((deadline-Date.now())/1000));
 if(next!==remaining){remaining=next;let el=document.getElementById('timer');if(el)el.textContent=timerText()}
 if(!remaining){running=false;render();toast('Focus block complete')}
},250);
render();
let installPrompt=null;
if(typeof window!=='undefined'){
 window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();installPrompt=event});
 window.addEventListener('appinstalled',()=>{installPrompt=null;toast('Dayframe installed')});
 if('serviceWorker' in navigator && (location.protocol==='https:' || ['localhost','127.0.0.1'].includes(location.hostname))){
  navigator.serviceWorker.register('./sw.js').catch(error=>console.warn('Offline setup failed',error));
 }
}
