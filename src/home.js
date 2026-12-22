// Achievements and the home screen. Progress is computed from the existing
// save so old characters unlock badges automatically on their next visit.
function homeAchievements(){
 const book=expeditionLog()
 const monsters=book.counts.reduce((a,b)=>a+b,0)
 const stars=islandLog(5).stars.length+islandLog(6).stars.length
 const gear=saved.bag.filter(id=>id!=null).length+saved.worn.filter(id=>id!=null).length
 const tries=Object.values(saved.isles||{}).reduce((a,l)=>a+(l?.tries||0),0)+(studyLog().total||0)
 const found=book.counts.slice(0,7).filter(Boolean).length
 return [
  ['初出茅庐','累计击败 20 只怪物',monsters,20],
  ['百战猎手','累计击败 100 只怪物',monsters,100],
  ['巡岛学者','怪物图鉴集齐 7 种',found,7],
  ['星尘旅者','收集 8 颗浮台星星',stars,8],
  ['套装收藏家','拥有 12 件装备',gear,12],
  ['星龙守护','宠物进化为晨光星龙',petStage(),3],
  ['星门征服者','通过星门秘境',book.clears,1],
  ['百题精通','累计作答 300 题',tries,300]
 ]
}
function homeMenu(){
 saved.home??={earned:{}}
 const list=homeAchievements(),earned=saved.home.earned
 let newly=0
 for(const [name,,now,goal] of list){
  if(now>=goal&&!earned[name]){earned[name]=true;newly++}
 }
 if(newly){saved.gems+=newly;coinSound();save()}
 const badges=list.map(([name,desc,now,goal])=>{
  const done=now>=goal
  return `<button class="badge${done?' earned':''}">${done?'🏅':'◇'} <b>${name}</b><br>${desc}<br><small>${Math.min(now,goal)}/${goal}</small></button>`
 }).join('')
 const stage=petStage(),pet=['🌱','🥚','🐲','🐉'][stage]
 const done=list.filter(([, ,now,goal])=>now>=goal).length
 modal(`荣耀家园 · ${saved.nickname||'小信使'}`,`<div class="homeScene">${pet} ${done?'✨':''}<br><b>已点亮 ${done}/${list.length} 枚徽章</b></div>
  <div class="homeBadges">${badges}</div>
  <div class="relicStats">水晶 ${saved.gems} · ${petSummary()}<br>怪物击败 ${homeAchievements()[1][2]} 只 · 浮台星星 ${islandLog(5).stars.length+islandLog(6).stars.length}/22</div>
  <small>徽章根据本机存档自动统计，每点亮一枚奖励 1 水晶。家园里的星龙会一直陪着你。</small>`,
  [['角色成长',growthMenu],['宠物培养',petMenu],['返回游戏',closePanel,true]])
}
