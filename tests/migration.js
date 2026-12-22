// Run in a disposable Edge profile. Seed a V8 character before game.js starts.
if(!localStorage.groveV5){
 const bag=Array(50).fill(null)
 bag[0]=36
 localStorage.groveV5=JSON.stringify({
  job:2,look:[0,1,0,0,0],gold:42,gems:8,xp:600,packVersion:1,bag,starReady:true,
  worn:[null,null,35],gearRecords:[
   {base:2,grade:3,plus:4,bonus:2},{base:0,grade:1,plus:0,bonus:1}
  ],
  sailing:{g:6,x:3560},isles:{6:{
   wide:true,x:3560,seen:[3],won:[3],mastered:[3,15],review:[27],stars:[2],tries:3,
   guards:{3:{queue:[39,51],id:27}},hunt:{kills:2,chain:3,drops:[],bonus:{},pending:{}}
  }}
 })
}
window.onload=()=>{
 try{
  let count=0
  function check(condition,label){if(!condition)throw Error(label);count++}
  check(gearStart===35&&items[35].plus===4&&items[36].grade===1,'old gear')
  check(voyage.i===3&&voyage.g===6&&voyage.x===16520,'dock')
  check(saved.gold===42&&saved.xp===600&&saved.gems===8,'balances')
  check(saved.starEnergy===100&&saved.starReady,'preserve charged starfall')
  const sky=islandLog(6)
  check(sky.previousBank.review[0]===27&&sky.previousBank.mastered.length===2,'archive old questions')
  check(!sky.review.length&&!sky.mastered.length&&!sky.guards[3].id&&sky.won.includes(3),'new bank keeps dock progress')
  check(huntLog().kills===2&&huntLog().chain===3,'hunt')
  check(huntLog().target===3,'old hunt keeps two kills')
  check(saved.worn[2]===35&&saved.bag[0]===36,'legacy slots')
  if(!sessionStorage.reloadCheck){
   check(saved.dust===0&&saved.sigils.every(n=>!n),'new currencies')
   const id=makeRelic(6,0,4)
   put(id);wear(0,id)
   saved.dust=7;saved.sigils[1]=2;save()
   recordMonster(voyage.battle.pack[0])
   expeditionLog().title='初露锋芒'
   expeditionDay().claimed=true
   saved.growth.ranks[0]=2;saved.growth.paths[2]=1;saved.growth.bond=3
   const snow=islandLog(5)
   snow.mastered=[0,12*73];snow.snowNext[0]=74
   noteSnowLesson(0,false,studyClock());noteSnowLesson(0,true,studyClock())
   labNote('spell:0:0',false,false)
   pipStamps().push('listen:0:0')
   save()
   sessionStorage.reloadCheck=JSON.stringify(items[id].potential)
   location.reload()
   return
  }
  check(saved.worn[0]===37&&items[37].setId===6,'new set restored')
  check(sessionStorage.reloadCheck===JSON.stringify(items[37].potential),'persistent potential')
  check(saved.dust===7&&saved.sigils[1]===2,'persistent currencies')
  check(expeditionLog().counts[3]===1&&expeditionLog().title==='初露锋芒','persistent collection')
  check(expeditionDay().claimed,'persistent daily claim')
  check(className()==='鹰眼游侠'&&saved.growth.ranks[0]===2&&saved.growth.bond===3,'persistent growth')
  check(snowQuestion(0)===888&&islandLog(5).mastered.includes(876),'snow legacy index and appended bank')
  check(labLog().cards['spell:0:0'].step===0&&pipStamps().length===1,'snow lab progress reload')
  check(islandLog(5).lessonDays[dayKey()].first[0]===false,'first attempt survives retry')
  check(voyage.battle.foes.length===1&&voyage.battle.pack.every(f=>f.i===3),'restored field')
  islandFrame(.02);equippedView();workshop(6)
  check(!!document.querySelector('.recipes'),'workshop')
  document.title='PASS '+count
 }catch(e){document.title='FAIL '+e.message}
}
