let duration=7,metric='all',picked=null
function resetExtras(){
  query='';genre='All';limit=18;duration=7;metric='all';picked=today()
  requestNumber++;book=null;reading=false;pages=[]
}
function seriesFor(d){
  if(metric==='focus')return {v:state.focusLog?.[d]||0,t:1}
  if(metric==='reading')return {v:readingTime(d),t:libraryState().goal}
  const items=due(d).filter(h=>metric==='all'||h.id===metric)
  return metric==='all'?{v:items.filter(h=>finished(h,d)).length,t:items.length}:{v:items.length?value(items[0],d):0,t:items[0]?.goal||0}
}
function trends(){
  if(!['all','reading','focus'].includes(metric)&&!active().some(h=>h.id===metric))metric='all'
  return `<section class="trends"><div class="line"><h2>Your rhythm</h2><div>${[7,14,30].map(n=>btn('span',n+'D',duration===n?'black':'outline','data-span="'+n+'"')).join('')}</div></div>
  <select id="series" aria-label="Metric"><option value="all">All habits</option><option value="reading">Reading minutes</option><option value="focus">Focus minutes</option>${active().map(h=>'<option value="'+h.id+'">'+safe(h.name)+'</option>').join('')}</select>
  <div id="plot"></div></section>`
}
function drawPlot(){
  if(!$('plot'))return
  $('series').value=metric
  $('series').onchange=e=>{metric=e.target.value;drawPlot()}
  const data=Array.from({length:duration},(_,i)=>{
    const d=add(today(),i+1-duration)
    return {d,...seriesFor(d)}
  })
  const readingMetric=metric==='reading',focusMetric=metric==='focus',minutes=readingMetric||focusMetric
  const peak=Math.max(1,...data.map(x=>x.v),readingMetric?libraryState().goal:0)
  const total=data.reduce((a,x)=>a+x.t,0),done=data.reduce((a,x)=>a+x.v,0)
  const heights=data.map(x=>Math.round(100*x.v/(minutes?peak:x.t||1)))
  const line=heights.map((h,i)=>(i+.5)*1000/data.length+','+(100-h)).join(' ')
  $('plot').innerHTML=`<div class="line"><strong>${minutes?done+' min':total?Math.round(done*100/total)+'%':'&mdash;'}</strong><small>${focusMetric?data.filter(x=>x.v).length+' days with focus':readingMetric?'Daily goal '+libraryState().goal+' min':done+' of '+total+' '+(metric==='all'?'check-ins':safe(active().find(h=>h.id===metric).unit))}</small></div>
  <div class="graph"><svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="${line}" fill="none" stroke="#2045eb" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>
  ${data.map(({d,v,t},i)=>btn('inspect','<i style="height:'+heights[i]+'%"></i>','','data-at="'+i+'" aria-label="'+fmt(d)+' '+v+' of '+t+'"')).join('')}</div>
  <div class="line"><small>${fmt(data[0].d)}</small><small>Today</small></div>
  <div class="line detail"><span id="detail"></span>${btn('inspectDay','Open day &rarr;','link')}</div>`
  const points=[...$('plot').querySelectorAll('[data-at]')]
  function inspect(i){
    const {d,v,t}=data[i]
    picked=d
    $('detail').textContent=fmt(d)+' / '+(focusMetric?v+' min':t?v+' of '+t+(readingMetric?' min':''):'Rest day')
    points.forEach((p,j)=>p.setAttribute('aria-pressed',i===j))
  }
  points.forEach((p,i)=>{p.onpointerenter=p.onfocus=p.onclick=()=>inspect(i)})
  inspect(duration-1)
}
const quests=[
  ['First light','Finish one habit on three different days.',3,5,d=>stats(d).n>0],
  ['Page turner','Read for ten minutes on five different days.',5,7,d=>readingTime(d)>=10],
  ['Full circle','Complete every scheduled habit on four days.',4,7,d=>stats(d).percent===100],
  ['Field notes','Write a journal entry on seven days.',7,10,d=>!!state.notes[d]?.trim()],
  ['Book club','Spend 120 minutes reading in two weeks.',120,14,d=>readingTime(d)],
  ['Long game','Finish 30 habit check-ins in 30 days.',30,30,d=>stats(d).n]]
function questState(i){
  const start=state.quests?.[i]
  if(!start)return {n:0}
  const [, ,goal,length,test]=quests[i]
  const end=add(start,length-1)
  let n=0
  for(let d=start;d<=end&&d<=today();d=add(d,1))n+=Number(test(d))
  return {n:Math.min(n,goal),won:n>=goal,expired:today()>end&&n<goal,end}
}
function flower(i,open){
  const colors=['#ff8453','#3154ef','#ee7094','#379663','#9764db','#efac28']
  const petals=5+i
  return '<svg class="flower" viewBox="0 0 108 108" aria-hidden="true">'+Array.from({length:petals},(_,k)=>'<ellipse cx="54" cy="30" rx="'+(17-i*.9)+'" ry="25" transform="rotate('+360*k/petals+' 54 54)" fill="'+(open?colors[i]:'#dbdcd6')+'"/>').join('')+'<circle cx="54" cy="54" r="15" fill="'+(open?'#ffed9a':'#fafaf5')+'"/></svg>'
}
function challenges(){
  state.quests??={}
  const results=quests.map((_,i)=>questState(i)),won=results.filter(x=>x.won).length
  return `<section class="garden"><div><small>THE CHALLENGE GARDEN</small><h1>${won} of 6 <em>in bloom.</em></h1><p>Choose a challenge. Your daily check-ins grow the collection.</p></div><div class="bouquet">${results.map((q,i)=>flower(i,q.won)).join('')}</div></section>
  <div class="quests">${quests.map(([name,desc,goal,length],i)=>{
    const {n,end,won,expired}=results[i]
    return `<article><div class="line">${flower(i,true)}<small>${length} days</small></div><h3>${name}</h3><p>${desc}</p>
    <div class="track"><div style="width:${100*n/goal}%"></div></div><div class="line"><small>${n} / ${goal}</small>${won?'<b>In bloom &#10003;</b>':end&&!expired?btn('quit','Leave','link','data-i="'+i+'"'):btn('join',expired?'Try again':'Join challenge','black','data-i="'+i+'"')}</div>
    <small>${end&&!won?(expired?'Ended ':'Through ')+fmt(end):''}</small></article>`
  }).join('')}</div>
  <div class="playline"><div><h3>Memory break</h3><p>Find all six pairs. ${state.bestMoves?'Best: '+state.bestMoves+' moves.':''}</p></div>${btn('memory','Play a round','blue')}</div>`
}
function memory(){
  const pack=[0,1,2,3,4,5,0,1,2,3,4,5]
  for(let i=11;i;i--){
    const j=Math.floor(Math.random()*(i+1))
    ;[pack[i],pack[j]]=[pack[j],pack[i]]
  }
  popup('Memory break','<p id="moves">Find the six pairs.</p><div class="memory">'+pack.map((v,i)=>'<button type="button" aria-label="Card '+(i+1)+'">?</button>').join('')+'</div>')
  const buttons=[...modal.querySelectorAll('.memory button')]
  let first=null,locked=false,moves=0,matches=0
  buttons.forEach((button,i)=>button.onclick=()=>{
    if(locked||first===i)return
    button.innerHTML=flower(pack[i],true)
    button.setAttribute('aria-label',quests[pack[i]][0])
    if(first===null){first=i;return}
    const prev=first
    first=null
    $('moves').textContent=++moves+' moves'
    if(pack[prev]===pack[i]){
      button.disabled=buttons[prev].disabled=true
      if(++matches===6){
        state.bestMoves=Math.min(state.bestMoves||Infinity,moves)
        $('moves').textContent='All matched in '+moves+' moves! Best: '+state.bestMoves
        update()
      }
    }else{
      locked=true
      setTimeout(()=>{
        for(const j of [prev,i]){buttons[j].textContent='?';buttons[j].setAttribute('aria-label','Card '+(j+1))}
        locked=false
      },700)
    }
  })
}
function playActions(action,b){
  if(action==='span'){duration=Number(b.dataset.span);render();return}
  if(action==='inspectDay'){selected=picked;view='today';render();return}
  if(action==='memory')return memory()
  if(action==='join'||action==='quit'){
    const i=+b.dataset.i
    if(action==='join'){state.quests[i]=today();message('Joined '+quests[i][0]+'. Today counts!')}
    else if(confirm('Leave this challenge? Your habit history will stay intact.'))delete state.quests[i]
    update()
  }
}

