const routines=[
  ['Slow mornings',[[2,'07:30'],[0,'08:00'],[4,'08:15']]],
  ['Study rhythm',[[3,'10:00'],[2,'16:30'],[1,'19:00']]],
  ['Creative evenings',[[5,'17:30'],[1,'20:00'],[4,'21:00']]]
]
function chooseRoutine(index=0){
  const options=routines[index][1].map(([i,time])=>({...habit(i),time}))
  const exists=h=>active().some(a=>a.name.trim().toLowerCase()===h.name.toLowerCase())
  popup('Starter routines','<p>Pick a daily rhythm, then adjust the times. Uncheck anything you want to leave out.</p>'+
    '<div class="packs">'+routines.map(([name],i)=>btn('pack',name,'','aria-pressed="'+(index===i)+'" data-pack="'+i+'"')).join('')+'</div>'+
    '<form id="routine">'+options.map((h,i)=>'<div class="ritual"><label><input type="checkbox" name="pick" value="'+i+'" '+(exists(h)?'disabled':'checked')+'>'+icon(h.color)+'<span>'+safe(h.name)+'<small>'+(exists(h)?'Already active':h.goal+' '+h.unit)+'</small></span></label><input aria-label="'+safe(h.name)+' time" type="time" name="clock'+i+'" required value="'+h.time+'"></div>').join('')+
    '<small>Starts today. You can turn reminders on in each habit.</small><button class="blue">Add to Today</button></form>')
  const form=$('routine')
  function sync(){
    const choices=[...form.querySelectorAll('[name=pick]')]
    choices.forEach((el,i)=>form.elements['clock'+i].disabled=!el.checked)
    form.querySelector('button').disabled=!choices.some(el=>el.checked)
  }
  form.onchange=sync
  sync()
  form.onsubmit=e=>{
    e.preventDefault()
    const data=new FormData(form)
    for(const i of data.getAll('pick')){
      const h=options[i]
      if(!exists(h))state.habits.push({...h,time:data.get('clock'+i)})
    }
    selected=today();modal.close();update();message('Your routine is ready.')
  }
}
function resting(){
  return state.habits.filter(h=>planned(h,selected)&&isRest(h,selected)).map(h=>
    '<div class="pauseRow" data-id="'+h.id+'"><span>'+safe(h.name)+' &middot; Rest day</span>'+btn('undoRest','Undo','link')+'</div>').join('')
}
function weekTotals(end){
  const dates=week(end)
  return dates.reduce((sum,d)=>{
    const {n,total}=stats(d)
    sum.done+=n;sum.total+=total
    sum.rest+=state.habits.filter(h=>planned(h,d)&&isRest(h,d)).length
    return sum
  },{dates,done:0,total:0,rest:0})
}
function recap(){
  const {dates,done,total,rest}=weekTotals(today())
  const previous=weekTotals(add(today(),-7))
  const delta=done-previous.done
  const best=state.habits.map(h=>({name:h.name,n:dates.filter(d=>scheduled(h,d)&&finished(h,d)).length})).sort((a,b)=>b.n-a.n)[0]
  popup('Your week','<canvas id="postcard" width="960" height="840" role="img" aria-label="'+done+' of '+total+' habits completed over seven days, '+rest+' skipped"></canvas>'+
    '<p>'+(best?.n?'<b>'+safe(best.name)+'</b> &middot; completed on '+best.n+' of the last 7 days. ':'Finish a habit to see your first highlight. ')+
    (previous.total?(delta===0?'You matched last week.':'Overall, '+Math.abs(delta)+(delta>0?' more':' fewer')+' check-in'+(Math.abs(delta)===1?'':'s')+' than the previous week.'):'')+'</p>'+
    btn('saveCard','Save postcard &darr;','blue')+'<p class="private">Only the illustrated card is saved. Your name, habits and journal stay private.</p>')
  const c=$('postcard').getContext('2d')
  const sky=c.createLinearGradient(0,0,0,840)
  sky.addColorStop(0,'#a9d5ff');sky.addColorStop(.5,'#ffe3be');sky.addColorStop(1,'#fff8df')
  c.fillStyle=sky;c.fillRect(0,0,960,840)
  function dot(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fill()}
  dot(779,199,104,'#fffbd7')
  ;['#98b5cc','#638aa4','#305a70','#113844'].forEach((color,i)=>{
    c.fillStyle=color;c.beginPath();c.moveTo(0,840)
    for(let x=0;x<=960;x++)c.lineTo(x,390+75*i+58*Math.sin(x/170+i*2)+19*Math.cos(x/54+i)+4*Math.sin(x/7))
    c.lineTo(960,840);c.fill()
  })
  c.fillStyle='#113844';c.font='bold 34px Arial';c.fillText('Daymark',54,74)
  c.font='30px Arial';c.textAlign='right';c.fillText(fmt(dates[0])+' - '+fmt(today()),902,74)
  c.textAlign='left';c.font='italic 108px Georgia';c.fillText(done+' of '+total,48,217,570)
  c.font='32px Arial';c.fillText('habits completed',54,275)
  c.textAlign='center'
  dates.forEach((d,i)=>{
    const {n,total}=stats(d),x=102+i*126
    dot(x,671,45,'#ffffff26')
    if(total){c.beginPath();c.arc(x,671,44,-Math.PI/2,-Math.PI/2+2*Math.PI*n/total);c.lineWidth=7;c.strokeStyle='#ccf398';c.stroke()}
    c.fillStyle='white';c.font='bold 30px Arial';c.fillText(total?n:'-',x,682)
    c.font='26px Arial';c.fillText(fmt(d,{weekday:'short'}),x,762)
  })
  c.font='23px Arial';c.fillText('Daily completions   /   '+rest+' skipped',480,813)
}
function saveCard(){
  const link=document.createElement('a')
  link.href=$('postcard').toDataURL();link.download='daymark-'+today()+'.png';link.click()
}
