'use strict'
// The local Node service and static browser edition have independent account stores.
const server=document.documentElement.hasAttribute('data-local-server')
const bytes=new TextEncoder(), decode=new TextDecoder()
const random=n=>crypto.getRandomValues(new Uint8Array(n))
const b64=buf=>btoa(Array.from(new Uint8Array(buf),n=>String.fromCharCode(n)).join(''))
const un64=text=>Uint8Array.from(atob(text),c=>c.charCodeAt(0))
const aes=raw=>crypto.subtle.importKey('raw',raw,'AES-GCM',false,['encrypt','decrypt'])
async function derive(secret,salt){
  const base=await crypto.subtle.importKey('raw',bytes.encode(secret),'PBKDF2',false,['deriveKey'])
  return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:un64(salt),iterations:600000},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
}
async function seal(value,key){
  const iv=random(12)
  return [b64(iv),b64(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,bytes.encode(value)))]
}
async function unlock([iv,body],key){
  try{return decode.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:un64(iv)},key,un64(body)))}
  catch{throw Error('Check your email, password or recovery code.')}
}
let vaultKey, account='', revision=0, queue=Promise.resolve()
const prefix='daymark.v1:'
async function request(action,info={}){
  const res=await fetch('api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,email:account,rev:revision,...info})})
  const obj=await res.json()
  if(!res.ok)throw Error(obj.error||'Cannot reach Daymark.')
  return obj
}
async function authenticate(action,info){
  if(server)return request(action,info)
  if(!crypto.subtle)throw Error('Open Daymark over HTTPS or localhost.')
  const {email,password,recovery}=info, id=prefix+email
  const original=localStorage.getItem(id)
  let record=JSON.parse(original), raw, code, data=info.data
  if(action==='signup'){
    if(record)throw Error('Account exists here. Log in instead.')
    raw=b64(random(32))
    record={rev:0}
  }else{
    if(!record)throw Error('No account on this browser for that email.')
    const recovering=action==='recover'
    raw=await unlock(recovering?record.backup:record.lock,await derive(recovering?recovery:password,record.salt))
    data=JSON.parse(await unlock(record.body,await aes(un64(raw))))
  }
  vaultKey=await aes(un64(raw))
  if(action!=='login'){
    code=b64(random(24))
    record.salt=b64(random(16))
    record.lock=await seal(raw,await derive(password,record.salt))
    record.backup=await seal(raw,await derive(code,record.salt))
    record.body=await seal(JSON.stringify(data),vaultKey)
    record.rev++
    if(localStorage.getItem(id)!==original)throw Error('Account changed in another tab.')
    localStorage.setItem(id,JSON.stringify(record))
  }
  return {email,data,rev:record.rev,code}
}
async function writeSnapshot(snapshot){
  if(server){revision=(await request('save',{data:snapshot})).rev;return}
  const body=await seal(JSON.stringify(snapshot),vaultKey)
  const record=JSON.parse(localStorage.getItem(prefix+account))
  if(record?.rev!==revision)throw Error('Account changed elsewhere. Reload to continue.')
  localStorage.setItem(prefix+account,JSON.stringify({...record,body,rev:revision+1}))
  revision++
}
function commit(){
  if(!account)return
  const snapshot=structuredClone(state)
  queue=queue.then(()=>writeSnapshot(snapshot)).catch(e=>message('Changes unsaved. '+e.message,true))
}
async function signOut(password){
  await queue
  if(server)await request(password?'delete':'logout',{password})
  else if(password){
    await authenticate('login',{email:account,password})
    localStorage.removeItem(prefix+account)
  }
  vaultKey=null;account='';revision=0
}
