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
const skyType=i=>skyTypes[[0,1,0,2,1,3,2,4,3,4,5,6][i]]
function newSkyEnemy(i){
 const type=skyType(i),phases=i===11?5:i===10?3:1
 const segment=48+type.lv
 return {i,type,phases,phase:0,segment,hp:segment*phases,x:guardianX(i),y:0,
  dir:1,combo:0,wind:0,rest:1,flash:0,dash:0}
}
function startSkyCombat(a){
 a.battle={foes:[newSkyEnemy(a.i)],shots:[],grace:2,delay:0,skill:0,
  streak:0,fx:0,time:0,hint:'靠近怪物，按住 J 连击破盾',hintTime:4}
 $('skySkill').disabled=false
 $('skySkill').textContent=job()[3]+' K'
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
  modal('回到营地',`<p>${enemy.type.name} 的攻击耗尽了生命。已恢复体力，重新挑战吧。</p>`,
   [['重返本站',()=>embark(6,dock(enemy.i)),true],['选择路线',()=>routePage(6)]])
 }
 return feedback
}
function tickSkyCombat(a,dt){
 const b=a.battle
 b.time+=dt
 tickHunt(a,dt)
 if(!$('shade').hidden)return
 for(const k of ['grace','delay','skill','fx','hintTime'])b[k]=Math.max(0,b[k]-dt)
 $('skySkill').disabled=b.skill>0
 const label=b.skill?Math.ceil(b.skill)+'s':job()[3]+' K'
 if($('skySkill').textContent!==label)$('skySkill').textContent=label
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
function skyAttack(skill){
 const a=voyage,b=a?.battle
 if(!b||!$('shade').hidden||b.delay>0||skill&&b.skill>0)return
 const hunt=huntLog()
 if(huntDue(hunt)){
  b.held=false
  return guardianQuiz(huntChallenge(hunt.station))
 }
 const stats=gearProfile()
 const reach=(skill?[185,290,335,195,165,280][saved.job]:135)+stats.range
 const distance=m=>Math.abs(m.x-a.x)
 const m=b.foes.filter(f=>(f.vault||!cooldown(f.i))&&distance(f)<=reach&&a.y<120&&Math.abs(a.y-f.y)<122)
  .sort((u,v)=>distance(u)-distance(v))[0]
 b.delay=skill?.48:.29
 b.fx=.24
 b.cast=skill
 b.end=m?m.x:a.x+a.dir*105
 const pack=b.pack.filter(f=>!f.dead&&distance(f)<=reach&&Math.abs(a.y-f.base)<(skill?150:90))
  .sort((u,v)=>distance(u)-distance(v)).slice(0,skill?8:3)
 const nearest=m||pack[0]
 if(!nearest){skyHint('向怪物靠近再攻击');return}
 b.end=nearest.x
 a.dir=Math.sign(nearest.x-a.x)||a.dir
 if(skill){
  b.skill=skySkillTime()
  if(saved.job===0||saved.job===3)b.grace=2
  if(saved.job===1||saved.job===5)for(const f of [...pack,...(m?[m]:[])]){f.rest=2;f.wind=0;f.dash=0}
  if(saved.job===2||saved.job===4)life=Math.min(maxHP(),life+(saved.job===4?3:1))
 }
 const force=(skill?stats.magic*2.3:stats.attack)*(huntBuff('power')?1.2:1)
 if(pack.length)hitPack(a,pack,force,stats)
 if(!m||!$('shade').hidden)return
 const critical=Math.random()<.16+stats.crit/100
 const amount=Math.max(4,Math.floor(force*(critical?1.7+stats.impact/100:1)*(m.vault||m.i>=10?1+stats.boss/100:1))-m.type.armor)
 const floor=(m.phases-m.phase-1)*m.segment+20
 const dealt=Math.min(m.hp-floor,amount,m.combo?Infinity:m.hp-floor-1)
 m.hp-=dealt;m.flash=.18;m.combo++
 if(dealt)huntNumber(m.x,m.y+90,dealt,critical)
 skyHint(`${skill?job()[3]:'命中'} −${dealt} · ${m.combo} 连击`)
 if(m.hp===floor&&m.combo>=2){
  b.held=false
  guardianQuiz(m)
 }
}
function skyAnswer(m,id,ok,answer,fresh){
 const b=voyage.battle,log=islandLog(6),state=log.guards[m.i]
 if(!ok){
  b.streak=log.hunt.chain=0
  save()
  const feedback=skyHurt(m,true)
  if(feedback){
   modal('魔法被反击',`<p>${feedback} · 已记入错题本</p><p>正确答案：${answer}</p>`,
    [['再试一次',()=>guardianQuiz(m),true],['回到战场',closePanel]])
  }
  return
 }
 const bonus=huntCombo(m.i)
 state.last=id
 delete state.id
 m.phase++;m.hp=(m.phases-m.phase)*m.segment;m.combo=0
 b.grace=2;b.shots=b.shots.filter(s=>s.enemy!==m)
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
 recordMonster(m)
 state.kills=(state.kills||0)+1
 state.until=Date.now()+45000
 b.foes[0]=newSkyEnemy(m.i)
 const boss=m.i===11,xp=huntXP(boss?30:6)
 const drops=[xp,scatterHuntLoot(m,boss?18:4,m.i>=10)]
 life=Math.min(maxHP(),life+stat('heal'))
 huntPoof(m)
 save()
 modal(`★ 击败${m.type.name}`,`<p>${result}</p><p>${drops.join(' · ')}</p><small>靠近拾取战利品 · 45 秒后换题重生</small>`,
  [['继续冒险',closePanel,true],['下一站',()=>embark(6,dock((m.i+1)%12))],['查看路线',()=>routePage(6)]])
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
function drawSkyStatus(a,width){
 const b=a.battle
 box(18,107,width,62,16,'#20183add')
 text(`${className()} Lv.${level()}  ♥ ${life}/${maxHP()}   经验 ${saved.xp%30}/30   连对 ${b.streak}`,18+width/2,131,16,'#fff')
 text(b.hintTime?b.hint:a.vault?'击破幻影护盾 · E 退出秘境':`${skyTopics[a.i]} · ↑↓ 攀爬 · 靠近拾取`,18+width/2,154,16,'#ffe59b')
 drawHuntStatus(a,width)
}
$('skyStrike').onpointerdown=e=>{
 if(!voyage?.battle)return
 e.currentTarget.setPointerCapture(e.pointerId)
 voyage.battle.held=true
 skyAttack(false)
}
$('skyStrike').onlostpointercapture=()=>{if(voyage?.battle)voyage.battle.held=false}
window.addEventListener('blur',()=>{if(voyage?.battle)voyage.battle.held=false})
$('skySkill').onclick=()=>skyAttack(true)
