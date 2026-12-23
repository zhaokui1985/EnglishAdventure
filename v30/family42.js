// The live store stays at english.family.v30. Snapshots belong to this installation.
const familyFormat42='english-family-aes-gcm-v1'
const familyOwner42=data=>data.users.find(u=>u.role==='dev')
async function familyHistory42(reason='',daily=false){
 const entry=reason?{time:Date.now(),reason,data:copy(db)}:null
 const vault=await new Promise((resolve,reject)=>{
  const req=indexedDB.open('english.family.recovery',1)
  req.onupgradeneeded=()=>req.result.createObjectStore('history')
  req.onsuccess=()=>resolve(req.result)
  req.onerror=()=>reject(req.error)
 })
 try{
  return await new Promise((resolve,reject)=>{
   const tx=vault.transaction('history',entry?'readwrite':'readonly')
   const table=tx.objectStore('history'),get=table.get('recent')
   let list=[]
   get.onsuccess=()=>{
    list=get.result||[]
    if(!entry||daily&&list.some(e=>e.reason===reason&&dateKey(e.time)===dateKey(entry.time)&&familyOwner42(e.data).id===familyOwner42(entry.data).id))return
    list=[entry,...list].slice(0,5)
    table.put(list,'recent')
   }
   tx.oncomplete=()=>resolve(list)
   tx.onabort=()=>reject(tx.error)
  })
 }finally{vault.close()}
}
function validateFamily42(data){
 safeTree(data)
 requireOk(data?.version===30&&nonneg(data.rev)&&Array.isArray(data.users)&&Array.isArray(data.log)&&data.edits&&
  Object.keys(defaults).every(k=>nonneg(data.rules?.[k]))&&Array.isArray(data.prices)&&data.prices.every(nonneg),'家庭配置损坏或版本不兼容')
 const ids=new Set(),names=new Set()
 for(const u of data.users){
  requireOk(typeof u.id==='string'&&/^[a-f0-9-]{36}$/i.test(u.id)&&!ids.has(u.id)&&validName(u.name)&&!names.has(u.name)&&
   Object.hasOwn(roles,u.role)&&/^[a-f0-9]{32}$/.test(u.pass?.salt)&&/^[a-zA-Z0-9+/]{43}=$/.test(u.pass?.hash),'账号资料不完整')
  ids.add(u.id);names.add(u.name)
  if(u.role==='student'){
   validateGame(u.game);validateStudy(u.study)
   requireOk(data.users.some(p=>p.role==='parent'&&p.id===u.owner)&&u.policy?.terms?.length&&u.policy.terms.every(t=>terms.includes(t))&&
    Array.isArray(u.policy.locks)&&['history','tasks','prizes','requests'].every(k=>Array.isArray(u[k]))&&u.days&&nonneg(u.xp)&&nonneg(u.family),'学生资料不完整')
  }
 }
 requireOk(data.users.filter(u=>u.role==='dev').length===1&&!familyOwner42(data).disabled,'缺少有效开发者账号')
 data.prices=clients.catalog.map((x,i)=>data.prices[i]??x[2])
}
async function verifyOwner42(data,pw){
 const owner=familyOwner42(data)
 requireOk((await password(pw,owner.pass.salt)).hash===owner.pass.hash,'开发者密码不正确')
}
const encode42=new TextEncoder()
async function fileKey42(pw,salt){
 const key=await crypto.subtle.importKey('raw',encode42.encode(pw),'PBKDF2',false,['deriveKey'])
 return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:600000},key,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
}
function base6442(bytes){
 let s=''
 for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192))
 return btoa(s)
}
async function seal42(pw){
 const data=copy(db),time=Date.now()
 validateFamily42(data)
 const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12))
 const key=await fileKey42(pw,salt)
 const raw=encode42.encode(JSON.stringify({data,time}))
 const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,raw)
 const file=new File([JSON.stringify({format:familyFormat42,salt:base6442(salt),iv:base6442(iv),cipher:base6442(new Uint8Array(cipher))})],
  `英语冒险-完整家庭-${dateKey(time)}-${time}.json`,{type:'application/json'})
 requireOk(file.size<=24000000,'备份超过可导入的文件大小')
 return file
}
async function unseal42(file,pw){
 requireOk(file?.size>0&&file.size<=24000000,'请选择小于 24 MB 的家庭备份文件')
 let packet
 try{packet=JSON.parse(await file.text())}catch{throw Error('无法读取备份文件')}
 requireOk(packet?.format===familyFormat42,'请选择完整家庭加密备份。单个学生文件请在账户与备份中导入。')
 try{
  const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))
  const salt=bytes(packet.salt),iv=bytes(packet.iv)
  requireOk(salt.length===16&&iv.length===12)
  const key=await fileKey42(pw,salt)
  const raw=await crypto.subtle.decrypt({name:'AES-GCM',iv},key,bytes(packet.cipher))
  return JSON.parse(new TextDecoder().decode(raw))
 }catch{throw Error('备份密码错误或文件损坏，未修改本机档案。')}
}
function reminder42(){
 if(db.confirmed42&&Date.now()-db.confirmed42<7*86400000)return ''
 return card('请保存一份家庭备份','删除主屏幕图标可能丢失本机数据。请将加密备份存入 iCloud 云盘。'+button('去备份',()=>navigate('账户与备份')))
}
const admin42=()=>pass('owner42','本机开发者密码（授权管理整个家庭）')
function familyCard42(){
 return card('完整家庭备份',`<p>包含所有账户及密码验证信息、学生角色、任务、学习记录和家庭配置。不含旧快照和离线资源。备份密码请另行保管，遗忘后无法解密。</p>
 <p>${db.confirmed42?'上次确认保存：'+stamp(db.confirmed42):'尚未确认外部备份'} · 每 7 天提醒</p>`+
 form(admin42()+fields(pass('secret42','新备份密码（至少 10 位）',10)+pass('again42','再次输入备份密码',10)),'生成加密备份',async f=>{
  requireOk(f.secret42===f.again42&&f.secret42.trim().length>=10,'请输入一致的备份密码，至少 10 位')
  await verifyOwner42(db,f.owner42)
  const file=await seal42(f.secret42)
  const share=navigator.canShare?.({files:[file]})
  setPage(card('保存到设备外',`<p>在 iPad 上点分享，选择「存储到文件 → iCloud 云盘」。也可以下载后在「文件」中移动。请核对文件后再确认。</p><small>${file.name}</small>`+
   row((share?button('分享 / 存储到文件',async()=>{
    try{await navigator.share({files:[file]})}catch(e){if(e.name!=='AbortError')toast('分享不可用，请下载文件')}
   },'on'):'')+button('下载加密文件',()=>{
    const a=document.createElement('a')
    a.href=URL.createObjectURL(file);a.download=file.name;a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),60000)
   }))+button('已确认文件保存成功',()=>{db.confirmed42=Date.now();rerender('已确认家庭备份')})+button('返回',render)))
 },'export42'))+restoreCard42()
}
function restoreCard42(){
 return card('恢复完整家庭',`<p>${db?'恢复将替换整个家庭，先保存本机快照。':'换设备或重新安装？先恢复备份，无需重新创建账户。'} 仅导入自己保存的文件。恢复后使用原账号密码登录。</p>`+
 form((db?admin42():'')+field('选择完整家庭备份','file42','','file','accept=".json,application/json" required')+pass('unlock42','备份密码',10),
 '解密并预览',async f=>{
  if(db)await verifyOwner42(db,f.owner42)
  await restore42(await unseal42(f.file42,f.unlock42))
 },'import42')+button('检查本机家庭快照',localList42))
}
async function localList42(){
 const list=await familyHistory42()
 setPage(card('本机家庭快照',`<p>本安装最多保留五份。移除图标或清除数据后可能无法找回。</p>`+
  (list.length?form(select('选择时间','index42',list.map((e,i)=>[i,stamp(e.time)+' · '+e.reason]))+
   (db?admin42():'')+pass('old42','快照当时的开发者密码'),'验证并预览',async f=>{
    if(db)await verifyOwner42(db,f.owner42)
    const entry=list[+f.index42]
    await verifyOwner42(entry.data,f.old42)
    await restore42(entry)
   }):'未找到家庭快照，请从 iCloud 云盘选择加密文件。')+button('返回',render)))
}
async function restore42(entry){
 const {data,time}=entry
 validateFamily42(data)
 const preview=`备份时间：${stamp(time)}\n${data.users.length} 个账户，${data.users.filter(u=>u.role==='student').length} 位学生。`
 if(!confirm(preview+(db?'\n将覆盖当前家庭的所有账户、角色和设置。确认替换？':'\n确认恢复并使用原账号登录？')))return
 if(db){
  try{await familyHistory42('完整恢复前')}catch{throw Error('无法保存恢复前快照，已取消覆盖')}
 }
 const live=JSON.parse(localStorage.getItem(store)||'null')
 requireOk(db?live?.rev===db.rev&&!session:live===null,'本机档案已变化，请重新打开后重试')
 data.rev=(db?.rev||0)+1
 delete data.confirmed42
 try{localStorage.setItem(store,JSON.stringify(data))}catch{throw Error('本机空间不足，原档案未改动')}
 location.reload()
}
