// Combat is local to the island visit. Question queues and rewards belong to the profile.
const skyTypes=[
 {name:'云朵史莱姆',lv:1,mode:'hop',speed:78,armor:0},
 {name:'飞翼蜜蜂',lv:3,mode:'fly',speed:128,armor:0},
 {name:'星光蘑菇',lv:5,mode:'hop',speed:105,armor:1},
 {name:'雷电精灵',lv:8,mode:'bolt',speed:77,armor:1},
 {name:'天空石像',lv:12,mode:'stone',speed:65,armor:5},
 {name:'暗影骑士',lv:15,mode:'dash',speed:104,armor:3},
 {name:'天空巨龙',lv:20,mode:'dragon',speed:92,armor:4}
]
const skyTypeIndex=i=>[0,1,0,2,1,3,2,4,3,4,5,6][i]
const skyType=i=>{
 const idx=skyTypeIndex(i)
 const t=skyTypes[idx]
 return voyage?.g===5?{...t,name:snowNames[i],idx}:t
}
function newSkyEnemy(i){
 const type=skyType(i),phases=i===11?5:i===10?3:1
 const segment=Math.round((48+type.lv)*adaptiveScale())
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
function skyHurt(enemy,wrong=false){
 const b=voyage.battle
 if(!wrong&&b.grace>0)return
 b.grace=1.65
 const feedback=hit(enemy.type.mode==='dragon'?2:0)
 skyHint(feedback)
 if(!life){
  life=maxHP()
  b.streak=huntLog().chain=0
  save()
  modal('回到营地',`<p>${enemy.type.name} 的攻击耗尽了生命。已恢复体力，重新挑战吧。</p>`,
   [['重返本站',()=>embark(voyage.g,dock(enemy.i)),true],['选择路线',()=>routePage(voyage.g)]])
 }
 return feedback
}
function tickSkyCombat(a,dt){
 const b=a.battle
 b.time+=dt
 tickHunt(a,dt)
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
 const due=saved.isles?.[6]?.study?.due?.[key]
 const retry=due&&!dueNow(due)
 const amount=retry?5:novaGain(enemy)
 saved.starEnergy=Math.min(100,saved.starEnergy+amount)
 saved.starReady=saved.starEnergy===100
}
function starPrompt(enemy=null,key=''){
 const due=saved.isles?.[6]?.study?.due?.[key]
 const gain=due&&!dueNow(due)?5:novaGain(enemy)
 const hint=saved.starReady?'能量已满':`答对 +${Math.min(gain,100-saved.starEnergy)} 能量`
 return `<strong>⚡ 星陨天罚 · ${hint}</strong><br>天空岛按 U 或点天罚，雷击附近敌人并护体 3 秒`
}
function releaseNova(){
 const a=voyage,b=a?.battle
 if(!b||!$('shade').hidden||b.delay>0)return
 if(!saved.starReady)return skyHint(`天罚能量 ${saved.starEnergy}/100 · 答对继续蓄能`)
 if(huntDue(huntLog()))return guardianQuiz(huntChallenge(huntLog().station))
 if(!castStarfall(a))skyHint('附近没有可雷击的目标 · 保留蓄能')
}
$('skyNova').onclick=releaseNova
$('skyRadar').onclick=()=>routePage(6)
function drawRadar(a){
 const r=$('radarCanvas').getContext('2d'),b=a.battle
 const dx=x=>14+(x-dock(a.i,6)+215)*.30
 const dy=y=>111-y*.29
 function point(x,y,size,color){
  r.fillStyle=color;r.beginPath();r.arc(dx(x),dy(y),size,0,Math.PI*2);r.fill()
 }
 r.clearRect(0,0,400,132)
 r.fillStyle='#adc1da';r.fillRect(10,113,380,6)
 if(!a.vault){
  for(const [x,h] of fieldDecks(a.i))r.fillRect(dx(x)-63,dy(h),126,5)
  for(const l of skyClimbs(a.i))r.fillRect(dx(l.x),dy(l.hi),4,(l.hi-l.lo)*.29)
  for(const f of b.pack)if(!f.dead)point(f.x,f.y+18,6,f.elite?'#ffb32e':'#ff7886')
  const [x,h]=fieldDecks(a.i)[1]
  if(a.i<11&&!islandLog(6).stars.includes(a.i))point(x,h+40,7,'#ffdf4b')
  if(vaultUnlocked())point(x+163,h+30,7,'#f58bff')
 }
 for(const m of b.foes)if(m.vault||!cooldown(m.i))point(m.x,m.y+30,10,'#ff3d6c')
 point(a.x,a.y+22,12,'white');point(a.x,a.y+22,8,'#13c6bc')
}
const starfallRadius=240
function castStarfall(a){
 const b=a.battle,w=W/scale,left=fieldCamera(a,w)
 const nearby=m=>m.x>=left&&m.x<=left+w&&Math.hypot(m.x-a.x,m.y-a.y)<=starfallRadius
 const targets=[...b.pack,...b.foes].filter(m=>!m.dead&&nearby(m)&&(m.hunt||m.vault||!cooldown(m.i)))
 if(!targets.some(m=>m.hunt?(!m.elite||m.hp>1):m.hp>(m.phases-m.phase-1)*m.segment+21))return false
 saved.starReady=false;saved.starEnergy=0
 b.delay=.55;b.grace=3;b.shots=b.shots.filter(s=>!nearby(s));b.held=false
 const bolts=[]
 for(const m of targets){
  // Leave one normal hit before a shield so the quiz cannot hide the lightning.
  const floor=m.hunt?(m.elite?1:0):(m.phases-m.phase-1)*m.segment+21
  const damage=Math.max(0,m.hp-floor)
  m.hp-=damage;m.flash=.25;m.wind=0;m.dash=0;m.rest=2
  if(!m.hunt)m.combo++
  bolts.push({x:m.x,y:522-m.y})
  if(damage)huntNumber(m.x,m.y+85,damage,true)
  if(m.hunt&&!m.elite&&!m.hp)defeatScout(m,true)
 }
 b.starfall={at:b.time,bolts}
 skyHint('⚡ 星陨天罚 · 范围雷击 · 护体 3 秒')
 save()
 return true
}
function drawStarfall(a){
 const b=a.battle
 if(saved.starReady){
  c.save();c.strokeStyle='#ffdf7399';c.lineWidth=2;c.setLineDash([9,12])
  c.beginPath();c.arc(a.x,545-a.y,starfallRadius,0,2*Math.PI);c.stroke();c.restore()
  for(let i=0;i<4;i++){
   const t=b.time*3+i*Math.PI/2
   text('✦',a.x+Math.cos(t)*54,467-a.y+Math.sin(t)*32,21,'#fff087')
  }
 }
 if(!b.starfall)return
 const p=(b.time-b.starfall.at)/.85
 if(p>=1){delete b.starfall;return}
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
 if(slot>=0&&!def)return
 if(slot===1&&b.skill>0)return
 if(slot>=0&&slot!==1&&b.cd[slot]>0)return
 const hunt=huntLog()
 if(huntDue(hunt)){
  b.held=false
  return guardianQuiz(huntChallenge(hunt.station))
 }
 const stats=gearProfile(),kind=def?def[4]:''
 const offensive=!def||kind==='strike'||kind==='aoe'||kind==='ulti'
 const reach=(def?(kind==='ulti'?430:kind==='aoe'?330:kind==='dash'?220:[185,290,335,195,165,280][saved.job]):135)+stats.range
 const distance=m=>Math.abs(m.x-a.x)
 const m=b.foes.filter(f=>(f.vault||!cooldown(f.i))&&distance(f)<=reach&&a.y<120&&Math.abs(a.y-f.y)<122)
  .sort((u,v)=>distance(u)-distance(v))[0]
 b.delay=def?(kind==='ulti'?.72:.48):.29
 b.fx=.24
 b.cast=slot===1
 b.end=m?m.x:a.x+a.dir*105
 const pack=b.pack.filter(f=>!f.dead&&distance(f)<=reach&&Math.abs(a.y-f.base)<(def?150:90))
  .sort((u,v)=>distance(u)-distance(v)).slice(0,def?(kind==='ulti'?12:8):3)
 const nearest=m||pack[0]
 if(offensive&&!nearest){skyHint('向怪物靠近再攻击');return}
 if(nearest){b.end=nearest.x;a.dir=Math.sign(nearest.x-a.x)||a.dir}
 if(slot>=0){
  if(slot===1)b.skill=Math.max(1,def[2]-saved.growth.ranks[4]*.4)
  else b.cd[slot]=Math.max(1,def[2]-saved.growth.ranks[4]*.4)
  if(slot===1){
   if(saved.job===0||saved.job===3)b.grace=Math.max(b.grace,2)
   if(saved.job===1||saved.job===5)for(const f of [...pack,...(m?[m]:[])]){f.rest=2;f.wind=0;f.dash=0}
   if(saved.job===2||saved.job===4)life=Math.min(maxHP(),life+(saved.job===4?3:1))
  }
  if(kind==='guard'){b.grace=Math.max(b.grace,3.2);b.shots=[];skyHint('护盾展开 · 3 秒内免疫伤害');return}
  if(kind==='heal'||kind==='buff'){const heal=kind==='heal'?4:2;life=Math.min(maxHP(),life+heal);b.grace=Math.max(b.grace,1.4);skyHint(`恢复 ${heal} 生命`);return}
  if(kind==='control'){for(const f of [...b.pack,...b.foes]){f.wind=0;f.dash=0;f.rest=Math.max(f.rest||0,2)};b.grace=Math.max(b.grace,1.2);skyHint('打断蓄力 · 敌人停顿 2 秒');return}
  if(kind==='dash'){if(!a.vault)a.x=Math.max(dock(a.i)-215,Math.min(dock(a.i)+990,a.x+a.dir*180));b.grace=Math.max(b.grace,1.2);return}
 }
 const force=(def?(def[6]?stats.magic:stats.attack)*def[5]:stats.attack)*(huntBuff('power')?1.2:1)
 if(pack.length)hitPack(a,pack,force,stats)
 if(!m||!$('shade').hidden)return
  const critical=Math.random()<.16+stats.crit/100+comboCrit()
 const amount=Math.max(4,Math.floor(force*(critical?1.7+stats.impact/100:1)*(m.vault||m.i>=10?1+stats.boss/100:1))-m.type.armor)
 const floor=(m.phases-m.phase-1)*m.segment+20
 const dealt=Math.min(m.hp-floor,amount,m.combo?Infinity:m.hp-floor-1)
 m.hp-=dealt;m.flash=.18;m.combo++
 b.shake=Math.max(b.shake||0,critical?.24:.14)
 if(dealt)huntNumber(m.x,m.y+90,dealt,critical)
 skyHint(`${def?def[0]:'命中'} −${dealt} · ${m.combo} 连击`)
 if(m.hp===floor&&m.combo>=2){
  b.held=false
  guardianQuiz(m)
 }
}
function skyAnswer(m,id,ok,answer,fresh){
 const b=voyage.battle,g=voyage?.g||6,log=islandLog(g),state=log.guards[m.i]??={}
 if(!ok){
  b.streak=log.hunt.chain=0
  save()
  const feedback=skyHurt(m,true)
  if(feedback){
   modal('魔法被反击',`<p>${feedback} · 已记入错题本</p><p>正确答案：${answer}</p>${g===6?studyHint(id):adaptiveHint()}`,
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
  oval(x,540,42,7,'#36295044')
  if(m.wind>0){
   oval(x,538,94,10,'#ff43488c')
   text('!',x,y-132,32,'#ff343f')
  }
  c.save()
  if(m.flash)c.filter='brightness(1.9)'
  if(mode==='dragon'){
   c.save();c.translate(x,y-44);c.scale(m.dir,1)
   const flap=Math.sin(t*6)*12
   path(`M-14 0 L-89 ${-69+flap} L-78 -9 L-41 -19 L-24 14Z`,'#b890ff','#442367',4)
   path('M0 12 L-90 21 L-60 38 L6 35Z','#6637a0','#442367',4)
   oval(0,2,41,37,'#703db8');oval(11,10,23,25,'#ffe799')
   path('M20 -42 L9 -82 L47 -54 L64 -82 L65 -38Z','#ffc95c','#492767',4)
   box(14,-58,59,50,17,'#8950c6');box(45,-37,42,28,10,'#aa7cea')
   oval(52,-43,8,8,'#fff6bd');oval(55,-43,3,6,'#392044')
   c.restore()
  }else if(mode==='stone'||mode==='dash'){
   const hue=mode==='stone'?'#75869f':'#41275e'
   box(x-34,y-78,68,75,12,hue)
   for(const side of [-1,1])box(x+side*40-12,y-58,24,45,8,hue)
   box(x-25,y-60,50,16,7,'#25193d')
   for(const side of [-1,1])oval(x+side*11,y-52,6,4,'#ffbe56')
   text(mode==='stone'?'◆':'⚔',x,y-12,29,'#f8cb61')
  }else{
   const frame=Math.sin(t*11)>0?'a':'b'
   const name=mode==='fly'?'bee_'+frame:mode==='bolt'?'fly_'+frame:m.type.lv===5?'mushroom_red':'slime_normal_walk_'+frame
   sprite(name,x,y,84,80)
   if(mode==='bolt')text('ϟ',x,y-12,38,'#ffed75')
  }
  c.restore()
  const top=y-(mode==='dragon'?162:116)
  box(x-78,top,156,36,10,'#281943ec')
  text(`Lv.${m.type.lv} ${m.type.name}`,x,top+18,15,'#fff5be')
  box(x-68,top+24,136,6,3,'#684565')
  box(x-68,top+24,136*m.hp/(m.phases*m.segment),6,3,'#ff7266')
 }
 for(const s of b.shots){
  oval(s.x,545-s.y,18,13,'#ff5846')
  oval(s.x,545-s.y,10,8,'#fff594')
 }
}
function drawSkyAttack(a){
 const b=a.battle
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
 if(!b.fx)return
 c.save();c.globalAlpha=b.fx/.24
 const y=477-a.y
  if(b.cast)drawClassEffect(a,y)
  line(b.cast?jobColors[saved.job]:'#ffe885',b.cast?18:10,a.x,y,b.end,y-12)
 line('#fffbea',4,a.x,y,b.end,y-12)
 text('✦',b.end,y+4,b.cast?65:42,'#fffac6')
 c.restore()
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
 set('skyPlace',a.vault?`星门秘境 ${a.vault.stage+1}/3`:`${districts[g][a.i]} · ★ ${log.stars.length}/11`)
 set('skyProgress',`连对 ${hunt.chain}  ·  ${a.vault?'幻影试炼':`击怪 ${hunt.kills}/${hunt.target}`}`)
 set('skyWallet',`🪙 ${saved.gold}   💎 ${saved.gems}`)
 set('skyDifficulty',adaptiveLabel())
 const boosts=['power','xp','loot'].map((key,i)=>huntBuff(key)?['攻击','经验','掉率'][i]+Math.ceil((hunt.bonus[key]-Date.now())/1000)+'s':'').filter(Boolean)
 const msg=b.hintTime?b.hint:saved.starReady?'⚡ 天罚就绪 · 按 U 或点天罚':boosts.join('  ')||(a.vault?'击破幻影护盾':g===6?(studyLog().unit==null?skyTopics[a.i]:huntSubject()):snowTopics[a.i])
 set('novaMeter',saved.starReady?'就绪 U':saved.starEnergy+'%')
 $('skyNova').style.setProperty('--charge',saved.starEnergy+'%')
 drawRadar(a)
 set('skyMessage',msg)
 $('skyPad').classList.toggle('charged',!!saved.starReady)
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
