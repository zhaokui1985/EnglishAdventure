const $=id=>document.getElementById(id), app=$('app'), store='english.family.v30'
const copy=x=>JSON.parse(JSON.stringify(x)), uid=()=>crypto.randomUUID()
const terms=['五上','五下','六上','六下'], roles={student:'学生',parent:'家长',dev:'开发者'}
const dateKey=(t=Date.now())=>{const a=new Date(t);return [a.getFullYear(),String(a.getMonth()+1).padStart(2,'0'),String(a.getDate()).padStart(2,'0')].join('-')}
const hhmm=()=>new Date().toTimeString().slice(0,5)
const esc=v=>String(v??'').replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]))
const stamp=t=>new Date(t).toLocaleString('zh-CN',{hour12:false})
const defaults={score:25,daily:1500,hp:100,hurt:100,power:100,skill:100,cooldown:100,gold:100,loot:100,xp:100,radius:240}
const limits=()=>({timed:true,base:10,max:45,weekend:60,from:'07:00',to:'21:00',need:0,gate:false,bonus:5,review:5,spend:1500,nova:20,hints:true,terms:[...terms],locks:[]})
const titles=[[1,'英语学徒','成长档案'],[5,'单词小达人','冒险称号、晨读冠'],[10,'英语勇士','金色光环、词锋职业武器'],[20,'语法大师','独角兽跟随伙伴'],[30,'英语骑士','经典地图 · 羽翼'],[50,'英语王者','学者战衣、紫色光环、生命 +3'],[100,'创世学者','神话六件套、生命加成升至 +5']]
let db=JSON.parse(localStorage.getItem(store)||'null'),me=null,selected='',tab='',handlers=[],session=null,toastId
const user=id=>db.users.find(u=>u.id===id)
const canManage=s=>!!me&&s?.role==='student'&&(me.role==='dev'||me.role==='parent'&&s.owner===me.id)
const children=()=>db.users.filter(canManage)
const current=()=>me.role==='student'?me:children().find(s=>s.id===selected)||children()[0]
const isDev=()=>me?.role==='dev'
function requireOk(value,msg='无权操作'){if(!value)throw Error(msg)}
function toast(msg){clearTimeout(toastId);$('notice').textContent=msg;$('notice').hidden=false;toastId=setTimeout(()=>$('notice').hidden=true,3400)}
function persist(event='',target=''){
 const old=JSON.parse(localStorage.getItem(store)||'null')
 if((old?.rev||0)!==db.rev){location.reload();throw Error('其他窗口修改过档案，正在重新载入')}
 if(event){
  db.log.unshift({time:Date.now(),by:me?.name||'首次设置',event,target})
  db.log.length=Math.min(400,db.log.length)
 }
 db.rev++
 try{localStorage.setItem(store,JSON.stringify(db))}
 catch(e){alert('本机存储不足，本次变更没有保存。请腾出空间并重新登录。');location.reload();throw e}
}
addEventListener('storage',e=>{if(e.key===store||e.key===null)location.reload()})
const randomSalt=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join('')
async function password(text,salt=randomSalt()){
 const enc=new TextEncoder()
 const key=await crypto.subtle.importKey('raw',enc.encode(text),'PBKDF2',false,['deriveBits'])
 const bits=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:enc.encode(salt),iterations:600000},key,256)
 return {salt,hash:btoa(String.fromCharCode(...new Uint8Array(bits)))}
}
function validName(name){return /^[\p{L}\p{N}_-]{1,20}$/u.test(name)}
function makeStudent(){
 return {study:{g:'五下',goal:10,points:0,days:{},log:{},v:{},codes:[]},game:{},policy:limits(),days:{},tasks:[],prizes:[],requests:[],family:0,history:[],xp:0}
}
async function account(role,name,pw,owner=''){
 requireOk(validName(name)&&!db?.users.some(u=>u.name===name),'名称重复或格式错误，请用 1～20 个汉字、字母、数字、短横线或下划线')
 const min=role==='student'?4:8
 requireOk(pw.trim().length>=min,`密码至少 ${min} 位`)
 return {role,name,owner,id:uid(),pass:await password(pw),...(role==='student'?makeStudent():{})}
}
function bind(fn){handlers.push(fn);return handlers.length-1}
const button=(text,fn,cls='')=>`<button type="button" class="${cls}" data-action="${bind(fn)}">${esc(text)}</button>`
const field=(label,name,value='',type='text',attr='')=>`<label>${esc(label)}<input name="${name}" type="${type}" value="${esc(value)}" ${attr}></label>`
const num=(label,name,value,min=0,max=99999)=>field(label,name,value,'number',`required min="${min}" max="${max}"`)
const pass=(name='pw',label='密码',min=8)=>field(label,name,'','password',`required minlength="${min}" maxlength="96" autocomplete="new-password"`)
const box=(label,name,yes)=>`<label><input name="${name}" type="checkbox" ${yes?'checked':''}> ${esc(label)}</label>`
const select=(label,name,items,value)=>`<label>${label}<select name="${name}">${items.map(a=>{const [v,t]=Array.isArray(a)?a:[a,a];return `<option value="${esc(v)}" ${v==value?'selected':''}>${esc(t)}</option>`}).join('')}</select></label>`
const form=(body,label,fn,id='')=>`<form id="${id}" data-submit="${bind(fn)}">${body}<button class="on">${esc(label)}</button></form>`
const row=body=>`<div class="row">${body}</div>`, grid=body=>`<div class="grid">${body}</div>`
const fields=body=>`<div class="fields">${body}</div>`
const card=(name,body)=>`<section><h2>${esc(name)}</h2>${body}</section>`
const line=body=>`<div class="line">${body}</div>`
const detail=(name,body)=>`<details><summary>${esc(name)}</summary>${body}</details>`
const numbers=(data,keys)=>Object.fromEntries(keys.map(k=>[k,Number(data[k])]))
let busy=false
async function perform(fn,...args){
 if(busy||!fn)return
 busy=true
 try{await fn(...args)}catch(e){console.error(e);toast(e.message)}finally{busy=false}
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-action]')
 if(b)perform(handlers[b.dataset.action],b)
})
document.addEventListener('submit',e=>{
 e.preventDefault()
 const f=e.target
 perform(handlers[f.dataset.submit],Object.fromEntries(new FormData(f)),f)
})
function setPage(body){app.innerHTML=body;scrollTo(0,0)}
function rerender(event,s,msg=event){persist(event,s?.id);render();toast(msg)}
function setup(){
 const names=[['dev','开发者'],['parent','家长'],['student','学生']]
 setPage(`<section class="hero"><small>ENGLISH ADVENTURE　 /　V30</small><h1>建立你的家庭学习空间</h1>请由成年人完成首次设置。密码仅在本机验证，开发者可以为其他账户重置密码，请妥善保管。</section>`+
  restoreCard42()+form(grid(names.map(([key,label])=>card(label,field('登录名',key,label,'text','required maxlength="20"')+pass(key+'pw',key==='student'?'学生密码（至少 4 位）':'管理密码（至少 8 位）',key==='student'?4:8))).join(''))+
 '<p class="dim">三种密码请分别设置。每个浏览器、设备和本地文件路径的档案可能不同。请定期导出备份。</p>','创建家庭并登录家长端',async f=>{
  requireOk(new Set(names.map(([k])=>f[k])).size===3&&new Set(names.map(([k])=>f[k+'pw'])).size===3,'名称与密码均需分别设置')
  if((await familyHistory42().catch(()=>[])).length&&!confirm('本机还有完整家庭快照。建议先选择恢复。仍要创建新家庭吗？'))return
  const dev=await account('dev',f.dev,f.devpw),parent=await account('parent',f.parent,f.parentpw)
  const child=await account('student',f.student,f.studentpw,parent.id)
  db={rev:0,version:30,users:[dev,parent,child],rules:{...defaults},prices:clients.catalog.map(c=>c[2]),edits:{},log:[]}
  persist('创建家庭');login(parent)
 },'setup'))
}
function login(u){
  me=u;selected='';tab='首页';render()
  familyHistory42('每日登录',true).catch(()=>toast('家庭快照不可用，请导出加密文件。'))
 for(const s of u.role==='student'?[u]:children())autoCheckpoint(s)
}
function loginForm(){
 setPage(`<div class="login"><section class="hero"><small>ENGLISH ADVENTURE　 /　V30</small><h1>英语创世大陆</h1>今日任务、训练营与冒险，使用同一个账户。训练营不限时长，随时可以进入。</section>`+card('登录家庭空间',
 form(field('账户名称','name','','text','required autocomplete="username"')+field('密码','pw','','password','required autocomplete="current-password"'),'登录',async f=>{
  const u=db.users.find(u=>u.name===f.name.trim())
  requireOk(u&&!u.disabled&&(await password(f.pw,u.pass.salt)).hash===u.pass.hash,'账户、密码不正确或已停用')
  login(u)
 },'login')+'<p class="dim">学生忘记密码请联系家长；家长请联系开发者。没有通用密码。</p>')+'</div>')
}
function navigate(t){tab=t;render()}
function render(){
 handlers=[]
 $('top').innerHTML=`<b class="space">🌱 英语创世大陆　<small>V30 家庭版</small></b>`+(me?`<span class="tag">${roles[me.role]} · ${esc(me.name)}</span>`+button('改密码',()=>navigate('密码'))+button('退出登录',()=>{me=null;render()}):'')
 if(!crypto.subtle||!crypto.randomUUID)return setPage(card('需要安全环境','请用新版 Edge 或 Chrome 打开本地文件，或使用 HTTPS。'))
 if(!db)return setup()
 if(!me)return loginForm()
 const s=current(),student=me.role==='student'
 const pages=student?['首页','家庭奖励','学习成长']:['首页','任务','时间与权限','学习报告','家庭奖励','账户与备份',...(isDev()?['游戏配置','题库','操作日志']:[])]
 const nav=`<nav>${pages.map(t=>button(t,()=>navigate(t),tab===t?'on':'')).join('')}</nav>`
 const picker=!student&&children().length?row('<b>当前学生</b>'+children().map(c=>button(c.name+(c.disabled?' · 停用':''),()=>{selected=c.id;render()},s===c?'gold':'')).join(''))+'<br>':''
 let body
 if(tab==='密码')body=card('修改密码',form(pass('old','当前密码',4)+pass('pw','新密码',student?4:8)+pass('confirm','确认新密码',student?4:8),'保存密码',async f=>{
  requireOk((await password(f.old,me.pass.salt)).hash===me.pass.hash&&f.pw===f.confirm&&f.pw.trim().length>=(student?4:8),'请检查当前密码和两次新密码')
  me.pass=await password(f.pw);tab='首页';rerender('密码已修改',me)
 }))
 else if(student)body=tab==='家庭奖励'?familyPage(s):tab==='学习成长'?growthPage(s):studentHome(s)
 else if(isDev()&&tab==='游戏配置')body=configPage(s)
 else if(isDev()&&tab==='题库')body=bankPage()
 else if(isDev()&&tab==='操作日志')body=card('最近 400 条管理记录',db.log.map(l=>line(`${stamp(l.time)} · ${esc(l.by)} → ${esc(user(l.target)?.name||'系统')} · ${esc(l.event)}`)).join(''))
 else if(tab==='账户与备份'||!s)body=accounts(s)
 else body=({'首页':parentHome,'任务':tasksPage,'时间与权限':policyPage,'学习报告':reportPage,'家庭奖励':familyPage})[tab](s)
 setPage(nav+picker+body)
}
function bank(){
 const rows=new Map(clients.bank.map(x=>[x.id,x]))
 for(const [id,x] of Object.entries(db.edits))rows.set(id,x)
 return [...rows.values()]
}
const enabled=()=>bank().filter(x=>!x.disabled)
function today(s){
 return s.days[dateKey()]??={play:0,learn:0,spent:0,bonus:0,nova:0,correct:[],review:[],adventure:0}
}
function period(t){
 const d=new Date()
 if(t.repeat==='week'){d.setDate(d.getDate()-(d.getDay()+6)%7);return dateKey(d)}
 return t.repeat==='day'?dateKey():'once'
}
const taskStatus=t=>t.records[period(t)]||{solved:[],tried:[],done:false}
const activeTask=t=>!t.paused&&(!t.deadline||new Date(t.deadline).getTime()>=Date.now())
const rate=(n,d)=>d?Math.round(100*n/d):0
const level=s=>Math.min(100,1+Math.floor(s.xp/5))
const title=s=>titles.filter(([n])=>n<=level(s)).at(-1)[1]
function allowance(s){
 const d=today(s),p=s.policy,k=d.correct.length
 return Math.min([0,6].includes(new Date().getDay())?p.weekend:p.max,p.base+(k>=5?p.bonus:0)+(k>=10?p.bonus:0)+(d.review.length?p.review:0)+d.bonus)
}
const remaining=s=>Math.max(0,Math.ceil(allowance(s)*60-today(s).play))
const duration=n=>`${Math.floor(n/60)}分${Math.floor(n%60)}秒`
function blockReason(s){
 const p=s.policy,t=hhmm()
 if(t<p.from||t>=p.to)return `冒险开放时间 ${p.from}–${p.to}`
 if(today(s).correct.length<p.need)return `还需独立答对 ${p.need-today(s).correct.length} 道不同的题`
 if(p.gate&&s.tasks.some(t=>activeTask(t)&&!taskStatus(t).done))return '请先完成家长任务'
 if(p.timed&&!remaining(s))return '今日冒险时间已用完'
 return ''
}
function grant(s,g){
 for(const k of ['gold','gems','novaTickets','dust'])if(g[k])s.game[k]=(s.game[k]||0)+g[k]
 s.family+=g.family||0
 today(s).bonus+=g.minutes||0
}
const prizeInfo=g=>[['gold','金币'],['gems','宝石'],['novaTickets','天罚券'],['minutes','分钟'],['family','家庭积分']].filter(([k])=>g[k]).map(([k,t])=>`${t} +${g[k]}`).join(' · ')||'完成印章'
function progress(s,x,e){
 const d=today(s),fresh=e.first&&!d.correct.includes(e.id)
 if(fresh){
   d.correct.push(e.id);s.xp++
   const id=s.game.studio?.wear?.pal
   if(id!=null&&clients.catalog[id]?.[4]==='pal'){
    const pets=s.game.pets41??={}
    pets[id]=(pets[id]||0)+1
   }
 }
 if(e.first&&e.reviewing&&!d.review.includes(e.id))d.review.push(e.id)
 const result={...e,at:Date.now(),term:x.g,topic:x.t,answer:x.a,question:x.q}
 s.history.unshift(result);if(s.history.length>1000)s.history.pop()
 for(const t of s.tasks){
  if(!activeTask(t)||t.term!==x.g||t.topic&&t.topic!==x.t)continue
  const r=t.records[period(t)]??={solved:[],tried:[],done:false}
  if(r.done)continue
  if(!r.tried.includes(e.id))r.tried.push(e.id)
  if(e.first&&!r.solved.includes(e.id))r.solved.push(e.id)
  if(r.solved.length>=t.count&&100*r.solved.length>=t.accuracy*r.tried.length){
   r.done=true;r.at=Date.now();grant(s,t.reward)
   toast(`完成「${t.name}」！${prizeInfo(t.reward)}`)
  }
 }
}
function taskList(s,manager=false){
 const list=s.tasks.filter(t=>manager||activeTask(t))
 return list.map(t=>{
  const r=taskStatus(t),info=activeTask(t)?r.done?'已完成':'进行中':t.paused?'已暂停':'已截止'
  const control=manager?button(t.paused?'恢复':'暂停',()=>{t.paused=!t.paused;rerender(`任务${t.paused?'暂停':'恢复'}：${t.name}`,s)}):
   r.done?'':button('开始任务',()=>launch('study',s,t),'on')
  return line(row(`<b class="space">${esc(t.name)}</b><span class="tag">${info}</span>${control}`)+
   `<small>${t.term} · ${esc(t.topic||'混合训练')} · ${{once:'一次',day:'每日',week:'每周'}[t.repeat]}${t.deadline?' · 截止 '+esc(t.deadline.replace('T',' ')):''}</small>
   <progress max="${t.count}" value="${Math.min(t.count,r.solved.length)}"></progress>
   独立掌握 ${r.solved.length}/${t.count} · 掌握率 ${rate(r.solved.length,r.tried.length)}% / 目标 ${t.accuracy}%<br><small>🎁 ${prizeInfo(t.reward)}</small>`)
 }).join('')||'<p class="dim">暂无任务。可以自由选择专项练习。</p>'
}
function studentHome(s){
 const d=today(s),p=s.policy,reason=blockReason(s)
 return `<section class="hero"><small>今日成长　/　${dateKey()}</small><h1>${esc(s.name)}，今天想挑战什么？</h1>
 ${s.message?`<p>💌 家长留言：${esc(s.message)}</p>`:''}
 <p>Lv.${level(s)} ${title(s)}　·　独立答对 <strong>${d.correct.length}</strong> 道　·　待复习 ${Object.values(s.study.log).filter(l=>l.wrong).length} 道</p>
 ${row(button('📚 进入训练营',()=>launch('study',s),'gold')+button('⚔ 进入冒险',()=>launch('game',s))+button('⭐ 学习商城',()=>launch('shop',s)))}</section>`+
 grid(card('🎮 冒险时间',`<div class="meter">${p.timed?duration(remaining(s)):'不限制时长'}</div>${reason?`<p class="warn">${reason}</p>`:''}
 <small>${p.from}–${p.to} 开放。${p.timed?`答对 5、10 道不同题各加 ${p.bonus} 分钟，独立订正错题加 ${p.review} 分钟。总时长受每日上限限制。`:''}</small>`)+
 card('🎒 我的奖励',`<div class="meter">⭐ ${s.study.points} 学习积分</div>金币 ${s.game.gold||0}　宝石 ${s.game.gems||0}　天罚券 ${s.game.novaTickets||0}<br>家庭积分 ${s.family}　${button('去兑换',()=>navigate('家庭奖励'))}`))+
 card('今天的任务',taskList(s))+growthPage(s)
}
function growthPage(s){
 return card('学习成长 · '+title(s),`累计独立掌握 ${s.xp} 题次，按每日不同题计数。每 5 题升一级。保存造型后进入冒险即发放已解锁装备，每档一次。<progress max="5" value="${level(s)===100?5:s.xp%5}"></progress>`+
 titles.map(([n,name,prize])=>line(`Lv.${n}　${level(s)>=n?'✅':'🔒'} ${name}　<small>${prize}</small>`)).join(''))
}
const rewardKeys=['gold','gems','novaTickets','minutes','family']
function rewardFields(){
 return fields(['金币','宝石','天罚券','冒险分钟','家庭积分'].map((label,i)=>num(label,rewardKeys[i],[30,1,0,5,5][i],0,[10000,1000,30,180,1000][i])).join(''))
}
function parentHome(s){
 const d=today(s),p=s.policy
  return reminder42()+`<section class="hero"><small>家庭学习看板　/　${dateKey()}</small><h1>${esc(s.name)} · ${title(s)}</h1>
  <p>独立答对 ${d.correct.length} 道　·　学习 ${duration(d.learn)}　·　冒险 ${duration(d.play)}　·　${p.timed?'剩余 '+duration(remaining(s)):'不限时'}</p>
  ${row(button('布置任务',()=>navigate('任务'),'gold')+button('查看学习报告',()=>navigate('学习报告'))+button('管理时间',()=>navigate('时间与权限')))}</section>`+
  grid(card('任务进度',taskList(s,true))+card('发放鼓励奖励',form(rewardFields()+field('鼓励的话','note','今天也在认真进步！','text','maxlength=60'),'确认发放',f=>{
   requireOk(canManage(s))
   const g=numbers(f,rewardKeys)
   requireOk(Object.values(g).some(Boolean),'请至少选择一种奖励')
   grant(s,g);s.message=`${f.note}　${prizeInfo(g)}`
   rerender('发放 '+prizeInfo(g),s)
  })))+card('待处理的家庭奖励',requests(s,true))+
  card('账户概况',`学习积分 ${s.study.points}　家庭积分 ${s.family}　金币 ${s.game.gold||0}　宝石 ${s.game.gems||0}　天罚券 ${s.game.novaTickets||0}`+
    row(button('预览训练营',()=>launch('study',s))+button('预览冒险',()=>launch('game',s))+'<small>预览使用临时副本，不写入学生档案。</small>'))
}
function tasksPage(s){
 const subjects=term=>[...new Set(enabled().filter(x=>x.g===term).map(x=>x.t))]
 const scope=s.policy.terms.flatMap(g=>[[g,g+' · 混合训练'],...subjects(g).map(t=>[g+'|'+t,g+' · '+t])])
 return card('布置任务',form(fields(field('任务名称','name','每日英语挑战','text','required maxlength=36')+select('学期与专项','scope',scope)+select('周期','repeat',[['day','每日'],['week','每周一重置'],['once','一次性']])+num('独立答对不同题数','count',5,1,200)+num('目标掌握率 %','accuracy',80,0,100)+field('截止时间（可选）','deadline','','datetime-local'))+
  '<p class="dim">掌握率 = 任务期内独立答对的不同题数 ÷ 练过的不同题数。错题可以重练。完成后自动发奖，每个周期仅发一次。</p>'+rewardFields(),'发布任务',f=>{
   requireOk(canManage(s))
   const [term,topic='']=f.scope.split('|')
   const n=enabled().filter(x=>x.g===term&&(!topic||x.t===topic)).length
   requireOk(+f.count<=n,`本范围只有 ${n} 题，请减少目标`)
   requireOk(!f.deadline||new Date(f.deadline)>new Date(),'截止时间应晚于现在')
   s.tasks.unshift({id:uid(),name:f.name,term,topic,repeat:f.repeat,deadline:f.deadline,count:+f.count,accuracy:+f.accuracy,reward:numbers(f,rewardKeys),records:{}})
   rerender('发布任务：'+f.name,s)
  },'task'))+card('全部任务',taskList(s,true))
}
function policyPage(s){
 const p=s.policy
 const timing=[[0,'始终提示（出题时）'],[1,'答错一次后提示'],[2,'答错两次后提示'],[-1,'不显示提示']]
 const labels={base:'基础分钟',max:'工作日上限（分钟）',weekend:'周末上限（分钟）',need:'冒险前独立答题数',bonus:'5 / 10 题各加分钟',review:'首次订正奖励分钟',spend:'每日商城积分限额',nova:'每日大招总次数'}
 return card('时间与学习权限 · '+s.name,form(row(box('启用冒险计时','timed',p.timed)+box('须先完成所有有效任务','gate',p.gate)+box('训练营：允许提示和答题中查词','hints',p.hints))+
 '<fieldset style="border:1px solid #cadfd5;border-radius:14px;padding:14px;margin:16px 0;min-width:0"><legend><b>冒险答题提示</b></legend>'+
 fields(select('五年级 · 冰雪岛','hint5',timing,p.hint5??1)+select('六年级 · 天空岛','hint6',timing,p.hint6??0))+
 row(box('红色下划线','hintLine',p.hintLine!==false)+box('中文提示','hintText',p.hintText!==false)+box('允许冒险中点击英文查词','adventureLookup',p.adventureLookup!==false))+
 '<small>只对当前学生生效，与训练营分开。两种提示都不勾选时不显示提示。选择答错两次后提示时，第二次答错后仍可再答一次。答题结束后的解析不受影响。</small></fieldset>'+
 fields(field('最早开始','from',p.from,'time','required')+field('最晚结束','to',p.to,'time','required')+Object.entries(labels).map(([k,t])=>num(t,k,p[k],0,k==='spend'?999999:1440)).join(''))+
 '<p class="dim">时段和任务条件始终有效。计时按冒险窗口前台时间，训练营不计。到期可收尾当前战斗，最多额外 60 秒。限额设为 0 表示禁止。</p>'+
 '<h3>可训练学期</h3>'+row(terms.map(g=>box(g,'term'+g,p.terms.includes(g))).join(''))+
 '<h3>锁定冒险关卡</h3><small>勾选后禁止进入。整岛锁定请勾选该岛全部站点。</small>'+
 [1,2,3,4,5,6].map(g=>detail(`${g} 年级 · 已锁 ${p.locks.filter(k=>k.startsWith(g+':')).length} 项`,row([...Array.from({length:12},(_,i)=>i),...(g===6?['vault']:[])].map(i=>box(i==='vault'?'秘境':`第 ${i+1} 站`,g+':'+i,p.locks.includes(g+':'+i))).join('')))).join(''),
 '保存权限',f=>{
  requireOk(canManage(s))
  const allowed=terms.filter(g=>f['term'+g])
  requireOk(allowed.length&&f.from<f.to,'至少保留一个学期，结束时间须晚于开始时间')
  requireOk(!s.tasks.some(t=>activeTask(t)&&!allowed.includes(t.term)),'请先暂停被限制学期的任务')
   requireOk(+f.need<=enabled().filter(x=>allowed.includes(x.g)).length,'冒险前答题数超过可练习题数')
   requireOk([f.hint5,f.hint6].every(v=>timing.some(([k])=>String(k)===v)),'请选择提示时机')
   Object.assign(p,{hint5:+f.hint5,hint6:+f.hint6,hintLine:!!f.hintLine,hintText:!!f.hintText,adventureLookup:!!f.adventureLookup})
  Object.assign(p,numbers(f,Object.keys(labels)),{from:f.from,to:f.to,terms:allowed,timed:!!f.timed,gate:!!f.gate,hints:!!f.hints,locks:Object.keys(f).filter(k=>k.includes(':'))})
  rerender('已保存学习与冒险权限',s)
 },'policy'))
}
function week41(s,offset){
 const monday=new Date()
 monday.setDate(monday.getDate()-(monday.getDay()+6)%7-7*offset)
 const dates=Array.from({length:7},(_,i)=>dateKey(new Date(monday.getFullYear(),monday.getMonth(),monday.getDate()+i)))
 const rows=s.history.filter(e=>dates.includes(dateKey(e.at))),topics=new Map()
 for(const e of rows){
  const k=e.term+' · '+e.topic,a=topics.get(k)||[0,0]
  a[0]+=Number(!!e.first);a[1]++;topics.set(k,a)
 }
 const weak=[...topics].filter(([,a])=>a[0]<a[1]).sort(([,a],[,b])=>a[0]/a[1]-b[0]/b[1]).slice(0,3)
 const ok=rows.filter(e=>e.first).length
 return `<h3>${offset?'上周':'本周'} · ${dates[0]} 至 ${dates[6]}</h3>
 训练 ${new Set(rows.map(e=>dateKey(e.at))).size} 天 · ${duration(dates.reduce((n,k)=>n+(s.days[k]?.learn||0),0))} · 独立答对 ${ok}/${rows.length} ${rows.length?rate(ok,rows.length)+'%':''}
 <p>独立订正 ${new Set(rows.filter(e=>e.reviewing&&e.first).map(e=>e.id)).size} 道错题</p>
 ${weak.map(([k,[n,total]])=>`<p>${esc(k)} · ${n}/${total}　建议下次练习 5 题</p>`).join('')}`
}
function reportPage(s){
 const last=Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-i);return dateKey(d)})
 const history=s.history.filter(e=>last.includes(dateKey(e.at)))
 const totals=last.reduce((a,key)=>{const d=s.days[key];if(d){a.learn+=d.learn;a.play+=d.play;a.adventure+=d.adventure}return a},{learn:0,play:0,adventure:0})
 const stats=new Map()
 for(const e of history){
  const key=e.term+' · '+e.topic,r=stats.get(key)||{n:0,ok:0}
  r.n++;if(e.first)r.ok++;stats.set(key,r)
 }
 const errors=s.history.filter(e=>!e.first)
 return card('学习周报 · '+esc(s.name),week41(s,0)+week41(s,1)+'<small>训练明细取最近 1000 条记录，冒险答题另计。</small>'+button('打印报告 / PDF',()=>window.print()))+`<section class="hero"><small>近 7 天 · ${esc(s.name)}</small><h1>${history.length} 道训练　·　独立正确率 ${history.length?rate(history.filter(e=>e.first).length,history.length)+'%':'—'}</h1>
 学习 ${duration(totals.learn)}　冒险 ${duration(totals.play)}　使用提示或查词 ${history.filter(e=>e.help).length} 次　冒险充能答对 ${totals.adventure} 次</section>`+
 grid(card('每日记录',last.map(key=>{const d=s.days[key];return line(`${key}　${d?.correct.length||0} 题<br><small>训练 ${duration(d?.learn||0)}　冒险 ${duration(d?.play||0)}　大招 ${d?.nova||0} 次</small>`)}).join(''))+
 card('薄弱专项 · 按独立正确率排序',[...stats].sort((a,b)=>a[1].ok/a[1].n-b[1].ok/b[1].n).map(([t,r])=>line(`${esc(t)}　${r.ok}/${r.n}　${rate(r.ok,r.n)}%<progress max="${r.n}" value="${r.ok}"></progress>`)).join('')||'暂无本周记录'))+
 card('错题与提示记录',`<p class="dim">按完成题记录，保留最近 1000 条训练明细；每天独立题数去重。旧版档案不补造历史明细。</p>`+
 errors.slice(0,100).map(e=>detail(`${stamp(e.at)} · ${e.topic} · ${e.wrong?'错 '+e.wrong+' 次':'有提示'}`,`<p>${esc(e.question)}</p>首次作答：${esc(e.value)}<br>参考答案：${esc(e.answer)}<br>${e.ok?'最终答对':'待巩固'}`)).join(''))
}
function requests(s,manager){
 return s.requests.filter(r=>!manager||r.state==='待确认').slice(0,40).map(r=>line(row(`<b class="space">${esc(r.name)} · ${r.cost} 分</b>${r.state}`+(manager?['已兑现','退回'].map(state=>button(state,()=>{
  requireOk(canManage(s)&&r.state==='待确认')
  if(state==='退回')s.family+=r.cost
  r.state=state;rerender(state+'：'+r.name,s)
 })).join(''):''))+`<small>${stamp(r.at)}</small>`)).join('')||'暂无记录'
}
function familyPage(s){
 const manager=canManage(s)
 return card('家庭积分 · '+s.family,'<p>由家长设置现实奖励。申请时扣分，家长退回时返还。</p>'+
 (manager?form(fields(field('奖励名称','name','','text','required maxlength=36')+num('所需家庭积分','cost',50,1)),'新增奖励',f=>{
  requireOk(canManage(s));s.prizes.push({id:uid(),name:f.name,cost:+f.cost});rerender('新增家庭奖励',s)
 }):''))+
 grid(s.prizes.map(p=>card(p.name,row(`<b class="space">${p.cost} 分</b>`+(manager?button('下架',()=>{requireOk(canManage(s));s.prizes=s.prizes.filter(x=>x!==p);rerender('下架家庭奖励',s)}):
 button('申请兑换',()=>{
  requireOk(me===s&&s.family>=p.cost,'家庭积分还不够')
  if(!confirm('申请兑换「'+p.name+'」？'))return
  s.family-=p.cost;s.requests.unshift({...p,at:Date.now(),state:'待确认'});rerender('已申请：'+p.name,s)
 },'on'))))).join(''))+card(manager?'等待确认':'兑换记录',requests(s,manager))
}
function download(name,value,type='application/json'){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([type==='application/json'?JSON.stringify(value):value],{type}))
 a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function safeTree(value,depth=0){
 requireOk(depth<48,'档案结构过深')
 if(typeof value==='string')requireOk(!/<[!a-z/]/i.test(value),'档案含不支持的标签')
 if(value&&typeof value==='object')for(const [key,v] of Object.entries(value)){
  requireOk(!['__proto__','constructor','prototype'].includes(key)&&!/[<>]/.test(key),'档案字段不受支持')
  safeTree(v,depth+1)
 }
}
const nonneg=n=>Number.isSafeInteger(n)&&n>=0
function validateStudy(d){
 if(d?.tower41!=null)requireOk(Object.values(d.tower41).every(nonneg),'塔层记录损坏')
 if(d?.run?.floor41!=null)requireOk(nonneg(d.run.floor41)&&d.run.floor41<=10,'挑战进度损坏')
 requireOk(d&&terms.includes(d.g)&&[5,10,20].includes(d.goal)&&nonneg(d.points)&&d.log&&d.days&&d.v&&Array.isArray(d.codes),'训练档案格式错误')
 for(const c of d.codes)requireOk(nonneg(c.i)&&clients.catalog[c.i]&&(c.direct||/^[A-Z0-9]{16}$/.test(c.code)),'奖励记录损坏')
 for(const a of Object.values(d.days))requireOk(nonneg(a.earned)&&nonneg(a.first)&&nonneg(a.n),'每日记录损坏')
 if(d.run)requireOk(Array.isArray(d.run.ids)&&d.run.ids.length<=20&&nonneg(d.run.i)&&d.run.i<d.run.ids.length,'训练进度损坏')
}
function validateGame(x){
 if(x?.pets41!=null)requireOk(typeof x.pets41==='object'&&Object.values(x.pets41).every(nonneg),'宠物成长数据损坏')
 if(x?.forge41!=null){
  const f=x.forge41
  requireOk(nonneg(f.dry)&&nonneg(f.elite)&&f.stock&&f.sets&&Object.values(f.stock).every(nonneg)&&Object.values(f.sets).every(i=>nonneg(i)&&i<7),'材料数据损坏')
 }
 requireOk(x&&typeof x==='object'&&!Array.isArray(x),'角色格式错误')
 for(const k of ['gold','gems','xp','novaTickets','dust'])requireOk(x[k]==null||nonneg(x[k]),'角色资源错误')
 if(x.job!=null)requireOk(nonneg(x.job)&&x.job<6&&Array.isArray(x.worn)&&Array.isArray(x.bag)&&Array.isArray(x.gearRecords)&&Array.isArray(x.points),'角色数据不完整')
 if(x.bars)requireOk(Array.isArray(x.bars)&&x.bars.every(a=>Array.isArray(a)&&a.length===4&&a.every(n=>nonneg(n)&&n<8)),'技能栏损坏')
 if(x.gearRecords){
  requireOk(Array.isArray(x.gearRecords)&&x.gearRecords.every(g=>g&&nonneg(g.base)&&g.base<35&&nonneg(g.grade)&&g.grade<=6&&nonneg(g.plus)&&
   (g.setId==null||nonneg(g.setId)&&g.setId<=6&&nonneg(g.part)&&g.part<=5&&Array.isArray(g.potential)&&g.potential.length===2&&
    (g.part!==2||nonneg(g.profession)&&g.profession<6))),'装备数据错误')
  requireOk([...(x.bag||[]),...(x.worn||[]),...(x.reserve||[])].every(i=>i==null||nonneg(i)&&i<35+x.gearRecords.length),'装备编号不存在')
 }
 if(x.schoolGifts)requireOk(Array.isArray(x.schoolGifts)&&x.schoolGifts.every(v=>nonneg(v.part)&&v.part<6&&nonneg(v.set)&&v.set<7&&nonneg(v.grade)&&v.grade<7),'待领取装备数据损坏')
 if(x.academyUsed)requireOk(Array.isArray(x.academyUsed)&&x.academyUsed.every(h=>/^[a-f0-9]{64}$/.test(h)),'奖励码记录错误')
}
function snapshot(s){
 const data=Object.fromEntries(Object.keys(makeStudent()).map(k=>[k,s[k]]))
 return {format:'family-student-v30',name:s.name,time:Date.now(),data}
}
// Keep large snapshots outside localStorage, isolated by student ID and site.
async function checkpoints(s,reason='',daily=false){
 const record=reason?{reason,file:copy(snapshot(s))}:null
 const vault=await new Promise((resolve,reject)=>{
  const req=indexedDB.open('english.family.snapshots',1)
  req.onupgradeneeded=()=>req.result.createObjectStore('students')
  req.onsuccess=()=>resolve(req.result)
  req.onerror=()=>reject(req.error)
 })
 try{
  return await new Promise((resolve,reject)=>{
   const tx=vault.transaction('students',record?'readwrite':'readonly')
   const table=tx.objectStore('students'),req=table.get(s.id)
   let list=[]
   req.onsuccess=()=>{
    list=req.result||[]
    if(!record||daily&&list.some(x=>x.reason===reason&&dateKey(x.file.time)===dateKey()))return
    list=[record,...list].slice(0,5)
    table.put(list,s.id)
   }
   tx.oncomplete=()=>resolve(list)
   tx.onabort=()=>reject(tx.error)
  })
 }finally{vault.close()}
}
function autoCheckpoint(s){
 checkpoints(s,'每日登录',true).catch(()=>toast('自动快照不可用，请家长手动导出学生备份。'))
}
async function listSnapshots(s){
 requireOk(canManage(s))
 const list=await checkpoints(s)
 requireOk(canManage(s))
 setPage(card('本机快照 · '+s.name,'<p>仅保留最近五份。清除网站数据后将丢失，换设备请导出学生备份。</p>'+
  (list.map(({reason,file})=>row(`<span class="space">${stamp(file.time)} · ${reason} · ${file.data.study.points} 分</span>`+
    button('恢复此档',()=>importInto(s,file))+
    button('另存文件',()=>{requireOk(canManage(s));download(`${s.name}-${file.time}.json`,file)}))).join('')||'暂无快照')+
  button('返回账户与备份',render)))
}
async function importInto(s,file){
 requireOk(canManage(s));safeTree(file)
 const x=file.data,patch={}
 if(file.format==='english-academy'){
  validateStudy(x);patch.study=x;patch.xp=Math.max(s.xp,Object.values(x.log).filter(v=>v.master).length)
 }else if(file.format==='english-adventure'){
  validateGame(x);requireOk(x.job!=null,'请选择有效角色');patch.game=x
 }else{
  requireOk(file.format==='family-student-v30'&&x,'仅支持 V25 导出文件或 V30 学生备份')
  validateGame(x.game);validateStudy(x.study)
  requireOk(Array.isArray(x.tasks)&&Array.isArray(x.history)&&Array.isArray(x.requests)&&Array.isArray(x.prizes)&&nonneg(x.family)&&nonneg(x.xp)&&x.days&&x.policy?.terms?.length&&x.policy.terms.every(g=>terms.includes(g))&&Array.isArray(x.policy.locks),'学生档案不完整')
  for(const t of x.tasks)requireOk(terms.includes(t.term)&&t.records&&t.reward&&nonneg(t.count),'任务数据损坏')
  for(const k of Object.keys(makeStudent()))patch[k]=x[k]
 }
 if(!confirm(`将 ${file.format} 导入「${s.name}」？对应数据会被覆盖，并先下载当前学生备份。`))return
  exportStudent(s)
  try{await checkpoints(s,'恢复前')}catch{if(!confirm('自动快照失败。确认已保存下载的备份并继续？'))return}
  requireOk(canManage(s))
 Object.assign(s,patch)
 rerender('已导入 '+file.format,s)
}
function exportStudent(s){
 requireOk(canManage(s));download(`${s.name}-V30-${Date.now()}.json`,snapshot(s))
}
function accounts(s){
 const managed=db.users.filter(u=>isDev()?u!==me:canManage(u))
 const parents=db.users.filter(u=>u.role==='parent'&&!u.disabled)
 const add=role=>card(role==='parent'?'新增家长':'新增学生',form(field('登录名','name','','text','required maxlength="20"')+pass('pw','初始密码',role==='parent'?8:4)+
 (isDev()&&role==='student'?select('所属家长','owner',parents.map(u=>[u.id,u.name])):''),'创建'+roles[role],async f=>{
  requireOk(isDev()||me.role==='parent'&&role==='student')
  const owner=role==='student'?(isDev()?f.owner:me.id):''
  if(role==='student')requireOk(user(owner)?.role==='parent','请先创建家长')
  const u=await account(role,f.name.trim(),f.pw,owner)
  db.users.push(u);if(role==='student')selected=u.id
  rerender('创建'+roles[role]+' '+u.name,u)
 }))
  return familyCard42()+grid(add('student')+(isDev()?add('parent'):''))+
 card('账户管理',managed.map(u=>detail(`${u.name} · ${roles[u.role]}${u.owner?' / '+user(u.owner).name:''} · ${u.disabled?'已停用':'正常'}`,
   form(pass('pw','设置新密码',u.role==='student'?4:8),'重置密码',async f=>{
    requireOk(isDev()||canManage(u));requireOk(f.pw.trim().length>=(u.role==='student'?4:8),'密码过短')
    u.pass=await password(f.pw);rerender('重置密码',u)
   })+button(u.disabled?'启用账户':'停用账户',()=>{
    requireOk(isDev()||canManage(u));u.disabled=!u.disabled;rerender(u.disabled?'停用账户':'启用账户',u)
   })+(isDev()&&u.role==='student'?form(select('指定管理家长','owner',parents.map(p=>[p.id,p.name]),u.owner),'变更家长',f=>{
    requireOk(isDev()&&user(f.owner)?.role==='parent');u.owner=f.owner;rerender('变更所属家长',u)
   }):''))).join(''))+
 (s?card('迁移与备份 · '+s.name,`<p>支持 V25「开始训练 → 学习档案 → 导出」与「冒险联动版 → 存档迁移 → 导出当前角色」。两份 JSON 分开导入，各自保留另一部分。V30 学生备份包含任务、权限、积分和冒险，不含账户密码和全局配置。仅导入可信文件。</p>`+
  button('导出学生备份',()=>{exportStudent(s);persist('导出备份',s.id)})+
  button('本机快照 · 最近五份',()=>listSnapshots(s))+
  button('立即保存快照',async()=>{requireOk(canManage(s));await checkpoints(s,'手动保存');toast('快照已保存')})+
  form(field('选择 JSON 文件','file','','file','accept=".json" required'),'导入到当前学生',async f=>{
   requireOk(f.file.size<4500000,'文件过大')
   await importInto(s,JSON.parse(await f.file.text()))
  },'import')+
  detail('同源旧档案检查','<p>仅当浏览器允许当前文件访问旧版数据时可用。</p>'+
   ['academy1','groveV5','groveV5_2','groveV5_3'].map((key,i)=>localStorage[key]?button(i?'旧角色 '+i:'旧训练档案',()=>importInto(s,{format:i?'english-adventure':'english-academy',data:JSON.parse(localStorage[key])})):'' ).join(''))):'')
}
function configPage(s){
 requireOk(isDev())
 const names={score:'独立答对积分',daily:'每日积分上限',hp:'普通怪 / 守卫生命 %',hurt:'受伤倍率 %',power:'物攻 / 魔攻 %',skill:'攻击技能伤害 %',cooldown:'技能冷却 %',gold:'战斗金币 %',loot:'装备掉率 %',xp:'角色经验 %',radius:'天罚基础范围'}
 const keys=['gold','gems','dust','novaTickets','xp']
 return card('游戏与学习参数',form(fields(Object.keys(names).map(k=>num(names[k],k,db.rules[k],k==='daily'?100:k==='radius'?50:k==='score'?1:10,k==='daily'?50000:k==='score'?100:500)).join('')),'保存全局设置',f=>{
  requireOk(isDev());db.rules=numbers(f,Object.keys(names));rerender('更新全局参数')
 })+button('恢复默认参数',()=>{requireOk(isDev());db.rules={...defaults};rerender('恢复默认参数')}))+
 card('商城定价',detail('展开 '+db.prices.length+' 件商品',form(fields(clients.catalog.map(([icon,n],i)=>num(icon+' '+n,'c'+i,db.prices[i],1)).join('')),'保存全部价格',f=>{
  requireOk(isDev());db.prices=db.prices.map((_,i)=>+f['c'+i]);rerender('修改商城价格')
 })))+
 (s?card('开发者 · '+s.name,form(fields(keys.map((k,i)=>num(['金币','宝石','星尘','天罚券','经验（30 点一级）'][i],k,s.game[k]||0,0,1000000)).join('')),'写入角色',f=>{
  requireOk(isDev())
  const points=[...(s.game.points||[]),...(s.game.growth?.ranks||[])].reduce((a,b)=>a+b,0)
  requireOk(+f.xp>=points*30,'经验不能低于已分配点数需要的等级')
  if(confirm('确认写入真实角色？')){Object.assign(s.game,numbers(f,keys));rerender('调整角色资源与经验',s)}
 })+detail('发放指定装备',form(fields([['套装','set',['云朵','飞翼','星光','雷霆','岩石守护','暗影骑士','天空龙王']],['部位','part',['冠','战衣','当前职业武器','靴','手套','披风']],['品质','grade',['普通','优良','稀有','史诗','传说','神话','创世']]].map(([label,k,values])=>select(label,k,values.map((v,i)=>[i,v]))).join('')),'加入下次冒险的背包',f=>{
  requireOk(isDev());(s.game.schoolGifts??=[]).push(numbers(f,['set','part','grade']));rerender('发放装备 '+[f.set,f.part,f.grade].join('/'),s)
 }))+'<hr>'+button('进入独立测试模式',()=>launch('sandbox',s),'on')+'<p class="dim">临时副本：无敌、技能免冷却、无限大招、全地图开放、职业技能达解锁等级。退出即清空测试变更。</p>'):'')
}
let searchText='',editId='',page=0
function questionEditor(x){
 return form(fields(select('学期','g',terms,x.g)+field('专项或单元','t',x.t,'text','required maxlength=60'))+
 field('短文（可选）','p',x.p||'')+field('题目','q',x.q,'text','required')+
 field('答案（填空多解用空格 / 空格分隔）','a',x.a,'text','required')+
 field('选项（用 | 分隔，留空为填空题）','o',x.o.join('|'))+
 field('场景提示','context',x.context||'')+field('解析','h',x.h||''),
 '保存并同步',f=>{
  requireOk(isDev());const v=normalizeRow(f,x.id||uid())
  requireOk(!x.id||x.g===v.g||enabled().filter(a=>a.g===x.g).length>1,'每个学期至少保留一道题')
  db.edits[v.id]={...v,disabled:!!x.disabled};editId='';rerender('保存题目：'+v.t)
 },'editor')
}
function normalizeRow(f,id){
 const o=f.o?f.o.split('|').map(v=>v.trim()):[]
 const r={id,g:f.g,t:f.t.trim(),p:f.p||'',q:f.q.trim(),a:f.a.trim(),o,h:f.h||'',s:'家庭题库'}
 if(f.context)r.context=f.context
 requireOk(terms.includes(r.g)&&r.t&&r.q&&r.a&&!r.t.includes('|')&&!/[<>]/.test(JSON.stringify(r)),'检查学期、题目或特殊符号')
 requireOk(o.length?o.length>=2&&o.length<=5&&new Set(o).size===o.length&&o.every(Boolean)&&o.includes(r.a)&&!r.a.includes(' / '):/[a-z]/i.test(r.a.split(' / ')[0]),'选项需为 2～5 个不同答案并包含正确项；填空题需有英文答案')
 return r
}
function bankPage(){
 requireOk(isDev())
 const rows=bank(),filtered=rows.filter(x=>(x.g+x.t+x.q+x.a).toLowerCase().includes(searchText.toLowerCase()))
 const edit=rows.find(x=>x.id===editId)||{g:'五下',t:'',q:'',a:'',o:[]}
 const wrong=new Map()
 for(const u of children())for(const e of u.history){
  const a=wrong.get(e.id)||{n:0,bad:0};a.n++;if(e.wrong)a.bad++;wrong.set(e.id,a)
 }
 const flagged=rows.filter(x=>{const r=wrong.get(x.id);return r?.n>=5&&r.bad/r.n>.7})
 return card('同步题库 · '+enabled().length+' 道启用',row(button('新增题目',()=>{editId='new';render()},'on')+button('导出题库',()=>download('V30-题库.json',rows)))+
  detail('批量新增 · Excel / WPS',form(`<p>按学期、专项、题目、正确答案、选项、解析六列从表格复制，不含表头。选项用 | 分隔。</p><textarea name="rows" required rows="4" placeholder="五下&#9;U1&#9;I ___ a student.&#9;am&#9;am|is|are&#9;主语是 I"></textarea>`,'批量校验并新增',f=>{
   requireOk(isDev())
   const items=f.rows.trimEnd().split(/\r?\n/).map((l,i)=>{
    const [g,t,q,a,o,h]=l.split('\t');requireOk(g&&t&&q&&a,'第 '+(i+1)+' 行缺少前四列')
    return normalizeRow({g,t,q,a,o,h},uid())
   })
   requireOk(items.length<=500,'单次最多 500 行')
   for(const x of items)db.edits[x.id]=x
   rerender('批量新增 '+items.length+' 题')
  }))+
  detail(`待审核 ${flagged.length} 题（至少 5 次作答且错误率高于 70%）`,flagged.map(x=>button(x.q,()=>{editId=x.id;render()})).join('')))+
  (editId?card(edit.id?'编辑题目':'新增题目',questionEditor(edit)+button('取消',()=>{editId='';render()})):'')+
  card('查找题目',form(field('关键词','search',searchText),'搜索',f=>{page=0;searchText=f.search.trim();render()})+row(
   button('上一页',()=>{page=Math.max(0,page-1);render()})+` ${page+1} / ${Math.max(1,Math.ceil(filtered.length/20))} `+button('下一页',()=>{if((page+1)*20<filtered.length){page++;render()}}))+
  filtered.slice(page*20,page*20+20).map(x=>line(`<small>${x.g} · ${esc(x.t)}　错误 ${wrong.get(x.id)?.bad||0}/${wrong.get(x.id)?.n||0}</small><br>${esc(x.q)}<br><b>${esc(x.a)}</b> `+
   button('编辑',()=>{editId=x.id;render()})+button(x.disabled?'恢复':'停用',()=>{
    requireOk(isDev())
    if(!x.disabled)requireOk(enabled().filter(v=>v.g===x.g).length>1,'每个学期至少保留一道题')
    db.edits[x.id]={...x,disabled:!x.disabled};rerender((x.disabled?'恢复':'停用')+'题目 '+x.id)
   }))).join(''))
}
function giveItem(s,i){
 const [,,,,kind,n,cap]=clients.catalog[i],g=s.game
 g.collection??={}
 if(!cap&&g.collection[i])return false
 if(['gold','gems','dust'].includes(kind))grant(s,{[kind]:n})
 else if(kind==='nova')grant(s,{novaTickets:n})
 else if(kind==='dailyPack'||kind==='pack')grant(s,{gold:n,gems:kind==='dailyPack'?10:6})
 else if(kind==='seal'){g.sigils??=[0,0];g.sigils[n]++}
 else if(kind==='supply'){for(const j of [10,11])g.collection[j]=(g.collection[j]||0)+1}
 else g.collection[i]=(g.collection[i]||0)+1
 return true
}
function purchaseLimit(s,i){
 const row=clients.catalog[i]
 if(!Number.isInteger(i)||!row)return '商品不存在'
 const cap=row[6],receipts=s.study.codes
 if(!cap)return s.game.collection?.[i]||s.game.studio?.owned.includes(i)||receipts.some(c=>c.i===i)?'已拥有':''
 const start=new Date()
 start.setHours(0,0,0,0)
 if(cap<0)start.setDate(start.getDate()-(start.getDay()+6)%7)
 return receipts.filter(c=>c.i===i&&c.time>=+start).length>=Math.abs(cap)?(cap<0?'本周已达限购':'今日已达限购'):''
}
function launch(mode,source,task){
 const preview=me!==source,sandbox=mode==='sandbox',playing=mode==='game'||sandbox
 requireOk(!session&&(!preview||canManage(source))&&(!sandbox||isDev()))
 const s=preview?copy(source):source
 if(playing&&!preview)requireOk(!blockReason(s),blockReason(s))
 if(task)requireOk(s.tasks.includes(task)&&activeTask(task)&&!taskStatus(task).done&&s.policy.terms.includes(task.term),'此任务已结束或学期受限')
 if(sandbox){
  s.game.xp=Math.max(300,s.game.xp||0);s.game.gold=100000;s.game.gems=10000;s.game.dust=10000
  s.game.starEnergy=100;s.game.starReady=true;s.game.novaTickets=999
 }
 const frame=document.createElement('iframe')
 frame.title=playing?'英语创世大陆':'英语训练营'
 const state=session={s,frame,preview,playing,last:performance.now(),flush:0,visible:!document.hidden,day:dateKey(),grace:0}
 const live=()=>state===session
 const bankRows=enabled(),policy=copy(s.policy)
 const commit=(msg='')=>{if(!preview&&live())persist(msg,s.id)}
 if(!s.game.pets41){
  const legacy=Math.max(s.study.best39||0,Object.values(s.study.log).filter(v=>v.master).length)
  s.game.pets41=Object.fromEntries((s.game.studio?.owned||[]).filter(i=>clients.catalog[i]?.[4]==='pal').map(i=>[i,legacy]))
 }
 const hub=window.v30={
  bank:copy(bankRows),study:copy(s.study),game:copy(s.game),policy,terms:policy.terms,locks:sandbox?[]:policy.locks,
  rules:copy(db.rules),prices:copy(db.prices),sandbox,level:level(s),title:title(s),live,
  assignment:task?{id:task.id,term:task.term,topic:task.topic,count:task.count,solved:[...taskStatus(task).solved]}:null,
  saveStudy(data){if(live()&&!playing){s.study=copy(data);commit()}},
  saveGame(data){if(live()&&playing){s.game=copy(data);commit()}},
  completed(data,result){
   if(!live()||playing)return
   const x=bankRows.find(x=>x.id===result.id)
   requireOk(x&&policy.terms.includes(x.g))
   s.study=copy(data);progress(s,x,copy(result));commit()
  },
  novaAllowed:()=>live()&&(sandbox||today(s).nova<policy.nova),
  novaUsed(){if(live()&&playing){today(s).nova++;commit()}},
  adventureAnswer(){if(live()&&playing)today(s).adventure++},
  canSpend:price=>live()&&today(s).spent+price<=policy.spend,
  supplies:clients.catalog.map((_,i)=>i),
  limit:i=>purchaseLimit(s,i),
  buySupply(game,i,cost){
   if(!live()||!playing||purchaseLimit(s,i)||!nonneg(cost)||cost!==db.prices[i]||
      cost>s.study.points||!hub.canSpend(cost))return false
   const next=copy(game)
   if(!giveItem({...s,game:next},i))return false
   s.game=next
   today(s).spent+=cost
   s.study.points-=cost
   s.study.codes.push({i,time:Date.now(),badge:null,direct:true,cost})
   s.study.favs39=(s.study.favs39||[]).filter(id=>id!==i)
   if(s.study.wish===i)s.study.wish=s.study.favs39[0]??null
   commit(`冒险购买 ${clients.catalog[i][1]} · ${cost} 分`)
   for(const key of ['gold','gems','dust','collection','sigils','novaTickets','studio'])if(key in next)game[key]=copy(next[key])
   hub.study=copy(s.study)
   hub.game=copy(next)
   return true
  },
  buy(data,i,badge,price){
    requireOk(live()&&!playing&&clients.catalog[i]&&price===(badge==null?db.prices[i]:0)&&price<=s.study.points&&hub.canSpend(price))
    if(badge==null&&purchaseLimit(s,i)){toast(purchaseLimit(s,i));return false}
   if(!giveItem(s,i)){toast('当前角色已拥有该物品');return false}
   today(s).spent+=price;data.points-=price
   data.codes.push({i,time:Date.now(),badge,direct:true,cost:price})
   s.study=copy(data);commit(`兑换 ${clients.catalog[i][1]} · ${price} 分`)
   toast('已发到冒险角色：'+clients.catalog[i][1])
   return true
  },
  home:()=>{if(live())closeClient()}
 }
 $('who').textContent=`${s.name} · ${sandbox?'开发者测试 · 不保存':preview?'预览 · 不保存':playing?'冒险':'训练营'}`
 $('stage').hidden=false
 $('tools').hidden=!sandbox
 $('tools').onclick=()=>{if(live()&&sandbox)frame.contentWindow.v30tools()}
 document.body.style.overflow='hidden'
 $('stage').append(frame)
 const doc=frame.contentDocument
 doc.open();doc.write(playing?clients.game:clients.study);doc.close()
 if(mode==='shop')frame.contentWindow.shop()
 frame.focus()
 state.last=performance.now()
 tick()
}
function recordElapsed(){
 const r=session
 if(!r)return
 const now=performance.now(),seconds=Math.max(0,(now-r.last)/1000)
 r.last=now
 if(r.visible){
  today(r.s)[r.playing?'play':'learn']+=seconds
  r.flush+=seconds
 }
}
function tick(){
 const r=session
 if(!r)return
 if(r.day!==dateKey())return closeClient('新的一天开始了，请重新进入')
 recordElapsed()
 const s=r.s
 if(r.flush>=5&&!r.preview){persist();r.flush=0}
 if(!r.playing){$('clock').textContent=`⭐ ${s.study.points} 分`;return}
 $('clock').textContent=r.preview?'临时副本':s.policy.timed?'剩余 '+duration(remaining(s)):'不限时'
 if(r.preview)return
 const why=blockReason(s)
 if(why){
  if(!r.grace)r.grace=Date.now()+60000
  if(Date.now()>=r.grace||!r.frame.contentWindow.v30combat?.())return closeClient(why+'，已保存角色')
  $('clock').textContent='战斗收尾 · '+Math.ceil((r.grace-Date.now())/1000)+' 秒'
 }
}
function closeClient(note){
 if(!session)return
 const r=session
 recordElapsed()
 if(r.playing)r.frame.contentWindow.v30save?.()
 if(!r.preview)persist()
 session=null
 delete window.v30
 window.speechSynthesis?.cancel()
 r.frame.remove();$('stage').hidden=true;document.body.style.overflow=''
 render()
 if(note)toast(note)
}
$('back').onclick=()=>closeClient()
setInterval(tick,500)
document.addEventListener('visibilitychange',()=>{
 if(!session)return
 recordElapsed();session.visible=!document.hidden
 if(document.hidden&&!session.preview){session.frame.contentWindow.v30save?.();persist()}
})
window.addEventListener('pagehide',()=>{
 if(session&&!session.preview){recordElapsed();session.frame.contentWindow.v30save?.();persist()}
})
render()
