// Shared across the three profiles, independent of game saves.
const familyKey='grove.family.v1'
function readFamily(){
 try{return JSON.parse(localStorage.getItem(familyKey))}catch{return null}
}
let family=readFamily()
const stageLocked=(g,i)=>!!g&&!!family?.locks.includes(`${g}:${i}`)
const islandLocked=g=>districts[g].every((_,i)=>stageLocked(g,i))
function enforceFamily(){
 if(voyage&&(stageLocked(voyage.g,voyage.i)||voyage.vault&&stageLocked(6,'vault')))embark(0)
}
addEventListener('storage',e=>{
 if(e.key===familyKey||e.key===null){
  family=readFamily()
  enforceFamily()
  if($('parentForm')||$('lockList'))seaChart()
 }
})
function blockedStage(g,i){
 modal('🔒 关卡已锁定',`<p>${ports[g]} · ${districts[g][i]}</p><small>请家长在「关卡管理」中开放本站。</small>`,
 [['选择其他站点',()=>routePage(g)],['关卡管理',()=>parentGate(g)],['返回',closePanel]])
}
async function parentHash(pin,salt){
 const enc=new TextEncoder()
 const key=await crypto.subtle.importKey('raw',enc.encode(pin),'PBKDF2',false,['deriveBits'])
 const bits=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',iterations:600000,salt:enc.encode(salt)},key,256)
 return btoa(String.fromCharCode(...new Uint8Array(bits)))
}
function parentGate(g=voyage?.g||1,change=false,draft=null){
 const setup=!family||change,old=family
 const field=(id,label)=>`<label>${label}<input type="password" id="${id}" maxlength="64" autocomplete="${setup?'new':'current'}-password" required></label>`
 modal(setup?(change?'修改家长密码':'设置家长密码'):'家长验证',
 `<form id="parentForm"><small>管理六岛 72 站及星门秘境。本浏览器同一站点的所有角色共用。请牢记密码，无法在线找回。</small>
 ${field('parentPin',setup?'新密码（至少 6 位）':'家长密码')}${setup?field('parentAgain','确认密码'):''}
 <strong role="alert" id="pinError"></strong><button class="primary">${setup?'保存密码':'验证并管理'}</button></form>`,
 [['取消',seaChart]])
 const form=$('parentForm'),error=$('pinError'),submit=form.querySelector('button')
 form.onsubmit=async e=>{
  e.preventDefault()
  if(submit.disabled)return
  const pin=$('parentPin').value
  if(setup&&(pin.trim().length<6||pin!==$('parentAgain').value)){
   error.textContent='请填写至少 6 位密码，并确保两次输入一致。';return
  }
  submit.disabled=true
  try{
   const salt=setup?crypto.randomUUID():old.salt
   const hash=await parentHash(pin,salt)
   if(!form.isConnected||$('shade').hidden||old!==family)return
   if(!setup&&hash!==old.hash){error.textContent='密码错误，请重新输入。';$('parentPin').select();return}
   if(setup){
    const next={salt,hash,locks:old?.locks||[]}
    localStorage.setItem(familyKey,JSON.stringify(next))
    family=next
   }
   lockEditor(g,draft||new Set(family.locks))
  }catch{error.textContent='无法验证或保存，请使用 HTTPS 或本地文件，并允许浏览器存储。'}
  finally{submit.disabled=false}
 }
 $('parentPin').focus()
}
function lockEditor(g,draft){
 const keys=districts[g].map((_,i)=>`${g}:${i}`)
 if(g===6)keys.push('6:vault')
 const names=[...districts[g],'星门秘境']
 const redraw=()=>lockEditor(g,draft)
 function all(locked){for(const k of keys)locked?draft.add(k):draft.delete(k);redraw()}
 modal('关卡管理',`<small>点击切换开放或锁定。切换年级会保留选择，保存后生效。学习练习仍可使用。</small>
 <div id="lockGrades"></div><div id="lockList"></div><p id="lockNotice">已选锁定 ${draft.size} 项</p>`,
 [['锁定本年级',()=>all(true)],['开放本年级',()=>all(false)],['保存并退出',()=>{
   const next={...family,locks:[...draft]}
   try{localStorage.setItem(familyKey,JSON.stringify(next))}catch{$('lockNotice').textContent='保存失败，请检查浏览器存储。';return}
   family=next
   enforceFamily()
   seaChart()
  },true],['修改密码',()=>parentGate(g,true,draft)],['取消',seaChart]])
 function button(id,label,on,fn){
  const el=document.createElement('button')
  el.textContent=label;el.setAttribute('aria-pressed',on);el.onclick=fn;$(id).append(el)
 }
 for(let n=1;n<=6;n++)button('lockGrades',n+'年级',g===n,()=>lockEditor(n,draft))
 keys.forEach((k,i)=>button('lockList',(draft.has(k)?'🔒 ':'✓ ')+names[i],draft.has(k),()=>{
  draft.has(k)?draft.delete(k):draft.add(k);redraw()
 }))
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&($('lockList')||$('parentForm'))&&!$('shade').hidden)seaChart()
})
