'use strict'
let genre='All',query='',limit=18,book=null,page=0,chapter=0,pages=[],requestNumber=0,reading=false
const libraryState=()=>state.library??={saved:[],places:{},seconds:{},goal:15,font:20,theme:'Paper'}
const record=s=>libraryState().places[s]??={chapter:0,page:0,marks:[],done:false}
function readingHabit(){
  if(libraryState().disabled)return null
  return active().find(h=>h.id===libraryState().linked) || active().find(h=>/read/i.test(h.name)&&/min/i.test(h.unit))
}
function readingTime(d){return Math.floor((state.library?.seconds[d]||0)/60)}
function cover(b){
  const i=shelf.indexOf(b)
  const palette=[['#f6ab76','#52252b'],['#23426e','#ffe8a7'],['#a8cdb2','#142f27'],['#423367','#f6cabb'],['#f9db78','#473217'],['#b44231','#fff0cf']][i%6]
  const art=[
    '<circle cx="90" cy="75" r="59"/><path d="M20 76Q90 -44 160 76Q90 196 20 76Z"/><circle cx="90" cy="75" r="32" fill="currentColor"/>',
    Array.from({length:12},(_,j)=>'<ellipse cx="90" cy="75" rx="60" ry="22" transform="rotate('+j*15+' 90 75)"/>').join(''),
    Array.from({length:12},(_,j)=>'<circle cx="'+(60+j*5)+'" cy="75" r="50"/>').join(''),
    Array.from({length:14},(_,j)=>'<path d="M15 '+(50+j*6)+'q40 -75 75 -30t75 -30"/>').join(''),
    Array.from({length:12},(_,j)=>'<rect x="44" y="29" width="92" height="92" transform="rotate('+j*7.5+' 90 75)"/>').join('')
  ][i%5]
  return `<div class="bookcover" style="background:${palette[0]};color:${palette[1]}"><small>DAYMARK &nbsp; / &nbsp; ${String(i+1).padStart(3,'0')}</small><strong class="${b.t.length>27?'long':''}">${safe(b.t)}</strong><svg aria-hidden="true" viewBox="0 0 180 150" fill="none" stroke="currentColor" stroke-width="1.4">${art}</svg><span>${safe(b.a)}</span></div>`
}
function library(){
  const lib=libraryState(), last=shelf.find(b=>b.s===lib.last)
  const mins=readingTime(today())
  return `<div class="bookhead"><div><h1>Reading <em>room.</em></h1><p>${shelf.length} classics &middot; 8 bundled books &middot; ${Object.values(lib.places).filter(p=>p.done).length} finished</p></div>
  <div class="readgoal"><div class="line"><b>${mins} / ${lib.goal} min today</b>${btn('goal','Edit goal','link')}</div><div class="track"><div style="width:${Math.min(100,100*mins/lib.goal)}%"></div></div><small>${readingHabit()?'Linked to '+safe(readingHabit().name):'Connect a reading habit in Edit goal'}</small></div></div>
  ${last?'<div class="resume"><span>Last opened &nbsp; <b>'+safe(last.t)+'</b></span>'+btn('openBook','Continue &rarr;','black','data-slug="'+last.s+'"')+'</div>':''}
  <div class="librarybar"><input id="searchBooks" aria-label="Search books" placeholder="Search by title or author" value="${safe(query)}">
  <select aria-label="Bookshelf" id="genre">${['All','Bundled','Saved','In progress','Finished',...new Set(shelf.map(b=>b.g))].map(g=>'<option '+(g===genre?'selected':'')+'>'+g+'</option>').join('')}</select></div>
  <div id="titles"></div>
  <p class="source">Bundled editions from <a href="https://www.gutenberg.org/" target="_blank" rel="noopener">Project Gutenberg</a>. Other texts load from <a href="https://standardebooks.org/" target="_blank" rel="noopener">Standard Ebooks</a> via GitHub. Copyright varies by country. Check local rights before downloading.</p>`
}
function showTitles(){
  const l=libraryState(), matches=shelf.filter(b=>{
    const pos=l.places[b.s]
    return (genre==='All'||genre===b.g||genre==='Bundled'&&b.id||genre==='Saved'&&l.saved.includes(b.s)||genre==='In progress'&&pos&&!pos.done||genre==='Finished'&&pos?.done)&&
    (b.t+' '+b.a).toLowerCase().includes(query.trim().toLowerCase())
  })
  $('titles').innerHTML='<small aria-live="polite">'+matches.length+' books</small><div class="shelf">'+matches.slice(0,limit).map(b=>{
    const p=l.places[b.s], saved=l.saved.includes(b.s)
    return `<div class="volume" data-slug="${b.s}">${btn('openBook',cover(b),'jacket','aria-label="Read '+safe(b.t)+'"')}<div class="line"><small>${p?.done?'Finished':p?'Resume':b.id?'Bundled':'Online'}</small>${btn('saveBook',saved?'&#9829;':'&#9825;','heart','aria-pressed="'+saved+'" aria-label="Save '+safe(b.t)+'"')}</div></div>`
  }).join('')+'</div>'+(matches.length>limit?btn('moreBooks','Show more','outline'):'')
}
function libraryEvents(){
  if(!$('titles'))return
  $('searchBooks').oninput=e=>{query=e.target.value;limit=18;showTitles()}
  $('genre').onchange=e=>{genre=e.target.value;limit=18;showTitles()}
  showTitles()
}
const localPages=new Map()
function paginate(paragraphs){
  const result=[]
  let section=[],size=0
  for(const raw of paragraphs){
    const line=raw.trim()
    if(!line)continue
    if(size>0&&(size+line.length>1700||/^(chapter |adventure [ivx]+[.]|[IVXL]+$)/i.test(line))){result.push(section);section=[];size=0}
    section.push(line);size+=line.length
  }
  if(section.length)result.push(section)
  return result
}
function bundled(b){
  if(!localPages.has(b.s)){
    const body=classics[b.id].split(/\*\*\* START.*\*\*\*/i)[1].split(/End of (the )?Project Gutenberg/i)[0].trim()
    localPages.set(b.s,paginate(body.split(/\r?\n\s*\r?\n/).map(p=>p.replace(/\s+/g,' '))))
  }
  return localPages.get(b.s)
}
async function online(b,n){
  const path='standardebooks/'+b.s+'/master/src/epub/text/'+b.p[n]+'.xhtml'
  const url='https://raw.githubusercontent.com/'+path
  const cache=location.protocol==='file:'?null:await window.caches?.open('daymark-reading-v1').catch(()=>null)
  let res=await cache?.match(url)
  if(!res){
    res=await fetch(url,{signal:AbortSignal.timeout(15000),credentials:'omit',referrerPolicy:'no-referrer'})
    if(!res.ok)throw Error('Chapter unavailable')
    cache?.put(url,res.clone()).catch(()=>{})
  }
  const raw=await res.text()
  return parseEdition(raw)
}
function parseEdition(raw){
  const doc=new DOMParser().parseFromString(raw,'application/xhtml+xml')
  if(doc.querySelector('parsererror'))throw Error('Unexpected format')
  doc.querySelectorAll('br').forEach(br=>br.replaceWith(' '))
  const paras=[...doc.querySelectorAll('body p,body h1,body h2,body h3,body h4,body h5,body h6,body li,body dt,body dd,body figcaption,body tr,body pre')].filter(el=>!el.closest('li li')&&(!el.parentElement.closest('li,tr,dd'))).map(el=>el.textContent.trim())
  const parts=paginate(paras)
  if(!parts.length){const alt=[...doc.querySelectorAll('body img')].map(i=>i.getAttribute('alt')).filter(Boolean);return [alt.length?alt:['Illustrated section. Select Next to continue.']]}
  return parts
}
document.addEventListener('keydown',event=>{
  if(view!=='reader'||!pages.length||modal.open||event.target.tagName==='SELECT'||event.altKey||event.ctrlKey||event.metaKey)return
  if(event.key==='ArrowLeft')document.querySelector('[data-a=previous]')?.click()
  if(event.key==='ArrowRight')document.querySelector('[data-a=turn]')?.click()
})
function sectionName(n){
  return book.id?'Book':book.p[n].replaceAll('-',' ').replace(/^./,c=>c.toUpperCase())
}
function leaveReader(){
  requestNumber++;reading=false;book=null;pages=[]
  if(state)commit()
}
async function openBook(b,n,at){
  const ticket=++requestNumber
  reading=false;book=b;view='reader';pages=[]
  const lib=libraryState(),position=lib.places[b.s]
  chapter=n??position?.chapter??0
  app.innerHTML='<main class="reader"><div class="line">'+btn('library','&larr; Books','link')+'</div><h2>'+safe(b.t)+'</h2><p>Opening your book&hellip;</p></main>'
  window.scrollTo(0,0)
  try{
    const loaded=b.id?bundled(b):await online(b,chapter)
    if(ticket!==requestNumber)return
    pages=loaded;page=Math.min(at??position?.page??0,pages.length-1)
    lib.last=b.s
    displayPage()
  }catch{
    if(ticket===requestNumber)app.innerHTML='<main class="reader"><h2>'+safe(b.t)+'</h2><p>This section could not load. Check your connection or choose one of the eight bundled books.</p><div class="actions">'+btn('retry','Retry','blue')+(chapter+1<b.p.length?btn('skipSection','Next section','outline'):'')+btn('library','Back to books','outline')+'<a class="link" target="_blank" rel="noopener" href="https://standardebooks.org/ebooks/'+b.s.replaceAll('_','/')+'">Source edition &nearr;</a></div></main>'
  }
}
function displayPage(){
  const pos=record(book.s),lib=libraryState(),mark=chapter+':'+page
  const last=page===pages.length-1&&(book.id||chapter===book.p.length-1)
  Object.assign(pos,{page,chapter});commit()
  const select=book.id?pages.map((p,i)=>'<option value="'+i+'" '+(i===page?'selected':'')+'>Page '+(i+1)+'</option>'):book.p.map((_,i)=>'<option value="'+i+'" '+(i===chapter?'selected':'')+'>'+safe(sectionName(i))+'</option>')
  app.innerHTML=`<div class="reading ${lib.theme}"><main class="reader">
  <div class="line toolbar">${btn('library','&larr; Books','link')}${btn('timer',reading?'Pause timer':'Start timer','outline')}<span id="elapsed">${elapsed()}</span>${btn('type','Aa','square')}</div>
  <small>${safe(book.a)}</small><h2>${safe(book.t)}</h2>
  <div class="line tools"><select id="jump" aria-label="Jump to section">${select.join('')}</select>${btn('mark',pos.marks.includes(mark)?'Bookmarked':'Bookmark','link')}${btn('marks','Saved ('+pos.marks.length+')','link')}</div>
  <div class="prose" style="font-size:${lib.font}px">${pages[page].map(t=>'<p>'+safe(t)+'</p>').join('')}</div>
  <div class="line tools">${btn('previous','&larr; Back','outline',page||chapter?'':'disabled')}<small>${page+1} / ${pages.length}${book.id?'':' in section'}</small>${btn(last?'finish':'turn',last?'Finish book':'Next &rarr;','blue')}</div>
  <p class="source">${book.id?'Project Gutenberg #'+book.id+' &middot; '+btn('license','Edition and licence','link'):'Text by <a target="_blank" rel="noopener" href="https://standardebooks.org/ebooks/'+book.s.replaceAll('_','/')+'">Standard Ebooks</a> &middot; Section '+(chapter+1)+' of '+book.p.length}</p></main></div>`
  $('jump').onchange=e=>{if(book.id){page=+e.target.value;displayPage()}else openBook(book,+e.target.value,0)}
  window.scrollTo(0,0)
}
function elapsed(){
  const seconds=libraryState().seconds[today()]||0
  return Math.floor(seconds/60)+':'+pad(seconds%60)+' today'
}
function readingTick(){
  if(!state||view!=='reader'||!reading||document.hidden||modal.open||!$('elapsed'))return
  const lib=libraryState(),d=today()
  const seconds=lib.seconds[d]=(lib.seconds[d]||0)+1
  $('elapsed').textContent=elapsed()
  if(seconds%60===0){
    const h=readingHabit()
    if(h&&scheduled(h,d)){
      state.log[d]??={}
      state.log[d][h.id]=Math.min(h.goal,value(h,d)+1)
    }
    if(seconds===lib.goal*60)message('Reading goal reached!')
  }
  if(seconds%15===0)commit()
}
setInterval(readingTick,1000)
function readerActions(action,b){
  const lib=libraryState(),s=b.closest('[data-slug]')?.dataset.slug
  switch(action){
    case 'moreBooks':limit+=18;return showTitles()
    case 'saveBook':lib.saved=lib.saved.includes(s)?lib.saved.filter(v=>v!==s):[...lib.saved,s];commit();return showTitles()
    case 'openBook':return openBook(shelf.find(x=>x.s===s))
    case 'skipSection':return openBook(book,chapter+1,0)
    case 'retry':return openBook(book,chapter,0)
    case 'goal':
      popup('Reading goal','<form id="readForm"><label>Minutes per day<input name="minutes" type="number" min="1" max="720" required value="'+lib.goal+'"></label><label><input name="link" type="checkbox" '+(readingHabit()?'checked':'')+'> Count full minutes toward a reading habit</label><small>Creates a daily reading habit if needed. Your timer pauses when the page is hidden.</small><button class="blue">Save goal</button></form>')
      $('readForm').onsubmit=e=>{
        e.preventDefault()
        const f=new FormData(e.target)
        lib.goal=+f.get('minutes')
        lib.disabled=!f.has('link')
        if(f.has('link')){
          const h=readingHabit()||{...habit(1),goal:lib.goal}
          if(!state.habits.includes(h))state.habits.push(h)
          lib.linked=h.id
        }
        modal.close();update()
      }
      return
    case 'timer':reading=!reading;b.textContent=reading?'Pause timer':'Start timer';commit();return
    case 'turn':if(page+1<pages.length){page++;displayPage()}else openBook(book,chapter+1,0);return
    case 'previous':if(page){page--;displayPage()}else if(chapter)openBook(book,chapter-1,Infinity);return
    case 'finish':record(book.s).done=true;leaveReader();view='library';render();window.scrollTo(0,0);message('Book finished!');return
    case 'mark':{
      const pos=record(book.s),key=chapter+':'+page
      pos.marks=pos.marks.includes(key)?pos.marks.filter(k=>k!==key):[...pos.marks,key]
      b.textContent=pos.marks.includes(key)?'Bookmarked':'Bookmark'
      document.querySelector('[data-a=marks]').textContent='Saved ('+pos.marks.length+')';commit();return
    }
    case 'marks':popup('Bookmarks',record(book.s).marks.map(key=>{
      const [n,p]=key.split(':').map(Number)
      return btn('jumpMark',safe(sectionName(n))+' / Page '+(p+1),'outline','data-key="'+key+'"')
    }).join('')||'<p>Bookmark a page to find it here.</p>');return
    case 'jumpMark':modal.close();return openBook(book,...b.dataset.key.split(':').map(Number))
    case 'type':popup('Reading style','<div class="actions">'+[17,20,24,28].map(n=>btn('font',n+' px','outline','data-size="'+n+'"')).join('')+'</div><div class="actions">'+['Paper','Sepia','Night'].map(t=>btn('theme',t,'outline')).join('')+'</div>');return
    case 'font':lib.font=+b.dataset.size;modal.close();displayPage();return
    case 'theme':lib.theme=b.textContent;modal.close();displayPage();return
    case 'license':{
      const text=classics[book.id]
      popup('Edition and licence','<pre style="white-space:pre-wrap">'+safe(text.slice(0,text.indexOf('*** START'))+text.slice(text.lastIndexOf('*** END')) )+'</pre>')
    }
  }
}
