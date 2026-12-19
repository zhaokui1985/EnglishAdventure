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
  }
  check(JSON.parse(localStorage[profileKey(profile)]).isles[g].won.length===12,'saved grade')
 }
 leaveSea();draw(clock);check(!voyage,'classic')
 document.title='PASS '+count
}
window.onload=()=>{try{if(Object.values(art).filter(i=>i.naturalWidth).length!==21)throw Error("sprites");verify()}catch(e){document.title='FAIL '+e.message+' '+e.stack.slice(0,260)}}
