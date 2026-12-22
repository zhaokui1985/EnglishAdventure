// Follow-up attacks live only for the current encounter. Power is sampled at cast.
const signatures=[
 {id:3,interval:.32,count:2,ratio:.4,area:true,note:'旋风斩跟随角色再扫击两次，每次 40% 物攻'},
 {id:7,interval:.8,count:4,ratio:.65,area:true,note:'流星火雨在目标落点追加四轮轰击，每轮 65% 魔攻'},
 {id:1,interval:.22,count:2,ratio:.45,note:'多重箭再射两箭，每箭 45% 物攻，可转向新目标'},
 {id:1,interval:1,count:4,ratio:.55,note:'分身跟随 4 秒，每秒协助攻击一次，造成 55% 物攻伤害'},
 {id:6,interval:1,count:3,ratio:0,note:'神圣壁垒清除敌方飞弹，接下来每秒回复 1 点生命，共 3 次'},
 {id:1,interval:1,count:5,ratio:.6,note:'炮台固定在施法点，每秒攻击最近敌人，持续 5 秒，每发 60% 物攻'}
]
function signatureNote(j,id){
 if(j===3&&id===5)return '影袭闪至目标身前并获得短暂保护（秘境内原地攻击）'
 return signatures[j].id===id?signatures[j].note:''
}
function beginSignature(a,id,reach,targetX,targetY,power){
 const j=saved.job,rule=signatures[j]
 if(j===3&&id===5){
  const x=a?a.x:px,dir=Math.sign(targetX-x)
  const step=dir*Math.max(0,Math.abs(targetX-x)-46)
  if(a){
   if(!a.vault)a.x+=step
   a.battle.grace=Math.max(a.battle.grace,.7)
  }else{
   shiftPlayer(step);grace=Math.max(grace,.7)
  }
 }
 if(rule.id!==id)return
 const state=a?a.battle:foes
 if(j===4){
  if(a)a.battle.shots=[]
  else shots=[]
 }
 const x=a?a.x:px,y=a?a.y:py
 state.signature={j,id,x:j===1?targetX:x,y:j===1?targetY:y,
  reach:j===1?160:reach,power:Math.max(1,Math.round(power*rule.ratio)),
  wait:rule.interval+(!a&&j!==4 ? .43 : 0),left:rule.count,flash:0,marks:[]}
}
function tickSignature(a,dt){
 const state=a?a.battle:foes,s=state.signature
 if(!s||!$('shade').hidden)return
 if(s.j!==saved.job){delete state.signature;return}
 const rule=signatures[s.j]
 if(s.j!==1&&s.j!==5){s.x=a?a.x:px;s.y=a?a.y:py}
 s.flash=Math.max(0,s.flash-dt)
 if(!s.left){if(!s.flash)delete state.signature;return}
 if((s.wait-=dt)>1e-8)return
 s.wait+=rule.interval;s.left--;s.marks=[];s.flash=.2
 if(s.j===4){life=Math.min(maxHP(),life+1);return}
 if(a&&huntDue(huntLog()))return
 const candidates=[]
 function consider(f,x,y,kind,index){
  const dist=Math.hypot(x-s.x,y-s.y)
  if(dist<=s.reach)candidates.push({f,x,y,kind,index,dist})
 }
 if(a){
  for(const f of state.pack)if(!f.dead&&f.hp>0)consider(f,f.x,f.y??f.base,'pack')
  for(const f of state.foes)if((f.vault||!cooldown(f.i))&&f.hp>0)consider(f,f.x,f.y,'guard')
 }else{
  for(let i=0;i<3;i++)if(alive(i)&&(i!==2||bossOpen())&&foes[i].hp>0)
   consider(foes[i],enemyX(i,clock),enemyAltitude(i),'classic',i)
 }
 const targets=candidates.sort((u,v)=>u.dist-v.dist).slice(0,rule.area?8:1)
 const stats=gearProfile()
 for(const {f,x,y,kind,index} of targets){
  s.marks.push({x,y:493-y})
  if(kind==='pack')hitPack(a,[f],s.power,stats)
  else if(kind==='guard')hitGuardian(a,f,s.power,stats,abilities()[s.id])
  else{
   const amount=Math.min(f.hp,s.power)
   f.hp-=amount
   numbers.push({target:index,x,y:360-y,amount,skill:true,crit:false,age:0})
   if(!f.hp){dealBlow(index,s.id);return}
  }
  if(!$('shade').hidden)return
 }
}
function drawSignature(state){
 const s=state.signature
 if(!s||s.j!==saved.job)return
 const x=s.x,y=545-s.y,color=tint[s.j]
 c.save()
 const dir=s.marks.length&&s.marks[0].x<x?-1:1
 if(s.j===5){
  box(x-23,y-13,46,12,5,plum)
  box(x-15,y-34,30,23,6,'#29557b')
  line('#195278',10,x,y-29,x+dir*30,y-36)
  oval(x,y-25,6,6,color)
 }else if(s.j===3){
  c.globalAlpha=.76
  oval(x-44,y-43,15,24,'#55327f')
  oval(x-44,y-72,17,17,'#392051')
  line(color,4,x-54,y-71,x-34,y-71)
  line('#ebc8ff',5,x-34,y-48,x-13,y-76)
  c.globalAlpha=1
 }else if(s.j===1)egg(x,y-5,160,15,'#ff753322','#ffac42',2)
 else if(s.j===4)egg(x,y-59,64,76,'#fff39a26','#ffde72',3)
 if(s.left&&[1,3,4,5].includes(s.j)){
  const tx=x+(s.j===3?-55:0),ty=y-[0,42,0,112,165,68][s.j]
  box(tx-42,ty-17,84,23,9,'#251c40da')
  text(['','火雨','','分身','壁垒','炮台'][s.j]+' × '+s.left,tx,ty,15,color)
 }
 if(s.flash){
  c.globalAlpha=novaMotion.matches ? .7 : Math.min(1,s.flash*7)
  if(s.j===0)egg(x,y-44,s.reach,33,'#ffae4022',color,4)
  if(s.j===4)text('✚',x,y-135,26,'#64ff97')
  for(const m of s.marks){
   const sx=[x,m.x-70,x,x-44,x,x+dir*30][s.j]
   const sy=[y-42,m.y-220,y-62,y-56,y-50,y-36][s.j]
   line(s.j===1?'#ff8330':color,s.j===1?11:5,sx,sy,m.x,m.y)
   line('#fff',2,sx,sy,m.x,m.y)
   sparkle(m.x,m.y,1)
  }
 }
 c.restore()
}
