function verify(){
 let count=0
 function check(value,label){if(!value)throw Error(label);count++}
 function click(label){
  const button=[...$('panel').querySelectorAll('button')].find(b=>b.textContent===label)
  if(!button)throw Error('missing '+label+' / '+$('panel').textContent)
  button.click()
 }
 function stepFrames(n){
  for(let i=0;i<n&&$('shade').hidden;i++){
   clock+=.016;walk(.016);if($('shade').hidden)tickCombat(.016)
  }
 }
 function beat(i){
  const f=foes[i]
  px=enemyX(i,clock)-112;py=0;v=0;grounded=true;grace=99
  const phases=i===2?3:1
  for(let phase=0;phase<phases;phase++){
   check(f.hp===f.max,'full '+i+' '+phase)
   for(let j=0;j<12&&$('shade').hidden;j++){
    strike();stepFrames(26)
    if(j===0&&i===0&&!area)check(f.hp>0&&f.hp<f.max,'ordinary strike')
   }
   check(!$('shade').hidden&&!f.hp&&!defeated()[i],'quiz '+i+' '+phase)
   draw(clock)
   if(i===2){
    click(questions[i][phase][1])
    if(phase<2)check($('shade').hidden&&f.phase===phase+1,'phase')
   }else{
    if(!area&&i===0){
     click(questions[i][0][2]);check(!defeated()[i],'wrong')
    }
    for(const q of questions[i])click(q[1])
   }
  }
  check(defeated()[i]&&!alive(i),'victory')
  click('继续');collectDrop()
 }
 closePanel();draw(1);stepFrames(1)
 check(saved.gold===123,'import')
 $('atlas').click();click('经典三地图')
 check([...$('routes').children].filter(b=>!b.disabled).length===3,'all maps selectable')
 $('routes').children[2].click()
 check(area===2&&!cleared(0),'skip directly to last map')
 gateMenu();click(places[1]+' · 终点')
 check(area===1&&px===2410,'test teleport')
 travel(0)
 function slide(type,direction,pointerId=7,horizontal=0){
  const rect=pad.getBoundingClientRect()
  const capture=pad.setPointerCapture
  pad.setPointerCapture=()=>{}
  pad.dispatchEvent(new PointerEvent(type,{pointerId,clientX:rect.left+rect.width*(.5+horizontal*.4),clientY:rect.top+rect.height*(.5-direction*.4)}))
  pad.setPointerCapture=capture
 }
 function hold(direction){
  slide('pointerdown',0)
  slide('pointermove',direction)
  check(Math.abs(dy+direction)<.01&&dx===0,'drag '+direction)
  stepFrames(126)
  slide('pointerup',direction)
  check(stickId===null&&dy===0&&dx===0,'release '+direction)
 }
 slide('pointerdown',1);slide('pointermove',-1,8)
 check(dy<-.99,'ignore other finger')
 slide('pointermove',-1);check(dy>.99,'reverse')
 slide('pointermove',0,7,1);check(dx>.99&&dy===0,'right')
 slide('pointermove',0,7,-1);check(dx<-.99&&dy===0,'left')
 slide('pointermove',1,7,1);check(dx>.6&&dy<-.6&&Math.hypot(dx,dy)<1.001,'diagonal')
 slide('pointercancel',0);check(dx===0&&dy===0,'cancel')
 slide('pointerdown',-1);slide('lostpointercapture',0);check(dy===0,'capture lost')
 check(!$('verticalPad')&&pad.clientWidth===pad.clientHeight,'one round pad')
 battle(0);check($('shade').hidden,'no bypass')
 check(Object.values(art).every(img=>img.naturalWidth),'art')
 for(let n=0;n<3;n++){
  travel(n);check(area===n,'travel')
  for(const [x,lo,hi] of fields[n].climbs){
    px=x;py=lo;v=0;grounded=true;hold(1)
   check(py===hi&&grounded&&viewY>200,'climb '+n+' '+x+' '+py)
   draw(clock)
    hold(-1)
   check(py===lo&&grounded,'down '+n+' '+py)
  }
  keys={};px=liftX;py=fields[n].lift[2];v=0;grounded=true;stepFrames(50)
  check(Math.abs(px-liftX)<.01&&grounded,'lift')
  const [cx,cy,,right,wrong]=fields[n].cache
  px=cx;py=cy;stepFrames(3);interact();click(wrong);check(!saved.skyCaches[n],'wrong cache')
  click(right);check(saved.skyCaches[n]&&!atCache(),'cache')
  draw(clock)
  px=235;py=0;stepFrames(3);interact();click('接取委托');closePanel()
  for(const x of crystalStops[n]){
   px=x+42;py=platforms.find(p=>p[0]===x)[1];grounded=true;v=0;stepFrames(1)
  }
  px=235;py=0;stepFrames(1);interact();click(missions[n][2]);click('继续冒险')
  interact();click('收下密信');check(lettersReady(n),'letter ready')
  const [rx,ry,,,parts]=letters[n]
  px=rx;py=ry;grounded=true;v=0;stepFrames(1);draw(clock);interact()
  click(parts[1]);click('重排')
  for(const part of parts)click(part)
  click('继续冒险');check(saved.letters[n]===2,'delivery')
  const sizeBefore=used()
  px=235;py=0;stepFrames(1);interact();click('领取装备')
  check(saved.letters[n]===3&&used()===sizeBefore+1,'letter reward')
  interact();click('继续冒险');check(used()===sizeBefore+1,'no double letter reward')
  if(n){
   px=fields[n].spawns[1].x-180;py=0;foes[1].cool=0;stepFrames(63)
   check(shots.length>0,'flying attack')
  }
  if(!n){step=2;saved.opened=true}
  resetScouts();beat(0);beat(1)
  check(!sealed(),'boss opened')
  px=1920;py=0;foes[2].cool=0;stepFrames(65)
  check(shots.some(s=>s.i===2),'boss ranged')
  draw(clock);beat(2)
  if(!n)step=3
  check(cleared(n),'clear')
 }
 check(petStage()===3,'dragon')
 check(Object.keys(saved.wordsSeen).length===21,'all quizzes')
 learningReport()
 check(saved.practiceDays[dayKey()].attempts===22&&saved.practiceDays[dayKey()].correct===21,'practice stats')
 check(document.querySelectorAll('.week i').length===7,'seven days')
 profiles();check($('panel').textContent.includes('3 · 创建角色'),'profiles')
 check(new Set([1,2,3].map(profileKey)).size===3,'separate profile keys')
 const hpBefore=life
 characterSheet();click('错题本 · 1');click('开始复习');click('red')
 check(JSON.parse(localStorage.groveV5).misses['0:0:0']===2,'review retry saved')
 click('再试一次');click('blue');click('查看结果')
 check(!Object.keys(JSON.parse(localStorage.groveV5).misses).length&&life===hpBefore&&area===2,'review cleared')
 click('继续冒险')
 const old=saved.gold
 saved.worn.fill(null);saved.worn[1]=saved.worn[3]=15
 const basePower=power()
 forgeSlot(1);click('确认强化')
 check(saved.worn[1]===saved.worn[3]&&power()===basePower+1&&saved.gold===old-5,'suit')
 const a=makeGear(2,4,2,1),b=makeGear(2,1)
 saved.worn[2]=a;forgeSlot(2);click('确认强化')
 check(items[a].plus===3&&items[b].plus===0&&rank(2)===1,'independent')
 const copy=JSON.parse(localStorage.groveV5)
 check(copy.gearRecords[a-gearStart].plus===3,'saved')
 check(JSON.parse(localStorage.groveAdventure).gold===123,'preserve old save')
 characterSheet();inventory();backpack();journal();draw(clock)
  restart();check(accessible(1)&&accessible(2)&&area===0,'restart')
  seaChart()
 check(document.querySelectorAll('.sea button').length===7,'chart')
 document.querySelector('.sea button').click()
 islandFrame(.02);visitPort()
 check(voyage.g===1,'ship')
 for(let g=1;g<=6;g++){
  embark(g);const gems=saved.gems
  for(let j=0;j<11;j++){
   for(const [x,h] of skyTrail(g,j)){
    voyage.x=x;voyage.y=h+1;voyage.speed=-100;trailStep(voyage,.02)
    check(voyage.y===h,'platform')
   }
   trailStep(voyage,.02)
  }
  check(saved.gems===gems+11,'crystal rewards')
  routePage(g)
  check(document.querySelectorAll('.route button').length===12,'route')
  for(let i=0;i<12;i++){
   embark(g,dock(i));islandFrame(.02);visitPort()
   const q=lessons[g][i],before=saved.gold
   if(!i){click(q[2]);click('再试一次')}
   click(q[1])
   check(saved.gold===before+5,'reward')
   click('返回岛屿');visitPort();click(q[1])
   check(saved.gold===before+5,'no farm')
   if(i===1){
    lesson(g,0);click(lessons[g][0][1]);click('下一站')
    check(voyage.i===2,'skip completed')
   }
  }
  check(JSON.parse(localStorage[profileKey(profile)]).isles[g].won.length===12,'saved grade')
  const gold=saved.gold
  for(const id of [0,0,1]){lesson(g,id);click(lessons[g][id][2])}
  check(JSON.parse(localStorage[profileKey(profile)]).isles[g].review.length===2,'saved unique errors')
  routePage(g);click('复习错题（2）');click(lessons[g][0][1]);click('下一题')
  click(lessons[g][1][1]);click('完成复习')
  check(!islandLog(g).review.length&&gold===saved.gold,'review cleared without extra reward')
 }
  const sky=islandLog(6),startGold=saved.gold,startXP=saved.xp
  check(new Set(skySets.flat().map(row=>row[0])).size===132,'unique prompts')
  for(let i=0;i<12;i++){
   embark(6,guardianX(i))
   const seen=new Set()
   visitPort();check(!!$('panel').querySelector('.route'),'no quiz shortcut');closePanel()
   const battle=voyage.battle
   battle.pack=[] // Isolate the captain's question rotation from ordinary combat.
   let count=0
   while(count<11){
    const foe=battle.foes[0]
    islandFrame(.02)
    for(let phase=0;phase<foe.phases;phase++){
     const hp=foe.hp
     for(let n=0;n<15&&$('shade').hidden;n++){
      battle.delay=0;skyAttack(!n&&!battle.skill)
     }
     check(foe.hp<hp&&!$('shade').hidden,'hit to cast')
     const state=sky.guards[i],id=state.id,q=skySets[i][Math.floor(id/12)]
     check(id%12===i&&q.length===4&&new Set(q.slice(1)).size===3,'guardian choices')
     check(count>=10?id!==state.last:!seen.has(id),'rotation')
     seen.add(id)
     if(!count){
      click('离开');battle.delay=0;skyAttack(false)
      check(id===state.id,'same encounter')
      life=maxHP();saved.shield=false
      click(q[2]);check(life<maxHP(),'counter')
      click('回到战场');routePage(6);click('复习错题（1）')
      check($('panel').textContent.includes(q[0]),'exact review')
      click(q[1]);check(!cooldown(i)&&state.id===id,'review cannot kill')
      closePanel();battle.delay=0;skyAttack(false)
     }
     click(q[1]);count++
     check(!state.id&&!sky.review.length,'cleared phase')
     if(phase+1<foe.phases){check(!cooldown(i),'boss alive');click('继续战斗')}
     else click('继续冒险')
    }
    check(cooldown(i)>0,'cooldown')
    battle.delay=0;skyAttack(false)
    check($('shade').hidden,'no cooldown attack')
    sky.guards[i].until=0
   }
  }
  check(sky.mastered.length===132&&saved.gold>startGold+240&&saved.xp>startXP,'rewards')
  embark(6,guardianX(0)-120)
  const enemy=voyage.battle.foes[0],home=enemy.x
  for(let n=0;n<25;n++)tickSkyCombat(voyage,.02)
  check(enemy.x<home,'chase')
  life=1;voyage.battle.grace=0;enemy.wind=.01;voyage.x=enemy.x
  tickSkyCombat(voyage,.02);click('重返本站')
  check(life===maxHP()&&voyage.x===dock(0),'recover')
  embark(6,guardianX(5)-130)
  const ranged=voyage.battle.foes[0]
  ranged.wind=.01;ranged.dir=-1;voyage.battle.grace=0
  tickSkyCombat(voyage,.02)
  check(voyage.battle.shots.length===1,'bolt launched')
  hop()
  for(let n=0;n<30;n++)islandFrame(.02)
  check(life===maxHP()&&voyage.y>80,'jump over bolt')
  embark(6,guardianX(1))
  document.body.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyK',bubbles:true}))
  check(voyage.battle.skill>0,`keyboard skill ${saved.job} ${keys.KeyK} ${voyage.battle.delay} ${cooldown(1)} ${$('shade').hidden}`)
  document.body.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyJ',bubbles:true}))
  for(let n=0;n<120&&$('shade').hidden;n++)islandFrame(.02)
  check(!$('shade').hidden&&$('panel').textContent.includes('英语魔法'),'hold attack')
  click('离开')
  embark(6,dock(0,6))
  {
  const hunt=huntLog(),b=voyage.battle
  check(b.pack.length===8&&b.foes.length===1&&newSkyEnemy(10).phases===3&&newSkyEnemy(11).phases===5,'hunt layout')
  routePage(6);click('猎场指南');click('返回路线');closePanel()
  for(const r of skyClimbs(0)){
   voyage.x=r.x;keys.ArrowUp=true
   for(let j=0;j<36;j++)trailStep(voyage,.02)
   check(voyage.y===r.hi,'climb')
  }
  keys.ArrowUp=false;keys.ArrowDown=true
  for(let j=0;j<36;j++)trailStep(voyage,.02)
  check(voyage.y===135,'descend')
  stop()
  hunt.kills=0;hunt.target=3;hunt.chain=0;hunt.drops=[]
  const group=b.pack.slice(0,5)
  voyage.x=dock(0)+375;voyage.y=0
  for(const m of group)m.hp=1
  skyAttack(false)
  check(group.filter(m=>m.dead).length===2&&hunt.kills===2&&$('shade').hidden,'ordinary cleave')
  check(hunt.drops.length===2&&group[1].dead>=5&&group[1].dead<=10,'ground loot and respawn')
  const beforePickup=saved.gold
  collectHuntLoot(voyage)
  check(!hunt.drops.length&&saved.gold===beforePickup+2,'pet pickup')
  b.delay=0;skyAttack(true)
  check(hunt.kills===3&&$('panel').textContent.includes('猎场挑战'),'third kill quiz')
  const challenge=hunt.pending[0].id
  click('离开');b.delay=0;skyAttack(false)
  check(hunt.pending[0].id===challenge,'cannot reroll')
  click(skySets[0][challenge/12][1]);click('继续冒险')
  check(hunt.kills===0&&hunt.chain===1&&[2,3].includes(hunt.target),'hunt answered')
  hunt.target=2
  hitPack(voyage,b.pack.filter(m=>!m.dead),100)
  check(hunt.kills===2&&$('panel').textContent.includes('猎场挑战'),'second kill quiz')
  const second=hunt.pending[0].id
  click(skySets[0][second/12][2]);click('再试一次')
  check(hunt.kills===2&&hunt.pending[0].id===second,'retry keeps quota')
  click(skySets[0][second/12][1]);click('继续冒险')
  check(hunt.kills===0&&[2,3].includes(hunt.target),'reset quota')
  const fallen=b.pack.filter(m=>m.dead)
  const random=Math.random
  try{
   Math.random=()=>.01
   b.time+=11;tickSkyCombat(voyage,.02)
  }finally{Math.random=random}
  const elite=fallen.find(m=>m.elite)
  check(fallen.length===5&&elite&&!elite.dead&&fallen.every(m=>m.hp===m.max),'elite respawn')
  elite.hp=1;hitPack(voyage,[elite],100)
  check(!elite.dead&&$('panel').textContent.includes('精英破盾'),'elite shields')
  click(skySets[0][hunt.pending[0].id/12][1]);click('继续冒险')
  check(elite.dead&&hunt.drops.some(d=>d.gear!=null),'elite reward')
  for(let n=3;n<=20;n++)huntCombo(0)
  check(huntBuff('power')&&huntBuff('xp')&&huntBuff('loot')&&b.wave>b.time&&hunt.drops.some(d=>d.chest),'chain milestones')
  islandFrame(.02)
  }
  leaveSea();draw(clock);check(!voyage,'classic')
  const key=area+':0'
  px=fields[area].spawns[0].x+500;defeated()[0]=true;saved.respawns[key]=1;tickEnemies(.02)
  check(saved.enemyDecks[key].length===2&&alive(0),'respawn deck')
  for(let j=0;j<15;j++){
   const previous=saved.enemyHistory[key]
   rerollEnemy(0)
   check(saved.enemyDecks[key].every(id=>!previous.includes(id.join(':'))),'recent exclusion')
  }
  {
   const oldGear=JSON.parse(JSON.stringify(saved.gearRecords[0]))
   check(oldGear.setId==null&&refreshGear(0)===gearStart,'unchanged V8 gear id')
   saved.bag=Array(capacity).fill(null);saved.worn.fill(null);saved.reserve=[]
   saved.xp=0;saved.job=0;saved.gold=500;saved.dust=100;saved.sigils=[2,2]
   const locked=makeRelic(6,2,4)
   put(locked)
   check(!wear(2,locked)&&saved.bag[0]===locked,'level required')
   quickGear();check(!$('panel').textContent.includes('确认穿戴'),'quick equip respects level')
   saved.xp=600;saved.job=1
   check(!wear(2,locked),'profession required')
   saved.job=0
   for(let j=0;j<6;j++){
    saved.job=j
    const weapon=makeRelic(0,2,2)
    put(weapon)
    check(wear(2,weapon)&&items[weapon].profession===j,'class weapon')
    inventory();renderPortrait();closePanel()
    wear(2,null)
   }
   saved.job=0
   check(wear(2,locked),'equip matching class')
   dress();$('profession').value='1';click('保存造型')
   check(saved.worn[2]==null&&saved.bag.includes(locked),'changing job returns weapon')
   saved.job=0;saved.bag.fill(null)
   embark(6)
   for(let n=0;n<7;n++){
    const source={type:skyTypes[n],i:n===6?11:n===5?10:0,x:dock(0,6)}
    const loot=items[rollRelic(source)]
    check(loot.setId===n&&loot.required===skyTypes[n].lv,'source set')
    if(n>=5){
     embark(6,dock(0,6))
     huntLog().drops=[]
     const seals=saved.sigils[n-5]
     scatterHuntLoot(source,4,true)
     check(items[huntLog().drops[0].gear].grade>=n-2,'boss quality')
     collectHuntLoot(voyage)
     check(saved.sigils[n-5]===seals&&huntLog().drops.length===1,'loot isolated by field')
     embark(6,dock(source.i,6))
     huntLog().drops[0].x=voyage.x
     collectHuntLoot(voyage)
     check(saved.sigils[n-5]===seals+1,'boss sigil')
    }
    saved.worn.fill(null);saved.bag.fill(null)
    for(let part=0;part<6;part++){
     const id=makeRelic(n,part,3),it=items[id]
     put(id)
     const p=gearProfile()
     check(wear(it.positions[0],id)&&gearProfile().counts[n]===part+1,'wear set piece')
     if(part%2){
      const [key,v]=relicSets[n].tiers[(part-1)/2]
      check(gearProfile()[key]>=p[key]+v,'activate set tier')
     }
     check(refreshGear(id-gearStart)===id&&items[id].name===it.name,'restore set')
    }
    inventory();renderPortrait();closePanel()
   }
   const wornWeapon=saved.worn[2],beforePotential=items[wornWeapon].potential.join(':')
   forgeSlot(2);click('确认强化')
   check(items[wornWeapon].setId===6&&items[wornWeapon].potential.join(':')===beforePotential,'forge preserves potential')
   wear(2,null)
   check(gearProfile().counts[6]===5&&gearProfile().boss<50,'lose six-piece effect')
   embark(6);$('skyBag').click()
   check(!!$('packGrid'),'island bag')
   click('星铸工坊');click('天空龙王')
   const dust=saved.dust,gold=saved.gold,seals=saved.sigils[1]
   $('panel').querySelectorAll('.recipes button')[2].click();click('确认制作')
   check(saved.dust===dust-18&&saved.gold===gold-23&&saved.sigils[1]===seals-1,'recipe cost')
   const index=saved.bag.findIndex(id=>id!=null&&id!==wornWeapon),id=saved.bag[index]
   check(items[id]?.setId===6&&items[id].profession===0&&$('itemDetail').textContent.includes('空位'),'crafted weapon comparison')
   const oldKey=items[id].potential[0]
   click('重铸潜能');click('确认重铸')
   check(items[id].potential[0]!==oldKey&&saved.dust===dust-21,'reroll')
   click('分解');click('取消')
   check(saved.bag[index]===id,'salvage canceled')
   click('分解');click('确认分解')
   check(saved.bag[index]==null&&saved.dust===dust-21+dustValue(items[id]),'salvage')
   saved.bag.fill(1);craftMenu(6,2)
   check(!$('panel').textContent.includes('确认制作')&&saved.sigils[1]===seals-1,'full bag blocks crafting')
   saved.bag.fill(null);saved.dust=0;craftMenu(0,0)
   check(!$('panel').textContent.includes('确认制作'),'insufficient dust')
   const disk=JSON.parse(localStorage[profileKey(profile)])
   check(disk.gearRecords[wornWeapon-gearStart].plus===1&&disk.gearRecords[wornWeapon-gearStart].setId===6,'saved set record')
   check(JSON.stringify(disk.gearRecords[0])===JSON.stringify(oldGear),'legacy record intact')
  }
  {
   saved.gold=100;saved.dust=0;saved.bag.fill(null)
   seaChart();click('主城商街');click('武器店')
   check(voyage.g===0&&marketAt(voyage.x)===0&&!voyage.battle,'safe town')
   click(itemName(2)+' · 6 金币');click('确认购买')
   check(saved.gold===94&&items[saved.bag[0]].base===2,'market purchase')
   closePanel();islandFrame(.02);visitPort()
   click('逛商街');click('防具店')
   click(itemName(0)+' · 6 金币');click('返回店铺')
   check(saved.gold===94,'cancel market purchase')
   life=1;saved.shield=false
   click('逛商街');click('药水店');click('恢复生命 · 4 金币');click('购买护盾 · 10 金币')
   check(life===maxHP()&&saved.shield&&saved.gold===80,'potion shop')
   click('逛商街');click('铁匠铺')
   check(!!$('panel').querySelector('.atelier'),'town workshop')
   for(let i=0;i<12;i++){
    embark(6,dock(i,6))
    check(voyage.battle.pack.length===8&&voyage.battle.pack.every(m=>m.i===i)&&voyage.battle.foes[0].i===i,'local population')
    for(const r of skyClimbs(i)){
     voyage.x=r.x;keys.KeyW=true
     for(let n=0;n<39;n++)trailStep(voyage,.02)
     check(voyage.y===r.hi,'reachable deck '+i)
    }
    stop();voyage.x=dock(i,6)+990;voyage.y=0;keys.KeyD=true
    islandFrame(.02)
    check(voyage.i===i&&voyage.x===dock(i,6)+990,'map boundary')
    visitPort()
    check(voyage.i===(i+1)%12,'right portal')
   }
   voyage.x=dock(0,6)-170;visitPort()
   check(voyage.g===0,'return to town')
   monsterBook()
   check($('panel').querySelectorAll('[data-monster]').length===7&&expeditionLog().counts.every(n=>n>0),'seven species')
   $('panel').querySelector('[data-monster="6"]').click()
   check(voyage.g===6&&voyage.i===11,'book travel')
   const book=expeditionLog(),daily=expeditionDay()
   check(daily.kills>=5&&daily.correct>=3,'daily progress')
   const coins=saved.gold
   expeditionBoard();click('领取委托奖励')
   check(saved.gold===coins+20&&saved.dust===4&&!$('panel').textContent.includes('领取委托奖励'),'claim once')
   click('佩戴 巡岛学者');click('关闭')
   check(book.title==='巡岛学者','title')
   const log=islandLog(6),stars=log.stars
   log.stars=[0,1]
   const atGate=()=>{
    const [x,y]=fieldDecks(voyage.i)[1]
    voyage.x=x+163;voyage.y=y;voyage.speed=0;visitPort()
   }
   atGate()
   check(!$('panel').textContent.includes('进入秘境'),'vault locked')
   click('关闭');log.stars=stars
   const original=JSON.stringify(log.guards[11])
   for(let run=0;run<2;run++){
    atGate();click('进入秘境')
    check(voyage.vault.stage===0&&!voyage.battle.pack.length,'vault isolation')
    const gems=saved.gems,dust=saved.dust
    for(let stage=0;stage<3;stage++){
     islandFrame(.02)
     const b=voyage.battle
     voyage.x=b.foes[0].x
     for(let n=0;n<20&&$('shade').hidden;n++){b.delay=0;skyAttack(false)}
     const id=book.trial[stage],q=skySets[id%12][Math.floor(id/12)]
     check($('panel').textContent.includes(q[0]),'vault question')
     if(!stage&&!run){
      click(q[2]);click('再试一次')
      check(book.trial[stage]===id&&log.review.includes(id),'vault retry saved')
     }
     click(q[1]);click(stage===2?'返回猎场':'进入下一关')
    }
    check(saved.gems===gems+(run?0:3)&&saved.dust===dust+(run?0:8),'vault daily reward')
    check(!voyage.vault&&voyage.i===11&&JSON.stringify(log.guards[11])===original,'guardian preserved')
   }
   check(book.clears===2,'vault clears')
   daily.date=dayKey(-1)
   check(!expeditionDay().claimed&&!expeditionDay().vault&&!expeditionDay().kills,'new day')
  }
  {
   saved.xp=0;saved.points=[0,0];saved.egg=false;saved.gems=4
   saved.growth={ranks:[0,0,0,0,0,0],paths:{},bond:0}
   seaChart();click('角色成长')
   check([...document.querySelectorAll('.talents button')].every(b=>b.disabled),'level one talents')
   click('职业进阶');check(!$('panel').textContent.includes('转职为'),'promotion locked')
   saved.xp=360;growthMenu()
   const start=gearProfile().attack
   const node=i=>document.querySelectorAll('.talents button')[i]
   node(0).click()
   check(node(3).disabled&&gearProfile().attack===start+2,'talent gate')
   node(0).click();node(3).click()
   check(saved.growth.ranks[3]===1&&spare()===9,'talent cost')
   node(1).click();node(1).click();node(4).click()
   check(skySkillTime()===4.6,'talent cooldown')
   click('重置天赋');check(spare()===12&&gearProfile().attack===start,'talent refund')
   for(let j=0;j<6;j++){
    saved.job=j
    const before=gearProfile()
    promotionMenu()
    for(const [name,key,value] of pathsByJob[j]){
     click('转职为'+name)
     check(className()===name&&gearProfile()[key]===before[key]+value,'career path '+name)
    }
    closePanel();voyage.battle.cast=true;voyage.battle.fx=.18;voyage.battle.end=voyage.x+88;islandFrame(.01)
   }
   growthMenu();click('宠物培养');click('领养龙蛋')
   const magic=gearProfile().magic
   click('喂食 1 水晶');click('喂食 1 水晶')
   check(saved.growth.bond===2&&saved.gems===2&&petStage()===3&&gearProfile().magic===magic+1,'feed companion')
  }
  document.title='PASS '+count
}
window.onload=()=>{try{if(Object.values(art).filter(i=>i.naturalWidth).length!==21)throw Error("sprites");verify()}catch(e){document.title='FAIL '+e.message+' '+e.stack.slice(0,260)}}
