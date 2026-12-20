// Keep V8 template indices stable. Set data lives on individual gear records.
const relicSets=[
 {name:'云朵',source:'云朵史莱姆',level:1,color:'#77d9f8',tiers:[['hp',3],['heal',1],['guard',2]]},
 {name:'飞翼',source:'飞翼蜜蜂',level:3,color:'#fac044',tiers:[['speed',22],['agility',5],['range',30]]},
 {name:'星光',source:'星光蘑菇',level:5,color:'#fc86be',tiers:[['mind',4],['magic',6],['crit',8]]},
 {name:'雷霆',source:'雷电精灵',level:8,color:'#51f2df',tiers:[['crit',5],['impact',18],['magic',12]]},
 {name:'岩石守护',source:'天空石像',level:12,color:'#99aec6',tiers:[['guard',1],['hp',8],['strength',10]]},
 {name:'暗影骑士',source:'暗影骑士',level:15,color:'#b288ff',tiers:[['luck',5],['crit',8],['impact',28]]},
 {name:'天空龙王',source:'天空巨龙',level:20,color:'#ff754d',tiers:[['attack',6],['boss',18],['boss',32]]}
]
const relicParts=[
 [0,'👑','冠'],[1,'🥋','战衣'],[2,'',''],[10,'🥾','靴'],[16,'🧤','手套'],[17,'🧣','披风']
]
const relicWeapons=[['⚔️','长剑'],['🪄','法杖'],['🏹','长弓'],['🗡️','双刃'],['🔨','战锤'],['🔧','脉冲炮']]
const relicLabels={strength:'力量',agility:'敏捷',mind:'智力',luck:'幸运',attack:'物攻',magic:'魔攻',crit:'暴击率',impact:'暴击伤害',boss:'首领伤害',hp:'生命',guard:'减伤',speed:'移速',range:'攻击范围',heal:'胜利回血'}
const relicPercent=k=>['crit','impact','boss'].includes(k)?'%':''
const relicLine=([k,v])=>`${relicLabels[k]} ${v>0?'+':''}${v}${relicPercent(k)}`
const levelLocked=id=>(items[id]?.required||1)>level()
function rollPotential(grade,exclude){
 const pool=['strength','agility','mind','luck','attack','magic','crit','impact','boss'].filter(k=>k!==exclude)
 const key=pool[Math.floor(Math.random()*pool.length)]
 const value=1+Math.floor(grade/2)+Math.floor(Math.random()*3)
 return [key,value*(key==='impact'||key==='boss'?2:1)]
}
function relicName(setId,part,profession){
 const [icon,name]=part===2?relicWeapons[profession]:relicParts[part].slice(1)
 return `${icon} ${relicSets[setId].name}${name}`
}
function decorateRelic(it,record){
 const {setId,part,profession,potential,grade,plus}=record
 if(setId==null)return
 const set=relicSets[setId]
 Object.assign(it,{setId,part,profession,potential,required:set.level,
  name:`${relicName(setId,part,profession)} · ${grades[grade]}${plus?' +'+plus:''}`})
 it.value+=Math.floor(setId/3)
}
function makeRelic(setId,part,grade,plus=0){
 const record={base:relicParts[part][0],setId,part,grade,plus,
  bonus:1+Math.floor(setId/2)+Math.floor(Math.random()*3),potential:rollPotential(grade)}
 if(part===2)record.profession=saved.job
 saved.gearRecords.push(record)
 return refreshGear(saved.gearRecords.length-1)
}
function rollRelic(m){
 const setId=m.type?(m.type.idx??skyTypes.indexOf(m.type)):Math.floor(Math.random()*5)
 if(!m.hunt&&m.i>=10)return bossRelic(m)
 const roll=Math.random()*1000
 const floor=setId===6?4:setId===5?3:m.elite?2:0
 const grade=Math.max(floor,[410,700,880,964,990,999].filter(v=>roll>=v).length)
 return makeRelic(setId,Math.floor(Math.random()*relicParts.length),grade)
}
// Bosses always drop a weapon whose grade and enhancement scale with the boss level.
function bossRelic(m){
 const setId=m.type?(m.type.idx??skyTypes.indexOf(m.type)):6
 const lv=m.type?.lv||20
 const grade=Math.min(6,3+Math.floor(lv/5))
 const plus=1+Math.floor(lv/4)
 return makeRelic(setId,2,grade,plus)
}
function relicEffect(it){
 return it.setId==null?'':` · Lv.${it.required} · 潜能 ${relicLine(it.potential)}`
}
function gearProfile(worn=saved.worn){
 const p={counts:relicSets.map(()=>0)}
 for(const key of Object.keys(relicLabels))p[key]=0
 let base=9+Math.min(8,level())
 const weapon=items[worn[2]]
 if(weapon)base+=1+Math.floor((weapon.base??worn[2])/3)
 for(const id of new Set(worn)){
  if(id==null)continue
  const it=items[id]
  base+=attackBonus(id)
  p[it.stat]+=it.value
  if(it.setId!=null){
   p.counts[it.setId]++
   p[it.potential[0]]+=it.potential[1]
  }
 }
 p.counts.forEach((count,i)=>{
  relicSets[i].tiers.forEach(([k,v],j)=>{if(count>=2*(j+1))p[k]+=v})
 })
 applyGrowth(p)
 p.attack+=base+p.strength
 p.magic+=base+p.mind
 p.speed+=p.agility*2
 p.crit=Math.min(60,p.crit+p.luck+Math.floor(p.agility/2))
 p.impact+=p.luck
 return p
}
function profileLine(){
 const p=gearProfile()
 const sets=p.counts.map((n,i)=>n?`${relicSets[i].name} ${n}/6`:'').filter(Boolean)
 return `<div class="relicStats">力量 ${p.strength} · 敏捷 ${p.agility} · 智力 ${p.mind} · 幸运 ${p.luck}<br>物攻 ${p.attack} · 魔攻 ${p.magic} · 额外暴击率 ${p.crit}%<br>暴击伤害 +${p.impact}% · 首领伤害 +${p.boss}%${sets.length?'<br>'+sets.join('　'):''}</div>`
}
// A relative equipment score, including active set and class modifiers.
function gearScore(p=gearProfile()){
 return Math.round(p.attack*5+p.magic*4+p.hp*3+p.guard*7+p.heal*5+p.speed*.25+p.range*.2+p.crit*2+p.impact+p.boss)
}
function previewStats(id,s){
 const next=saved.worn.slice()
 if(suit(next[s]))next[1]=next[3]=null
 if(suit(id))next[1]=next[3]=id
 else next[s]=id
 return gearProfile(next)
}
function compareRelic(id,slot=null){
 const it=items[id],now=gearProfile(),lines=[]
 const positions=slot!=null?[slot]:suit(id)?[1]:it.positions
 for(const s of positions){
  const after=previewStats(id,s)
  const change=(v,label)=>`<b class="${v>0?'gearGain':v<0?'gearLoss':''}">${label}</b>`
  const diff=['attack','magic','hp','crit','impact','boss','speed','range','guard','heal']
   .filter(k=>after[k]!==now[k]).map(k=>change(after[k]-now[k],relicLine([k,after[k]-now[k]])))
  const replacingBoth=suit(id)||suit(saved.worn[s])
  const previous=[...new Set((replacingBoth?[1,3]:[s]).map(pos=>saved.worn[pos]).filter(n=>n!=null))]
  lines.push(`${replacingBoth?'上下装':slots[s]} · ${previous.map(itemName).join('、')||'空位'} → ${diff.join('，')||'战斗属性不变'}`)
  lines.push(change(gearScore(after)-gearScore(now),`参考战力 ${gearScore(now)} → ${gearScore(after)}`))
 }
 if(it.setId!=null){
  const set=relicSets[it.setId]
  lines.push(`${set.name} ${now.counts[it.setId]}/6 · ${set.tiers.map((t,i)=>`${2*i+2}件 ${relicLine(t)}`).join(' / ')}`)
 }
 return `<div class="relicStats">${lines.join('<br>')}</div>`
}
const dustValue=it=>2+(it.grade||0)*2+(it.plus||0)
function salvageRelic(index){
 const id=saved.bag[index],it=items[id]
 if(it?.base==null||gearLocked(id))return backpack()
 const dust=dustValue(it)
 modal('确认分解？',`<p>${it.name}</p><p>${effect(id)}</p><p>获得星尘 ×${dust}。分解后无法找回。</p>`,[
  ['取消',()=>backpack(index)],['确认分解',()=>{
   if(saved.bag[index]!==id||gearLocked(id))return backpack()
   saved.bag[index]=null;saved.dust+=dust;refill();save();coinSound();backpack()
  }]])
}
function rerollRelic(index){
 const id=saved.bag[index],it=items[id]
 if(it?.setId==null||gearLocked(id))return backpack()
 modal('潜能重铸',`<p>${it.name}</p><p>当前：${relicLine(it.potential)}</p><p>消耗 3 星尘，随机换成另一种潜能。套装、品质和强化等级不变。</p><small>持有 ${saved.dust} 星尘</small>`,[
  ...(saved.dust>=3?[['确认重铸',()=>{
   if(saved.bag[index]!==id||saved.dust<3||items[id]!==it||gearLocked(id))return backpack()
   saved.dust-=3
   const record=saved.gearRecords[id-gearStart]
   record.potential=rollPotential(record.grade,it.potential[0])
   refreshGear(id-gearStart);save();coinSound();backpack(index)
  },true]]:[]),['取消',()=>backpack(index)]])
}
function workshop(setId=0){
 const set=relicSets[setId],count=gearProfile().counts[setId]
 const tabs=relicSets.map((s,i)=>`<button data-set="${i}" class="${setId===i?'selectedSet':''}">${s.name}</button>`).join('')
 const tiers=set.tiers.map((t,i)=>`<span class="${count>=2*i+2?'activeTier':''}">${2*i+2} 件 · ${relicLine(t)}</span>`).join('')
 modal('星铸工坊',`<div class="atelier">
  <strong>✦ 星尘 ${saved.dust}　🪙 ${saved.gold}　暗影印记 ${saved.sigils[0]}　龙印 ${saved.sigils[1]}</strong>
  <div class="setTabs">${tabs}</div>
  <div class="setPanel" style="--set-color:${set.color}"><b>${set.name} · 已穿 ${count}/6</b><br>Lv.${set.level} · 来源：${set.source}
  <div class="tierRow">${tiers}</div></div><div class="recipes"></div>
  <small>选部位查看配方。背包中选中掉落装备可分解，套装还可重铸潜能。职业武器按当前职业制作。</small></div>`,
  [['属性说明',()=>relicHelp(setId)],['返回背包',()=>backpack()],['继续冒险',closePanel,true]])
 for(const btn of $('panel').querySelectorAll('[data-set]'))btn.onclick=()=>workshop(+btn.dataset.set)
 for(let part=0;part<relicParts.length;part++){
  const btn=document.createElement('button')
  const has=id=>items[id]?.setId===setId&&items[id].part===part&&fitsJob(id)
  const state=saved.worn.some(has)?'已穿戴':saved.bag.some(has)||saved.reserve.some(has)?'已拥有':'制作'
  btn.textContent=`${relicName(setId,part,saved.job)} · ${state}`
  btn.onclick=()=>craftMenu(setId,part)
  $('panel').querySelector('.recipes').append(btn)
 }
}
function craftMenu(setId,part){
 const set=relicSets[setId],gold=5+setId*3,dust=6+setId*2,grade=setId>=5?setId-2:2
 const seal=setId===5?'暗影印记':setId===6?'龙印':''
 const eligible=()=>saved.dust>=dust&&saved.gold>=gold&&(!seal||saved.sigils[setId-5]>=1)&&used()<capacity
 const back=()=>workshop(setId)
 modal('定向制作',`<p>${relicName(setId,part,saved.job)} · ${grades[grade]} · Lv.${set.level}</p>
  <p>${part===2?jobs[saved.job][0]+'专用 · ':''}随机潜能 · 未强化</p>
  <div class="relicStats">星尘 ${saved.dust}/${dust} · 金币 ${saved.gold}/${gold}${seal?` · ${seal} ${saved.sigils[setId-5]}/1`:''}</div>
  <small>${used()===capacity?'背包已满，请先整理背包':eligible()?'材料充足':'材料不足。分解装备获得星尘，击败对应首领并拾取印记。'}</small>`,[
   ...(eligible()?[['确认制作',()=>{
    if(!eligible())return back()
    saved.dust-=dust;saved.gold-=gold
    if(seal)saved.sigils[setId-5]--
    const id=makeRelic(setId,part,grade)
    put(id);save();coinSound();backpack(saved.bag.indexOf(id))
   },true]]:[]),['返回工坊',back]])
}
function relicHelp(setId){
 modal('装备属性',`${profileLine()}<p>力量每点 +1 物攻，智力每点 +1 魔攻。普攻用物攻，职业攻击技能用魔攻。敏捷每点 +2 移速，每 2 点 +1% 暴击率。幸运每点 +1% 暴击率和暴击伤害。</p>
 <p>额外暴击率上限 60%。首领伤害适用于经典首领、暗影骑士和天空巨龙。套装加成按已穿戴的不同部位累计。</p>
 <small>暗影骑士和天空巨龙各有专属套装和印记。击败后记得拾取。</small>`,[['返回工坊',()=>workshop(setId)]])
}
function relicColor(slot,fallback){return relicSets[items[saved.worn[slot]]?.setId]?.color||fallback}
function drawRelicWeapon(){
 const color=relicColor(2,'#ffe36a'),jobId=items[saved.worn[2]].profession
 at(24,-23,1,()=>{
  c.rotate(.71)
  line(plum,8,0,8,0,-49)
  line(color,4,0,8,0,-49)
  if(jobId===1){egg(0,-55,15,15,color,plum,3);sparkle(0,-55,.9)}
  else if(jobId===2){path('M0 -68 Q40 -27 0 11',null,color,6);line(milk,2,0,-68,0,11)}
  else if(jobId===4)box(-20,-61,40,22,5,color)
  else if(jobId===5){box(-10,-63,20,48,6,color);box(-12,-64,24,7,2,plum)}
  else{
   for(const x of jobId===3?[-7,7]:[0])at(x,-13,jobId===3 ? .68 : 1,()=>path('M-8 0 L-8 -40 L0 -60 L8 -40 L8 0Z',color,plum,3))
   line('#ffdc82',6,-15,-12,15,-12)
  }
 })
}
