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
  check($('panel').querySelector('.redClue')&&!$('panel').textContent.includes('答案：'),'review clue before reveal')
  click('red')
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
  characterSheet();equippedView();backpack();journal();draw(clock)
  restart();check(accessible(1)&&accessible(2)&&area===0,'restart')
  seaChart()
 check(document.querySelectorAll('.sea button').length===7,'chart')
 document.querySelector('.sea button').click()
 islandFrame(.02);visitPort()
 check(voyage.g===1,'ship')
 for(let g=1;g<=6;g++){
  embark(g);const gems=saved.gems
  for(let j=0;j<11;j++){
   if(g>=5)embark(g,dock(j,g))
   stop();voyage.climb=null
   const decks=skyTrail(g,j),lifts=g>=5?new Set(region(voyage).lifts):new Set()
   for(const deck of decks){
    if(lifts.has(deck)){
     const [x,y]=deck
     voyage.x=x;voyage.y=y;voyage.speed=0
     trailStep(voyage,.02)
     check(voyage.y===deck[1],'ride')
     continue
    }
    const [x,h]=deck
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
    if(!i){
     click(q[2]);check($('panel').querySelector('.redClue')&&!$('panel').textContent.includes('正确答案'),'first clue '+g)
     click(q[2]);check($('panel').textContent.includes('正确答案：'+q[1]),'second reveal '+g)
     click('再试一次')
    }
   click(q[1])
   check(saved.gold===before+5,'reward')
    click('返回岛屿');visitPort()
    const secondId=g===6?islandLog(6).mixes[i].dock:i
    click(g===5?snowSets[i][1][1]:g===6?skyRow(secondId)[1]:q[1])
   check(saved.gold===before+5+(secondId>=bridgeStart?2:0),'no farm')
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
   if(g===5){
    const rows=snowSets.flat()
    check(new Set(rows.map(r=>r[0])).size===1008&&rows.every(r=>r.length===4&&r.every(Boolean)&&new Set(r.slice(1)).size===3),'snow bank')
    lesson(5,snowQuestion(0))
    const id=snowQuestion(0)
    click(snowSets[0][Math.floor(id/12)][2])
    check(islandLog(5).review.includes(id),"snow error recorded")
    routePage(5);click("复习错题（1）");click(snowSets[0][Math.floor(id/12)][1]);click("完成复习")
    check(!islandLog(5).review.includes(id)&&islandLog(5).mastered.includes(id),"snow review")
    routePage(5);click('冰雪剧场');$('panel').querySelector('.route button').click()
    for(let j=0;j<4;j++){
     check($('panel').querySelector('.snowComic')&&$('panel').textContent.includes('听对话'),'dialogue '+j)
     click(snowSets[0][52+j][1]);click(j===3?'本集完成':'下一条线索')
    }
    check($('panel').textContent.includes('4/4'),'episode complete')
    $('skyLearn').click()
    check($('panel').querySelectorAll('[data-mode]').length===3,'snow learning shortcut')
    check(labPool('listen').length===36&&labPool('order').length===12&&labPool('spell').length===120,'snow lab pool')
    for(let station=0;station<12;station++){
     const mission=snowMissions[station]
     check(new Set(mission.icons).size===3&&mission.words.length===3&&mission.zh.length===3,'listening pictures')
     labRun('order',[`order:${station}:0`])
     $('labWords').firstChild.click();$('labLine').firstChild.click()
     for(const token of mission.sentence.slice(0,-1).split(' ')){
      ;[...$('labWords').children].find(b=>b.textContent===token).click()
     }
     click('提交答案');check($('panel').textContent.includes('挑战成功'),'ordering '+station)
    }
    labRun('listen',['listen:0:0']);click('显示字幕');click('🧤')
    check(labLog().cards['listen:0:0'].step===0,'subtitle assist')
    labRun('spell',['spell:0:0'])
    $('labInput').value='wrong';click('提交答案')
    check($('labInput')&&$('panel').querySelector('.redClue')&&!$('labCorrection'),'lab clue only')
    click('提交答案')
    check(labLog().cards['spell:0:0'].due===dayKey(1),'spelling review due')
    labLog().cards['spell:0:0'].due=dayKey()
    labRun('review');$('labInput').value='Classmate ';click('提交答案');click('查看本轮')
    check(labLog().cards['spell:0:0'].step===1&&!labPool('review').length,'spelling review complete')
    click('查看记录');click('返回英语营');click('返回路线')
    embark(5);$('skyRadar').click()
    check($('panel').textContent.includes('冰雪英语营'),'snow radar route')
    closePanel();voyage.x=dock(0,5)-175;visitPort()
    check($('pipCanvas'),'pip npc')
    const oldGems=saved.gems
    click('开始委托');click('🧤');click('继续挑战')
    for(const t of ['These','are','my','gloves'])click(t)
    click('提交答案');click('继续挑战');$('labInput').value='grandfather'
    click('提交答案');click('查看委托')
    check(pipStamps().length===3&&saved.gems===oldGems+1,'pip once')
    click('贴纸册');$('panel').querySelector('.route button').click()
    check(saved.gems===oldGems+1&&!$('panel').textContent.includes('开始委托'),'completed stamp')
    routePage(5);click('生活英语 120 题')
    const asked=new Set()
    for(let n=0;n<5;n++){
     const prompt=$('panel').querySelector('.spell b').textContent
     const row=snowDialogs.flat().find(r=>r[0]===prompt)
     check(row&&!asked.has(prompt),'new daily dialogue '+n);asked.add(prompt)
     click(row[1])
     check($('panel').querySelector('.studyNote').textContent===row[4],'dialogue explanation')
     click(n===4?'本轮结果':'继续练习')
    }
    check($('panel').textContent.includes('5/5'),'dialogue score')
    click('返回路线');click("新增专项练习")
    check(islandLog(5).tries>0,"snow practice opens")
    closePanel()
    const beforeSnow=[saved.gold,saved.gems,saved.xp,life]
    embark(5,guardianX(0))
    {
     const b=voyage.battle,foe=b.foes[0]
     check(foe.phases===1&&b.pack.length===25&&snowNames.includes(foe.type.name),'snow hunt layout '+foe.phases+'/'+b.pack.length+'/'+foe.type.name)
     b.pack=[]
     const hp=foe.hp
     for(let n=0;n<20&&$('shade').hidden;n++){b.delay=0;skyAttack(!n&&!b.skill)}
     check(foe.hp<hp&&!$('shade').hidden,'snow hit to cast')
     const state=islandLog(5).guards[0],id=state.id
     check(id%12===0,'snow station question')
     click(snowSets[0][Math.floor(id/12)][1])
     check(!state.id&&islandLog(5).cleared.includes(0)&&cooldown(0)>0,'snow victory')
     click('继续冒险')
    }
    embark(5,guardianX(11))
    check(voyage.battle.foes[0].phases===5&&snowNames.includes(voyage.battle.foes[0].type.name),'snow boss five shields')
    // Snow guardians drop gear into their own set without crashing (V15 regression guard).
    const snowGuardian={type:skyType(0),i:0}
    const snowDrop=rollRelic(snowGuardian)
    check(items[snowDrop].setId===skyTypeIndex(0)&&items[snowDrop].setId>=0,'snow guardian gear drop')
    // Bosses always drop a weapon whose grade and enhancement scale with boss level.
    const dragon=bossRelic({type:skyTypes[6]})
    check(items[dragon].part===2&&items[dragon].grade===6&&items[dragon].plus===6,'dragon boss weapon')
    const knight=bossRelic({type:skyTypes[5]})
    check(items[knight].part===2&&items[knight].grade===6&&items[knight].plus===4,'knight boss weapon')
    leaveSea()
    ;[saved.gold,saved.gems,saved.xp,life]=beforeSnow
   }
 }
  const sky=islandLog(6),startGold=saved.gold,startXP=saved.xp
  check(new Set(skySets.flat().map(row=>row[0])).size===132,'unique prompts')
  check(new Set(bridgeSets.flat().map(row=>row[0])).size===48,'unique grade five spring prompts')
  for(let i=0;i<12;i++){
   const temp={},picked=[]
   for(let j=0;j<4;j++){
    const batch=Array.from({length:10},()=>drawBridge(temp,i)).filter(id=>id!=null)
    check(batch.length===1&&batch[0]%12===i,'ten percent per map '+i)
    const id=batch[0],card=studyCard('q'+id)
    check(card.prompt&&card.answer&&new Set([card.answer,...card.others]).size===3&&studyHint(id).includes(skyRow(id).hint),'bridge study support')
    picked.push(id)
   }
   check(new Set(picked).size===4,'bridge rotation '+i)
  }
  check(new Set(skySets.flat().map(row=>row.source)).size===132,'unique worksheet numbers')
  check(skySets.flat().filter(row=>row.source.startsWith('07-')).length===96,'worksheet 07')
  check(skySets.flat().filter(row=>row.source.startsWith('03-')).length===36,'worksheet 03')
  for(let i=0;i<12;i++){
   embark(6,guardianX(i))
   const seen=new Set()
   visitPort();check(!!$('panel').querySelector('.route'),'no quiz shortcut');closePanel()
   const battle=voyage.battle
   battle.pack=[] // Isolate the captain's question rotation from ordinary combat.
   let count=0
   while(count<12){
    const foe=battle.foes[0]
    islandFrame(.02)
    for(let phase=0;phase<foe.phases;phase++){
     const hp=foe.hp
     for(let n=0;n<15&&$('shade').hidden;n++){
      battle.delay=0;skyAttack(!n&&!battle.skill)
     }
     check(foe.hp<hp&&!$('shade').hidden,'hit to cast')
     const state=sky.guards[i],id=state.id,q=skyRow(id)
     check(id%12===i&&[4,5].includes(q.length)&&new Set(q.slice(1)).size===q.length-1,'guardian choices')
     check(count>=10?id!==state.last:!seen.has(id),'rotation')
     seen.add(id)
     if(!count){
      click('离开');battle.delay=0;skyAttack(false)
      check(id===state.id,'same encounter')
      life=maxHP();saved.shield=false
      click(q[2]);check(life===maxHP()&&$('panel').querySelector('.redClue'),'free hint')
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
  check(sky.mastered.filter(id=>id<bridgeStart).length===132&&saved.gold>startGold+240&&saved.xp>startXP,'rewards')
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
  saved.starReady=false // Isolate the regular K skill.
  document.body.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyK',bubbles:true}))
  check(voyage.battle.skill>0,`keyboard skill ${saved.job} ${keys.KeyK} ${voyage.battle.delay} ${cooldown(1)} ${$('shade').hidden}`)
  document.body.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyJ',bubbles:true}))
  for(let n=0;n<120&&$('shade').hidden;n++)islandFrame(.02)
  check(!$('shade').hidden&&$('panel').textContent.includes('英语魔法'),'hold attack')
  click('离开')
  embark(6,dock(0,6))
  {
  const hunt=huntLog(),b=voyage.battle
  check(b.pack.length===25&&b.foes.length===1&&newSkyEnemy(10).phases===3&&newSkyEnemy(11).phases===5,'hunt layout')
  routePage(6);click('猎场指南');click('返回路线');closePanel()
  for(const r of skyClimbs(0)){
   voyage.x=r.x;voyage.climb=null;keys.ArrowUp=true
   for(let j=0;j<36;j++)trailStep(voyage,.02)
   check(voyage.y===r.hi,'climb')
  }
  const midRope=skyClimbs(0).find(r=>r.lo>0)
  voyage.x=midRope.x;voyage.y=midRope.hi;voyage.climb=null;keys.ArrowUp=false;keys.ArrowDown=true
  for(let j=0;j<36;j++)trailStep(voyage,.02)
  check(voyage.y===midRope.lo,'descend')
  relicBook()
  check($('panel').querySelectorAll('.setRow').length===7&&$('panel').textContent.includes('已收集'),'relic book')
  click('继续冒险')
  if(!saved.bag.some(v=>v!=null))saved.bag[saved.bag.indexOf(null)]=makeRelic(0,0,2)
  backpack()
  check($('panel').textContent.includes('战力'),'gear score badge')
  click('返回游戏')
  stop()
  hunt.kills=0;hunt.target=3;hunt.chain=0;hunt.drops=[]
  const group=b.pack.slice(0,5),priorJob=saved.job
  saved.job=0
  voyage.x=group[0].x;voyage.y=0
  group.forEach((m,i)=>{m.x=m.home=voyage.x+i*100;m.base=0;m.y=0;m.hp=1})
  skyAttack(false)
  check(group.filter(m=>m.dead).length===2&&hunt.kills===2&&$('shade').hidden,'ordinary cleave')
  check(hunt.drops.length===2&&group[1].dead>=5&&group[1].dead<=10,'ground loot and respawn')
  const beforePickup=saved.gold
  collectHuntLoot(voyage)
  check(!hunt.drops.length&&saved.gold===beforePickup+2,'pet pickup')
  b.delay=0;skyAttack(true)
  check(hunt.kills===3&&$('panel').textContent.includes('猎场挑战'),'third kill quiz')
  saved.job=priorJob
  const challenge=hunt.pending[0].id
  click('离开');b.delay=0;skyAttack(false)
  check(hunt.pending[0].id===challenge,'cannot reroll')
  click(skyRow(challenge)[1]);check($('shade').hidden,'auto resume hunt')
  check(hunt.kills===0&&hunt.chain===1&&[3,4,5].includes(hunt.target),'hunt answered')
  hunt.target=5
  hitPack(voyage,b.pack.filter(m=>!m.dead),100)
  check(hunt.kills===5&&$('panel').textContent.includes('训练营'),'fifth kill camp quiz')
  const second=hunt.pending[0].campId
  const synced=campRows(6).find(x=>x.id===second)
  check(synced,'matched grade six bank')
  click('离开');guardianQuiz(huntChallenge(0))
  const card=campCard(synced)
  click(card.options.find(o=>o!==card.answer));check($('panel').querySelector('.redClue'),'hunt retry')
  check(hunt.kills===5&&hunt.pending[0].campId===second,'retry keeps quota')
  click(card.answer);check($('shade').hidden&&islandLog(6).campDone[second],'auto resume retry')
  check(hunt.kills===0&&[3,4,5].includes(hunt.target),'reset quota')
  const fallen=b.pack.filter(m=>m.dead)
  const random=Math.random
  try{
   Math.random=()=>.01
   b.time+=11;tickSkyCombat(voyage,.02)
  }finally{Math.random=random}
  const elite=fallen.find(m=>m.elite)
  check(fallen.length===8&&elite&&!elite.dead&&fallen.every(m=>m.hp===m.max),'elite respawn')
  check(elite.shield===2&&elite.affixes.length===2,"elite affixes")
   hitPack(voyage,[elite],100);hitPack(voyage,[elite],100)
   check(!elite.shield&&elite.hp===elite.max,"shield absorbs twice")
   elite.hp=1;hitPack(voyage,[elite],100)
  check(!elite.dead&&$('panel').textContent.includes('精英破盾'),'elite shields')
  click(skyRow(hunt.pending[0].id)[1]);click('继续冒险')
   check(elite.dead&&hunt.drops.some(d=>d.gear!=null),'elite reward')
   const specimen=rareSpawn(0),hpBefore=life
   specimen.affixes=['vamp','stone'];specimen.hp=5
   b.grace=0;life=maxHP();saved.shield=false
   skyHurt(specimen)
   check(specimen.hp>5&&voyage.slowUntil>Date.now(),'vamp and stone')
   specimen.affixes=['thorn'];specimen.hp=specimen.max;life=2
   hitPack(voyage,[specimen],2);hitPack(voyage,[specimen],2)
   check(life===1,'nonlethal thorns')
   life=hpBefore;delete voyage.slowUntil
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
    equippedView();renderPortrait();closePanel()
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
    equippedView();renderPortrait();closePanel()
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
    check($('itemDetail').textContent.includes('参考战力')&&$('itemDetail').querySelector('.gearGain'),'equipment delta')
    click('锁定装备')
    check(gearLocked(id)&&![...$('panel').querySelectorAll('button')].some(el=>['出售','分解','重铸潜能'].includes(el.textContent)),'locked actions')
    click('锁定');check($('packGrid').children.length===1,'filter protected')
    $('packGrid').firstChild.click();click('解除锁定');click('全部');$('packGrid').children[index].click()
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
    check(voyage.battle.pack.length===25&&voyage.battle.pack.every(m=>m.i===i)&&voyage.battle.foes[0].i===i,'local population')
    for(const r of skyClimbs(i)){
     voyage.x=r.x;keys.KeyW=true
     for(let n=0;n<39;n++)trailStep(voyage,.02)
     check(voyage.y===r.hi,'reachable deck '+i)
    }
    stop();voyage.x=dock(i,6)+4950;voyage.y=0;keys.KeyD=true
    islandFrame(.02)
    check(voyage.i===i&&voyage.x===dock(i,6)+4950,'map boundary')
    visitPort()
    check(voyage.i===(i+1)%12,'right portal')
   }
   voyage.x=dock(0,6)-600;visitPort()
   check(voyage.g===0,'return to town')
   monsterBook()
   check($('panel').querySelectorAll('[data-monster]').length===46&&expeditionLog().counts.slice(0,7).every(n=>n>0),'bestiary species')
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
    const vaultIds=new Set()
    let lastHP=0,lastLevel=0
    for(let stage=0;stage<10;stage++){
     const boss=voyage.battle.foes[0]
     check(boss.hp>lastHP&&boss.type.lv>lastLevel&&boss.hp===Math.round((48+boss.type.lv)*voyage.vault.scale)*boss.phases,'vault progression '+stage)
     lastHP=boss.hp;lastLevel=boss.type.lv
     for(let phase=0;phase<boss.phases;phase++){
     islandFrame(.02)
     const b=voyage.battle
     voyage.x=b.foes[0].x
     for(let n=0;n<20&&$('shade').hidden;n++){b.delay=0;skyAttack(false)}
     const id=book.trial[stage],q=skyRow(id)
     check(!vaultIds.has(id)&&$('panel').textContent.includes(q[0]),'vault question')
     vaultIds.add(id)
     if(!stage&&!run){
      click(q[2]);check($('panel').querySelector('.redClue'),'vault clue')
      check(book.trial[stage]===id&&log.review.includes(id),'vault retry saved')
     }
     click(q[1]);click(phase+1<boss.phases?'继续战斗':stage===9?'返回猎场':'进入下一关')
     }
    }
    check(vaultIds.size===21&&lastLevel===20,'ten bosses and 21 shields')
    check(saved.gems===gems+(run?0:3)&&saved.dust===dust+(run?0:8),'vault daily reward')
    check(!voyage.vault&&voyage.i===11&&JSON.stringify(log.guards[11])===original,'guardian preserved')
   }
    check(book.clears===2,'vault clears')
    check(log.hunt.drops.some(d=>d.chest),'vault combo chest')
    collectHuntLoot(voyage)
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
  for(let i=0;i<132;i++)check(!studyHint(i).includes('undefined'),'worksheet notes '+i)
  check(unitKeys.flat().length===967,'eight unit bank')
  for(const k of unitKeys.flat()){
   const c=studyCard(k)
   check(c.answer&&c.prompt&&c.hint&&(k[0]==='s'||new Set([c.answer,...c.others]).size===3),'card '+k)
  }
  delete islandLog(6).study
  const practice=studyLog()
  routePage(6);click('单元营地')
  check($('panel').querySelectorAll('[data-unit]').length===8,'eight units')
  $('panel').querySelector('[data-unit="0"]').click()
  click('本单元打怪')
  check(practice.unit===0&&voyage.i===0,'hunt unit')
  const trial=huntChallenge(0)
   huntLog().pending={}
   sky.mixes[0]={count:1,slot:1,bag:[]}
   guardianQuiz(trial)
   const mixed=huntLog().pending[0].id
   check(mixed>=bridgeStart,'unit mode includes bridge lessons')
   click('离开');guardianQuiz(trial)
   check(huntLog().pending[0].id===mixed&&sky.mixes[0].count===2,'mixed retry keeps slot')
   click(skyRow(mixed)[1])
  guardianQuiz(trial)
  const unitChoice=choiceRows(6).find(x=>x.id===huntLog().pending[0].campId)
  check(unitChoice?.o.includes(unitChoice.a),'unit hunt alternates training choices')
  click(unitChoice.a)
  practice.recent=[0,0,0,0,0]
  saved.starEnergy=0;saved.starReady=false;huntLog().chain=0
  guardianQuiz(trial)
  const selected=huntLog().pending[0].word
  check(selected.startsWith('w0:'),'low score vocabulary')
  click('离开');guardianQuiz(trial)
  click(studyCard(selected).answer);check($('shade').hidden,'word hunt resumes')
  check(practice.done[selected]&&!huntLog().pending[0],'unit battle clears')
  check(saved.starEnergy===25&&!saved.starReady,'word answer charges starfall')
  chargeNova('elite-test',{elite:true,hunt:true})
  check(saved.starEnergy===70,'elite and streak charge')
  chargeNova('boss-test',{vault:true})
  check(saved.starReady&&saved.starEnergy===100,'energy capped')
  {
   const b=voyage.battle
   b.skill=4;b.delay=0
   const target=b.pack[0],boss=b.foes[0]
   voyage.x=target.x-250
   check(!castStarfall(voyage)&&saved.starReady,'out of range keeps charge')
   voyage.x=target.x
   const distant={x:target.x+241,y:0,dx:0,ttl:1}
   b.shots.push({x:target.x,y:20},distant)
   skyAttack(true)
   check(saved.starReady&&!target.dead,'skill does not use nova')
   const oldJob=saved.job
   saved.job=1
    $('skyNova').click()
    if(b.starfall?.wind)tickSkyCombat(voyage,b.starfall.wind+.001)
   check(!saved.starReady&&target.dead&&b.grace===3&&b.shots.length===1&&b.shots[0]===distant,'starfall clears nearby shots only')
   check(!b.pack[2].dead&&!b.pack[6].dead&&boss.hp===boss.segment*boss.phases,'starfall respects horizontal and vertical distance')
   check(boss.hp>=20&&!huntDue(huntLog()),'starfall preserves shield and quota')
   islandFrame(.02)
    check(b.starfall.bolts.length>0,'fireball visible')
   lesson(6,0)
    check($('panel').textContent.includes('滚焰爆星')&&!/年级|专题|第\d+题/.test($('panel').textContent),'skill replaces question number')
    click(lessons[6][0][2])
    check(!saved.starReady,'wrong answer does not charge')
    check([...$('panel').querySelectorAll('.redClue')].map(n=>n.textContent).join(' ')==='old people','context words')
    closePanel()
    for(const jobId of [0,1,2,3,4,5]){
     saved.job=jobId
     const testTarget={...target,hunt:true,elite:true,hp:90,dead:false,x:voyage.x,y:voyage.y}
     const testBattle={...b,pack:[testTarget],foes:[],shots:[],time:0,delay:0,skill:3,cd:[1,2,3,4]}
     const testMap={...voyage,battle:testBattle}
     saved.starReady=true;saved.starEnergy=100
     check(castStarfall(testMap)&&testBattle.starfall.job===jobId,'class nova '+jobId)
     testBattle.time=.16;drawStarfall(testMap)
     if(testBattle.starfall.wind){
      check(testTarget.hp===90,'sword descends before hit')
      tickSkyCombat(testMap,testBattle.starfall.wind)
     }
     check(testTarget.hp===1&&!saved.starReady,'nova impact '+jobId)
     if(jobId===5)check(testBattle.skill===2&&testBattle.cd.join()==='0,1,2,3','mechanical recharge')
     if(jobId===0)check(testTarget.rest===3.5,'warrior stagger')
     testBattle.time=.65;drawStarfall(testMap)
     if(jobId===1){
      testBattle.time=1.6;drawStarfall(testMap)
      check(testBattle.starfall&&testTarget.hp===1,'fire trail persists without extra damage')
     }
     testBattle.time=2.5;drawStarfall(testMap)
     check(!testBattle.starfall,'nova expires')
    }
    saved.job=oldJob
   delete practice.due.q0 // Keep the spelling review below isolated.
   closePanel()
  }
  const spelling='s0:0',oldXP=petXP()
  presentStudy(spelling,'拼写',()=>{},closePanel)
  $('studyInput').value='wrong';click('提交拼写')
  recordStudy(spelling,true,studyClock())
  check(!studyDay().first[spelling]&&!dueKeys().length,'first answer only')
  for(let i=1;i<=3;i++)recordStudy('w1:'+i,true,studyClock())
  check(dueKeys().includes(spelling),'delayed review')
  studyReview();$('studyInput').value=' ACT ';click('提交拼写')
  check(practice.due[spelling].step===1&&petXP()===oldXP+1,'spelling mastery once')
  for(let i=0;i<3;i++){
   practice.due[spelling].at=0
   recordStudy(spelling,true,studyClock())
  }
  check(!practice.due[spelling],'spaced review completed')
  for(let i=0;i<20;i++)recordStudy('w2:'+i,true,studyClock())
  const beforeStudy=saved.gems
  studyCamp();click('领取学习奖励')
  check(saved.gems===beforeStudy+2&&studyDay().claimed,'daily study reward')
  click('家长报告');check($('panel').textContent.includes('U1 拼写'),'weak topic')
  const originalNext=nextWord
  try{
   let key
   nextWord=(...args)=>key=originalNext(...args)
   unitRun(3,'boss')
   for(let i=0;i<5;i++){
    const card=studyCard(key)
    if(key.startsWith('s')){$('studyInput').value=card.answer.split('/')[0];click('提交拼写')}
    else click(card.answer)
    click('继续练习')
   }
   check(practice.badges.includes(3)&&saved.gems===beforeStudy+5,'unit boss reward')
  }finally{nextWord=originalNext}
  closePanel()
  const press=code=>window.dispatchEvent(new KeyboardEvent('keydown',{code,bubbles:true}))
  press('KeyI')
  check(!$('shade').hidden&&$('paperDoll').querySelectorAll('button').length===slots.length,`equipped key hidden=${$('shade').hidden} slots=${$('paperDoll')?.querySelectorAll('button').length} ${document.title}`)
  for(let i=0;i<slots.length;i++){
   $('paperDoll').querySelector(`[data-slot="${i}"]`).click()
   check($('wornDetail').textContent.startsWith(slots[i]),'slot details '+i)
  }
  press('Escape');check($('shade').hidden,'escape equipment')
  press('Escape');check($('panel').querySelector('.skyGrid'),'shortcut menu')
  press('Escape')
  lesson(6,0)
  const choice=[...$('panel').querySelectorAll('[data-choice]')].find(btn=>btn.textContent===lessons[6][0][1])
  press('Digit'+choice.dataset.choice)
  check($('panel').textContent.includes('回答正确'),'numeric answer')
  closePanel()
  {
   const original={bag:saved.bag,worn:saved.worn,reserve:saved.reserve}
   saved.bag=Array(capacity).fill(null);saved.worn=slots.map(()=>null);saved.reserve=[]
   saved.bag[0]=11;saved.bag[1]=0;saved.bag[2]=12;saved.bag[3]=15
   saved.worn[5]=makeGear(11);saved.worn[1]=1;saved.worn[3]=9
   const firstRing=saved.worn[5]
   const slotBtn=s=>$('paperDoll').querySelector(`[data-slot="${s}"]`)
   $('skyGear').click()
   slotBtn(10).click();click('选择装备')
   check($('packGrid').children.length===2&&!$('loadout'),'filtered ring bag')
   $('packGrid').children[0].click()
   check(saved.worn[10]==null&&$('itemDetail').textContent.includes('戒指 2')&&!$('itemDetail').textContent.includes('戒指 1'),'preview target only')
   click('穿上 · 戒指 2')
   check(saved.worn[10]===11&&saved.worn[5]===firstRing&&slotBtn(10).getAttribute('aria-pressed')==='true','equip selected ring')
   click('更换装备');$('packGrid').children[0].click();press('Escape')
   check(saved.worn[10]===11&&$('wornDetail').textContent.includes('蜜桃戒'),'cancel without moving ring')
   click('更换装备');$('packGrid').children[0].click();click('替换 · 戒指 2')
   check(saved.worn[10]===12&&saved.bag.includes(11)&&saved.worn[5]===firstRing,'swap exact slot')
   click('强化');click('返回身上装备')
   check($('wornDetail').textContent.includes('流星戒'),'return from forge')
   click('卸下');check(saved.worn[10]==null&&saved.bag.includes(12),'unequip to bag')
   slotBtn(4).click();click('选择装备')
   check(!$('packGrid').children.length&&$('itemDetail').textContent.includes('没有鞋子'),'empty filtered bag')
   saved.gold=100
   click('装备店');$('bag').firstChild.click();click('买入背包')
   check($('itemDetail').textContent.includes('轻步靴')&&saved.worn[4]==null,'shop opens selected item')
   click('穿上 · 鞋子')
   check(saved.worn[4]===10,'equip purchase')
   for(let i=0;i<capacity;i++)saved.bag[i]??=2
   slotBtn(3).click();click('更换装备');$('packGrid').children[0].click()
   check($('itemDetail').textContent.includes('桃花甲')&&$('itemDetail').textContent.includes('信使短裤'),'show both displaced items')
   click('替换 · 下装')
   check(saved.worn[1]===15&&saved.worn[3]===15&&saved.bag.includes(1)&&saved.reserve.includes(9),'full bag suit preserves displaced items')
   press('KeyB');check($('packGrid')&&!$('paperDoll'),'equipment to bag')
   press('KeyI');check($('paperDoll')&&!$('packGrid'),'bag to equipment')
   press('KeyI');check($('shade').hidden,'close via same shortcut')
   Object.assign(saved,original);save()
  }
  playerHits.length=0
  life=maxHP();saved.shield=true
  hit(0)
  check(!playerHits.length&&life===maxHP(),'block suppresses damage text')
  skyHurt(voyage.battle.foes[0],true)
  check(playerHits[0].amount===maxHP()-life,'show actual player loss')
  islandFrame(.016)
  playerHits[0].age=1
  islandFrame(.016)
  check(!playerHits.length,'damage text expires')
  leaveSea();life=1;hit(2);draw(clock)
  check(playerHits[0].amount===1&&life===0,'classic lethal hit only shows remaining HP')
  embark(0);$('skyMore').click();click('存档备份');click('备份当前角色')
  check(JSON.parse(localStorage[profileKey(profile)+'.manual']).data.gold===saved.gold,'manual backup')
  click('恢复备份');click('取消');click('返回')
  $('skyMore').click();click('关卡管理')
  check($('parentAgain')&&$('parentPin').type==='password','city parent setup')
  family={locks:[]}
  lockEditor(1,new Set())
  $('lockList').children[1].click();click('6年级');click('锁定本年级');click('保存并退出')
  check(readFamily().locks.length===14&&islandLocked(6),'save shared locks')
  embark(6);check(voyage.g===0&&$('panel').textContent.includes('已锁定'),'locked travel')
  embark(1);voyage.x=589;keys.KeyD=true;islandFrame(.02)
  check(voyage.x===589&&!$('shade').hidden,'locked walking')
  leaveSea();embark(1,dock(1,1));check(voyage.g===0,'locked checkpoint')
  parentGate();check(!$('parentAgain'),'requires verification')
  {
   // Skill library: every job ships 8 skills, four loadout slots, level gates.
   const kinds=['dash','strike','aoe','buff','guard','heal','control','ulti']
   const oldJob=saved.job,oldXP=saved.xp
   for(let j=0;j<6;j++){
    saved.job=j
    const kit=abilities()
    if(j<2){
     const before=c.getTransform()
     animateHero(px+120,py,true)
     for(const phase of [0,.35,.72,.95]){
      heroAction.start=performance.now()-520*phase
      courier(phase)
      const after=c.getTransform()
      check(after.a===before.a&&after.e===before.e&&after.f===before.f,'hero transform '+j+' '+phase)
     }
     heroAction=null
    }
    check(kit.length===8&&kit.every(s=>kinds.includes(s[4])&&s[2]>0&&s[3]>=1),'skill kit '+j)
    check(loadout().length===4&&loadout().every(id=>id>=0&&id<8),'four slots '+j)
   }
   saved.job=oldJob;saved.xp=30*3
   training(0)
   check($('panel').querySelectorAll('#skillList button').length===8,'eight skill choices')
   check([...$('panel').querySelectorAll('#skillList button')].some(b=>b.classList.contains('locked')&&b.textContent.includes('Lv.')),'locked skills shown')
   check($('skillSlots').children.length===4,'four loadout slots')
   click('自动装配')
   const auto=loadout()
   check(auto.length===4&&new Set(auto).size===4&&auto.every(id=>level()>=abilities()[id][3]),'auto load unlocked')
   closePanel()
   saved.xp=oldXP
  }
  {
   // Adaptive difficulty: first-attempt window drives tier, enemy HP and damage.
   saved.adaptive={recent:[],mode:'auto'}
   check(adaptiveTier()===2&&adaptiveScale()===1&&adaptiveHurt()===1,'default standard tier')
   for(let i=0;i<6;i++)adaptiveFirst('t'+i,false)
   check(adaptiveTier()===0&&adaptiveScale()===.78&&adaptiveHurt()===.55,'assist tier')
   check(newSkyEnemy(0).segment===Math.round((48+skyType(0).lv)*.78),'adaptive enemy hp')
   saved.adaptive={recent:Array(20).fill(1),mode:'auto'}
   check(adaptiveTier()===3&&adaptiveScale()===1.12,'challenge tier')
   saved.adaptive={recent:[],mode:2}
   check(adaptiveTier()===2&&adaptiveHurt()===1,'manual override')
   saved.adaptive={recent:[],mode:'auto'}
  }
  {
   // Snow combat (unified): four slots map to skills with independent cooldowns.
   const oldJob=saved.job,oldXP=saved.xp
   saved.job=1;saved.xp=30*8
   saved.bars[1]=[6,4,6,7]
   embark(5,guardianX(0))
   const b=voyage.battle
   b.delay=0
   skyAttack(2)
   check(b.cd[2]>0,'guard snow slot cooldown')
   b.cd[2]=0;b.delay=0
   skyAttack(1)
   check(b.skill>0,'slot one skill cooldown')
   b.skill=0;b.delay=0
   skyAttack(0)
    check(b.cd[0]>0,'first slot fires')
    for(let j=0;j<6;j++){
     saved.job=j
     avatar($('heroBadge'),j,2,true)
     const originalBar=saved.bars[j]
     saved.bars[j]=[1,0,2,3]
     b.foes=[];b.pack=[{x:voyage.x+90,home:voyage.x+90,base:0,y:0,hp:99999,type:skyTypes[0]}]
     for(let id=-1;id<8;id++){
      if(id>=0)saved.bars[j][0]=id
      b.cd[0]=b.delay=0
      skyAttack(id<0?false:0)
      check(b.action?.id===id&&b.action.j===j,'class action '+j+'/'+id)
      b.time+=b.action.duration*.45
      drawSkyAttack(voyage)
      if(id>=0)check(!fieldSkillNote(j,id).includes('undefined'),'field description')
     }
     saved.bars[j]=originalBar
    }
   leaveSea()
   saved.job=oldJob;saved.xp=oldXP
  }
  {
   // Wrong-question monster (shared hunt mechanism).
   const oldGold=saved.gold
   embark(6,dock(0,6))
   const sky=islandLog(6)
   sky.review=[0]
   sky.mastered.push(0)
   if(!sky.won.includes(0))sky.won.push(0)
   guardianQuiz({hunt:true,miss:true,i:0,type:{name:'错题怪'}})
   check($('panel').textContent.includes('错题怪'),'wrong-question monster quiz')
   click(skySets[0][0][1])
   check(!sky.review.includes(0)&&saved.gold===oldGold+5,'miss monster clears review + gold')
   sky.review=[]
   closePanel()
  }
  {
   // Home achievements compute from existing progress and grant one crystal each.
   saved.home={earned:{}}
   const book=expeditionLog(),gems=saved.gems
   book.counts[0]=100
   homeMenu()
   check(saved.home.earned['初出茅庐']&&saved.home.earned['百战猎手'],'home badges earned')
   const after=saved.gems
   check(after>gems,'home grants crystals')
   homeMenu()
   check(saved.gems===after,'home does not double grant')
   book.counts[0]=0
   saved.home={earned:{}}
   closePanel()
  }
  let submittedWord=false
  modal('查词测试','<div class="spell"><b>Apple, hello!</b></div>',[['blue',()=>submittedWord=true]],1)
  $('panel').querySelector('.dictTerm').click()
  check(wordCard.open&&wordCard.textContent.includes('苹果'),'dictionary case and punctuation')
  wordCard.close()
  $('panel').querySelector('.dictOption').click()
  check(!submittedWord&&wordCard.open&&wordCard.textContent.includes('蓝色'),'lookup without answering')
  wordCard.close()
  $('panel').querySelector('[data-answer]').click()
  check(submittedWord,'answer after lookup')
  check(schoolMeaning('went').includes('去')&&schoolMeaning('don’t').includes('不'),'word forms')
  closePanel()
  document.title='PASS '+count
}
window.onload=()=>{try{if(Object.values(art).filter(i=>i.naturalWidth).length!==spriteNames.length)throw Error("sprites");verify()}catch(e){document.title='FAIL '+e.message+' '+e.stack.slice(0,260)}}
