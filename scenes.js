const landscapes=[
  ['Blue ridge','#2347dc','#adcbff','#ffe8c0','#ff7941','#92aaf9','#536fe1','#2545b9','#172c85','#0f205b','#f8f8f3','#dfe8ff'],
  ['Pine valley','#1c6850','#afdcd7','#ffedbc','#ffb039','#adcc9d','#78a882','#3d806d','#1f5647','#10362f','#f6f8f2','#deeee1'],
  ['Afterglow','#7840ad','#b2a3f2','#ffcbb3','#fff2be','#d686ab','#a96fbc','#7449a2','#482e72','#291d4e','#fbf7f5','#eddff9']
]
let sceneIndex=0
function setScene(index){
  sceneIndex=index
  const [name,accent,,,,,,,,,paper,soft]=landscapes[index]
  const root=document.documentElement
  root.style.setProperty('--blue',accent)
  root.style.setProperty('--paper',paper)
  root.style.setProperty('--soft',soft)
  if(state)state.scene=index
  try{localStorage.setItem('daymark:scenery',String(index))}catch{}
}
function scenePicker(){
  return '<div class="scenes" role="group" aria-label="Colour theme">'+landscapes.map(([name,color],i)=>btn('scenery','<i style="background:'+color+'"></i>','swatch','data-scene="'+i+'" aria-label="'+name+'" aria-pressed="'+(i===sceneIndex)+'" title="'+name+'"')).join('')+'</div>'
}
function landscape(id,wide=false){
  const [,accent,sky,haze,sun,far,mid,near,front,dark]=landscapes[sceneIndex]
  const pine=sceneIndex===1,night=sceneIndex===2
  const x=wide?785:440,y=wide?159:222,r=wide?78:116
  const trees=Array.from({length:38},(_,i)=>{
    const dx=640+i*14,dy=wide?305-(dx-640)*.32:405-(dx-640)*.43
    return '<use href="#tree'+id+'" transform="translate('+dx+' '+dy+') scale('+(0.4+Math.sin(i*23)**2)+')"/>'
  }).join('')
  const stars=Array.from({length:48},(_,i)=>'<circle cx="'+((i*137)%1000)+'" cy="'+(15+(i*113)%225)+'" r="'+(1+i%3*.55)+'" fill="#fff" opacity=".74"/>').join('')
  return `<svg class="scenery" aria-hidden="true" viewBox="${wide?'0 0 1100 340':'0 0 720 760'}" preserveAspectRatio="none">
  <defs>
  <linearGradient id="sky${id}" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset="${wide?'.8':'.5'}" stop-color="${haze}"/><stop offset="1" stop-color="${mid}"/></linearGradient>
  <linearGradient id="sun${id}" x2="0" y2="1"><stop stop-color="${sun}"/><stop offset="1" stop-color="${night?'#ffc68c':'#ffcb67'}"/></linearGradient>
  <path id="tree${id}" d="M0 -67L-12 -34H-7L-18 -17H-10L-23 0H23L10 -17H18L7 -34H12Z"/>
  <filter id="dust${id}"><feTurbulence type="fractalNoise" baseFrequency=".68" numOctaves="3" stitchTiles="stitch"/></filter>
  </defs>
  <path fill="url(#sky${id})" d="M0 0H1100V760H0Z"/>
  ${night?stars:''}
  <circle class="orb" cx="${x}" cy="${y}" r="${r}" fill="url(#sun${id})"/>
  <g class="birds" transform="translate(${wide?495:98} ${wide?33:101})" fill="none" stroke="${dark}" stroke-width="3" stroke-linecap="round">
  <path d="M0 57q17 -3 24 8q6 -15 21 -17m9 -17q13 0 19 8q4 -12 17 -15m-4 53q11 0 15 7q6 -9 14 -10"/></g>
  <g transform="${wide?'translate(0 -43) scale(1 .74)':''}">
  <path d="M0 357L165 315L259 330L397 282L460 302L617 231L790 304L981 218L1100 264V760H0" fill="${far}"/>
  <path d="M0 254C198 274 295 430 582 309S866 389 1100 216V760H0" fill="${mid}"/>
  <path d="M0 467C169 451 351 315 496 361S781 304 1100 274V760H0" fill="${near}"/>
  <path d="M0 357C187 378 280 546 610 389S870 376 1100 247V760H0" fill="${front}"/>
  <path d="M0 538Q210 434 471 463T1100 299V760H0" fill="${dark}"/>
  ${pine?'<g fill="'+dark+'" transform="translate('+(wide?0:-196)+' 120)">'+trees+'</g>':''}
  <g stroke="${haze}" opacity=".35" fill="none">${Array.from({length:29},(_,i)=>'<path d="M0 '+(566+i*9)+' C265 '+(396+i*16)+' 510 '+(578+i*8)+' 805 '+(410+i*9)+' S970 '+(319+i*11)+' 1100 '+(335+i*7)+'"/>').join('')}</g>
  </g>
  <path d="M0 0H1100V760H0Z" opacity=".2" filter="url(#dust${id})" style="mix-blend-mode:multiply"/>
  </svg>`
}
function dashboardHero(){
  const now=new Date(),hour=now.getHours()
  const title=view==='today'?(hour<5?'Hello':hour<12?'Good morning':hour<17?'Good afternoon':'Good evening')+', <em>'+safe(state.name)+'.</em>':view==='progress'?'Your <em>progress.</em>':'Your <em>settings.</em>'
  return `<section class="panorama">${landscape('top',true)}<div class="panotext">
    <small>${fmt(today(),{weekday:'long',day:'numeric',month:'long'})}</small>
    <h1>${title}</h1>
    <div class="actions">${btn('focus','<span class="playicon"></span> '+(state.session?'Resume focus':'Focus timer'),'black')}${view==='settings'?'':btn('settings','Customise widgets','outline')}</div></div>${scenePicker()}</section>`
}
const artSizes=new ResizeObserver(entries=>{
  for(const {target:svg} of entries){
    const orb=svg.querySelector('.orb')
    const matrix=svg.getScreenCTM()
    if(!orb||!matrix?.a||!matrix.d)continue
    const x=orb.cx.baseVal.value,y=orb.cy.baseVal.value
    const ratio=matrix.a/matrix.d
    const scale=Math.min(1.18,ratio)
    orb.setAttribute('transform','translate('+x+' '+y+') scale('+scale/ratio+' '+scale+') translate('+(-x)+' '+(-y)+')')
  }
})
function fitArt(){
  artSizes.disconnect()
  document.querySelectorAll('.scenery').forEach(svg=>artSizes.observe(svg))
}
const moodLabels=['Rough','Low','Okay','Good','Great']
function face(n){
  const eyes=n===4?'M10 16q3-5 6 0m8 0q3-5 6 0':'M13 14v3m14-3v3'
  return '<svg aria-hidden="true" viewBox="0 0 40 40"><circle cx="20" cy="20" r="20" fill="'+['#f4b5bc','#ffceaa','#f7df89','#c1e6ae','#a9d6fd'][n]+'"/><path d="'+eyes+' M12 '+(25+(2-n))+'Q20 '+(25+(n-2)*4)+' 28 '+(25+(2-n))+'" fill="none" stroke="#232522" stroke-width="2" stroke-linecap="round"/></svg>'
}
function feelings(){
  return `<div class="mood"><div class="line"><b>${selected===today()?'How are you feeling?':'How did you feel?'}</b><small>${fmt(selected)}</small></div>
  <div class="faces">${moodLabels.map((m,i)=>btn('feeling',face(i)+m,'','aria-pressed="'+(state.moods?.[selected]===i)+'" data-mood="'+i+'"')).join('')}</div></div>`
}
function moodHistory(){
  return '<div class="mood"><b>Mood this week</b><div class="faces">'+week(today()).map(d=>{
    const n=state.moods?.[d]
    return btn('date',(n==null?'<i>+</i>':face(n))+days[date(d).getDay()],'','data-date="'+d+'" aria-label="'+fmt(d)+' '+(moodLabels[n]||'No mood recorded')+'"')
  }).join('')+'</div></div>'
}
let audioCtx=null,noise=null
function quiet(){
  if(noise){noise.stop();noise=null}
  if(audioCtx){audioCtx.close().catch(()=>{});audioCtx=null}
}
function sound(){
  quiet()
  const session=state?.session
  if(session&&(!session.end||!session.sound))return
  try{
    const ctx=audioCtx=new AudioContext()
    const buf=ctx.createBuffer(1,ctx.sampleRate*6,ctx.sampleRate)
    const data=buf.getChannelData(0)
    let last=0
    for(let i=0;i<data.length;i++){
      last=last*.982+(Math.random()*2-1)*.018
      data[i]=last*(.62-.37*Math.cos(2*Math.PI*i/data.length))
    }
    noise=ctx.createBufferSource()
    noise.buffer=buf;noise.loop=true
    const volume=ctx.createGain()
    volume.gain.value=0
    volume.gain.linearRampToValueAtTime(.7,ctx.currentTime+1)
    noise.connect(volume).connect(ctx.destination)
    noise.start()
  }catch{quiet();message('Audio is unavailable in this browser.')}
}
const remaining=s=>Math.max(0,s.end?s.end-Date.now():s.left)
const durationLabel=ms=>pad(Math.floor(Math.ceil(ms/1000)/60))+':'+pad(Math.ceil(ms/1000)%60)
function focusPage(){
  const s=state.session,mins=s?.mins||state.focusLength||25
  const total=state.focusLog?.[today()]||0
  const options=due(today()).filter(h=>/^min(ute)?s?$/i.test(h.unit)&&!finished(h,today()))
  return `<section class="studio">${landscape('focus',true)}
    <div class="clockcard"><div class="line"><b>Focus room</b>${scenePicker()}</div>
    <div class="dial" id="dial"><div><small>${s?s.end?'In focus':'Paused':'Set your pace'}</small><strong id="timeLeft">${durationLabel(s?remaining(s):mins*60000)}</strong><small>${total} min focused today</small></div></div>
    ${s?'<p>'+safe(s.label)+'</p>':'<div class="length">'+[5,15,25,45].map(n=>btn('length',n+' min','','data-min="'+n+'" aria-pressed="'+(n===mins)+'"')).join('')+'</div><label>Credit a habit<select id="assign"><option value="">Just focus</option>'+options.map(h=>'<option value="'+h.id+'">'+safe(h.name)+'</option>').join('')+'</select></label>'}
    <div class="actions">${btn('run',s?s.end?'Pause':'Resume':'Start focus','blue')}${s?btn('cancelSession','Reset','outline'):''}${btn('waves',noise?'Mute waves':'Play waves','link','aria-pressed="'+!!noise+'"')}</div>
    <small>Keep Daymark open. Full sessions count toward today&rsquo;s total. Sound is optional.</small></div>
  </section>`
}
function focusTick(){
  const s=state?.session
  if(!s)return
  const left=remaining(s)
  if(!left&&s.end){
    quiet()
    const day=dateKey(new Date(s.end)),h=state.habits.find(h=>h.id===s.habit)
    state.focusLog??={}
    state.focusLog[day]=(state.focusLog[day]||0)+s.mins
    if(h&&scheduled(h,day)&&/^min(ute)?s?$/i.test(h.unit)){
      state.log[day]??={}
      state.log[day][h.id]=Math.min(h.goal,value(h,day)+s.mins)
    }
    delete state.session
    commit()
    if(view!=='reader'&&!modal.open)render()
    else document.querySelector('.mini')?.remove()
    message('Session complete! '+s.mins+' minutes focused.')
    return
  }
  if($('timeLeft')){
    $('timeLeft').textContent=durationLabel(left)
    $('dial').style.setProperty('--elapsed',(1-left/(s.mins*60000))*100+'%')
  }
  if($('miniClock'))$('miniClock').textContent=durationLabel(left)
}
function focusActions(action,b){
  if(action==='scenery'){
    setScene(+b.dataset.scene)
    if(state)update()
    else landing()
    return
  }
  if(!state)return
  if(action==='feeling'){
    state.moods??={}
    const n=Number(b.dataset.mood)
    if(state.moods[selected]===n)delete state.moods[selected]
    else state.moods[selected]=n
    update();return
  }
  if(action==='focus'){view='focus';render();scrollTo(0,0);return}
  if(action==='length'){state.focusLength=+b.dataset.min;commit();document.querySelectorAll('[data-min]').forEach(x=>x.setAttribute('aria-pressed',x===b));$('timeLeft').textContent=durationLabel(state.focusLength*60000);return}
  if(action==='cancelSession'){
    if(!confirm('Reset this session without counting its minutes?'))return
    quiet();delete state.session
  }else if(action==='run'){
    if(!state.session){
      const mins=state.focusLength||25,select=$('assign')
      state.session={mins,sound:!!noise,habit:select.value,label:select.selectedOptions[0].textContent,end:Date.now()+mins*60000}
    }else if(state.session.end){
      state.session.left=remaining(state.session)
      state.session.end=null;quiet()
    }else{
      state.session.end=Date.now()+state.session.left
      sound()
    }
  }else if(action==='waves'){
    if(state.session&&!state.session.end){message('Resume your timer to play waves.');return}
    if(state.session)state.session.sound=!noise
    if(noise)quiet()
    else sound()
    b.textContent=noise?'Mute waves':'Play waves'
    b.setAttribute('aria-pressed',!!noise)
    commit()
    return
  }else return
  update()
}
setInterval(focusTick,500)
window.addEventListener('pagehide',quiet)
function restoreScene(){try{setScene(state?.scene??(Number(localStorage.getItem('daymark:scenery'))%3||0))}catch{setScene(0)}}
