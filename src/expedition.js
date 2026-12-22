// Coordinates remain compatible with V8/V9 saves; each dock now loads its own field.
const skyFields=[
 ['#18639c','#7ce7f3',352,135,536,270],
 ['#30246b','#998deb',312,120,480,255],
 ['#126484','#56cfb7',398,145,525,260],
 ['#e66b59','#ffd668',345,115,475,260],
 ['#514377','#e39aca',371,140,548,275],
 ['#218995','#a2e9cc',297,130,447,245],
 ['#855074','#ffad68',395,136,500,281],
 ['#293278','#ab84dd',315,148,491,267],
 ['#1b2355','#527ac3',376,120,520,265],
 ['#4c277e','#ee90ac',350,148,462,290],
 ['#232567','#7c8ad5',290,115,466,243],
 ['#171332','#b55a86',403,142,548,287],
]
function originalDecks(i){
 const [,,x,h,u,v]=skyFields[i],left=dock(i)
 return [[left+x,h],[left+u,v]]
}
 function fieldCamera(a,w){
 const left=dock(a.i)-1075,right=dock(a.i)+4950
 // Keep the player between the thumb controls, even at the ends of short screens.
 if(H<=540&&W>H)return a.x-w*.43
 return Math.max(left,Math.min(right-w,a.x-w*.43))
}
function drawFieldSky(a,w,t){
 const night=a.i%3===2
 const [top,bottom]=a.vault?['#160c35','#67319f']:a.g===5?['#5f9fd6','#eef8ff']:skyFields[a.i]
 const glow=a.vault?'#eb87cf':a.g===5?'#ffffff':night?'#e6c9ff':'#ffe2bc'
 box(0,0,w,550,0,grad(0,540,top,bottom,glow))
 const px=(a.x-dock(a.i))*.1,base=w*.5
 // Far layer: mountains, cloud banks or night towers.
 for(let j=-2;j<8;j++){
  const x=base+j*148-px*.55
  const h=150+72*Math.sin(j*7+a.i)+6*Math.sin(t+j)
  if(a.vault||night){
   box(x,442-h,54,h+60,6,'#2714554d')
   for(let k=0;k<3;k++)box(x+8+k*14,460-h,6,28,3,'#ffeda761')
  }else if(a.g===5){
   at(x,478+h*.2,.72,()=>{path('M-128 0 L0 -218 L128 0Z','#bfe0f2','#6f97c4',4);path('M-42 -118 L0 -218 L46 -118 L22 -154 L-6 -124 L-28 -160Z','#ffffff')})
  }else if(a.i%3===1){
   oval(x,388-h,72,14,'#fff6ce55');oval(x,383-h,50,23,'#fff6ce55')
   line('#ffffff42',3,x-10,390-h,x-38,480,x+21,480,x+12,390-h)
  }else{
   oval(x,466,130,h,top+'54');oval(x,468-h,37,11,'#fff4ce66')
  }
 }
 // Mid layer: floating isles with windmills, crystals or snow pines.
 for(let j=-1;j<5;j++){
  const x=base+j*200-px
  const y=432+26*Math.sin(j*5+a.i)
  const k=.55+.13*Math.sin(j*2)
  if(a.g===5){
   at(x,y+8,k,()=>{path('M-30 0 L0 -86 L30 0Z','#3f7d5e','#2c5a43',3);path('M-20 -20 L0 -86 L20 -20 L10 -38 L0 -28 L-10 -38Z','#ffffff')})
  }else if(a.vault||night){
   if(j%2)crystal(x,y,k);else oval(x,y+88,80,22,'#39235a55')
  }else{
   oval(x,y+86,104,26,'#3d2a5c55');oval(x,y+80,96,22,'#8fd3c0')
   if(j%2===0)mill(x,y+96,k,t)
   else at(x,y+70,k,()=>{for(let i=-1;i<=1;i++)oval(i*26,8,20,13,'#d8ffe9');oval(0,-18,24,18,'#9ce0a8')})
  }
 }
}
function fieldGate(x,y,label,color,t){
 oval(x,y-47,37+Math.sin(t*3)*3,56,color)
 oval(x,y-47,28,47,'#281c63')
 for(let j=0;j<8;j++)oval(x+Math.cos(t+j)*21,y-47+Math.sin(t+j)*37,3,3,'#fff1ab')
 box(x-54,y-135,108,29,11,'#302158ea')
 text(label,x,y-115,15,'#fff4ca')
}
function drawFieldGates(a,t){
 const x=dock(a.i)
 if(a.vault){
  fieldGate(x,545,'退出秘境','#9bebff',t)
  return
 }
 fieldGate(x-880,545,'回主城','#71eae7',t)
 if(a.g===5){
  at(x-175,545,1,()=>drawPip(c,t))
  box(x-237,410,124,29,11,'#302158ea')
  text('小皮的委托',x-175,430,16,'#ffe795')
 }
 fieldGate(x+4730,545,a.i===11?(a.g===6?'回云端港':'回雪松镇'):'下一站','#ffcf76',t)
 if(a.g===6){
  const [u,v]=fieldDecks(a.i)[1]
  if(vaultUnlocked())fieldGate(u+163,545-v,'星门秘境','#fc93ef',t)
  else text('✧',u+163,510-v,25+4*Math.sin(t*2),'#fffdc4')
 }
}
function skyInteraction(a,activate){if(!a.vault){const hit=worldAction(a,activate);if(hit)return hit}
 const g=a.g,[u,v]=fieldDecks(a.i)[1],x=a.x-dock(a.i)
 let label,action
 if(a.vault){
  label='退出秘境';action=()=>modal('离开星门？','<p>下次将从第一关重新挑战。</p>',[['退出秘境',exitVault],['继续战斗',closePanel,true]])
 }else if(x<-540){label='回主城';action=()=>embark(0,dock(5,0))}
  else if(g===5&&Math.abs(x+175)<69&&a.y<95){label='小皮委托';action=()=>pipQuest(a.i)}
  else if(x>=4430){label=a.i===11?(g===6?'回云端港':'回雪松镇'):'下一站';action=()=>embark(g,dock((a.i+1)%12,g))}
 else if(g===6&&Math.abs(a.x-u-163)<57&&Math.abs(a.y-v)<47){label='星门';action=vaultClue}
 else return ''
 if(activate)action()
 return label+' · E'
}
const marketNames=['武器店','防具店','药水店','铁匠铺','冒险公会']
const marketX=i=>dock(i,0)+270
const marketAt=x=>marketNames.findIndex((_,i)=>Math.abs(x-marketX(i))<105)
function drawMarket(t){
 marketNames.forEach((name,i)=>{
  const x=marketX(i)
  cottage(x,545,.72,i%2===0)
  box(x-70,283,140,39,12,'#5b304aee')
  text(name,x,310,20,'#fff1a6')
  text(['⚔️','🛡️','🧪','🔨','📖'][i],x,381+Math.sin(t*2)*4,33)
 })
}
function cityMarket(){
 modal('创世冒险城 · 商街',`<p>安全区 · 金币 ${saved.gold} · 生命 ${life}/${maxHP()}</p><div class="cityShops"></div><small>选择店铺直接抵达。沿街有六座年级码头，按 E 登船。</small>`,
  [['前往六年级码头',()=>embark(0,dock(5,0))],['返回航海图',seaChart]])
 marketNames.forEach((name,i)=>{
  const button=document.createElement('button')
  button.textContent=name
  button.onclick=()=>{embark(0,marketX(i));cityShop(i)}
  $('panel').querySelector('.cityShops').append(button)
 })
}
function cityShop(i){
 if(i===3)return workshop()
 if(i===4)return expeditionBoard()
 const actions=[]
 if(i===2){
  if(life<maxHP()&&saved.gold>=4)actions.push(['恢复生命 · 4 金币',()=>{
   if(saved.gold>=4&&life<maxHP()){saved.gold-=4;life=maxHP();save();coinSound()}
   cityShop(i)
  }])
  if(!saved.shield&&saved.gold>=10)actions.push(['购买护盾 · 10 金币',()=>{
   if(saved.gold>=10&&!saved.shield){saved.gold-=10;saved.shield=true;save();coinSound()}
   cityShop(i)
  }])
 }else{
  for(const id of (i===0?[2,5,8]:[0,1,3,4,6,7])){
   const fee=6+Math.floor(id/3)*7
   actions.push([`${itemName(id)} · ${fee} 金币`,()=>{
    const canBuy=()=>used()<capacity&&saved.gold>=fee
    modal(itemName(id),`<p>${effect(id)} · 通用装备</p><p>价格 ${fee} 金币 · 持有 ${saved.gold}</p>
     <small>${used()===capacity?'背包已满':saved.gold<fee?'金币不足':'购买后可在背包穿戴'}</small>`,
     [...(canBuy()?[['确认购买',()=>{
      if(!canBuy())return cityShop(i)
      const piece=makeGear(id)
      saved.gold-=fee;put(piece);save();coinSound();backpack(saved.bag.indexOf(piece))
     },true]]:[]),['返回店铺',()=>cityShop(i)]])
   }])
  }
 }
 modal(marketNames[i],`<p>金币 ${saved.gold} · 生命 ${life}/${maxHP()}${saved.shield?' · 护盾已生效':''}</p>
  <small>${i===2?'花 4 金币立即回满生命，10 金币购买一次性护盾。仅显示当前可购买的服务。':'基础装备无职业限制。套装可在猎场获得或到铁匠铺制作。'}</small>`,
  [...actions,['打开背包',()=>backpack()],['逛商街',cityMarket],['返回主城',closePanel]])
}
function expeditionLog(){
 saved.isles??={}
 const log=islandLog(6)
 if(!log.expedition){
  const counts=skyTypes.map(()=>0)
  for(let i=0;i<12;i++)counts[skyType(i).idx??skyTypes.indexOf(skyType(i))]+=log.guards[i]?.kills||0
  log.expedition={counts,elites:0,clears:0,title:''}
 }
 return log.expedition
}
function expeditionDay(){
 const book=expeditionLog(),date=dayKey()
 if(book.daily?.date!==date)book.daily={date,kills:0,correct:0,claimed:false,vault:false}
 return book.daily
}
function recordMonster(m){
 const book=expeditionLog()
 book.counts[m.type.idx??skyTypes.indexOf(m.type)]++
 if(m.elite)book.elites++
 expeditionDay().kills++
}
function monsterBook(){
 const book=expeditionLog(),n=book.counts.filter(Boolean).length
 const moves=['跳跃近战','空中追击','弹跳近战','远程电球','重甲近战','蓄力冲锋','远程龙焰']
 const rows=skyTypes.map((type,k)=>{
  const sites=districts[6].filter((_,i)=>skyType(i)===type).join('、')
  return `<button data-monster="${k}"><b>${book.counts[k]?'★':'◇'} ${type.name} · Lv.${type.lv}</b><br>${moves[k]} · 击败 ${book.counts[k]} 次<br>${relicSets[k].name}套装 · ${sites}</button>`
 }).join('')
 modal(`怪物图鉴 · ${n}/7`,`<div class="bestiary">${rows}</div><small>选择怪物前往它驻守的第一处猎场。击败次数包含同种小怪。</small>`,
  [['每日委托',expeditionBoard],['返回航海图',seaChart],['关闭',closePanel]])
 for(const btn of $('panel').querySelectorAll('[data-monster]')){
  const index=skyTopics.findIndex((_,i)=>skyType(i)===skyTypes[+btn.dataset.monster])
  btn.onclick=()=>embark(6,dock(index,6))
 }
}
function expeditionBoard(){
 const book=expeditionLog(),d=expeditionDay()
 const titles=[['初露锋芒',book.counts.some(Boolean),'首次击败怪物'],['百战猎手',book.counts.reduce((a,b)=>a+b,0)>=100,'累计击败 100 只'],['巡岛学者',book.counts.slice(0,7).every(Boolean),'集齐原版 7 种'],['图鉴大师',book.rewards?.master,'完成三组图鉴'],['星门旅者',book.clears>0,'通过星门秘境']]
 const ready=d.kills>=5&&d.correct>=3&&!d.claimed
 const actions=ready?[['领取委托奖励',()=>{
  if(d===expeditionDay()&&!d.claimed){d.claimed=true;saved.gold+=20;saved.dust+=4;save();coinSound()}
  expeditionBoard()
 },true]]:[]
 for(const [title,earned] of titles)if(earned)actions.push([book.title===title?'卸下 '+title:'佩戴 '+title,()=>{
  book.title=book.title===title?'':title;save();expeditionBoard()
 }])
 modal('冒险公会 · 每日委托',`<p>六年级猎场击败 ${Math.min(5,d.kills)}/5 只怪物 · 答对 ${Math.min(3,d.correct)}/3 题</p>
  <div class="relicStats">20 金币 + 4 星尘 · ${d.claimed?'今天已领取':ready?'可以领取':'当地时间午夜重置'}</div>
  <p>击败精英 ${book.elites} 次 · 秘境通关 ${book.clears} 次</p>
  <small>${titles.map(([name,yes,rule])=>`${yes?'★':'◇'} ${name} · ${rule}`).join('<br>')}</small>`,
  [...actions,['每日学习',studyCamp],['怪物图鉴',monsterBook],['星门线索',vaultClue],['关闭',closePanel]])
}
// Name, field archetype, level and shield count. Keep the entrance dock as the map coordinate.
const vaultBosses=[
 ['云团王',0,1,1],['金翅蜂后',1,3,1],['星菇长老',2,5,1],
 ['疾风翼王',1,7,1],['雷鸣精灵',3,8,2],['熔岩巨像',4,10,2],
 ['寒晶守卫',4,12,2],['风暴领主',3,14,3],['暗影骑士',5,15,3],['星门龙皇',6,20,5]
].map(([name,idx,lv,phases])=>({name,idx,lv,phases}))
function vaultStats(stage,scale){
 const boss=vaultBosses[stage],segment=enemySegment(boss.lv,scale)
 return {...boss,segment,hp:segment*boss.phases}
}
function vaultUnlocked(){return islandLog(6).stars.length>=3}
function vaultClue(){
 const d=expeditionDay(),ready=vaultUnlocked()
 const atGate=voyage?.g===6&&!voyage.vault&&skyInteraction(voyage,false)==='星门 · E'
 modal('星门秘境',`<p>收集 3 颗不同猎场的浮台星星，点亮上层平台右端的星门。</p>
  <p>已收集 ${islandLog(6).stars.length}/11 · ${ready?'星门已开启':'继续收集星星'}</p>
  <small>连续挑战 ${vaultBosses.length} 位首领，每层护盾需答对一题。中途退出将从头挑战。每日首次通关奖励 30 金币、8 星尘和 3 水晶。${d.vault?'今天已领取。':''}</small>
  <details><summary>查看首领等级与血量（当前难度）</summary>${vaultBosses.map((_,i)=>{
   const s=vaultStats(i,adaptiveScale())
   return `<div>${i+1}. Lv.${s.lv} ${s.name} · HP ${s.hp} · ${s.phases} 层盾</div>`
  }).join('')}</details>`,
  [...(ready&&atGate?[['进入秘境',enterVault,true]]:[]),['选择猎场',()=>routePage(6)],['关闭',closePanel]])
}
function enterVault(){
 if(stageLocked(6,'vault'))return modal('🔒 星门秘境已锁定','<p>请家长在六年级关卡管理中开放秘境。</p>',[['关卡管理',()=>parentGate(6)],['返回',closePanel]])
 const a=voyage
 if(!a||a.g!==6||a.vault||!vaultUnlocked()||skyInteraction(a,false)!=='星门 · E')return
 if(huntDue(huntLog()))return guardianQuiz(huntChallenge(huntLog().station))
 a.vault={stage:0,scale:adaptiveScale(),used:[]}
 nextVaultStage()
}
function nextVaultStage(){
 const a=voyage,b=a.battle
 stop();closePanel()
 a.x=guardianX(a.i)-165;a.y=a.speed=0;a.climb=null
 const m=newSkyEnemy(a.i),{idx,name,lv,hp,segment,phases}=vaultStats(a.vault.stage,a.vault.scale)
 Object.assign(m,{type:{...skyTypes[idx],idx,name,lv},segment,hp,phases,vault:true})
 delete b.starfall
 Object.assign(b,{pack:[],foes:[m],shots:[],effects:[],grace:2,held:false,delay:0,skill:0,fx:0})
 skyHint(`${name} · Lv.${lv} · ${phases} 层护盾`)
}
function exitVault(){embark(6,dock(voyage.i,6))}
function vaultQuiz(m){
 const book=expeditionLog(),stage=voyage.vault.stage
 book.trial??={}
 if(!book.trial[stage]||voyage.vault.used.includes(book.trial[stage])){
  const theme=voyage.vault.used.length%skySets.length
  const ids=skySets[theme].slice(1).map((_,j)=>theme+12*(j+1)).filter(id=>!voyage.vault.used.includes(id))
  book.trial[stage]=drawBridge(book,'vault',voyage.vault.used)??ids[Math.floor(Math.random()*ids.length)]
  save()
 }
 lesson(6,book.trial[stage],false,m)
}
function vaultAnswer(m,id,ok,answer,fresh){
 const a=voyage,book=expeditionLog()
 if(!a?.vault||a.battle.foes[0]!==m||book.trial[a.vault.stage]!==id)return
 if(!ok){
  a.battle.streak=huntLog().chain=0;save()
  const feedback=skyHurt(m,true,answer)
  if(feedback)modal('幻影反击',`<p>${feedback} · 正确答案：${answer}</p>${studyHint(id)}`,[['再试一次',()=>vaultQuiz(m),true],['退出秘境',exitVault]])
  return
 }
  delete book.trial[a.vault.stage]
  a.vault.used.push(id)
  const reward=huntCombo(a.i)+(fresh?' · 新题 +2 金币':'')
  m.phase++;m.hp=(m.phases-m.phase)*m.segment;m.combo=0
  if(m.hp>0){
   m.wind=m.dash=0;m.rest=1.5
   a.battle.shots=[];a.battle.grace=2
   save();coinSound()
   return modal('击破一层护盾',`<p>${m.type.name} · 剩余 ${m.phases-m.phase} 层护盾 · HP ${m.hp}</p><p>${reward}</p>`,
    [['继续战斗',closePanel,true],['退出秘境',exitVault]])
  }
  a.battle.foes=[];a.battle.shots=[]
  if(a.vault.stage<vaultBosses.length-1){
   a.vault.stage++;save()
   const next=vaultStats(a.vault.stage,a.vault.scale)
   modal(`击败${m.type.name}`,`<p>${reward}</p><p>下一关：Lv.${next.lv} ${next.name} · HP ${next.hp} · ${next.phases} 层盾</p>`,[['进入下一关',nextVaultStage,true],['退出秘境',exitVault]])
  return
 }
 book.clears++
 const d=expeditionDay(),first=!d.vault
 if(first){d.vault=true;saved.gold+=30;saved.dust+=8;saved.gems+=3}
 // The final phantasm always drops a scaled boss weapon.
 const weapon=bossRelic(m)
 const packed=put(weapon)
 save();coinSound()
 modal('星门秘境通关',`<p>${reward}</p><p>${first?'首次通关奖励：30 金币 · 8 星尘 · 3 水晶':'今日首通奖励已领取'}</p><p>掉落：${itemName(weapon)}${packed?' · 已放入背包':' · 已暂存'}</p><small>可在每日委托佩戴「星门旅者」称号。</small>`,[['返回猎场',exitVault,true]])
}
