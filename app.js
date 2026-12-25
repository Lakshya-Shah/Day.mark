const $=id=>document.getElementById(id), app=$('app'), modal=$('modal')
const safe=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const pad=n=>String(n).padStart(2,'0')
const dateKey=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())
const today=()=>dateKey(new Date())
const date=s=>new Date(s+'T12:00:00')
function add(s,n){const d=date(s);d.setDate(d.getDate()+n);return dateKey(d)}
const fmt=(s,options={month:'short',day:'numeric'})=>date(s).toLocaleDateString('en-GB',options)
const days=['Sun','Mon','Tue','Wed','Thu','Fri','Sat']
const templates=[['Drink water',8,'glasses','08:00'],['Read a book',15,'minutes','21:00'],['Morning walk',1,'walk','07:30'],['Study',45,'minutes','10:00'],['Meditate',5,'minutes','07:00'],['Take a photo',1,'photo','17:00']]
const shades=['#baddff','#ffcc9e','#cff091','#d9ccff','#ffbfce','#ffeb93']
const icons=['M12 2C10 6 5 10 5 15a7 7 0 0014 0C19 10 14 6 12 2Z','M12 6Q6 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14','M3 16h18M6 13a6 6 0 0112 0M12 2v2M3 5l2 2M21 5l-2 2M7 20h10','M4 16L17 3l4 4-13 13H4ZM14 6l4 4','M12 21Q2 20 2 10q10 0 10 11Zm0 0q0-11 10-11 0 10-10 11ZM8 10l4-7 4 7','M2 7h5l2-3h6l2 3h5v14H2ZM16 13a4 4 0 11-8 0 4 4 0 018 0']
const icon=i=>'<i class="ico" style="background:'+shades[i]+'"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="'+icons[i]+'"/></svg></i>'
const brand='<button class="brand" data-a="home"><img src="mark.svg" alt="">Daymark</button>'
const btn=(action,label,cls='',extra='')=>'<button type="button" data-a="'+action+'" class="'+cls+'" '+extra+'>'+label+'</button>'
const close=btn('close','&times;','close','aria-label="Close"')
const mode=server?'Local server account on this computer':'Saved only in this browser on this device. No cross-device sync'
let state=null,view='today',selected=today(),month=today().slice(0,7)+'-01',timer,filter='all',lastDay=today()
const empty=name=>({name,habits:[],log:{},notes:{},widgets:['ring','streak','week','next'],alerts:false})
function habit(i){const [name,goal,unit,time]=templates[i];return {id:crypto.randomUUID(),name,goal,unit,time,days:[0,1,2,3,4,5,6],color:i,start:today(),remind:false}}
function message(s,sticky=false){
  $('toast').textContent=s;clearTimeout(timer)
  if(!sticky)timer=setTimeout(()=>$('toast').textContent='',4200)
}
function popup(title,body){
  modal.innerHTML='<div class="line"><h2 id="dialogTitle">'+title+'</h2>'+close+'</div>'+body
  if(!modal.open)modal.showModal()
  modal.querySelector('input:not([type=hidden]),textarea')?.focus()
}
function landing(){
  quiet();state=null;restoreScene()
  app.innerHTML=`<header>${brand}<nav><a href="#features">Features</a>${btn('explore','Free books')}<a href="#faq">FAQ</a></nav><div>${btn('login','Log in')}${btn('signup','Get started &nearr;','black')}</div></header>
  <main class="landing"><section class="hero">
  <div class="lead"><p class="eyebrow"><i></i> The daily habit tracker</p>
  <h1>Small steps.<br>Lasting <em>rhythm.</em></h1>
  <p class="intro">Build routines, grow a challenge garden and make time to read with 120 free classics.</p>
  <div class="actions">${btn('signup','Start for free &nbsp; &rarr;','blue')}${btn('demo','Try the demo','outline')}</div>
  <small>Free to use. No card needed.</small></div>
  <div class="art">${landscape("land")}<div class="sample"><div class="line"><b>Today</b><span id="count"></span></div><div class="track"><div id="fill"></div></div>
  ${[2,0,1].map((i,j)=>`<button class="example" aria-pressed="${j===0}" data-a="example">${icon(i)}<span>${templates[i][0]}<small>${['20 minutes','8 glasses','15 minutes'][j]}</small></span><i class="tick"></i></button>`).join('')}</div>
  <div class="stamp">0${sceneIndex+1} &nbsp; / &nbsp; ${landscapes[sceneIndex][0]}</div>${scenePicker()}</div></section>
  <section id="features"><h2>Make it <em>yours.</em></h2><div class="trio">
  <article>${icon(2)}<h3>Check in with yourself</h3><p>Log your mood with a tap. See the week in colour alongside your daily habits.</p></article>
  <article>${icon(1)}<h3>Make room for rest</h3><p>Take a day off without losing your streak. Save a weekly postcard that counts rest days separately.</p></article>
  <article>${icon(3)}<h3>Find your focus</h3><p>Choose a five-minute start or a longer session. Play quiet waves and add the minutes to a habit.</p></article></div></section>
  <section class="teaser"><div><small>DAYMARK LIBRARY</small><h2>Make time<br>to <em>read.</em></h2><p>Explore 120 free classics. Set a reading goal, save your place and turn a chapter a day into a habit.</p>${btn('explore','Browse the books &rarr;','blue')}</div><div class="stack">${[1,3,0].map(i=>cover(shelf[i])).join('')}</div></section>
  <section id="faq"><h2>Questions?</h2>
  <details><summary>Where is my data stored?</summary><p>${mode}. ${server?'This server saves your progress in a local database.':'Your encrypted habits live in this browser. Clearing site data removes your account.'} Use Settings to export a copy of your records.</p></details>
  <details><summary>Can I get reminders with Daymark closed?</summary><p>Yes, by importing a habit calendar file into your calendar app with alerts enabled. Browser reminders need Daymark open and notification permission.</p></details>
  <details><summary>Can I try it without signing up?</summary><p>The demo uses sample habits and resets when you leave. ${btn('demo','Open demo &rarr;','link')}</p></details></section>
  <footer>${brand}<a href="https://instagram.com/omniscnt_/" target="_top" id="back">Lakshya Shah &nearr;</a></footer></main>`
  if(server)$('back').hidden=true
  fitArt();sample()
}
function sample(){
  const n=document.querySelectorAll('.example[aria-pressed=true]').length
  $('count').textContent=n===3?'All done!':n+' of 3 done'
  $('fill').style.width=n/3*100+'%'
}
function auth(action){
  const signup=action==='signup',reset=action==='recover'
  popup(signup?'Create your account':reset?'Reset password':'Welcome back',`
    <p>${mode}. ${server?'':'Clearing site data deletes this account.'}</p>
    <form id="auth">
    ${signup?'<label>First name<input name="name" required maxlength="34" autocomplete="given-name"></label>':''}
    <label>Email<input type="email" name="email" required maxlength="180" autocomplete="email" pattern=".+@.+[.].+"></label>
    ${reset?'<label>Recovery code<input name="recovery" required autocomplete="off"></label>':''}
    <label>${reset?'New password':'Password'}<input type="password" name="password" required minlength="10" maxlength="256" placeholder="At least 10 characters" autocomplete="${signup||reset?'new':'current'}-password"></label>
    <output role="alert"></output><button class="blue">${signup?'Sign up':reset?'Reset password':'Log in'}</button></form>
    <div class="actions">${btn(signup||reset?'login':'signup',signup||reset?'Back to login':'Create account','link')}${!signup&&!reset?btn('recover','Forgot password?','link'):''}</div>`)
  $('auth').onsubmit=async e=>{
    e.preventDefault()
    const f=e.target, info=Object.fromEntries(new FormData(f))
    info.email=info.email.trim().toLowerCase()
    if(signup)info.data=empty(info.name.trim()||'Friend')
    f.querySelector('button').disabled=true
    try{
      const result=await authenticate(action,info)
      enter(result)
      if(result.code)popup('Keep this code safe',`<p>This is your one-time recovery code. You will need it if you forget your password. It cannot restore deleted data.</p><code>${result.code}</code><div class="actions">${btn('copyCode','Copy code','outline')}${btn('close','I saved it','blue')}</div>`)
    }catch(err){f.querySelector('output').textContent=err.message}
    finally{f.querySelector('button').disabled=false}
  }
}
function enter(result){
  modal.close()
  quiet();resetExtras()
  account=result.email||'';revision=result.rev||0;state=result.data
  restoreScene();selected=today();view=location.hash==='#progress'?'progress':'today';filter='all'
  window.scrollTo(0,0);render()
}
function demo(){
  const data=empty('Lakshya')
  data.habits=[2,0,3,1].map((i,j)=>{
    const h=habit(i);h.start=add(today(),-35)
    for(let k=0;k<=35;k++){
      const d=add(today(),-k)
      data.log[d]??={}
      data.log[d][h.id]=k===0?[1,5,0,0][j]:(k+j*2)%7===0?0:h.goal
    }
    return h
  })
  enter({data})
}
const isRest=(h,d)=>h.rest?.includes(d)
const scheduled=(h,d)=>planned(h,d)&&!isRest(h,d)
const planned=(h,d)=>d>=h.start&&(!h.end||d<h.end)&&h.days.includes(date(d).getDay())
const active=()=>state.habits.filter(h=>!h.end)
const value=(h,d)=>state.log[d]?.[h.id]||0
const finished=(h,d)=>value(h,d)>=h.goal
const due=d=>state.habits.filter(h=>scheduled(h,d))
function stats(d){
  const list=due(d),n=list.filter(h=>finished(h,d)).length
  return {n,total:list.length,percent:list.length?Math.round(n/list.length*100):0}
}
function streak(h){
  let n=0
  for(let d=today();d>=h.start;d=add(d,-1)){
    if(!scheduled(h,d))continue
    if(finished(h,d))n++
    else if(d!==today())break
  }
  return n
}
const week=end=>Array.from({length:7},(_,i)=>add(end,i-6))
const widgetNames={ring:'Daily progress',streak:'Current streak',week:'Last seven days',next:'Coming up'}
function widgets(){
  if(!state.widgets.length)return ''
  const {n,total,percent}=stats(today())
  const best=active().map(h=>({name:h.name,n:streak(h)})).sort((a,b)=>b.n-a.n)[0]
  const upcoming=due(today()).filter(h=>!finished(h,today())).sort((a,b)=>a.time.localeCompare(b.time))[0]
  const html={
    ring:`<div class="ring" style="--p:${percent}%"><b>${percent}%</b></div><p>${n} of ${total} done today</p>`,
    streak:`<strong>${best?.n||0} days</strong><p>${best?.n?safe(best.name):'Start with one check-in'}</p>`,
    week:'<div class="bars">'+week(today()).map(d=>`<span title="${d} / ${stats(d).percent}%"><i style="height:${stats(d).percent}%"></i>${days[date(d).getDay()][0]}</span>`).join('')+'</div>',
    next:upcoming?`<strong>${upcoming.time}</strong><p>${safe(upcoming.name)}</p>`:'<p>No more habits today.</p>'
  }
  return '<aside class="widgets">'+state.widgets.map(w=>'<article class="'+w+'"><small>'+widgetNames[w]+'</small>'+html[w]+'</article>').join('')+(view==='settings'?'':recapButton())+'</aside>'
}
function recapButton(){
  return btn('recap','<i></i><span>Your week in review<small>Save a seven-day postcard</small></span>&nearr;','weekCard')
}
function tasks(){
  const paused=resting()
  const list=due(selected).sort((a,b)=>a.time.localeCompare(b.time))
  return `<div class="line"><h2>${selected===today()?'Today':fmt(selected,{weekday:'long'})}</h2>
  <div>${btn('prev','&larr;','square','aria-label="Previous day"')}${btn('pickDate',fmt(selected),'outline')}${btn('next','&rarr;','square','aria-label="Next day" '+(selected===today()?'disabled':''))}</div></div>
  <div class="dates">${week(selected).map(d=>btn('date',days[date(d).getDay()][0]+'<b>'+date(d).getDate()+'</b>',d===selected?'chosen':'','data-date="'+d+'" aria-label="'+fmt(d)+'"')).join('')}</div>
  ${list.map(h=>{
    const complete=finished(h,selected),v=value(h,selected)
    return `<div class="task ${complete?'complete':''}" data-id="${h.id}">${icon(h.color)}
      <div class="desc"><b>${safe(h.name)}</b><small>${h.time} ${h.remind?' &bull; Reminder':''} &nbsp; / &nbsp; ${v} of ${h.goal} ${safe(h.unit)}</small><div class="track"><div style="width:${v/h.goal*100}%"></div></div></div>
      <div class="ops">${h.goal>1?btn('minus','&minus;','square','aria-label="Subtract one" '+(!v?'disabled':''))+btn('plus','+','square','aria-label="Add one" '+(complete?'disabled':'')):''}
      ${btn('check','','tick','aria-pressed="'+complete+'" aria-label="Complete '+safe(h.name)+'"')}
      ${btn('edit','&hellip;','more','aria-label="Manage habit"')}</div></div>`
  }).join('')}
  ${paused}
  ${!state.widgets.length?recapButton():''}
  ${!list.length&&!paused?'<div class="blank"><h3>'+(active().length?'A free day':'Choose your first habit')+'</h3><p>'+(active().length?'Nothing scheduled for this date.':'Start with a suggestion or create your own.')+'</p>'+(!active().length?templates.map(([name],i)=>btn('template',icon(i)+name,'suggest','data-index="'+i+'"')).join(''):'')+'</div>':''}
  <div class="actions">${btn('add','+ New habit','blue')}${btn('pack','Starter routines','outline')}${btn('note',state.notes[selected]?'Edit journal entry':'Add a note','link')}</div>
  ${feelings()}<div class="quick">${btn('library','Reading room &nbsp; &nearr;','link')}${btn('challenges','Challenge garden &nbsp; &nearr;','link')}</div>
  ${state.notes[selected]?'<blockquote>'+safe(state.notes[selected])+'</blockquote>':''}`
}
function progress(){
  const first=date(month),count=new Date(first.getFullYear(),first.getMonth()+1,0).getDate()
  let total=0,done=0,cells=''
  for(let i=0;i<count;i++){
    const d=add(month,i),s=stats(d)
    if(d<=today()){total+=s.total;done+=s.n}
    cells+=btn('date',i+1,'cell '+(d===today()?'current':''),'data-date="'+d+'" '+(d>today()?'disabled':'style="--alpha:'+s.percent/100+'"')+' title="'+s.n+' / '+s.total+'"')
  }
  return `<div class="line"><h2>${fmt(month,{month:'long',year:'numeric'})}</h2><div>${btn('backMonth','&larr;','square','aria-label="Previous month"')}${btn('nextMonth','&rarr;','square','aria-label="Next month" '+(month>=today().slice(0,7)+'-01'?'disabled':''))}</div></div>
  <p>${done} of ${total} scheduled habits completed this month.</p>
  <div class="calendar">${days.map(day=>'<small>'+day+'</small>').join('')}${'<i></i>'.repeat(first.getDay())}${cells}</div>
  <small>Darker blue means more completed. Select a day to review it.</small>
  ${moodHistory()}<h3>Active streaks</h3>${active().map(h=>`<div class="task" data-id="${h.id}">${icon(h.color)}<b class="desc">${safe(h.name)}</b><span>${streak(h)} days</span>${btn('edit','Edit','link')}</div>`).join('')||'<p>No active habits yet.</p>'}`
}
function settings(){
  return `<h2>Settings</h2><p>${account?safe(account)+' &middot; '+mode:'Demo session. Changes reset on exit.'}</p>
  <form id="preferences"><label>Display name<input name="name" required maxlength="34" value="${safe(state.name)}"></label>
  <h3>Dashboard widgets</h3><div class="choices">${Object.entries(widgetNames).map(([id,label])=>`<label><input type="checkbox" name="widgets" value="${id}" ${state.widgets.includes(id)?'checked':''}>${label}</label>`).join('')}</div>
  <button class="black">Save preferences</button></form>
  <h3>Reminders</h3><p>Browser alerts need this app open. For closed-app reminders, open a habit and export its calendar event.</p>
  ${btn('alerts',state.alerts?'Turn off alerts':'Enable browser alerts','outline')}
  <h3>Habits</h3>${active().map(h=>`<div class="task" data-id="${h.id}">${icon(h.color)}<b class="desc">${safe(h.name)}</b>${btn('edit','Manage','link')}</div>`).join('')}
  ${archived()}<h3>Your records</h3><div class="actions">${btn('export','Export CSV','outline')}${account?btn('delete','Delete account','danger'):''}</div>`
}
function render(){
  if(view==='reader')return
  app.innerHTML=`<header class="inside">${brand}<nav>${['Today','Focus','Progress','Challenges','Library','Settings'].map(t=>btn(t.toLowerCase(),t,t.toLowerCase()===view?'link selected':'')).join('')}</nav>${btn('logout',account?'Log out':'Exit demo','outline')}</header>
  <main class="dashboard">${!account?'<div class="demo">Demo &middot; Sample data resets on exit. '+btn('signup','Create account','link')+'</div>':''}
  ${view!=='focus'&&state.session?btn('focus',(state.session.end?'Focusing ':'Paused ')+'<b id="miniClock">'+durationLabel(remaining(state.session))+'</b> &nearr;','mini'):''}
  ${view==='focus'?focusPage():view==='library'?library():view==='challenges'?challenges():`
  ${dashboardHero()}
  <div class="workspace ${!state.widgets.length?'wide':''}"><section class="sheet">${view==='today'?tasks():view==='progress'?(!state.widgets.length?recapButton():'')+trends()+progress():settings()}</section>${widgets()}</div>`}</main>`
  if(view!=='focus'&&!state.session)quiet()
  fitArt();libraryEvents();drawPlot()
  if($('dial')&&state.session)$('dial').style.setProperty('--elapsed',(1-remaining(state.session)/(state.session.mins*60000))*100+'%')
  if($('preferences'))$('preferences').onsubmit=e=>{
    e.preventDefault()
    const f=new FormData(e.target)
    state.name=f.get('name').trim()||state.name
    state.widgets=f.getAll('widgets')
    update();message('Preferences saved')
  }
}
function update(){commit();render()}
function editor(h,existing=false){
  popup(existing?'Manage habit':'New habit',`<form id="habitForm">
  <label>Habit<input name="name" value="${safe(h.name)}" placeholder="Evening walk" required maxlength="55"></label>
  <div class="pair"><label>Daily target<input name="goal" type="number" min="1" max="10000" required value="${h.goal}"></label><label>Unit<input name="unit" maxlength="18" required value="${safe(h.unit)}"></label></div>
  <div class="choices">${icons.map((_,i)=>`<label><input type="radio" name="color" value="${i}" aria-label="${templates[i][0]}" ${i===h.color?'checked':''}>${icon(i)}</label>`).join('')}</div>
  <label>Repeat on</label><div class="choices weekdays">${days.map((d,i)=>`<label><input type="checkbox" name="days" value="${i}" ${h.days.includes(i)?'checked':''}>${d}</label>`).join('')}</div>
  <div class="pair"><label>Local time<input type="time" required name="time" value="${h.time}"></label><label><input type="checkbox" name="remind" ${h.remind?'checked':''}> Remind me</label></div>
  <small>In-app reminders require Daymark open. Export to your calendar for reminders when closed.</small>
  <output></output><button class="blue">Save habit</button></form>
  ${existing?'<div class="actions">'+btn('calendar','Export saved schedule','link')+btn('archive',h.end?'Restore':'Archive','link')+btn('remove','Delete','danger')+'</div>':''}`)
  if(existing&&view==='today'&&scheduled(h,selected)&&!finished(h,selected)){
    $('habitForm').insertAdjacentHTML('beforebegin',btn('rest','Rest on '+fmt(selected)+' &middot; keep streak','outline'))
    modal.querySelector('[data-a=rest]').onclick=()=>{
      ;(h.rest??=[]).push(selected)
      modal.close();update();message('Rest day saved. Undo it in your daily list.')
    }
  }
  const form=$('habitForm')
  form.onsubmit=e=>{
    e.preventDefault()
    const f=new FormData(form),name=f.get('name').trim(),unit=f.get('unit').trim(),repeat=f.getAll('days').map(Number)
    if(!repeat.length||!name||!unit){form.querySelector('output').textContent='Enter a name, a unit and at least one day.';return}
    const changes={name,unit,days:repeat,goal:+f.get('goal'),color:+f.get('color'),time:f.get('time'),remind:f.has('remind')}
    if(existing&&!h.end&&h.start<today()&&(h.goal!==changes.goal||String(h.days)!==String(repeat))){
      const next={...h,id:crypto.randomUUID(),start:today()}
      if(value(h,today()))state.log[today()][next.id]=Math.min(value(h,today()),changes.goal)
      h.end=today();h.retired=true
      h=next;existing=false
    }
    Object.assign(h,changes)
    if(!existing)state.habits.push(h)
    if(state.log[today()]?.[h.id])state.log[today()][h.id]=Math.min(value(h,today()),h.goal)
    view='today';selected=today();modal.close();update()
    message('Saved for '+repeat.map(i=>days[i]).join(', ')+' at '+h.time)
  }
  if(existing){
    modal.querySelector('[data-a=calendar]').onclick=()=>calendar(h)
    modal.querySelector('[data-a=archive]').onclick=()=>{
      if(h.end)delete h.end
      else h.end=today()
      modal.close();update()
    }
    modal.querySelector('[data-a=remove]').onclick=()=>{
      if(!confirm('Delete this habit and its check-ins?'))return
      state.habits=state.habits.filter(x=>x!==h)
      Object.values(state.log).forEach(row=>delete row[h.id])
      modal.close();update()
    }
  }
}
function download(text,name,type){
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([text],{type}))
  a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function calendar(h){
  let start=today()
  if(h.time<=new Date().toTimeString().slice(0,5))start=add(start,1)
  while(!h.days.includes(date(start).getDay()))start=add(start,1)
  const stamp=new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z'
  const title=h.name.replaceAll('\\','\\\\').replace(/[,;]/g,c=>'\\'+c)
  const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Daymark//Habit//EN','BEGIN:VEVENT','UID:'+h.id+'@daymark.local','DTSTAMP:'+stamp,'DTSTART:'+start.replaceAll('-','')+'T'+h.time.replace(':','')+'00','DURATION:PT10M','SUMMARY:'+title,'RRULE:FREQ=WEEKLY;BYDAY='+h.days.map(i=>days[i].slice(0,2).toUpperCase()).join(','),'BEGIN:VALARM','TRIGGER:PT0M','ACTION:DISPLAY','DESCRIPTION:'+title,'END:VALARM','END:VEVENT','END:VCALENDAR','']
  download(lines.join('\r\n'),'Daymark.ics','text/calendar')
  message('Import the file into your calendar. Future edits need to be made there too.')
}
function exportLog(){
  const rows=[['Date','Habit','Progress','Target','Unit','Completed','Daily note']]
  const start=state.habits.map(h=>h.start).concat(Object.keys(state.notes)).sort()[0]
  for(let d=start;d&&d<=today();d=add(d,1)){
    const list=state.habits.filter(h=>planned(h,d))
    if(!list.length&&state.notes[d])rows.push([d,'','','','','',state.notes[d]])
    for(const h of list)rows.push([d,h.name,value(h,d),h.goal,h.unit,isRest(h,d)?'Skipped':finished(h,d)?'Yes':'No',state.notes[d]||''])
  }
  const quote=s=>'"'+String(s).replace(/^([=+@\-\t\r])/,"'$1").replaceAll('"','""')+'"'
  download(rows.map(r=>r.map(quote).join(',')).join('\r\n'),'Daymark.csv','text/csv')
}
function archived(){
  return state.habits.filter(h=>h.end&&!h.retired).map(h=>`<div class="task" data-id="${h.id}"><span class="desc">${safe(h.name)} (archived)</span>${btn('edit','Manage','link')}</div>`).join('')
}
document.addEventListener('click',async event=>{
  const b=event.target.closest('[data-a]')
  if(!b)return
  const action=b.dataset.a
  const h=state?.habits.find(x=>x.id===b.closest('[data-id]')?.dataset.id)
  if(['scenery','feeling','focus','length','cancelSession','run','waves'].includes(action))return focusActions(action,b)
  switch(action){
    case 'home':if(!state){scrollTo(0,0);return}view='today';selected=today();break
    case 'login':case 'signup':case 'recover':return auth(action)
    case 'close':return modal.close()
    case 'copyCode':try{await navigator.clipboard.writeText(modal.querySelector('code').textContent);b.textContent='Copied'}catch{b.textContent='Select the code above'}return
    case 'example':b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true');return sample()
    case 'explore':demo();view='library';render();return
    case 'demo':return demo()
    case 'logout':
      try{if(account)await signOut();landing();scrollTo(0,0)}catch(err){message(err.message)}return
    case 'library':case 'challenges':case 'today':case 'progress':case 'settings':if(view==='reader')leaveReader();scrollTo(0,0);view=action;selected=today();break
    case 'prev':selected=add(selected,-1);break
    case 'next':selected=add(selected,1);break
    case 'date':selected=b.dataset.date;view='today';break
    case 'pickDate':
      popup('Choose date','<input id="choose" type="date" min="2000-01-01" max="'+today()+'" value="'+selected+'">'+btn('today','Back to today','link'))
      $('choose').onchange=e=>{if(e.target.value&&e.target.validity.valid){selected=e.target.value;modal.close();render()}}
      return
    case 'backMonth':month=add(month,-1).slice(0,7)+'-01';break
    case 'nextMonth':month=add(month,32).slice(0,7)+'-01';break
    case 'undoRest':h.rest=h.rest.filter(d=>d!==selected);return update()
    case 'pack':return chooseRoutine(Number(b.dataset.pack||0))
    case 'recap':return recap()
    case 'saveCard':return saveCard()
    case 'add':return editor({...habit(2),name:'',unit:'times'})
    case 'template':return editor(habit(+b.dataset.index))
    case 'edit':if(h.retired)return message('This is a past schedule. Edit the current habit in Settings.');return editor(h,true)
    case 'check':case 'plus':case 'minus':{
      const row=state.log[selected]??={}
      row[h.id]=action==='check'?(finished(h,selected)?0:h.goal):Math.max(0,Math.min(h.goal,value(h,selected)+(action==='plus'?1:-1)))
      if(finished(h,selected))message(h.name+' complete!')
      return update()
    }
    case 'note':
      popup('Journal / '+fmt(selected),'<form id="journal"><textarea maxlength="1000" rows="6" placeholder="What helped today?">'+safe(state.notes[selected])+'</textarea><button class="blue">Save note</button></form>')
      $('journal').onsubmit=e=>{e.preventDefault();state.notes[selected]=e.target.querySelector('textarea').value;modal.close();update()}
      return
    case 'export':return exportLog()
    case 'alerts':
      try{
        state.alerts=!state.alerts&&'Notification'in window&&await Notification.requestPermission()==='granted'
        if(!state.alerts)message('Browser alerts off. Calendar export is available in each habit.')
      }catch{message('Notifications unavailable here. Try the full page or calendar export.')}
      return update()
    case 'delete':
      popup('Delete your account?',`<form id="erase"><p>All habits and history will be permanently removed.</p><label>Confirm password<input required type="password" autocomplete="current-password"></label><output></output><button class="black">Permanently delete</button></form>`)
      $('erase').onsubmit=async e=>{e.preventDefault();try{await signOut(e.target.querySelector('input').value);modal.close();landing()}catch(err){e.target.querySelector('output').textContent=err.message}}
      return
    default:
      if(!state)return
      if(view==='library'||view==='reader')return readerActions(action,b)
      return playActions(action,b)
  }
  modal.close();render()
})
const sent=new Set()
function reminders(){
  if(!state)return
  if(lastDay!==today()){
    if(selected===lastDay)selected=today()
    lastDay=today();sent.clear();render()
  }
  const time=new Date().toTimeString().slice(0,5)
  const list=due(today()).filter(h=>h.remind&&h.time===time&&!finished(h,today())&&!sent.has(h.id+time))
  if(!list.length)return
  list.forEach(h=>sent.add(h.id+time))
  const body=list.map(h=>h.name).join(', ')
  message('Due now: '+body,true)
  if(state.alerts&&window.Notification?.permission==='granted'){
    try{new Notification('Daymark',{body,icon:'mark.svg',tag:'daymark-'+time})}catch{navigator.serviceWorker?.ready.then(r=>r.showNotification('Daymark',{body}))}
  }
}
setInterval(reminders,15000)
document.addEventListener('visibilitychange',reminders)
$('toast').onclick=()=>message('')
landing()
if(server)request('resume').then(result=>{if(!state&&!modal.open)enter(result)}).catch(()=>{})
if('serviceWorker'in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js').catch(()=>{})
