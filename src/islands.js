const ports=['创世冒险城','精灵森林岛','蘑菇童话岛','蔚蓝海洋岛','黄金遗迹岛','冰雪王国岛','天空神域岛']
const emblems=['⚓','🌱','🍄','🐚','🏺','❄️','🌙']
const districts=[
 '森林码头 蘑菇码头 海洋码头 遗迹码头 冰雪码头 天空码头',
 '精灵村庄 蜜桃邮局 彩虹花田 苹果果园 蓝水湖 古树森林 木桥峡谷 树根洞穴 水晶矿洞 云端花园 森林神殿 树精王座',
 '兔子村 萝卜田 牛奶铺 家庭小屋 花帽街 果汁店 蘑菇谷 鸟巢树 蜂蜜园 露珠湖 孢子塔 蘑菇王宫',
 '贝壳港 珊瑚坡 珍珠湾 海豚桥 灯塔村 海星滩 潮汐洞 海龟岛 船长室 鲸鱼港 深蓝宫 海王殿',
 '沙丘营地 日晷台 绿洲 驼队站 集市 金砂巷 太阳门 石碑林 秘密回廊 迷宫 古代祭坛 守卫神殿',
 '雪松镇 冰湖 极光桥 雪人村 温泉屋 冰雕园 冬青谷 雪山腰 冰晶洞 白熊堡 风雪塔 冰龙殿',
 '云端港 星图馆 浮空桥 晨星台 月华村 风之谷 飞艇厂 星尘井 雷鸣塔 时间门 天空城 星辰王座'
].map(s=>s.split(' '))

let voyage=null
const classicAtlas=$('atlas').onclick
$('atlas').textContent='六岛航海图 · M'
$('atlas').onclick=$('port').onclick=seaChart
function islandLog(g){
 const log=saved.isles[g]??={seen:[],won:[],tries:0}
 log.stars??=[]
 log.review??=[]
 if(g===5){
  log.mastered??=log.won.slice()
  log.snowNext??={}
  log.cleared??=[]
  log.tried??={}
  log.guards??={}
  log.hunt??={kills:0,chain:0,drops:[],bonus:{},pending:{}}
  log.wide=true
  if(!log.hunt.target){
   const hunt=log.hunt
   hunt.target=hunt.kills>=2?3:nextHuntTarget()
   if(hunt.kills>=3){
    hunt.kills=3
    hunt.station??=Math.max(0,Math.min(11,Math.round(((log.x||320)-320)/5400)))
   }
  }
  if(log.hunt.target===2&&log.hunt.kills<2)log.hunt.target=nextHuntTarget()
 }
 if(g===6){
  log.wide=true
  log.guards??={}
  log.mastered??=log.won.slice()
  log.hunt??={kills:0,chain:0,drops:[],bonus:{},pending:{}}
  // The same numeric IDs now refer to different questions. Keep world progress.
  if(!log.bank){
   log.previousBank={mastered:log.mastered,review:log.review,tries:log.tries}
   log.bank='yl6-03-07'
   log.mastered=[]
   log.review=[]
   log.tries=0
   log.hunt.pending={}
   if(log.expedition)delete log.expedition.trial
   for(const guard of Object.values(log.guards)){
    delete guard.id
    delete guard.queue
    delete guard.last
   }
  }
  if(!log.hunt.target){
   const hunt=log.hunt
   hunt.target=hunt.kills>=2?3:nextHuntTarget()
   if(hunt.kills>=3){
    hunt.kills=3
    hunt.station??=Math.max(0,Math.min(11,Math.round(((log.x||320)-320)/5400)))
   }
  }
  if(log.hunt.target===2&&log.hunt.kills<2)log.hunt.target=nextHuntTarget()
 }
 return log
}
function seaChart(){
 saved.isles??={}
 modal('六岛远征 · 选择年级','<div class="sea"></div><small>🔒 已锁定 · 进度为已通过地点数</small>',
 [['角色成长',growthMenu],['荣耀家园',homeMenu],['主城商街',cityMarket],['怪物图鉴',monsterBook],['每日委托',expeditionBoard],['关卡管理',()=>parentGate()],['经典三地图',()=>{leaveSea();classicAtlas()}],['返回',closePanel]])
 const sea=$('panel').querySelector('.sea')
 ports.forEach((name,g)=>{
  const b=document.createElement('button')
  const log=g&&islandLog(g),n=g?log.won.length:0
  b.innerHTML=emblems[g]+' '+(g?g+'年级 · ':'')+name+(g?`<progress max="12" value="${n}"></progress>${n}/12 ${n===12?'🏅':''}`:' · 六座码头')
   if(g&&log.review.length)b.append(` · 待复习 ${log.review.length}`)
   if(g&&islandLocked(g))b.prepend('🔒 ')
  b.onclick=()=>g?routePage(g):embark(0)
  sea.append(b)
 })
}
function routePage(g){
 const log=islandLog(g)
 const info=g===6?`<br>六上专项 ${log.mastered.filter(id=>id<bridgeStart).length}/${bridgeStart} · 五下复习 ${log.mastered.filter(id=>id>=bridgeStart).length}/${bridgeSets.flat().length}（每 10 题穿插 1 题）<br>每 3～5 只小怪一题 · ${huntSubject()}<br>↑↓ 攀爬 · J 群攻 · 1-4 技能`:''
  const snow=g===5?`<br>冰雪猎场 · 已答对 ${log.mastered.length}/${snowSets.flat().length} 题 · 击败守卫通关 · ↑↓ 攀爬 · J 群攻 · 1-4 技能`:''
  modal(ports[g],`<p>${g} 年级 · 探索 ${log.seen.length}/12 · 通过 ${log.won.length}/12 · 作答 ${log.tries} 次<br>跳上浮台收集星星 ${log.stars.length}/11 · 每颗 +1 水晶${info}${snow}</p><div class="route"></div>`,
   [['继续探索',()=>embark(g,log.x),true],
    ...(g===5?[['冰雪英语营',snowLab,true],['冰雪剧场',snowTheatre],['生活英语 120 题',()=>startSnowPractice(true)],['新增专项练习',startSnowPractice],['家长报告',snowReport],[`冰雪讨伐 ${log.cleared.length}/12`,snowBook]]:[]),
   ...(log.review.length?[[`复习错题（${log.review.length}）`,()=>lesson(g,log.review[0],true)]]:[]),
   ...(g===6?[['单元营地',studyCamp],['家长报告',studyReport],['猎场指南',huntGuide],['怪物图鉴',monsterBook],['星门线索',vaultClue]]:[]),
    ...(g>=5?[['训练营同步题 · 天罚券 × '+ticketCount(),()=>campPage(g)],['学习难度',adaptiveReport]]:[]),['荣耀家园',homeMenu],['返回航海图',seaChart]])
 districts[g].forEach((name,i)=>{
  const b=document.createElement('button')
  b.textContent=(log.review.some(id=>id%12===i)?'↻ ':log.won.includes(i)?'✓ ':log.seen.includes(i)?'◆ ':'')+name
   if(g===5)b.append(document.createElement('br'),`${snowTopics[i]} ${log.mastered.filter(id=>id%12===i).length}/${snowSets[i].length}`,document.createElement('br'),`${log.cleared.includes(i)?'🏆 ':i%4===3?'BOSS ':'⚔ '}${snowNames[i]}`)
   if(g===6){
     const count=log.mastered.filter(id=>id<bridgeStart&&id%12===i).length
   b.append(document.createElement('br'),`${skyTopics[i]} ${count}/${skySets[i].length}`,document.createElement('br'),`${log.guards[i]?.kills?'★ ':''}${skyType(i).name}`)
  }
  if(stageLocked(g,i))b.prepend('🔒 ')
  b.onclick=()=>embark(g,dock(i,g))
  $('panel').querySelector('.route').append(b)
 })
}
const FIELD=5400 // width of one sky/snow station field (5x the old 1080 spacing)
const dock=(i,g=voyage?.g)=>320+(g>=5?FIELD:540)*i
const guardianX=(i,g=voyage?.g)=>dock(i,g)+3975
// V7 saved the last dock in pixels on a half-width map; V15 widens grade five, V18 x5.
for(const g of [5,6]){
 const legacy=saved.isles?.[g]
 if(!legacy)continue
 if(!legacy.wide){
  if(legacy.x)legacy.x=320+(legacy.x-320)*2
  if(saved.sailing?.g===g&&saved.sailing.x)saved.sailing.x=320+(saved.sailing.x-320)*2
  legacy.wide=true
  save()
 }
 if(!legacy.big){
  if(legacy.x)legacy.x=320+(legacy.x-320)*5
  if(saved.sailing?.g===g&&saved.sailing.x)saved.sailing.x=320+(saved.sailing.x-320)*5
  legacy.big=true
  save()
 }
}
const cooldown=i=>Math.max(0,Math.ceil(((islandLog(voyage?.g||6).guards[i]?.until||0)-Date.now())/1000))
function guardianQuiz(enemy){
 if(enemy.vault)return vaultQuiz(enemy)
 const g=voyage?.g||6,i=enemy.i
 const log=islandLog(g)
 if(enemy.miss){
  const q=log.review[0]
  if(q==null)return guardianQuiz(huntChallenge(enemy.i))
  lesson(g,q,false,enemy)
  return
 }
 if(!enemy.hunt&&cooldown(i))return routePage(g)
 const guard=log.guards[i]??={}
  const holder=enemy.hunt?(log.hunt.pending[i]??={}):guard
 if(enemy.hunt&&!enemy.elite&&holder.id==null&&!holder.word&&(holder.campId||log.campNext)){
  const x=choiceRows(g).find(row=>row.id===holder.campId)||pickCamp(g,'choice')
  if(x){
   holder.campId=x.id;save()
   return campQuiz(g,x,enemy)
  }
  delete holder.campId
 }
 if(g===6&&holder.id==null&&!holder.word){
  const mixed=drawBridge(log,i,[guard.id,log.hunt.pending[i]?.id,log.mixes?.[i]?.dock])
  if(mixed!=null)holder.id=mixed
  save()
 }
 if(g===6&&enemy.hunt&&!holder.id&&(holder.word||studyLog().unit!=null)){
  holder.word??=nextWord(studyLog().unit)
  save()
  return wordBattle(holder.word,enemy)
 }
 if(g===5&&!holder.id){
  // Grade five keeps its cursor over the station's question bank.
  holder.id=snowQuestion(i)
  save()
 }
 if(g===6&&!holder.id){
  const ids=skySets[i].slice(1).map((_,j)=>i+12*(j+1))
  if(!guard.queue?.length){
   guard.queue=[]
   while(ids.length)guard.queue.push(ids.splice(Math.floor(Math.random()*ids.length),1)[0])
   if(guard.queue[0]===guard.last)guard.queue.push(guard.queue.shift())
  }
  const other=enemy.hunt?guard.id:log.hunt.pending[i]?.id
   const allowed=id=>id!==other&&id!==guard.last
   const due=studyLog().due
   let next=guard.queue.findIndex(id=>allowed(id)&&due['q'+id]&&dueNow(due['q'+id]))
   if(next<0)next=guard.queue.findIndex(allowed)
  holder.id=guard.queue.splice(Math.max(0,next),1)[0]
  save()
 }
 lesson(g,holder.id,false,enemy)
}
function embark(g,x=320){
 const station=g>=5?Math.max(0,Math.min(11,Math.floor((x-320)/5400))):Math.round((x-320)/540)
 if(stageLocked(g,station)){
  if(!voyage)embark(0)
  return blockedStage(g,station)
 }
 saved.isles??={}
 stop();closePanel()
 voyage={g,x,y:0,speed:0,dir:1}
  document.querySelector('main').classList.toggle('skyBattle',g>=5)
 markPort()
 if(g>=5)startSkyCombat(voyage)
 document.querySelector('main').classList.add('sailing')
}
function leaveSea(){
 voyage=null;delete saved.sailing;stop();save()
  document.querySelector('main').classList.remove('sailing','skyBattle')
 closePanel();guide()
}
function markPort(i=voyage.g>=5?Math.max(0,Math.min(11,Math.floor((voyage.x-320)/5400))):Math.round((voyage.x-320)/540)){
 const {g}=voyage
  voyage.i=i
 saved.sailing={g,x:dock(i)}
 if(g){
  const log=islandLog(g)
  if(!log.seen.includes(i))log.seen.push(i)
  log.x=dock(i)
 }
 save()
}
function visitPort(){
 if(!voyage||!$('shade').hidden)return
 const {g,i,x}=voyage
 if(g===0&&marketAt(x)>=0)return cityShop(marketAt(x))
 if(g>=5&&skyInteraction(voyage,true))return
 if(Math.abs(x-dock(i))>105)return g?routePage(g):seaChart()
  if(!g)return embark(i+1)
 if(g===6){
  const log=islandLog(6)
  if(log.mixes?.[i]?.dock==null){
   const id=drawBridge(log,i,[log.guards[i]?.id,log.hunt.pending[i]?.id])
   log.mixes[i].dock=id??i
   save()
  }
  return lesson(g,log.mixes[i].dock)
 }
  lesson(g,g===5?snowQuestion(i):i)
}
function lesson(g,id,review=false,enemy=null,theatre=false,round=null){
 const log=islandLog(g)
  const i=id%12,guard=g===6&&id>=12
  const row=g===6?skyRow(id):g===5?snowSets[i][Math.floor(id/12)]:lessons[g][i]
  const [prompt,answer,...others]=row
 const part=Math.floor(id/12)-52,scene=g===5&&part>=0&&part<4?snowScenes[i][0]:null
 const comic=scene?`<div class="snowComic"><strong>${scene[0]} ${scene[1]} · ${part+1}/4</strong><p>👧 Mia: ${scene[2]}</p><p>🦊 Pip: ${scene[3]}</p></div>`:''
 const started=studyClock()
 const options=[...others]
 options.splice(Math.floor(Math.random()*(others.length+1)),0,answer)
 const title=enemy?.miss?'错题怪 · 英语魔法':enemy?.vault?'星门试炼':enemy?.hunt?(enemy.elite?'精英破盾':'猎场挑战'):enemy?`${enemy.type.name} · 英语魔法`:review?'错题复习':districts[g][i]
 const chargeKey=g===6?'q'+id:`grade${g}-${id}`
    modal(round?.title||title,`${comic}<div class="spell">${enemy?.snow?`❄️ 破盾挑战 · 第 ${enemy.phase+1}/${enemy.phases} 题<br>`:scene?'':starPrompt(enemy,chargeKey)}<b>${prompt}</b></div>`,
 [...options.map(o=>[o,()=>{
    const ok=o===answer,first=ok&&!guard&&!round&&!log.won.includes(i)
   if(ok)chargeNova(chargeKey,enemy)
  const fresh=ok&&g===6&&!log.mastered.includes(id)
  if(fresh)log.mastered.push(id)
  if(ok)log.review=log.review.filter(q=>q!==id)
  else if(!log.review.includes(id))log.review.push(id)
  if(guard&&fresh){saved.gold+=2;coinSound()}
  log.tries++
  if(g===5&&ok){
   if(!log.mastered.includes(id))log.mastered.push(id)
    if(!review&&!round&&!theatre)log.snowNext[i]=(Math.floor(id/12)+1)%snowSets[i].length
  }
   if(g===6){
    if(ok&&!enemy&&!review&&log.mixes?.[i]?.dock===id)delete log.mixes[i].dock
   adaptiveFirst('q'+id,ok)
   recordStudy('q'+id,ok,started)
   if(ok)expeditionDay().correct++
  }
   if(g===5){
    adaptiveFirst('g5-'+id,ok)
    noteSnowLesson(id,ok,started)
   }
   if(!ok&&firstMiss($('panel').querySelector('.spell b'))){
    if(enemy){voyage.battle.streak=log.hunt.chain=0}
    save();return
   }
  if(first){log.won.push(i);saved.gold+=5;coinSound()}
  if(enemy?.vault)return vaultAnswer(enemy,id,ok,answer,fresh)
  if(enemy)return enemy.hunt?huntAnswer(enemy,id,ok,answer,fresh):skyAnswer(enemy,id,ok,answer,fresh)
   save()
    if(round)return round.finish(ok,answer,prompt)
    if(theatre)return modal(ok?'找到线索！':'再听一遍',`${comic}<p>${prompt}<br>正确答案：${answer}</p><small>${snowClues[i]}</small>`,
    [[ok?(part===3?'本集完成':'下一条线索'):'再试一次',()=>ok&&part===3?snowTheatre():lesson(5,ok?id+12:id,false,null,true),true],['返回剧场',snowTheatre]])
    const next=districts[g].map((_,j)=>(i+j+1)%districts[g].length).find(id=>!log.won.includes(id)&&!stageLocked(g,id))
  const back=()=>routePage(g)
  const action=!ok?['再试一次',()=>lesson(g,id,review)]:
   review?(log.review.length?['下一题',()=>lesson(g,log.review[0],true)]:['完成复习',back]):
   next===undefined?['查看岛屿进度',back]:['下一站',()=>embark(g,dock(next,g))]
  const note=!ok?'已记入错题本':(guard&&fresh?'金币 +2 · ':'')+(review?(log.review.length?`还剩 ${log.review.length} 题`:'本岛错题全部答对！'):'')
  const tip=g===5?snowHint(id):!ok&&g===6?studyHint(id):''
  modal(ok?'回答正确！':'再试试吧',`<p>${prompt}<br>正确答案：${answer}</p>${tip||(!ok&&adaptiveTier()===0?adaptiveHint(g===6?id:undefined):'')}<p>${first?'金币 +5 · ':''}通过 ${log.won.length}/12 ${log.won.length===12?'🏅 岛屿守护者':''}</p><small>${note}</small>`,
  [[...action,true],...(g===5&&ok&&!review?[[`本站下一题（${log.mastered.filter(q=>q%12===i).length}/${snowSets[i].length}）`,()=>lesson(5,snowQuestion(i))]]:[]),...(review?[['返回路线',back]]:[['返回岛屿',closePanel]]),['航海图',seaChart]])
  }]),...(scene?[['🔊 听对话',()=>speak(scene.slice(2).join(' '))]]:[]),...(g===5&&/[\u4e00-\u9fff]/.test(prompt[0])?[]:[['🔊 朗读',()=>speak(prompt)]]),['离开',theatre?snowTheatre:enemy?.snow?()=>embark(5,dock(i,5)):review||round?()=>routePage(g):closePanel]],options.length)
 setupAdventureHint($('panel').querySelector('.spell b'),g)
 if(g===1)speak(prompt)
}
$('visit').onclick=visitPort
 $('skyBag').onclick=()=>backpack()
 $('skyMap').onclick=seaChart
 $('skyGear').onclick=()=>equippedView()
 document.querySelector('main').addEventListener('click',e=>{
  const a=voyage
  if(!a||a.g<5||e.target.tagName!=='MAIN'||!$('shade').hidden)return
  if(a.g===5&&Math.abs(e.clientX/scale+fieldCamera(a,W/scale)-dock(a.i,5)+175)<55&&e.clientY/scale>=405&&e.clientY/scale<=550)return pipQuest(a.i)
  const x=a.x-fieldCamera(a,W/scale),y=545-a.y+(a.vault?0:a.rise||0)
  if(Math.abs(e.clientX/scale-x)<50&&e.clientY/scale>y-144&&e.clientY/scale<y)equippedView()
 })
 $('skyVitals').onclick=characterSheet
 $('skyGrow').onclick=growthMenu
  $('skyDaily').onclick=()=>voyage?.g===5?snowBook():expeditionBoard()
  $('skyLearn').onclick=()=>voyage?.g===5?snowLab():studyCamp()
 $('skyMore').onclick=skyMenu
 function skyMenu(){
  modal('冒险菜单',`<p>${ports[voyage.g]} · ${districts[voyage.g][voyage.i]}</p><div class="skyGrid"></div>
  <small>方向键或 WASD 移动攀爬 · 空格跳跃 · E 互动<br>按住 J 连击 · 1-4 技能 · U ${novaName()} · 数字键答题 · Esc 返回</small>`,
  [['继续冒险',closePanel,true]])
  const entries=[...(voyage.g>=5&&!voyage.vault?[['探索手册',worldBook]]:[]),['角色 C',characterSheet],['装备 I',equippedView],['装备图鉴',relicBook],['工坊',()=>workshop()],['宠物',petMenu],['图鉴 N',monsterBook],['传送 R',()=>routePage(6)],['星门',vaultClue],['家长报告',studyReport],['猎场指南',huntGuide]]
  entries.push(['学习难度',adaptiveReport],['家园',homeMenu],['关卡管理',()=>parentGate()],['存档备份',()=>backupMenu()],['切换角色',profiles])
   if(voyage.g!==6)entries[5]=['传送 R',()=>voyage.g?routePage(voyage.g):seaChart()]
   if(voyage.g===5){
    entries[4]=['冰雪讨伐 N',snowBook]
    entries.splice(6,3,['专项练习',startSnowPractice],['小皮的委托',pipAlbum],['家长报告',snowReport])
    $('panel').querySelector('small').textContent='按住 J 连击 · 1-4 技能 · 空格跳跃 · U '+novaName()+' · E 互动'
   }
  const grid=$('panel').querySelector('.skyGrid')
  for(const [name,open] of entries){
   const button=document.createElement('button')
   button.textContent=name;button.onclick=open;grid.append(button)
  }
 }
function hop(){if(voyage.speed===0){voyage.climb=null;voyage.grab=.32;voyage.speed=740}}
function skyTrail(g,i){
 if(g>=5)return fieldDecks(i)
 const h=88+((g+i)%3)*13
 return [[dock(i)+155,h],[dock(i)+318,h+96]]
}
function trailStep(a,dt){if(a.g>=5&&!a.vault)return worldStep(a,dt)
 if(a.g>=5&&!a.vault&&climbSky(a,dt))return
 const from=a.y
 a.speed-=1700*dt
 a.y=from+a.speed*dt
 if(a.y<=0)a.y=a.speed=0
 if(!a.g||a.vault)return
 const i=Math.floor((a.x-320)/(a.g>=5?5400:540))
 if(i<0||i>=(a.g>=5?12:11))return
 const log=islandLog(a.g)
 for(const [x,h] of skyTrail(a.g,i)){
  if(Math.abs(a.x-x)<=(a.g>=5?212:73)&&from>=h&&a.y<=h){a.y=h;a.speed=0}
 }
 const [x,h]=skyTrail(a.g,i)[1]
 if(i<11&&Math.abs(a.x-x)<(a.g>=5?45:45)&&Math.abs(a.y-h)<55&&!log.stars.includes(i)){
  log.stars.push(i);saved.gems++;save();coinSound()
 }
}
$('jump').addEventListener('pointerdown',e=>{
 if(voyage){e.stopImmediatePropagation();hop()}
},true)
 window.addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey||e.isComposing||$('wordCard')?.open)return
 if(($('shade').hidden||$('paperDoll')||$('packGrid'))&&['KeyB','KeyI'].includes(e.code)){
  e.preventDefault();e.stopImmediatePropagation()
  if(e.repeat)return
  const bag=e.code==='KeyB'
  if(!$('shade').hidden&&$(bag?'packGrid':'paperDoll'))closePanel()
  else if(bag)backpack()
  else equippedView()
  return
 }
 if(!$('shade').hidden&&(voyage||$('paperDoll')||$('packGrid')||$('gearTabs'))){
  if(e.repeat)return
  const panel=$('panel')
  const key=e.code.match(/^(?:Digit|Numpad)([1-4])$/)
  const choice=key&&panel.querySelector(`[data-choice="${key[1]}"]`)
  const target=e.code==='Escape'?panel.querySelector('[data-return]'):choice
  if(target){e.preventDefault();e.stopImmediatePropagation();target.click()}
  return
 }
 if(!$('shade').hidden)return
 if(e.code==='KeyM'){e.stopImmediatePropagation();seaChart();return}
 if(!voyage)return
 e.stopImmediatePropagation()
 if(e.repeat)return
 keys[e.code]=true
 if(e.code==='Space'){e.preventDefault();hop()}
 if(e.code==='KeyE')visitPort()
 if(e.code==='KeyC')characterSheet()
  if(e.code==='KeyT')$('skyDaily').click()
  if(e.code==='KeyL')$('skyLearn').click()
 if(e.code==='KeyR')voyage.g?routePage(voyage.g):seaChart()
 if(e.code==='Escape')skyMenu()
  if(e.code==='KeyN')voyage.g===5?snowBook():monsterBook()
 if(e.code==='KeyG')growthMenu()
  if(voyage.g>=5&&e.code==='KeyJ')skyAttack(false)
  if(voyage.g>=5&&e.code==='KeyK')skyAttack(true)
  if(voyage.g>=5){
   const digit=e.code.match(/^(?:Digit|Numpad)([1-4])$/)
   if(digit)skyAttack(Number(digit[1])-1)
  }
 if(voyage.g>=5&&e.code==='KeyU')releaseNova()
},true)
function skyLandmark(x,i,t){
 const palette=['#67e0ed','#ffa66d','#b7a2ff'],accent=palette[Math.floor(i/4)]
 const y=427-12*(i%4)
 box(x-36,y,72,545-y,8,'#504b91')
 box(x-29,y,49,545-y,5,'#7268b2')
 for(let k=0;k<3;k++)box(x-23+18*k,y+18,10,34,5,'#ffe999')
 for(let k=0;k<3;k++)box(x-49+k*9,y-k*12,98-k*18,13,5,accent)
 oval(x,y-45,15,15,'#fff6b5')
 text(['⚓','✧','➤','☀','⚖','✈','⚙','♥','ϟ','◷','♫','♛'][i],x,y-38,19,'#473275')
}
function islandFrame(dt){
 const a=voyage,{g}=a,w=W/scale,t=clock
 const left=g>=5?dock(a.i)-1075:50
 const end=g>=5?dock(a.i)+4950:dock(districts[g].length-1)+300
 const dir=$('shade').hidden?Math.sign(dx+!!(keys.KeyD||keys.ArrowRight)-!!(keys.KeyA||keys.ArrowLeft)):0
 if(dir)a.dir=dir
 const previous=a.x
 a.x=Math.max(left,Math.min(end,a.x+dir*dt*(345+(g>=5?stat('speed'):0))*(a.slowUntil>Date.now()?.55:1)))
 if(g&&g<5&&dir){
  const next=Math.round((a.x-320)/540)
  if(stageLocked(g,next)){a.x=previous;blockedStage(g,next)}
 }
 if($('shade').hidden)trailStep(a,dt)
 const station=g>=5?Math.max(0,Math.min(11,Math.floor((a.x-320)/5400))):Math.round((a.x-320)/540)
 if(g<5&&station>=0&&station<districts[g].length&&Math.abs(a.x-dock(station))<=105&&station!==a.i)markPort()
 const nearPort=Math.abs(a.x-dock(a.i))<=105
 let visit=nearPort?(g?'挑战':'登船')+' · E':(g?'岛内传送 · E':'航海图')
 const gate=g>=5&&skyInteraction(a,false)
 if(gate)visit=gate
 if(!g&&marketAt(a.x)>=0)visit=marketNames[marketAt(a.x)]+' · E'
 if($('visit').textContent!==visit)$('visit').textContent=visit
 $('visit').classList.toggle('nearby',!!gate||nearPort)
  if(g>=5&&$('shade').hidden)tickSkyCombat(a,dt)
 const shake=a.battle?.shake>0?Math.sin(t*95)*Math.min(7,a.battle.shake*36):0
 const cam=(g>=5?fieldCamera(a,w):Math.max(0,Math.min(end-w+50,a.x-w*.43)))+shake
 const hue=[195,163,328,202,34,215,260][g]
 box(0,0,w,760,0,grad(0,570,`hsl(${hue},63%,55%)`,`hsl(${hue},78%,87%)`,'#fff3cf'))
 if(g>=5){
  drawFieldSky(a,w,t)
  for(let j=0;j<55;j++){
   const sx=((j*173-cam*.09)%w+w)%w,sy=22+j*79%290
   oval(sx,sy,1.6+Math.sin(t+j),1.6+Math.sin(t+j),'#fff7ca')
  }
 }
 oval(w*.74,170,66,66,'#fff6ce')
 for(let j=0;j<25;j++){
  const x=j*214-(g>=5?(cam-dock(a.i)):cam)*.28
  oval(x,500,165,115+95*Math.sin(j*7),`hsla(${hue},48%,48%,.38)`)
  oval(x+25+15*Math.sin(t*.25),155+45*Math.sin(j),86,19,'#ffffff99')
 }
  const rise=g>=5&&!a.vault?a.rise||0:0
 c.save();c.translate(0,rise)
  box(0,465,w,295,0,g>=5?(g===6?'#c5b5ed':'#dff1ff'):'#48b8ca')
  if(g===5)snowLandscape(w,cam,t)
 if(g>=5)for(let j=0;j<w/110+2;j++)oval(j*110-cam*.15%110,490,95,51+14*Math.sin(j),'#fff7ed')
 c.save();c.translate(-cam,0)
 for(let j=Math.floor(cam/80);j<(cam+w)/80+1;j++){
  const x=j*80
  if(x<cam-90||x>cam+w+90)continue
  box(x,545,81,216,0,`hsl(${g===5?203:26},40%,${38+j%3*3}%)`)
  box(x,545,81,22,4,['#e3aa65','#8ad664','#ffa1b4','#ffdf95','#ffc668','#effaff','#d1adff'][g])
  oval(x+28,591+j%3*28,13,7,'#ffffff29')
 }
 // Foreground decoration borrowed from the classic three maps.
 for(let j=Math.floor(cam/64);j<(cam+w)/64+1;j++){
  const x=j*64
  if(x<cam-70||x>cam+w+70)continue
  const pick=((j*7+g*13)%12+12)%12
  if(g===6){
   if(pick===0)crystal(x,541,.46)
   else if(pick===3)flower(x,540,.5,['#ffcf40','#ff8fb0','#9fd6ff','#b7ff9e'][(j+g)%4])
   else if(pick===6)at(x,543,.34,()=>{for(let i=-1;i<=1;i++)oval(i*14,3,10,8,'#b9f0cf');oval(0,-8,12,10,'#8fd0a0')})
   else if(pick===9)sparkle(x,535,.5)
  }else if(g===5){
   if(pick===0)at(x,541,.5,()=>path('M-13 0 V-34 L0 -60 L14 -34 V0Z','#e6f7ff','#7fb6e0',3))
   else if(pick===3)flower(x,540,.45,'#ffffff')
   else if(pick===6)at(x,543,.4,()=>{path('M-18 0 L0 -66 L18 0Z','#4f8f72','#357055',3);path('M-10 -20 L0 -66 L10 -20 L6 -32 L0 -26 L-6 -32Z','#ffffff')})
   else if(pick===9)sparkle(x,536,.5)
  }
 }
 districts[g].forEach((name,i)=>{
  if(g>=5&&(a.vault||i!==a.i))return
  const x=dock(i)
  if(x<cam-(g>=5?4200:420)||x>cam+w+1600)return
  if(g===1||g===2)groveTree(x+175,545,.82,g===2)
  else if(g===4)at(x+140,545,1,()=>path('M-110 0L0 -205L110 0Z','#e7a44b','#b97644',4))
   else if(g===5)snowLandmark(x+154,i)
  else if(g===6)skyLandmark(x-112,i,t)
  else if(g)text(emblems[g],x+164,485+9*Math.sin(t+i),94,milk)
  if(g&&g<5&&i%3===0)cottage(x-153,545,.62,false)
  if(g>=5){}
  else if(g&&i<11){
   const trail=skyTrail(g,i)
   for(const [sx,h] of trail){
    box(sx-72,545-h,144,22,10,'#825346')
    box(sx-74,541-h,148,13,6,g===5?'#e9fcff':'#b5e96f')
   }
   const [sx,h]=trail[1]
   if(!islandLog(g).stars.includes(i)){
    oval(sx,492-h,27,27,'#ffef7b88')
    text('⭐',sx,503-h+5*Math.sin(t*4),34)
   }
  }
   if(g>=5)spriteFit(['ms_npc1','ms_npc2','ms_npc3'][i%3],x+65,546+Math.sin(t*2+i)*2,62)
   else if(g)sprite('character_'+['pink','yellow','purple'][i%3]+'_idle',x+65,546,84,110+3*Math.sin(t*3))
  const done=g&&islandLog(g).won.includes(i)
  box(x-96,312,192,43,16,done?'#176950':'#283855ed')
  text((stageLocked(g,i)?'🔒 ':done?'✓ ':'')+name,x,341,21,milk)
   if(!done&&g!==5)questBadge(x+65,400,t)
 })
  if(!g)drawMarket(t)
 if(g>=5){if(!a.vault)drawWorld(a,cam,w,t);drawFieldGates(a,t);drawHunt(a,cam,w);drawSkyEnemies(a,cam,w)}
 const old=[px,py,moving,grounded,facing]
 px=a.x;py=a.y;moving=!!dir;grounded=!a.speed;facing=a.dir
 courier(t)
 if(g===6&&islandLog(6).expedition?.title){
  box(a.x-55,351-a.y,110,26,12,'#422460df')
  text(islandLog(6).expedition.title,a.x,370-a.y,16,'#fff2a7')
 }
 if(g===6)drawDragon(t)
 if(g>=5)drawSkyAttack(a)
 ;[px,py,moving,grounded,facing]=old
 c.restore()
 c.restore();drawPlayerHits(a.x-cam,545+rise-a.y-(g===6&&islandLog(6).expedition?.title?52:0))
  if(g>=5)return drawSkyStatus(a)
 const bw=Math.min(390,w*.65)
 c.save()
 if($('skyTools').getBoundingClientRect().left<(bw+30)*scale)c.translate(0,$('skyTools').getBoundingClientRect().bottom/scale)
 box(18,22,bw,80,20,'#203553e8')
 text(a.vault?`星门秘境 · 第 ${a.vault.stage+1}/${vaultBosses.length} 关`:(g===6?districts[6][a.i]:ports[g])+(g?' · '+islandLog(g).won.length+'/12 · ★ '+islandLog(g).stars.length+'/11':''),18+bw/2,53,21,milk)
  text(g===6?`J 攻击 · K ${job()[3]} · N 图鉴 · 空格跳跃`:g?'← → 移动 · 空格跳跃 · E 互动':'码头间有商店 · 靠近按 E 互动',18+bw/2,81,16,'#ffdd89')
 c.restore()
}
