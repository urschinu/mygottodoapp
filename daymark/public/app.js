'use strict';
const $=s=>document.querySelector(s);
const paths={
 sun:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0',
 calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M7 3v4m10-4v4M3 10h18',
 star:'m12 2 3.1 6.4 7.1 1-5.15 5 .98 7L12 18.1l-6.03 3.3.98-7-5.15-5 7.1-1Z',
 all:'M9 6h12M9 12h12M9 18h12M3 6l1 1 2-2M3 12l1 1 2-2M3 18l1 1 2-2',
 done:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0M8 12l2.8 2.8L16 9.5',
 check:'M5 12l4.5 4.5L19 7',
 search:'M17.5 10.5a7 7 0 1 1-14 0 7 7 0 1 1 14 0M16 16l5 5',
 close:'M6 6l12 12M6 18 18 6',plus:'M12 4v16M4 12h16',menu:'M3 5h18M3 12h18M3 19h18',
 sort:'M3 6h18M3 12h13M3 18h7',down:'m6 9 6 6 6-6',right:'m9 6 6 6-6 6',
 more:'M5 12h.1M12 12h.1M19 12h.1',
 settings:'M9.5 3 10 2h4l.7 2.2 2.3 1.3 2.3-.45 2 3.6-1.55 1.75v3.2l1.55 1.75-2 3.6L17 18.5l-2.3 1.3L14 22h-4l-.7-2.2L7 18.5l-2.3.45-2-3.6 1.55-1.75v-3.2L2.7 8.65l2-3.6 2.3.45 2.3-1.3ZM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',
 clock:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0M12 6v6l4 2',
 edit:'m4 15 12-12q1-1 2 0l3 3q1 1 0 2L9 20l-6 1zm10-10 5 5',
 trash:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
 copy:'M9 9h12v12H9zM5 15H3V3h12v2',
 export:'M12 3v12m-5-5 5 5 5-5M3 15v6h18v-6',
 import:'M12 15V3m-5 5 5-5 5 5M3 15v6h18v-6',
 phone:'M7 2h10q2 0 2 2v16q0 2-2 2H7q-2 0-2-2V4q0-2 2-2M11 18h2',
 note:'M4 3h16v13l-5 5H4zM15 21v-5h5M8 8h8M8 12h5'
};
function icon(name){return '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[name]+'"/></svg>'}
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const uid=()=>crypto.randomUUID?.()||'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,c=>{
 const n=crypto.getRandomValues(new Uint8Array(1))[0]&15;
 return (c==='x'?n:n&3|8).toString(16);
});
const pad=n=>String(n).padStart(2,'0');
function day(delta=0){let d=new Date();d.setDate(d.getDate()+delta);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function pretty(d,full=false){
 if(!d)return 'No date';
 if(!full && d===today)return 'Today';
 if(!full && d===day(1))return 'Tomorrow';
 return new Date(d+'T12:00:00').toLocaleDateString('en-GB',full?{weekday:'long',day:'numeric',month:'long'}:{day:'numeric',month:'short',year:d.slice(0,4)!==today.slice(0,4)?'numeric':undefined});
}
function time(t){return t?(+t.slice(0,2)%12||12)+t.slice(2)+(+t.slice(0,2)<12?' AM':' PM'):''}
const palette=[
 ['Blue','#5483fa','#eaf1ff','#295dcc'],['Violet','#9973ee','#f1eaff','#7750c9'],['Green','#2eb697','#e0f7ef','#10795c'],['Orange','#f49740','#fff0de','#a8510a'],['Pink','#e46693','#ffe8f2','#b32968'],['Slate','#728499','#edf1f5','#486079']
];
const views={today:['Today','sun'],upcoming:['Upcoming','calendar'],important:['Important','star'],all:['All tasks','all'],done:['Completed','done']};
const sortNames=['Default','Due date','Important first','Newest first','Alphabetical'];
let today=day(),view='today',expanded=true,db,undo,timer,installEvent;
const key='daymark-v1',modal=$('#modal'),quick=$('#newTitle');
function starter(){
 const lists=['Work','Personal','Shopping'].map((name,color)=>({id:uid(),name,color}));
 const items=[
 ['Review project proposal',0,'10:00',true],['Pick up groceries',2,'',false],['Call the dentist',1,'15:30',false],['Plan tomorrow’s priorities',0,'',false],['Morning walk',1,'07:00',false],['Reply to emails',0,'',false],
 ['Book train tickets',1,'',true,1],['Prepare meeting notes',0,'11:00',false,1],['Buy a birthday gift',2,'',false,3]
 ];
 return {version:1,lists,sort:0,tasks:items.map(([title,l,t,star,offset],i)=>({id:uid(),title,list:lists[l].id,time:t,date:day(offset),star,done:i===4||i===5,note:'',sample:true}))};
}
function valid(o){
 const string=(s,n)=>typeof s==='string'&&s.length<=n;
 const id=s=>string(s,36)&&/^[a-f0-9-]{36}$/.test(s);
 if(o?.version!==1||!Array.isArray(o.lists)||!Array.isArray(o.tasks)||!Number.isInteger(o.sort)||!sortNames[o.sort])return false;
 const ids=new Set();
 for(const l of o.lists){
  if(!id(l.id)||ids.has(l.id)||!string(l.name,40)||!l.name.trim()||!Number.isInteger(l.color)||!palette[l.color])return false;
  ids.add(l.id);
 }
 const tasks=new Set();
 for(const t of o.tasks){
  if(!id(t.id)||tasks.has(t.id)||!string(t.title,240)||!t.title.trim()||!string(t.note,5000)||typeof t.star!=='boolean'||typeof t.done!=='boolean'||typeof t.sample!=='boolean'||(t.list!==''&&!ids.has(t.list)))return false;
  if(!string(t.date,10)||!string(t.time,5)||t.date!==''&&(!/^\d{4}-\d\d-\d\d$/.test(t.date)||!isFinite(Date.parse(t.date))||new Date(t.date).toISOString().slice(0,10)!==t.date)||t.time&&(!t.date||!/^([01]\d|2[0-3]):[0-5]\d$/.test(t.time)))return false;
  tasks.add(t.id);
 }
 return true;
}
function save(){
 try{localStorage.setItem(key,JSON.stringify(db));$('#warning').hidden=true}catch{$('#warning').hidden=false}
}
let raw;
try{raw=localStorage.getItem(key);db=raw?JSON.parse(raw):starter();if(!valid(db))throw Error();if(!raw)save()}
catch{db=starter();$('#warning').hidden=false}
const listFor=id=>db.lists.find(l=>l.id===id);
const taskFor=id=>db.tasks.find(t=>t.id===id);
function matches(t,v){
 switch(v){
 case 'all':return true;
 case 'done':return t.done;
 case 'important':return t.star;
 case 'upcoming':return t.date>today;
 case 'today':return t.date===today||(!t.done&&t.date&&t.date<today);
 default:return t.list===v;
 }
}
function count(v){return db.tasks.filter(t=>(v==='done'||!t.done)&&matches(t,v)).length}
function nav(id,title,art){
 const active=id===view;
 return '<button data-do="view" data-id="'+id+'"'+(active?' class="active" aria-current="page"':'')+'>'+art+'<span class="clip">'+esc(title)+'</span><span class="count">'+count(id)+'</span></button>';
}
function drawNav(){
 $('#views').innerHTML=Object.entries(views).map(([k,[label,img]])=>nav(k,label,icon(img))).join('');
 $('#lists').innerHTML=db.lists.map(l=>nav(l.id,l.name,'<span class="dot" style="--color:'+palette[l.color][1]+'"></span>')).join('');
}
function btn(action,img,label,cl='icon'){
 return '<button type="button" data-do="'+action+'" aria-label="'+esc(label)+'" title="'+esc(label)+'" class="'+cl+'">'+icon(img)+'</button>';
}
function row(t){
 const l=listFor(t.list),pal=l&&palette[l.color],late=t.date&&t.date<today&&!t.done;
 const detail=[view==='today'&&t.date===today?'':pretty(t.date),time(t.time)].filter(Boolean).join(' · ');
 let meta=detail||t.note?'<span class="meta'+(late?' late':'')+'">'+(detail?icon(t.date===today&&t.time?'clock':'calendar')+detail:'')+(t.note?icon('note'):'')+'</span>':'';
 let tag=l?'<span class="tag clip" style="--bg:'+pal[2]+';--ink:'+pal[3]+'">'+esc(l.name)+'</span>':'';
 return '<div class="row'+(t.done?' checked':'')+'" data-id="'+t.id+'"><button role="checkbox" aria-checked="'+t.done+'" data-do="toggle" class="check" aria-label="'+esc(t.title)+'"><span>'+(t.done?icon('check'):'')+'</span></button><button class="task" data-do="edit" aria-label="Edit '+esc(t.title)+'"><span class="taskname">'+esc(t.title)+'<span class="desktopmeta">'+meta+'</span></span><span class="mobilemeta">'+meta+'</span>'+tag+'</button>'+btn('star','star',t.star?'Remove importance':'Mark important','star'+(t.star?' on':''))+btn('more','more','Task options','more')+'</div>';
}
function group(ts){return '<div class="group">'+ts.map(row).join('')+'</div>'}
function render(){
 const list=listFor(view);
 if(!list&&!views[view])view='today';
 const title=list?list.name:views[view][0],all=db.tasks.filter(t=>matches(t,view)),done=all.filter(t=>t.done),active=all.filter(t=>!t.done);
 document.title=title+' • Daymark';
 drawNav();
 const due=(a,b)=>((a.date||'9999-99')+(a.time||'25')).localeCompare((b.date||'9999-99')+(b.time||'25'));
 const sort=db.sort;
 if(sort===1||!sort&&view==='upcoming')active.sort(due);
 else if(sort===2)active.sort((a,b)=>b.star-a.star);
 else if(sort===4)active.sort((a,b)=>a.title.localeCompare(b.title,undefined,{numeric:true}));
 else if(!sort&&view==='today')active.sort((a,b)=>a.date.localeCompare(b.date));
 const percent=all.length?done.length/all.length*100:0;
 $('#banner').innerHTML='<h1><span class="clip">'+esc(title)+'</span>'+(list?btn('editlist','edit','Edit list'):'')+'</h1><p class="date">'+pretty(today,true)+'</p><div class="progress"><div class="track"><div style="width:'+percent+'%"></div></div><span>'+done.length+' of '+all.length+' completed</span></div>';
 $('#quick').hidden=view==='done';
 let html='';
 if(view!=='done'){
  html='<div class="section"><h2>Tasks</h2><span class="num">'+active.length+'</span><button data-do="sort" class="sort">'+icon('sort')+(sort?sortNames[sort]:'Sort by')+icon('down')+'</button></div>';
  if(active.length)html+=group(active);
  else html+='<div class="empty">'+icon('done')+'<strong>'+(done.length?'All caught up':'No tasks yet')+'</strong>'+(view==='upcoming'?'Add a task for a future date.':view==='important'?'Star a task or add one here.':view==='today'?'Add a task above to plan your day.':'Add a task above to get started.')+'</div>';
 }
 if(done.length&&view!=='done')html+='<button class="donehead" data-do="expand" aria-expanded="'+expanded+'">Completed <span class="num">'+done.length+'</span>'+icon(expanded?'down':'right')+'</button>';
 if(view==='done')html+='<div class="section"><h2>Completed tasks</h2><span class="num">'+done.length+'</span></div>'+(done.length?'':'<div class="empty">'+icon('done')+'Completed tasks will appear here.</div>');
 if((expanded||view==='done')&&done.length)html+=group(done);
 if(db.tasks.some(t=>t.sample))html+='<button class="samples" data-do="clear">Clear sample tasks</button>';
 $('#content').innerHTML=html;
}
function hideToast(){clearTimeout(timer);$('#toast').hidden=true;undo=null}
function message(s,back){
 hideToast();undo=back;
 const el=$('#toast');el.innerHTML=esc(s)+(back?'<button data-do="undo">Undo</button>':'');el.hidden=false;
 timer=setTimeout(hideToast,5500);
}
function change(fn,notice){
 const old=notice?JSON.stringify(db):null,previous=view;
 hideToast();fn();save();render();
 if(notice)message(notice,()=>{db=JSON.parse(old);view=previous;save();render()});
}
function show(title,body){
 delete modal.dataset.id;
 modal.innerHTML='<h2 id="heading">'+esc(title)+btn('cancel','close','Close')+'</h2>'+body;
 if(!modal.open)modal.showModal();
 modal.querySelector('[autofocus]')?.focus();
}
function actions(label,extra='',danger=false){
 return '<div class="actions">'+extra+'<button type="button" class="secondary" data-do="cancel">Cancel</button><button class="'+(danger?'danger':'primary')+'">'+label+'</button></div>';
}
function confirmAction(title,desc,label,fn){
 show(title,'<form><p>'+esc(desc)+'</p>'+actions(label,'',true)+'</form>');
 modal.querySelector('form').onsubmit=e=>{e.preventDefault();modal.close();fn()};
}
function newTask(){
 return {id:uid(),title:quick.value.trim(),note:'',done:false,date:day(view==='upcoming'?1:0),time:'',star:view==='important',list:listFor(view)?view:'',sample:false};
}
function commitTask(t,editing){
 if(!editing)quick.value='';
 let jumped=!matches(t,view);
 change(()=>{
  if(editing)db.tasks[db.tasks.findIndex(a=>a.id===t.id)]=t;
  else db.tasks.unshift(t);
  if(jumped)view=t.done?'done':t.date>today?'upcoming':t.date?'today':'all';
  if(t.done)expanded=true;
 },editing?'Task updated':jumped?'Task added to '+views[t.date>today?'upcoming':t.date?'today':'all'][0]:'Task added');
}
function editTask(t){
 const editing=!!t;t=t||newTask();
 show(editing?'Edit task':'Add task','<form><label>Task<input name="title" maxlength="240" required autofocus placeholder="What needs doing?" value="'+esc(t.title)+'"></label><div class="pair"><label>Due date<input type="date" name="date" min="0001-01-01" max="9999-12-31" value="'+t.date+'"></label><label>Time<input type="time" name="time" value="'+t.time+'"></label></div><label>List<select name="list"><option value="">No list</option>'+db.lists.map(l=>'<option value="'+l.id+'"'+(t.list===l.id?' selected':'')+'>'+esc(l.name)+'</option>').join('')+'</select></label><label>Notes<textarea name="note" maxlength="5000" placeholder="Add details…">'+esc(t.note)+'</textarea></label><label class="flag"><input type="checkbox" name="star" '+(t.star?'checked':'')+'>Important</label>'+actions(editing?'Save changes':'Add task',editing?btn('delete','trash','Delete task','icon red'):'')+'</form>');
 modal.dataset.id=t.id;
 const form=modal.querySelector('form');
 form.onsubmit=e=>{
  e.preventDefault();const data=Object.fromEntries(new FormData(form));data.title=data.title.trim();
  if(!data.title)return form.elements.title.focus();
  if(data.time&&!data.date)data.date=today;
  modal.close();commitTask({...t,...data,star:!!data.star,sample:false},editing);
 };
}
function editList(l){
 show(l?'Edit list':'New list','<form><label>List name<input name="name" maxlength="40" placeholder="List name" required autofocus value="'+esc(l?.name||'')+'"></label><div class="colors">'+palette.map(([name,c],i)=>'<label title="'+name+'" style="--color:'+c+'"><input type="radio" aria-label="'+name+'" name="color" value="'+i+'" '+((l?.color??db.lists.length%palette.length)===i?'checked':'')+'>'+icon('check')+'</label>').join('')+'</div>'+actions(l?'Save':'Create list',l?btn('removeList','trash','Delete list','icon red'):'')+'</form>');
 const form=modal.querySelector('form');
 form.onsubmit=e=>{
  e.preventDefault();const name=form.elements.name.value.trim(),color=+form.elements.color.value;
  if(!name)return form.elements.name.focus();
  modal.close();change(()=>{if(l)Object.assign(l,{name,color});else{view=uid();db.lists.push({id:view,name,color})}},l?'List updated':'List created');
 };
}
function search(){
 show('Search tasks','<input type="search" id="query" aria-label="Search tasks" placeholder="Task, list or notes…" autofocus><div id="results"></div>');
 const input=$('#query');
 input.oninput=()=>{
  const q=input.value.trim().toLowerCase();
  const found=db.tasks.filter(t=>[t.title,t.note,listFor(t.list)?.name||''].some(s=>s.toLowerCase().includes(q)));
  $('#results').innerHTML=found.map(t=>'<button class="result" data-id="'+t.id+'" data-do="find">'+esc(t.title)+'<small>'+esc([t.done?'Completed':'',listFor(t.list)?.name,pretty(t.date)].filter(Boolean).join(' · '))+'</small></button>').join('')||'<p>No matching tasks.</p>';
 };
 input.oninput();
}
function setting(action,img,text){return '<button data-do="'+action+'" class="setting">'+icon(img)+text+'</button>'}
function settings(){
 show('Settings','<p>Daymark saves tasks in this browser on this device. Back up your list before clearing browser data, moving to another website or changing devices.</p>'+setting('export','export','Export backup')+setting('import','import','Restore backup')+'<input type="file" id="file" accept=".json,application/json" hidden>'+setting('install','phone','Add to home screen')+(db.tasks.some(t=>t.sample)?setting('clear','trash','Clear sample tasks'):''));
 $('#file').onchange=async e=>{
  const f=e.target.files[0];if(!f)return;
  try{
   const next=JSON.parse(await f.text());if(!valid(next))throw Error();
   confirmAction('Restore backup?','Replace all current tasks and lists with '+next.tasks.length+' tasks and '+next.lists.length+' lists from this backup?','Restore',()=>change(()=>{view='today';db=next},'Backup restored'));
  }catch{show('Invalid backup','<p>Choose a valid Daymark JSON backup. Your tasks have not changed.</p>'+setting('settings','settings','Back to settings'))}
 };
}
function hideMenu(){
 document.body.classList.remove('open');$('main').inert=false;$('header').inert=false;
}
function go(id){
 view=id;hideMenu();modal.close();render();window.scrollTo(0,0);
}
function menu(b,html){
 const p=document.createElement('div');p.className='popup';p.innerHTML=html;
 b.parentNode.append(p);
 if(p.getBoundingClientRect().bottom>window.innerHeight&&p.getBoundingClientRect().top>p.offsetHeight+60)p.classList.add('above');
 p.querySelector('button').focus({preventScroll:true});
}
function clearSamples(){
 confirmAction('Clear sample tasks?','Remove all remaining sample tasks from every view? Your own tasks and edited samples will stay.','Clear samples',()=>change(()=>{db.tasks=db.tasks.filter(t=>!t.sample)},'Sample tasks cleared'));
}
for(const b of document.querySelectorAll('[data-do]')){
 const op=b.dataset.do;
 b.innerHTML=icon(({list:'plus',details:'calendar'})[op]||op)+(op==='settings'?'Settings':b.classList.contains('search')?'Search <kbd>/</kbd>':'');
}
$('#plus').innerHTML=icon('plus');
$('#quick').onsubmit=e=>{
 e.preventDefault();const t=newTask();
 if(!t.title)return editTask();
 commitTask(t,false);
 if(matchMedia('(pointer:coarse)').matches)quick.blur();else quick.focus();
};
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-do]'),pop=$('.popup'),same=pop&&b&&b.parentNode===pop.parentNode;
 const id=b?.closest('[data-id]')?.dataset.id,t=taskFor(id);
 pop?.remove();
 if(!b||same&&['sort','more'].includes(b.dataset.do))return;
 switch(b.dataset.do){
 case 'menu':document.body.classList.add('open');$('main').inert=true;$('header').inert=true;$('aside [data-do=close]').focus();break;
 case 'close':hideMenu();break;
 case 'cancel':modal.close();break;
 case 'search':hideMenu();search();break;
 case 'settings':hideMenu();settings();break;
 case 'list':hideMenu();editList();break;
 case 'editlist':editList(listFor(view));break;
 case 'removeList':confirmAction('Delete list?','Tasks in this list will remain in All tasks without a list.','Delete list',()=>change(()=>{
  db.lists=db.lists.filter(l=>l.id!==view);db.tasks.forEach(a=>{if(a.list===view)a.list=''});view='all';
 },'List deleted'));break;
 case 'view':go(id);break;
 case 'find':go(t.done?'done':'all');editTask(t);break;
 case 'details':editTask();break;
 case 'edit':editTask(t);break;
 case 'toggle':change(()=>{t.done=!t.done;if(t.done)expanded=true},t.done?'Task reopened':'Task completed');break;
 case 'star':change(()=>{t.star=!t.star},t.star?'Removed from Important':'Marked important');break;
 case 'expand':expanded=!expanded;render();break;
 case 'sort':menu(b,sortNames.map((s,i)=>'<button class="'+(db.sort===i?'chosen':'')+'" data-do="order" data-id="'+i+'">'+s+(db.sort===i?icon('check'):'')+'</button>').join(''));break;
 case 'order':change(()=>db.sort=+id);break;
 case 'more':menu(b,setting('edit','edit','Edit task')+setting('duplicate','copy','Duplicate')+setting('delete','trash','Delete task'));break;
 case 'duplicate':change(()=>{
 const copy={...t,id:uid(),sample:false,done:false,title:(t.title.slice(0,233)+' (copy)')};
 db.tasks.unshift(copy);
 if(!matches(copy,view))view='all';
 },'Task duplicated');break;
 case 'delete':modal.close();change(()=>{db.tasks=db.tasks.filter(a=>a.id!==id)},'Task deleted');break;
 case 'clear':clearSamples();break;
 case 'undo':undo?.();hideToast();break;
 case 'export':{
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(db,null,2)],{type:'application/json'}));
  a.download='Daymark-'+today+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000);break;
 }
 case 'import':$('#file').click();break;
 case 'install':
  if(installEvent){await installEvent.prompt();installEvent=null}
  else show('Add to home screen',matchMedia('(display-mode: standalone)').matches||navigator.standalone?'<p>Daymark is already running as an app.</p>':'<p><b>iPhone</b><br>Open this site in Safari. Tap Share, then Add to Home Screen. Enable Open as Web App if shown, then tap Add.</p><p><b>Android</b><br>Open this site in Chrome. Tap the browser menu, then Add to Home screen or Install app.</p><p>Start entering tasks in the installed app. Some phones keep its storage separate from your browser.</p>');
  break;
 }
});
document.addEventListener('keydown',e=>{
 if(modal.open)return;
 if(e.key==='Escape'){$('.popup')?.remove();hideMenu();quick.blur()}
 if(e.target===quick||e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.key==='/'){e.preventDefault();hideMenu();search()}
});
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvent=e});
window.addEventListener('storage',e=>{
 if(e.key!==key)return;
 try{let next=JSON.parse(e.newValue);if(valid(next)){db=next;modal.close();hideToast();render()}}catch{}
});
matchMedia('(max-width:820px)').addEventListener('change',hideMenu);
function updateDate(){if(today!==day()){today=day();render()}}
setInterval(updateDate,30000);
document.addEventListener('visibilitychange',updateDate);
render();
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>console.warn('Offline access unavailable'));
