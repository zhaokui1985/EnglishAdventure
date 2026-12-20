// One skill-point pool per character. Each base class remembers its own promotion.
const talentNodes=[
 ['强击','物攻 +2'],['专注','魔攻 +2'],['坚韧','生命上限 +1'],
 ['破甲','首领伤害 +5%'],['迅咏','猎场技能冷却 −0.4 秒'],['轻步','移动速度 +8']
]
const jobColors=['#ffb349','#fa708a','#74ffe2','#db8dff','#ffe981','#79d6ff']
const pathsByJob=[
 [['狂刃战士','attack',6],['铁壁先锋','guard',2]],
 [['焰心法师','magic',7],['星辉术士','crit',9]],
 [['逐风射手','range',55],['鹰眼游侠','impact',24]],
 [['夜行者','speed',36],['影刃使','crit',10]],
 [['曙光骑士','heal',2],['圣盾卫士','hp',6]],
 [['重炮专家','boss',20],['灵械师','magic',7]]
]
const activePath=()=>pathsByJob[saved.job][saved.growth.paths[saved.job]]
const className=()=>activePath()?.[0]||jobs[saved.job][0].split(' ')[1]
const skySkillTime=()=>5-saved.growth.ranks[4]*.4
function applyGrowth(p){
 const [force,mind,life,boss,,speed]=saved.growth.ranks
 p.attack+=force*2
 p.magic+=mind*2
 p.hp+=life
 p.boss+=boss*5
 p.speed+=speed*8
 const path=activePath()
 if(path)p[path[1]]+=path[2]
 if(saved.egg&&petStage()>=2)p.magic+=Math.floor(saved.growth.bond/2)
}
function growthMenu(){
 const g=saved.growth
 modal(`角色成长 · ${className()}`,`
  <div class="growthTree">
   <b>Lv.${level()} · 经验 ${saved.xp%30}/30 · 可用技能点 ${spare()}</b>
   <div class="talents"></div>
   <small>每升一级获得 1 点，与经典技能共用。上层学到 2 级可解锁同列下层。</small>
   ${profileLine()}
  </div>`,[
  ['职业进阶',promotionMenu,true],['宠物培养',petMenu],['经典技能',()=>training()],
  ['学习难度',adaptiveReport],['荣耀家园',homeMenu],
  ['重置天赋',()=>{
   g.ranks.fill(0);life=Math.min(life,maxHP());save();growthMenu()
  }],['返回游戏',closePanel]])
 talentNodes.forEach(([name,desc],i)=>{
  const b=document.createElement('button'),rank=g.ranks[i]
  const locked=i>=3&&g.ranks[i-3]<2
  b.disabled=locked||rank>=3||spare()<1
  b.classList.toggle('learned',rank>0)
  b.innerHTML=`<b>${name} ${rank}/3</b><br>${desc}<br>${locked?'需'+talentNodes[i-3][0]+' 2 级':rank===3?'已满级':'＋ 1 点'}`
  b.onclick=()=>{
   if(spare()<=0||g.ranks[i]!==rank||rank>=3||i>=3&&g.ranks[i-3]<2)return
   g.ranks[i]++;save();coinSound();growthMenu()
  }
  $('panel').querySelector('.talents').append(b)
 })
}
function promotionMenu(){
 const current=activePath()
 const choices=pathsByJob[saved.job]
 const actions=[]
 if(level()>=5)choices.forEach(([name],index)=>{
  if(current===choices[index])return
  actions.push(['转职为'+name,()=>{
   saved.growth.paths[saved.job]=index
   life=Math.min(life,maxHP());save();coinSound();promotionMenu()
  },true])
 })
 modal('职业进阶 · '+className(),`<p>${job()[0]} · Lv.${level()}</p><div class="relicStats">${choices.map(([name,k,v])=>`${current?.[0]===name?'✓ ':''}${name} · ${relicLine([k,v])}`).join('<br>')}</div>
 <small>达到 Lv.5 后可免费切换两个分支。仅当前分支生效，保留本职业的武器和技能。切换基础职业后各自保留进阶选择。</small>`,
 [...actions,['切换基础职业',dress],['返回成长',growthMenu]])
}
function petXP(){
 const sky=saved.isles?.[6]
 return Object.keys(saved.wordsSeen).length+(sky?.previousBank?.mastered.length||0)+(sky?.mastered?.length||0)+(sky?.study?.spellCount||0)+saved.growth.bond
}
function petSummary(){
 if(!saved.egg)return '达到 Lv.3 后可在宠物培养中领养龙蛋，或击败荆棘王获得。'
 const xp=petXP()
 return xp>=16?'晨光星龙已进化':xp>=8?`幼年星龙 · 进化 ${xp}/16`:`龙蛋 · 孵化 ${xp}/8`
}
function petMenu(){
 const g=saved.growth,stage=petStage(),actions=[]
 if(!saved.egg&&level()>=3)actions.push(['领养龙蛋',()=>{
  saved.egg=true;save();coinSound();petMenu()
 },true])
 if(saved.egg&&g.bond<10&&saved.gems>0)actions.push(['喂食 1 水晶',()=>{
  if(g.bond>=10||!saved.gems)return
  saved.gems--;g.bond++;save();coinSound();petMenu()
 },true])
 modal('宠物培养',`<div class="petStatus">${['🌱','🥚','🐲','🐉'][stage]}</div>
 <p>${petSummary()}</p><div class="relicStats">成长值 ${petXP()} · 亲密度 ${g.bond}/10 · 水晶 ${saved.gems}<br>
 ${stage>=2?`拾取距离 ${280+15*g.bond} · 魔攻 +${Math.floor(g.bond/2)}`:'孵化后自动拾取猎场掉落'}</div>
 <small>每道不同的六年级题或经典战斗题首次答对，成长值 +1。每次喂食增加 1 点成长值和亲密度。8 点孵化，16 点进化。孵化后每点亲密度增加 15 拾取距离，每 2 点增加 1 魔攻。</small>`,
 [...actions,['返回成长',growthMenu]])
}
function drawClassEffect(a,y){
 const b=a.battle,t=1-b.fx/.24,x=b.end,color=jobColors[saved.job],dir=a.dir
 c.save()
 c.shadowColor=color;c.shadowBlur=10
 if(saved.job===0){
  c.strokeStyle=color;c.lineWidth=9;c.beginPath()
  c.arc(x,y,48+t*25,-1.5+t,2.3+t);c.stroke()
 }else if(saved.job===1){
  oval(x,y,29+t*32,29+t*32,'#ff813977')
  for(let i=0;i<7;i++)oval(x+Math.sin(i*4)*32,y-t*60+Math.cos(i*5)*19,8,14,color)
 }else if(saved.job===2){
  for(const k of [-1,1]){
   const ty=y+k*34
   line(color,5,a.x,y,x,ty)
   line(milk,4,x-dir*17,ty-7,x,ty,x-dir*17,ty+7)
  }
 }else if(saved.job===3){
  for(const k of [-1,1])line(color,6,x-50,y-54*k,x+50,y+54*k)
 }else if(saved.job===4){
  oval(a.x,y,54+t*24,75,'#ffe78355')
  line(milk,9,a.x-24,y,a.x+24,y);line(milk,9,a.x,y-24,a.x,y+24)
 }else{
  const d=24+t*26
  for(const k of [-1,1])for(const j of [-1,1])
   line(color,5,x+k*(d-15),y+j*d,x+k*d,y+j*d,x+k*d,y+j*(d-15))
 }
 c.restore()
}
