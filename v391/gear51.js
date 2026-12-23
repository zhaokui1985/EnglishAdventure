function table51(before,after){
 const cells=[
  ['战力',gearScore(before),gearScore(after)],
  ['生命上限',baseHP48()+saved.points[1]+before.hp,baseHP48()+saved.points[1]+after.hp],
  ...[['物攻','attack'],['魔攻','magic'],['防御','guard'],['额外暴击','crit','%'],['暴伤加成','impact','%'],
   ['首领加成','boss','%'],['移动加成','speed'],['攻击范围','range'],['胜利回血','heal']]
   .map(([name,key,u])=>[name,before[key],after[key],u])
 ]
 const row=([name,a,b,u=''])=>{
  const d=b-a
  return `<tr><td>${name}</td><td>${a}${u}</td><td>${b}${u}</td><td style="color:${d>0?'#00734d':d<0?'#bb3345':'#657486'}">${d>0?'+':''}${d?d+u:'—'}</td></tr>`
 }
 return `<table class="compare51"><thead><tr><th>属性</th><th>当前</th><th>换装后</th><th>变化</th></tr></thead><tbody>${cells.map(row).join('')}</tbody></table>`
}
function next51(worn,s,id){
 const out=worn.slice()
 if(suit(out[s]))out[1]=out[3]=null
 if(suit(id))out[1]=out[3]=id
 else out[s]=id
 return out
}
function plan51(){
 const worn=saved.worn.slice(),plan=[],usedSlots=new Set()
 let score=gearScore()
 const pool=saved.bag.map((id,index)=>({id,index})).filter(({id})=>id!=null&&fitsJob(id)&&!levelLocked(id))
 // Recompute after each replacement so set thresholds and percentage caps count.
 while(pool.length){
  let best
  for(const {id,index} of pool){
   for(const s of suit(id)?[1]:items[id].positions){
    const targets=suit(id)||suit(worn[s])?[1,3]:[s]
    if(targets.some(k=>usedSlots.has(k)||requirement(k)))continue
    const next=next51(worn,s,id),value=gearScore(gearProfile(next))
    if(value>score&&(!best||value>best.value))best={s,id,index,targets,next,value}
   }
  }
  if(!best)break
  for(const k of best.targets){usedSlots.add(k);worn[k]=best.next[k]}
  score=best.value
  plan.push(best)
  pool.splice(pool.findIndex(p=>p.index===best.index),1)
 }
 return {plan,worn}
}
function smart51(){
 const {plan,worn}=plan51()
 const before=gearProfile(),after=gearProfile(worn)
 const parts=plan.map(p=>`${slots[p.s]} · ${escape41(itemName(p.id))}`).join('<br>')
 modal('推荐换装',`<p>${parts||'背包里暂时没有能直接提高战力的装备。'}</p>${table51(before,after)}
 <small>逐件优先选择战力提升较大的装备。部分属性可能降低，请看变化后再确认。换下的装备保留，背包满时放入暂存。</small>`,
 [...(plan.length?[['确认换装 · '+plan.length+' 件',()=>{
  if(plan.some(p=>saved.bag[p.index]!==p.id))return smart51()
  for(const p of plan)wear(p.s,p.id,p.index)
  equippedView()
 },true]]:[]),['只填空位',()=>quickGear()],['返回背包',()=>backpack()]])
}
function eligible51(id){
 const it=items[id]
 return it?.base!=null&&it.grade<=1&&!it.plus&&!gearLocked(id)&&!saved.worn.includes(id)&&
  !Object.values(saved.skins41||{}).includes(id)&&!saved.gearRecords[id-gearStart]?.school
}
function duplicate51(id,kept){
 const it=items[id]
 if(!eligible51(id)||it.positions.length>1)return false
 return kept.some(k=>{
  const v=items[k]
  return k!==id&&v?.base===it.base&&v.setId===it.setId&&v.part===it.part&&v.profession===it.profession&&
   v.grade>=it.grade&&v.value>=it.value&&attackBonus(k)>=attackBonus(id)&&
   (!it.potential||v.potential?.[0]===it.potential[0]&&v.potential[1]>=it.potential[1])
 })
}
function salvage51(ids){
 const dust=ids.reduce((n,id)=>n+dustValue(items[id]),0)
 saved.dust+=dust
 const log=saved.salvage51??=[]
 log.unshift({ids,dust})
 log.length=Math.min(5,log.length)
 return dust
}
function auto51(id){
 if(!saved.auto51||!duplicate51(id,[...saved.worn,...saved.bag,...saved.reserve]))return 0
 return salvage51([id])
}
function restore51(){
 const batch=saved.salvage51?.[0]
 if(!batch||saved.dust<batch.dust)return
 saved.dust-=batch.dust;saved.salvage51.shift()
 for(const id of batch.ids){put(id);saved.lockedGear[id]=true}
 save();hub.flush47();manage51()
}
function manage51(){
 const kept=[...saved.worn,...saved.reserve],list=[]
 const candidates=saved.bag.filter(id=>id!=null).sort((a,b)=>gearScoreOf(b)-gearScoreOf(a))
 for(const id of candidates){
  if(duplicate51(id,kept))list.push(id)
  else kept.push(id)
 }
 const dust=list.reduce((n,id)=>n+dustValue(items[id]),0)
 const batch=saved.salvage51?.[0]
 modal('装备管理',`<p>背包 ${used()}/${capacity} · 暂存 ${saved.reserve.length} · 星尘 ${saved.dust}</p>
 <div class="safe51">🔒 史诗及以上默认锁定。批量分解只处理普通、优良的未强化重复装备，保留同款属性不低于它的装备。锁定、幻化中和已穿戴的物品不会分解。</div>
 <p>符合条件 ${list.length} 件 · 可得 ${dust} 星尘</p>
 <small>自动分解只针对新拾取的重复掉落。可按顺序撤销最近 5 批自动或批量分解，退回星尘后物品自动锁定。</small>
 ${batch?`<p>上次分解 ${batch.ids.length} 件 · ${batch.dust} 星尘${saved.dust<batch.dust?'（星尘不足）':''}</p>`:''}`,
 [['一键保护稀有及以上',()=>{
   for(const id of [...saved.bag,...saved.reserve,...saved.worn])if(items[id]?.grade>=2)saved.lockedGear[id]=true
   save();manage51();say('稀有及以上装备已锁定')
  }],
  ...(list.length?[['查看分解清单',()=>modal('确认分解 · '+list.length+' 件',
   `<p>${list.map(id=>escape41(itemName(id))+' · +'+dustValue(items[id])+' 星尘').join('<br>')}</p>`,
   [['取消',manage51],['分解并获得 '+dust+' 星尘',()=>{
    if(list.some(id=>!saved.bag.includes(id)||!eligible51(id)))return manage51()
    for(const id of list)saved.bag[saved.bag.indexOf(id)]=null
    salvage51(list);refill();save();hub.flush47();manage51()
   }]])]]:[]),
  ...(batch&&saved.dust>=batch.dust?[['撤销上次分解',restore51]]:[]),
  [saved.auto51?'关闭自动分解':'开启自动分解',()=>{
   if(!saved.auto51&&!confirm('将新掉落的普通、优良重复装备自动换成星尘？只保留最近 5 批撤销记录。'))return
   saved.auto51=!saved.auto51;save();manage51()
  }],['推荐换装',smart51,true],['返回背包',()=>backpack()]])
}
