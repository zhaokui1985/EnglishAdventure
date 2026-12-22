// Combat is local to the island visit. Question queues and rewards belong to the profile.
const skyTypes=[
 {name:'云朵史莱姆',lv:1,mode:'hop',speed:78,armor:0,sprite:'ms_slime'},
 {name:'飞翼蜜蜂',lv:3,mode:'fly',speed:128,armor:0,sprite:'ms_bubbling'},
 {name:'星光蘑菇',lv:5,mode:'hop',speed:105,armor:1,sprite:'ms_mushroom'},
 {name:'雷电精灵',lv:8,mode:'bolt',speed:77,armor:1,sprite:'ms_jellyfish'},
 {name:'天空石像',lv:12,mode:'stone',speed:65,armor:5,sprite:'ms_stump'},
 {name:'暗影骑士',lv:15,mode:'dash',speed:104,armor:3,sprite:'ms_ghoststump'},
 {name:'天空巨龙',lv:20,mode:'dragon',speed:92,armor:4,sprite:'ms_skyguardian'}
]
const skyTypeIndex=i=>[0,1,0,2,1,3,2,4,3,4,5,6][i]
const skyType=i=>{
 const idx=skyTypeIndex(i)
 const t=skyTypes[idx]
 return voyage?.g===5?{...t,name:snowNames[i],idx}:t
}
const enemySegment=(lv,scale=adaptiveScale())=>Math.round((48+lv)*scale)
function newSkyEnemy(i){
 const type=skyType(i),phases=i===11?5:i===10?3:1
 const segment=enemySegment(type.lv)
 return {i,type,phases,phase:0,segment,hp:segment*phases,x:guardianX(i),y:0,
  dir:1,combo:0,wind:0,rest:1,flash:0,dash:0}
}
function startSkyCombat(a){
 a.battle={foes:[newSkyEnemy(a.i)],shots:[],grace:2,delay:0,skill:0,cd:[0,0,0,0],
  streak:0,fx:0,time:0,hint:'靠近怪物，按住 J 连击破盾',hintTime:4}
 syncSkySkills(a.battle)
 startHunt(a)
}
function skyHint(msg){
 voyage.battle.hint=msg
 voyage.battle.hintTime=1.6
}
function skyHurt(enemy,wrong=false,answer=''){
 const b=voyage.battle
 if(!wrong&&b.grace>0)return
 b.grace=1.65
 const feedback=hit(enemy.type.mode==='dragon'?2:0)
 skyHint(feedback)
 if(!life){
  life=maxHP()
  b.streak=huntLog().chain=0
  save()
  modal('回到营地',`<p>${enemy.type.name} 的攻击耗尽了生命。已恢复体力，重新挑战吧。</p>${answer?`<p>正确答案：${answer}</p>`:''}`,
   [['重返本站',()=>embark(voyage.g,dock(enemy.i)),true],['选择路线',()=>routePage(voyage.g)]])
 }
 return feedback
}
function tickSkyCombat(a,dt){
 const b=a.battle
 b.time+=dt
 if(b.starfall?.strike){
  const f=b.starfall
  if(b.time-f.at<f.wind)return
  f.strike();delete f.strike
  return
 }
 tickHunt(a,dt)
 if(!$('shade').hidden)return
 tickIslandPoison(a,dt)
 if(!$('shade').hidden)return
 tickSignature(a,dt)
 if(!$('shade').hidden)return
 tickSkyDrone(a,dt)
 if(!$('shade').hidden)return
 for(const k of ['grace','delay','skill','fx','hintTime','shake'])b[k]=Math.max(0,b[k]-dt)
 if(b.cd)for(let i=0;i<4;i++)b.cd[i]=Math.max(0,b.cd[i]-dt)
 syncSkySkills(b)
 for(const m of b.foes){
  if(!m.vault&&cooldown(m.i))continue
  const home=guardianX(m.i),delta=a.x-m.x,dist=Math.abs(delta),mode=m.type.mode
 const chasing=Math.abs(a.x-home)<185&&a.y<110
  const ranged=mode==='bolt'||mode==='dragon'
  m.rest=Math.max(0,m.rest-dt)
  m.flash=Math.max(0,m.flash-dt)
  m.y=mode==='fly'||ranged?48+23*Math.sin(b.time*4+m.i):
   mode==='hop'?Math.max(0,Math.sin(b.time*5+m.i))*55:0
  if(m.dash>0){
   m.dash-=dt
   m.x+=m.dir*dt*480
   if(dist<65&&a.y<80)skyHurt(m)
  }else if(m.wind>0){
   m.wind-=dt
   if(m.wind<=0){
    m.rest=1.4
    if(ranged)b.shots.push({x:m.x,y:55,dx:m.dir*270,ttl:1.4,enemy:m})
    else if(mode==='dash')m.dash=.34
    else if(dist<96&&a.y<90)skyHurt(m)
   }
  }else if(chasing){
   m.dir=Math.sign(delta)||m.dir
   if(dist>(ranged?145:55))m.x+=m.dir*m.type.speed*dt
   if(!m.rest&&dist<(ranged?220:mode==='dash'?165:85))m.wind=.62
  }else{
   if(Math.abs(m.x-home)>44)m.dir=Math.sign(home-m.x)
   m.x+=m.dir*dt*38
  }
  m.x=Math.max(home-160,Math.min(home+155,m.x))
  if(!$('shade').hidden)return
 }
 for(const shot of b.shots){
  shot.x+=shot.dx*dt;shot.ttl-=dt
  if(Math.abs(a.x-shot.x)<38&&a.y<78){
   shot.ttl=0;skyHurt(shot.enemy)
   if(!$('shade').hidden)return
  }
 }
 b.shots=b.shots.filter(s=>s.ttl>0)
 if(keys.KeyJ||b.held)skyAttack(false)
}
saved.starEnergy=saved.starReady?100:(saved.starEnergy||0)
function novaGain(enemy){
 const base=enemy?.elite?40:enemy&&!enemy.hunt?50:25
 return base+(enemy&&huntLog().chain>0?5:0)
}
function chargeNova(key,enemy=null){
 const before=saved.starEnergy
 const due=saved.isles?.[6]?.study?.due?.[key]
 const retry=due&&!dueNow(due)
 const amount=retry?5:novaGain(enemy)
 saved.starEnergy=Math.min(100,saved.starEnergy+amount)
 saved.starReady=saved.starEnergy===100
 campPraise(before===100?'答对了！大招已就绪':`答对了！能量 +${saved.starEnergy-before} · ${saved.starEnergy}/100`)
}
function starPrompt(enemy=null,key=''){
 const due=saved.isles?.[6]?.study?.due?.[key]
 const gain=due&&!dueNow(due)?5:novaGain(enemy)
 const hint=saved.starReady?'能量已满':`答对 +${Math.min(gain,100-saved.starEnergy)} 能量`
 return `<strong>⚡ ${novaName()} · ${hint}</strong><br>冰雪岛、天空岛按 U 释放职业大招，护体 3 秒`
}
function releaseNova(){
 const a=voyage,b=a?.battle
 if(!b||!$('shade').hidden||b.delay>0)return
 if(!saved.starReady&&!ticketCount())return skyHint(`${novaName()} ${saved.starEnergy}/100 · 答对继续蓄能`)
 if(huntDue(huntLog()))return guardianQuiz(huntChallenge(huntLog().station))
  if(!castStarfall(a))skyHint('附近没有可命中的目标 · 不消耗能量或天罚券')
}
$('skyNova').onclick=releaseNova
$('skyRadar').onclick=()=>routePage(voyage.g)
function drawRadar(a){
 const r=$('radarCanvas').getContext('2d'),b=a.battle
 const dx=x=>14+(x-dock(a.i)+1075)*(372/6025)
 const dy=y=>111-y*.29
 function point(x,y,size,color){
  r.fillStyle=color;r.beginPath();r.arc(dx(x),dy(y),size,0,Math.PI*2);r.fill()
 }
 r.clearRect(0,0,400,132)
 r.fillStyle='#adc1da';r.fillRect(10,113,380,6)
 if(!a.vault){
  for(const [x,h] of fieldDecks(a.i))r.fillRect(dx(x)-13,dy(h),26,5)
  for(const l of skyClimbs(a.i))r.fillRect(dx(l.x),dy(l.hi),4,(l.hi-l.lo)*.29)
  for(const f of b.pack)if(!f.dead)point(f.x,f.y+18,6,f.elite?'#ffb32e':'#ff7886')
  const [x,h]=fieldDecks(a.i)[1]
  if(a.i<11&&!islandLog(a.g).stars.includes(a.i))point(x,h+40,7,'#ffdf4b')
  if(a.g===6&&vaultUnlocked())point(x+163,h+30,7,'#f58bff')
  if(a.g===5)point(dock(a.i)-175,94,8,'#ff9e42')
 }
 for(const m of b.foes)if(m.vault||!cooldown(m.i))point(m.x,m.y+30,10,'#ff3d6c')
 point(a.x,a.y+22,12,'white');point(a.x,a.y+22,8,'#13c6bc')
}
const starfallRadius=240
function castStarfall(a){
 const useTicket=!saved.starReady
 if(useTicket&&!ticketCount())return false
 const b=a.battle,w=W/scale,left=fieldCamera(a,w)
 const nearby=m=>m.x>=left&&m.x<=left+w&&Math.hypot(m.x-a.x,m.y-a.y)<=starfallRadius
 const targets=[...b.pack,...b.foes].filter(m=>!m.dead&&nearby(m)&&(m.hunt||m.vault||!cooldown(m.i)))
 if(!targets.some(m=>m.hunt?(!m.elite||m.hp>1):m.hp>(m.phases-m.phase-1)*m.segment+21))return false
 const job=saved.job,sword=job===0||job===5
 const wind=novaMotion.matches?0:sword?.34:job===2?.25:0
 const bolts=targets.map(m=>({x:m.x,y:522-m.y})).sort((u,v)=>Math.abs(u.x-a.x)-Math.abs(v.x-a.x))
 const shots=new Set(b.shots.filter(nearby))
 b.starfall={job,at:b.time,bolts,wind}
 b.delay=.55;b.held=false
 if(wind){
  b.starfall.strike=strike
  novaTone(job,false)
 }else strike()
 return true
 function strike(){
 if(useTicket)saved.novaTickets=ticketCount()-1
 else{saved.starReady=false;saved.starEnergy=0}
 b.grace=3;b.shots=b.shots.filter(s=>!shots.has(s))
 if(!novaMotion.matches)b.shake=sword?.36:.18
 if(job===3)b.delay=.12
 if(job===4)life=Math.min(maxHP(),life+2)
 if(job===5){
  b.skill=Math.max(0,(b.skill||0)-1)
  if(b.cd)b.cd=b.cd.map(t=>Math.max(0,t-1))
 }
 novaTone(job,true)
 for(const m of targets){
  // Leave one normal hit before a shield so the quiz cannot hide the lightning.
  const floor=m.hunt?(m.elite?1:0):(m.phases-m.phase-1)*m.segment+21
  const damage=Math.max(0,m.hp-floor)
  m.hp-=damage;m.flash=.25;m.wind=0;m.dash=0;m.rest=job===0?3.5:2
  if(!m.hunt)m.combo++
  if(damage)huntNumber(m.x,m.y+85,damage,true)
  if(m.hunt&&!m.elite&&!m.hp)defeatScout(m,true)
 }
 skyHint(`${novaStyles[job][0]} · 护体 3 秒`+(useTicket?` · 天罚券 −1，剩 ${ticketCount()}`:''))
 save()
 }
}
function drawStarfall(a){
 const b=a.battle
 if(saved.starReady||ticketCount()){
  c.save();c.strokeStyle='#ffdf7399';c.lineWidth=2;c.setLineDash([9,12])
  c.beginPath();c.arc(a.x,545-a.y,starfallRadius,0,2*Math.PI);c.stroke();c.restore()
  for(let i=0;i<4;i++){
   const t=b.time*3+i*Math.PI/2
   text('✦',a.x+Math.cos(t)*54,467-a.y+Math.sin(t)*32,21,'#fff087')
  }
 }
 if(!b.starfall)return
 const age=b.time-b.starfall.at,p=(age-b.starfall.wind)/.82
 if(p>=1){delete b.starfall;return}
 if(b.starfall.job!==1)return drawNovaEffect(b.starfall,age)
 c.save()
 c.globalAlpha=Math.min(1,(1-p)*2)
 for(const {x,y} of b.starfall.bolts){
  const bolt=new Path2D()
  bolt.moveTo(x+73,0)
  for(let j=1;j<=8;j++)bolt.lineTo(x+(8-j)*9+(j===8?0:j%2?24:-24),y*j/8)
  c.lineJoin='round'
  for(const [width,color] of [[32,'#8046fa77'],[14,'#ffe365'],[6,'#fffef0']]){
   c.strokeStyle=color;c.lineWidth=width*(1-p);c.stroke(bolt)
  }
  oval(x,y,16+85*p,9+14*p,'#ffdc5855')
  for(let j=0;j<8;j++){
   const angle=j*Math.PI/4
   text('✦',x+Math.cos(angle)*92*p,y+Math.sin(angle)*54*p-45*p,27*(1-p)+6,'#fff8aa')
  }
 }
 c.restore()
}
function skyAttack(skill){
 const a=voyage,b=a?.battle
 if(!b||!$('shade').hidden||b.delay>0)return
 b.cd??=[0,0,0,0]
 const slot=skill===true?1:skill===false?-1:Number(skill)
 const def=slot>=0?skillOf(slot):null
  if(slot>=0&&(!def||level()<def[3]))return
 if(slot===1&&b.skill>0)return
 if(slot>=0&&slot!==1&&b.cd[slot]>0)return
 const hunt=huntLog()
 if(huntDue(hunt)){
  b.held=false
  return guardianQuiz(huntChallenge(hunt.station))
 }
 const stats=gearProfile(),kind=def?def[4]:''
 const dashHit=kind==='dash'&&def[5]>0
 const offensive=!def||kind==='strike'||kind==='aoe'||kind==='ulti'
 const j=saved.job,id=def?abilities().indexOf(def):-1,role=combatRoles[j]
 const reach=classReach(j,id)+stats.range+(b.eagle>b.time?90:0)
 const distance=m=>dashHit&&(m.x-a.x)*a.dir < -16?Infinity:Math.abs(m.x-a.x)
 const m=b.foes.filter(f=>(f.vault||!cooldown(f.i))&&distance(f)<=reach&&a.y<120&&Math.abs(a.y-f.y)<122)
  .sort((u,v)=>distance(u)-distance(v))[0]
 b.delay=def?(kind==='ulti'?.72:.48):role[2]
 b.fx=.24
 b.cast=slot===1
 b.end=m?m.x:a.x+a.dir*105
 const pack=b.pack.filter(f=>!f.dead&&distance(f)<=reach&&Math.abs(a.y-f.base)<(def?150:90))
  .sort((u,v)=>distance(u)-distance(v)).slice(0,def?(kind==='ulti'?12:8):role[3])
 const nearest=m||pack[0]||(j===5&&id===1?{x:a.x+a.dir*80,y:a.y}:null)
 if(offensive&&!nearest){skyHint('向怪物靠近再攻击');return}
 if(offensive){b.end=nearest.x;a.dir=Math.sign(nearest.x-a.x)||a.dir}
 const fx=b.action={j,id,sx:a.x,sy:477-a.y,x:offensive?b.end:a.x,y:offensive?495-(nearest.y??nearest.base):477-a.y,at:b.time,dir:a.dir,duration:def?(id===7?.72:.48):role[2]}
 const interrupt=seconds=>{
  for(const f of [...pack,...(m?[m]:[])]){f.rest=Math.max(f.rest||0,seconds);f.wind=f.dash=0}
 }
 if(offensive)animateHero(b.end,nearest.y??nearest.base,!!def)
 if(j===4&&id===6)beginSignature(a,id,0,a.x,a.y,0)
 if(slot>=0){
  if(slot===1)b.skill=Math.max(1,def[2]-saved.growth.ranks[4]*.4)
  else b.cd[slot]=Math.max(1,def[2]-saved.growth.ranks[4]*.4)
  if(id===1&&offensive){
   if(saved.job===0||saved.job===3)b.grace=Math.max(b.grace,2)
   if(saved.job===1||saved.job===5)for(const f of [...pack,...(m?[m]:[])]){f.rest=2;f.wind=0;f.dash=0}
   if(saved.job===2||saved.job===4)life=Math.min(maxHP(),life+(saved.job===4?3:1))
  }
  if(id===5&&[0,1,5].includes(j))interrupt(j===1?3:2)
  if(j===4&&id===7)life=Math.min(maxHP(),life+2)
  if(kind==='guard'){
   const seconds=id===0?(j===3?6:5):j===4?4:3
   b.grace=Math.max(b.grace,seconds);b.shots=[];skyHint(`护盾展开 · ${seconds} 秒内免疫伤害`);return
  }
  if(kind==='heal'||kind==='buff'){
   if(j===2&&id===0){b.eagle=b.time+8;skyHint('鹰眼 · 8 秒内射程 +90');return}
    if(kind==='buff'&&j!==4)b.boost=b.time+8
    if(j===5&&id===0)launchDrone(a,reach,stats.attack*def[5])
   const heal=kind==='heal'?def[5]:j===2||j===5?0:j===0?2:3
   life=Math.min(maxHP(),life+heal);b.grace=Math.max(b.grace,j===4?3:1.4)
   skyHint(def[0]+(heal?` · 恢复 ${heal} 生命`:'')+(b.boost>b.time?' · 伤害 +20%':''));return
  }
  if(kind==='control'){interrupt(5);b.grace=Math.max(b.grace,1.2);skyHint('冰冻 · 范围内敌人停止攻击 5 秒');return}
  if(kind==='dash'){
   if(!a.vault)a.x=Math.max(dock(a.i)-1075,Math.min(dock(a.i)+4950,a.x+a.dir*classReach(j,id)*(j===2?-1:1)))
    fx.x=a.x;b.grace=Math.max(b.grace,1.2)
    if(!dashHit||!nearest)return
  }
 }
 const force=(def?(def[6]?stats.magic:stats.attack)*def[5]:j===1?stats.magic:stats.attack)*(huntBuff('power')?1.2:1)*(b.boost>b.time?1.2:1)
 if(offensive&&def)beginSignature(a,id,reach,nearest.x,nearest.y??nearest.base,force/def[5])
 if(pack.length)hitPack(a,pack,force,stats,j===3&&id===4)
  if(!m||!$('shade').hidden)return
  hitGuardian(a,m,force,stats,def)
}
function launchDrone(a,reach,power){
 const b=a.battle
 b.drone={until:b.boost,reach,power,next:0}
 tickSkyDrone(a,0)
}
function tickSkyDrone(a,dt){
 const b=a.battle,d=b.drone
 if(!d||saved.job!==5||!$('shade').hidden)return
 if(b.time>=d.until){delete b.drone;return}
 if((d.next-=dt)>0||huntDue(huntLog()))return
 const distance=f=>Math.hypot(f.x-a.x,(f.y??f.base)-a.y)
 const pool=[...b.pack.filter(f=>!f.dead&&f.hp>0),...b.foes.filter(f=>f.vault||!cooldown(f.i))]
 const m=pool.filter(f=>distance(f)<=d.reach).sort((u,v)=>distance(u)-distance(v))[0]
 if(!m){d.next=0;return}
 Object.assign(d,{next:1,x:m.x,y:495-(m.y??m.base)})
 const force=d.power*1.2*(huntBuff('power')?1.2:1)
 if(b.pack.includes(m))hitPack(a,[m],force)
 else hitGuardian(a,m,force,gearProfile(),abilities()[0])
}
function tickIslandPoison(a,dt){
 const b=a.battle
 for(const f of b.pack){
  if(!f.poison||f.dead)continue
  const loss=tickPoison(f,dt)
  if(!loss)continue
  huntNumber(f.x,f.y+66,loss,false)
  if(!f.hp){
   delete f.poison
   if(!f.elite){defeatScout(f);save()}
   finishPackHit(b,huntLog(),f.elite?f:null)
   if(!$('shade').hidden)return
  }
 }
 for(const m of b.foes){
  if(!m.poison)continue
  if(!m.vault&&cooldown(m.i)){delete m.poison;continue}
  const floor=(m.phases-m.phase-1)*m.segment+20
  const loss=tickPoison(m,dt,floor)
  if(!loss)continue
  huntNumber(m.x,m.y+90,loss,false)
  m.combo++
  if(m.hp===floor){
   delete m.poison;b.held=false
   guardianQuiz(m)
   return
  }
 }
}
function hitGuardian(a,m,force,stats,def){
 const b=a.battle
  const critical=Math.random()<.16+stats.crit/100+comboCrit()
 const amount=Math.max(4,Math.floor(force*(critical?1.7+stats.impact/100:1)*(m.vault||m.i>=10?1+stats.boss/100:1))-m.type.armor)
 const floor=(m.phases-m.phase-1)*m.segment+20
 const dealt=Math.max(0,Math.min(m.hp-floor,amount,m.combo?Infinity:m.hp-floor-1))
  m.hp-=dealt;m.flash=.18;m.combo++
  if(saved.job===3&&def===abilities()[4]&&m.hp>floor)applyPoison(m,dealt)
 b.shake=Math.max(b.shake||0,critical?.24:.14)
 if(dealt)huntNumber(m.x,m.y+90,dealt,critical)
 skyHint(`${def?def[0]:'命中'} −${dealt} · ${m.combo} 连击`)
 if(m.hp===floor&&m.combo>=2){
  delete m.poison
  b.held=false
  guardianQuiz(m)
 }
}
function skyAnswer(m,id,ok,answer,fresh){
 const b=voyage.battle,g=voyage?.g||6,log=islandLog(g),state=log.guards[m.i]??={}
 if(!ok){
  b.streak=log.hunt.chain=0
  save()
  const feedback=skyHurt(m,true,answer)
  if(feedback){
   modal('魔法被反击',`<p>${feedback} · 已记入错题本</p><p>正确答案：${answer}</p>${g===6?studyHint(id):snowHint(id)||adaptiveHint()}`,
    [['再试一次',()=>guardianQuiz(m),true],['回到战场',closePanel]])
  }
  return
 }
 const bonus=huntCombo(m.i)
 state.last=id
 delete state.id
 m.phase++;m.hp=(m.phases-m.phase)*m.segment;m.combo=0
  b.grace=Math.max(b.grace,2);b.shots=b.shots.filter(s=>s.enemy!==m)
 m.wind=m.dash=0;m.rest=1
 const crit=b.streak>=2
 b.burst={x:m.x,y:495-m.y,at:b.time,crit}
 if(crit)saved.gold++
 const result=`${crit?'暴击 · 生命 +1 · 金币 +1':'英语魔法命中'}${fresh?' · 新题 +2 金币':''} ${bonus}`
 coinSound()
 if(m.hp>0){
  if(crit)m.hp-=10
  save()
  modal('击破一层护盾',`<p>${result}</p><p>${m.type.name} 还剩 ${m.phases-m.phase} 层护盾，继续攻击！</p>`,
   [['继续战斗',closePanel,true]])
  return
 }
 if(g===6)recordMonster(m)
 else if(!log.cleared.includes(m.i))log.cleared.push(m.i)
 state.kills=(state.kills||0)+1
 state.until=Date.now()+45000
 b.foes[0]=newSkyEnemy(m.i)
 const boss=m.i===11,xp=huntXP(boss?30:6)
 const drops=[xp,scatterHuntLoot(m,boss?18:4,m.i>=10)]
 life=Math.min(maxHP(),life+stat('heal'))
 huntPoof(m)
 save()
 modal(`★ 击败${m.type.name}`,`<p>${result}</p><p>${drops.join(' · ')}</p><small>靠近拾取战利品 · 45 秒后换题重生</small>`,
  [['继续冒险',closePanel,true],['下一站',()=>embark(g,dock((m.i+1)%12,g))],['查看路线',()=>routePage(g)]])
}
function drawSkyEnemies(a,cam,w){
 const b=a.battle
 for(const m of b.foes){
  if(m.x<cam-150||m.x>cam+w+150)continue
  const wait=m.vault?0:cooldown(m.i)
  if(wait){text(`↻ ${wait}s`,guardianX(m.i),516,20,'#34285b');continue}
  const x=m.x,y=545-m.y,t=b.time,mode=m.type.mode
  const boss=mode==='dragon'
  oval(x,540,boss?70:42,7,'#36295044')
  if(m.wind>0){
   oval(x,538,boss?120:94,10,'#ff43488c')
   text('!',x,y-(boss?170:132),32,'#ff343f')
  }
  c.save()
  if(m.flash)c.filter='brightness(1.9)'
  const h=boss?150:80
  c.translate(x,y+Math.sin(t*6+m.i)*3)
  c.scale(m.dir||1,1)
  spriteFit(m.type.sprite,0,0,h)
  c.restore()
  const top=y-(boss?162:96)
  box(x-78,top,156,36,10,'#281943ec')
  text(`Lv.${m.type.lv} ${m.type.name}`,x,top+18,15,'#fff5be')
  box(x-68,top+24,136,6,3,'#684565')
  box(x-68,top+24,136*m.hp/(m.phases*m.segment),6,3,'#ff7266')
  if(m.vault){
   box(x-78,top-21,156,23,8,'#281943ec')
   text(`HP ${m.hp}/${m.segment*m.phases} · 盾 ${m.phases-m.phase}`,x,top-5,14,'#fff')
   for(let j=1;j<m.phases;j++)box(x-68+136*j/m.phases,top+24,2,6,0,'#281943')
  }
 }
 for(const s of b.shots){
  oval(s.x,545-s.y,18,13,'#ff5846')
  oval(s.x,545-s.y,10,8,'#fff594')
 }
}
function drawSkyAttack(a){
 const b=a.battle
 drawSignature(b)
 if(b.drone&&saved.job===5&&b.time<b.drone.until){
  const x=a.x+60,y=379-a.y+6*Math.sin(b.time*6)
  drawDroneShot(b.drone,x,y)
  box(x-18,y-11,36,22,8,plum);oval(x,y,6,6,'#64ffff')
  line(plum,4,x-29,y-13,x+29,y-13)
 }
 drawStarfall(a)
 drawHuntEffects(a)
 if(b.burst){
  const {x,y,at,crit}=b.burst,p=(b.time-at)/.65
  if(p>=1)delete b.burst
  else{
   c.save();c.globalAlpha=1-p
   const color=crit?'#ffb640':'#77faff'
   line(color,28,x,0,x,y)
   line('#ffffff',9,x,0,x,y)
   for(let j=0;j<10;j++){
    const angle=j*Math.PI/5
    text('✦',x+Math.cos(angle)*130*p,y+Math.sin(angle)*115*p,33,color)
   }
   c.restore()
  }
 }
 if(b.action){
  const {j,id,sx,sy,x,y,at,dir,duration}=b.action
  classCast(j,id,sx,sy,x,y,(b.time-at)/duration,dir)
 }
}
function drawSkyStatus(a){
 const b=a.battle,g=a.g,log=islandLog(g),hunt=log.hunt,hp=maxHP(),xp=saved.xp%30
 const set=(id,label)=>{const node=$(id);if(node.textContent!==label)node.textContent=label}
 set('skyName',`Lv.${level()}  ${className()}  ›`)
 set('hpValue',`HP  ${life} / ${hp}`)
 set('xpValue',`EXP  ${xp} / 30`)
 $('hpFill').style.width=100*life/hp+'%'
 $('xpFill').style.width=100*xp/30+'%'
 $('skyVitals').classList.toggle('danger',life*3<=hp)
 set('skyPlace',a.vault?`星门秘境 ${a.vault.stage+1}/${vaultBosses.length}`:`${districts[g][a.i]} · ★ ${log.stars.length}/11`)
 set('skyProgress',`连对 ${hunt.chain}  ·  ${a.vault?'幻影试炼':`击怪 ${hunt.kills}/${hunt.target}`}`)
 set('skyWallet',`🪙 ${saved.gold}   💎 ${saved.gems}`)
 set('skyDifficulty',adaptiveLabel())
 const boosts=['power','xp','loot'].map((key,i)=>huntBuff(key)?['攻击','经验','掉率'][i]+Math.ceil((hunt.bonus[key]-Date.now())/1000)+'s':'').filter(Boolean)
 const msg=b.hintTime?b.hint:saved.starReady?`${novaName()}就绪 · 按 U 释放`:boosts.join('  ')||(a.vault?'击破幻影护盾':g===6?(studyLog().unit==null?skyTopics[a.i]:huntSubject()):snowTopics[a.i])
 const nova=$('skyNova'),label=novaName()
 if(nova.firstElementChild.textContent!==label){
  nova.firstElementChild.textContent=label;nova.setAttribute('aria-label',label+' U')
 }
 set('novaMeter',(saved.starReady?'就绪':saved.starEnergy+'%')+(ticketCount()?` 券×${ticketCount()}`:saved.starReady?' U':''))
 $('skyNova').style.setProperty('--charge',saved.starEnergy+'%')
 drawRadar(a)
 set('skyMessage',msg)
 $('skyPad').classList.toggle('charged',!!saved.starReady||ticketCount()>0)
 $('skyDaily').classList.toggle('ready',g===6&&!!log.expedition?.daily&&!log.expedition.daily.claimed&&log.expedition.daily.kills>=5&&log.expedition.daily.correct>=3&&log.expedition.daily.date===dayKey())
}
$('skyStrike').onpointerdown=e=>{
 if(!voyage?.battle)return
 e.currentTarget.setPointerCapture(e.pointerId)
 voyage.battle.held=true
 skyAttack(false)
}
$('skyStrike').onlostpointercapture=()=>{if(voyage?.battle)voyage.battle.held=false}
window.addEventListener('blur',()=>{if(voyage?.battle)voyage.battle.held=false})
;['skySkill0','skySkill','skySkill2','skySkill3'].forEach((id,slot)=>{
 const btn=$(id)
 if(btn)btn.onclick=()=>skyAttack(slot)
})
