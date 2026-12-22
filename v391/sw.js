// One content store per installation URL. Change the active manifest only after
// staging a complete manual update. Responses keep their original MIME type.
const scope=self.registration.scope
const url=name=>new URL(name,scope).href
const db=caches.open('adventure-local:'+scope)
const pointer=url('.local/current')
const key=f=>url(f.name)+'?local='+f.hash
let current,job
const inflight=new Map()
async function active(){
 if(!current)current=await (await (await db).match(pointer))?.json()
 return current
}
async function publish(meta){
 await (await db).put(pointer,new Response(JSON.stringify(meta)))
 current=meta
}
async function online(){
 const res=await fetch(url('offline.json'),{cache:'no-store'})
 if(!res.ok)throw Error('无法获取版本清单')
 const m=await res.json()
 if(!/^V[\d.]+$/.test(m.version)||!m.files.some(f=>f.name==='index.html')||
    !m.files.every(f=>/^[\w\u4e00-\u9fff.-]+\.(html|webmanifest|png|wav|pdf)$/.test(f.name)&&/^[a-f0-9]{64}$/.test(f.hash)&&f.size>0))throw Error('资源清单有误')
 return m
}
async function verified(res,f){
 if(!res||res.status!==200)return false
 const data=await res.clone().arrayBuffer()
 if(data.byteLength!==f.size)return false
 const bytes=new Uint8Array(await crypto.subtle.digest('SHA-256',data))
 return Array.from(bytes,x=>x.toString(16).padStart(2,'0')).join('')===f.hash
}
async function getFile(f,legacy=[],repair=false){
 const store=await db,k=key(f)
 const hit=await store.match(k)
 if(hit&&(!repair||await verified(hit,f)))return hit
 if(!inflight.has(k)){
  const work=(async()=>{
   for(const name of legacy){
    const old=await (await caches.open(name)).match(url(f.name))
    if(await verified(old,f)){await store.put(k,old);return}
   }
   // Reuse the browser's initial navigation response where possible.
   let res
   if(f.name==='index.html'&&!current){
    const pages=await self.clients.matchAll({includeUncontrolled:true,type:'window'})
    const entry=pages.find(c=>[scope,url(f.name)].includes(c.url.split(/[?#]/)[0]))
    res=await fetch(entry?.url||url(f.name),{cache:'force-cache'}).catch(()=>null)
   }
   if(!await verified(res,f)){
    res=await fetch(url(f.name),{cache:'no-store'})
    if(!await verified(res,f))throw Error('文件不完整：'+f.name)
   }
   await store.put(k,res)
  })()
  inflight.set(k,work.finally(()=>inflight.delete(k)))
 }
 await inflight.get(k)
 return store.match(k)
}
self.addEventListener('install',e=>e.waitUntil((async()=>{
 if(!await active()){
  const m=await online()
  await getFile(m.files.find(f=>f.name==='index.html'))
  await publish(m)
 }
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
async function status(meta,phase,extra={}){
 const keys=new Set((await (await db).keys()).map(r=>r.url))
 const files=meta.files.map(f=>({name:f.name,size:f.size,ready:keys.has(key(f))}))
 return {phase,version:meta.version,files,...extra}
}
async function send(meta,phase,extra){
 const info=await status(meta,phase,extra)
 for(const c of await self.clients.matchAll())c.postMessage(info)
}
async function sync(action,version){
 const old=await active()
 const m=action==='update'?await online():old
 if(action==='update'&&version!==m.version)throw Error('版本已变化，请重新检查')
 const names=await caches.keys()
 const legacy=names.filter(n=>/^family30-[0-9a-f]{12}$/.test(n)).reverse()
 const store=await db
 const have=new Set((await store.keys()).map(r=>r.url))
 const failed=[]
 const list=m.files.filter(f=>action==='repair'||!have.has(key(f)))
 // Keep peak memory low on iPad. Cache the game and audio before textbooks.
 list.sort((a,b)=>Number(a.name.endsWith('.pdf'))-Number(b.name.endsWith('.pdf')))
 for(const f of list){
  await send(m,'working',{name:f.name,action})
  try{await getFile(f,legacy,action==='repair')}
  catch(err){failed.push(f.name)}
 }
 if(failed.length){
  await send(old,'failed',{failed})
  return
 }
 if(action==='update')await publish(m)
 if(action==='update'||legacy.length||action==='repair'){
  const keep=new Set([pointer,...m.files.map(key)])
  for(const r of await store.keys())if(!keep.has(r.url))await store.delete(r)
  for(const n of legacy){
   const cache=await caches.open(n)
   if(await cache.match(url('index.html'))&&(await cache.keys()).every(r=>r.url.startsWith(scope)))await caches.delete(n)
  }
 }
 await send(m,action==='update'?'updated':'ready')
}
self.addEventListener('message',e=>{
 const {action,version}=e.data||{}
 if(!['check','update','repair','sync'].includes(action))return
 e.waitUntil((async()=>{
  try{
   if(job){await job;return}
   if(action==='check'){
    const next=await online(),old=await active()
    const available=next.files.some(f=>!old.files.some(x=>key(x)===key(f)))||old.version!==next.version
    e.source.postMessage(await status(old,'checked',{next:available?next.version:null}))
    return
   }
   job=sync(action,version).finally(()=>{job=null})
   await job
  }catch(err){e.source.postMessage({phase:'error'})}
 })())
})
async function serve(req){
 const path=new URL(req.url)
 const meta=await active()
 if(!meta)return fetch(req)
 const f=meta.files.find(x=>url(x.name)===path.origin+path.pathname||(path.pathname===new URL(scope).pathname&&x.name==='index.html'))
 if(!f)return fetch(req)
 const res=await getFile(f)
 const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.get('range')||'')
 if(!range)return res
 const start=Number(range[1]),end=Math.min(f.size-1,range[2]?Number(range[2]):f.size-1)
 if(start>end)return new Response(null,{status:416,headers:{'Content-Range':`bytes */${f.size}`}})
 const body=(await res.blob()).slice(start,end+1)
 return new Response(body,{status:206,headers:{'Content-Type':res.headers.get('content-type')||'application/octet-stream',
  'Accept-Ranges':'bytes','Content-Length':String(body.size),'Content-Range':`bytes ${start}-${end}/${f.size}`}})
}
self.addEventListener('fetch',e=>{
 if(e.request.method==='GET'&&e.request.url.startsWith(scope))e.respondWith(serve(e.request))
})
