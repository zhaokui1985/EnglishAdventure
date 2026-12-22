// Each dock owns one ground patrol, two walkable decks and a shielded captain.
const huntLog=(g=voyage?.g||6)=>islandLog(g).hunt
const nextHuntTarget=()=>3+Math.floor(Math.random()*3)
const huntDue=log=>log.kills>=log.target
const huntBuff=key=>huntLog().bonus[key]>Date.now()
const huntXP=n=>gain(n*(huntBuff('xp')?2:1))
function huntGuide(){
 modal('云海猎场',`<p>每站右侧有 8 只小怪。靠近梯子或绳索，用 ↑↓、W/S 或摇杆攀爬。按住 J 攻击至多 3 只，K 最多 8 只。</p>
  <p>⚡ 普通题 +25、精英 +40、守卫 +50，战斗连对额外 +5。满 100 按 U 或点「${novaName()}」，攻击身边 ${starfallRadius} 范围内的敌人、清除附近飞弹、护体 3 秒。精英和守卫仍须答题破盾。</p>
  <small>小地图：青色是自己，红色是敌人，金色是精英或星星，紫色是星门。点击打开传送路线。</small>
  <p>每轮击败 3～5 只普通怪挑战一题。金色精英答对必掉装备，守卫需用英语魔法破盾。暗影骑士 3 层，天空巨龙 5 层。</p>
  <p>每连对一题暴击率 +2 个百分点，上限 +10。单元营地可切换小怪题库、复习到期错题。</p>
 <p>连对 1 题回血，3 题攻击 +20%，5 题双倍经验，8 题装备掉率翻倍，10 题全屏魔法，20 题宝箱。限时效果持续 60 秒。</p>
  <small>靠近拾取，孵化后的宠物可扩大拾取范围。每只普通怪 5～10 秒重生。左侧传送门回主城，右侧传送门去下一站。靠近后按 E。</small>`,[['星门线索',vaultClue],['返回路线',()=>routePage(6),true]])
}
function skyClimbs(i){
 const [[x,h],[u,v]]=skyTrail(voyage?.g||6,i)
 return [{x:x-169,lo:0,hi:h},{x:Math.round((x+u)/2)+19,lo:h,hi:v}]
}
function climbSky(a,dt){
 a.grab=Math.max(0,(a.grab||0)-dt)
 const dir=Math.sign(!!(keys.ArrowUp||keys.KeyW)-!!(keys.ArrowDown||keys.KeyS)-dy)
 if(a.grab||Math.abs(dx)>.55||keys.ArrowLeft||keys.ArrowRight||keys.KeyA||keys.KeyD){
  a.climb=null;return false
 }
 if(!a.climb&&dir)a.climb=skyClimbs(a.i).find(r=>Math.abs(a.x-r.x)<32&&a.y>=r.lo&&a.y<=r.hi&&(dir>0?a.y<r.hi:a.y>r.lo))
 const r=a.climb
 if(!r)return false
 a.x=r.x;a.speed=0
 a.y=Math.max(r.lo,Math.min(r.hi,a.y+dir*dt*210))
 if(a.y===r.lo||a.y===r.hi)a.climb=null
 return true
}
function drawHuntDecks(i,t){
 const snow=voyage?.g===5
 const rope=snow?'#5f9fd6':'#73436b',rung=snow?'#ffffff':'#ffcd85'
 for(const r of skyClimbs(i)){
  const top=545-r.hi,bottom=545-r.lo
  if(!r.lo){
   for(const side of [-16,16])line(rope,7,r.x+side,top,r.x+side,bottom)
   for(let y=top+6;y<bottom;y+=19)line(rung,6,r.x-17,y,r.x+17,y)
  }else{
   line(rope,9,r.x,top,r.x,bottom)
   for(let y=top+5;y<bottom;y+=14)line(rung,5,r.x-3,y,r.x+4,y+6)
  }
 }
 const decks=skyTrail(voyage?.g||6,i)
 for(const [x,h] of decks){
  if(snow){
   box(x-212,545-h,424,23,9,'#bfe4f7')
   box(x-213,542-h,426,12,6,'#ffffff')
   for(let k=-180;k<=180;k+=60)oval(x+k,561-h,3,3,'#cfe9ff')
  }else{
   box(x-212,545-h,424,23,9,'#533b79')
   box(x-213,542-h,426,12,6,'#b1f2ff')
   for(let k=-180;k<=180;k+=60)oval(x+k,561-h,3,3,'#fac67b')
  }
 }
 if(i<11&&!islandLog(voyage?.g||6).stars.includes(i)){
  const [x,h]=decks[1]
  text('⭐',x,437-h+Math.sin(t*3)*5,31)
 }
}
// Scattered ledges with crystals, pines and flowers, styled per grade.
function drawFieldDecor(a,cam,w,t){
 const snow=a.g===5
 for(const [ox,h] of decorDecks){
  const x=dock(a.i)+ox
  if(x<cam-240||x>cam+w+240)continue
  if(snow){
   box(x-150,545-h,300,22,10,'#bfe4f7')
   box(x-152,542-h,304,11,5,'#ffffff')
  }else{
   box(x-150,545-h,300,22,10,'#3f2f66')
   box(x-152,542-h,304,11,5,'#b1f2ff')
  }
  const d=Math.abs(Math.floor((ox+h)/131))%3
  if(d===0)crystal(x-60,h+4,.38)
  else if(d===1){
   if(snow)at(x+30,545-h+2,.3,()=>{path('M-20 0 L0 -64 L20 0Z','#4f8f72','#357055',3);path('M-11 -20 L0 -64 L11 -20 L6 -33 L0 -26 L-6 -33Z','#ffffff')})
   else groveTree(x+30,545-h+2,.3,false)
  }else flower(x+70,545-h+4,.4,snow?'#ffffff':'#ffcf40')
  for(let k=-110;k<=110;k+=110)oval(x+k,561-h,3,3,snow?'#cfe9ff':'#fac67b')
 }
}
const patrolBase=[[238,0],[375,0],[510,0]]
const patrolDeck=[[235,135],[352,135],[485,135],[405,270],[650,270],[940,235],[1640,115],[2320,270],[3020,155],[3760,225]]
const patrolSlots=[
 ...Array.from({length:5}).flatMap((_,seg)=>patrolBase.map(([x,y])=>[x+seg*1080,y])),
 ...patrolDeck
]
// Decorative floating ledges, styled per grade, some holding patrol monsters.
const decorDecks=[[-420,185],[940,235],[1640,115],[2320,270],[3020,155],[3760,225],[4360,135]]
function spawnScout(i,k,elite=false){
 const g=voyage?.g||6
 const [offset,layer]=patrolSlots[k]
 const type=skyTypes[(i+k)%5],max=(14+i+type.armor*2)*(elite?3:1)
 return {i,k,base:layer,x:dock(i,g)+offset,home:dock(i,g)+offset,y:layer,type,elite,hunt:true,max,hp:max,dir:k%2?-1:1,
  dead:0,wind:0,rest:1.4,flash:0}
}
function startHunt(a){
 const b=a.battle,log=huntLog()
 b.streak=log.chain;b.effects=[]
 b.pack=patrolSlots.map((_,k)=>spawnScout(a.i,k))
 b.hint='右侧猎场 · J 群攻 · ↑↓ 攀爬'
}
function tickHunt(a,dt){
 const b=a.battle
 b.effects=b.effects.filter(e=>b.time-e.at<.75)
 for(const m of b.pack){
  if(m.dead){
   if(m.dead<=b.time){
    const elite=Math.random()<.12&&!b.pack.some(f=>f.i===m.i&&f.elite&&!f.dead)
    delete m.poison
    Object.assign(m,spawnScout(m.i,m.k,elite))
   }else continue
  }
  if(Math.abs(m.home-a.x)>1600)continue
  m.flash=Math.max(0,m.flash-dt);m.rest=Math.max(0,m.rest-dt)
  const dist=Math.abs(a.x-m.x),same=Math.abs(a.y-m.base)<65
  const chase=same&&Math.abs(a.x-m.home)<172
  if(m.wind>0){
   m.wind-=dt
   if(m.wind<=0){
    m.rest=1.8
    if(dist<72&&same)skyHurt(m)
    if(!$('shade').hidden)return
   }
  }else if(!m.flash){
   if(chase)m.dir=Math.sign(a.x-m.x)||m.dir
   else if(Math.abs(m.x-m.home)>34)m.dir=Math.sign(m.home-m.x)
   if(!chase||dist>39)m.x+=m.dir*dt*(chase?m.type.speed:34)
   m.x=Math.max(m.home-70,Math.min(m.home+70,m.x))
   if(chase&&dist<62&&!m.rest)m.wind=.55
  }
  m.y=m.base+(m.type.mode==='fly'?14+7*Math.sin(b.time*5+m.k):0)
 }
 if(!a.vault)collectHuntLoot(a)
}
function huntNumber(x,y,value,crit=false){
 const b=voyage.battle
 b.effects.push({x,y,at:b.time,value,crit})
}
function huntPoof(m){
 const b=voyage.battle
 b.effects.push({x:m.x,y:m.y+32,at:b.time,poof:true})
}
function scatterHuntLoot(m,gold,guaranteed=false){
 const log=huntLog(),drop={x:m.x,y:m.base||0,gold,field:m.i??voyage.i}
 if(guaranteed||Math.random()<(m.hunt ? .05 : .3))drop.gem=1
 const chance=(m.hunt ? .06 : .2)*(huntBuff('loot')?2:1)
 if(guaranteed||Math.random()<chance)drop.gear=rollRelic(m)
 if(!m.hunt&&m.i>=10)drop.sigil=m.i-10
 log.drops.push(drop)
 // Keep old loot when a long session fills the field.
 if(log.drops.length>80)bankHuntDrop(log.drops.shift())
 return `金币 ×${gold}`+(drop.gem?' · 水晶':'')+(drop.gear!=null?' · '+itemName(drop.gear):'')+(drop.sigil!=null?' · '+['暗影印记','龙印'][drop.sigil]:'')
}
function bankHuntDrop(drop){
 saved.gold+=drop.gold
 saved.gems+=drop.gem||0
 if(drop.sigil!=null)saved.sigils[drop.sigil]++
 if(drop.gear!=null)put(drop.gear)
}
function collectHuntLoot(a){
 const log=huntLog(),pet=petStage()>=2
 let picked=0,gold=0,gear=0,gems=0
 for(let i=log.drops.length-1;i>=0;i--){
  const d=log.drops[i]
  if(a.g>=5&&(d.field??Math.floor((d.x-1075)/5400))!==a.i)continue
  if(Math.abs(d.x-a.x)>(pet?280+saved.growth.bond*15:78)||Math.abs(d.y-a.y)>(pet?165:65))continue
  bankHuntDrop(d);log.drops.splice(i,1)
  picked++;gold+=d.gold;gems+=d.gem||0;gear+=+(d.gear!=null)
 }
 if(picked){
  skyHint(`${pet?'宠物拾取':'拾取'} · 金币 +${gold}${gems?' · 水晶 +'+gems:''}${gear?' · 装备 ×'+gear:''}`)
  save();coinSound()
 }
}
const huntChallenge=i=>({hunt:true,i,type:{name:'猎场试炼'}})
function defeatScout(m,bonus=false){
 const b=voyage.battle,log=huntLog()
 if(voyage.g===6)recordMonster(m)
 m.dead=b.time+5+Math.random()*5
 huntPoof(m)
 huntXP(m.elite?8:1)
 scatterHuntLoot(m,m.elite?8:1,m.elite)
 if(!m.elite&&!bonus&&++log.kills===log.target)log.station=m.i
}
function hitPack(a,targets,force,stats=gearProfile(),poison=false){
 const b=a.battle,log=huntLog()
 let elite=null
 for(const f of targets){
  const crit=Math.random()<.18+stats.crit/100+comboCrit()
  const damage=Math.min(f.hp,Math.max(2,Math.floor(force*(crit?1.75+stats.impact/100:1))-f.type.armor))
  f.hp-=damage;f.flash=.16
  if(poison&&f.hp>0)applyPoison(f,damage)
  f.x=Math.max(f.home-70,Math.min(f.home+70,f.x+Math.sign(f.x-a.x)*20))
  if(damage)huntNumber(f.x,f.y+66,damage,crit)
  if(!f.hp){
   delete f.poison
   if(f.elite){elite=f;break}
   defeatScout(f)
   if(huntDue(log))break
  }
 }
 if(targets.some(f=>f.dead))save()
 finishPackHit(b,log,elite)
}
function finishPackHit(b,log,elite){
 if(elite||huntDue(log)){
  b.held=false
  const miss=!elite&&islandLog(voyage?.g||6).review.length&&Math.random()<.4
  const source=elite||(miss?{hunt:true,miss:true,i:log.station,type:{name:'错题怪'}}:huntChallenge(log.station))
  guardianQuiz(source)
 }
}
function huntCombo(i){
 const a=voyage,b=a.battle,log=huntLog()
 b.streak=++log.chain
 const n=log.chain%20
 life=Math.min(maxHP(),life+1)
 if(n===3||n===5||n===8){
  const key={3:'power',5:'xp',8:'loot'}[n]
  log.bonus[key]=Date.now()+60000
  return {3:'攻击 +20% · 60 秒',5:'双倍经验 · 60 秒',8:'装备掉率翻倍 · 60 秒'}[n]
 }
 if(n===10){
  const w=W/scale,cam=fieldCamera(a,w)
  for(const f of b.pack)if(!f.dead&&!f.elite&&f.x>=cam&&f.x<=cam+w){
   defeatScout(f,true)
  }
  b.wave=b.time+.65
  return '星光风暴 · 清除屏内普通怪'
 }
 if(!n){
  scatterHuntLoot({x:a.vault?dock(a.i):a.x,base:a.vault?0:a.y},30,true)
  log.drops.at(-1).chest=true
  return '神秘宝箱 · 金币、水晶与装备已掉落'
 }
 return '生命 +1'
}
function huntAnswer(m,id,ok,answer,fresh){
 const log=huntLog(),b=voyage.battle,g=voyage?.g||6
 if(!ok){
  b.streak=log.chain=0;save()
  const feedback=skyHurt(m,true,answer)
   if(feedback)modal('再来一次',`<p>${feedback} · 已安排复习</p><p>正确答案：${answer}</p>${g===6?studyHint(id):snowHint(id)||adaptiveHint()}`,
   [['再试一次',()=>guardianQuiz(m),true],['返回猎场',closePanel]])
  return
 }
 if(!m.elite&&!m.miss)islandLog(g).campNext=!log.pending[m.i]?.campId
 delete log.pending[m.i]
 if(typeof id==='number')islandLog(g).guards[m.i].last=id
 if(m.elite)defeatScout(m)
 else{log.kills=0;log.target=nextHuntTarget();delete log.station}
 if(m.miss){
  islandLog(g).review=islandLog(g).review.filter(q=>q!==id)
  saved.gold+=5
 }
 const reward=huntCombo(m.i)
  b.grace=Math.max(b.grace,2);save();coinSound()
 if(!m.elite){
  closePanel()
  skyHint(`答对！连对 ${log.chain} · ${reward}${m.miss?' · 错题怪 +5 金币':''}${fresh?' · 金币 +2':''}`)
  return
 }
 modal('★ 击败精英',`<p>连对 ${log.chain} 题 · ${reward}</p><small>${fresh?'首次答对 · 金币 +2':''}</small>`,
  [['继续冒险',closePanel,true]])
}
function drawHunt(a,cam,w){
 const b=a.battle
 for(const m of b.pack){
  if(m.dead||m.x<cam-60||m.x>cam+w+60)continue
  const x=m.x,y=545-m.y,s=m.elite?84:64
  oval(x,543-m.base,24,5,'#321c4f44')
  if(m.elite)oval(x,y-30,46,48,'#ffcf5288')
  c.save()
  if(m.flash)c.filter='brightness(1.8)'
  c.translate(x,y+Math.sin(b.time*5+m.k)*3)
  c.scale(m.dir||1,1)
  spriteFit(m.type.sprite,0,0,s)
  c.restore()
  box(x-24,y-s-8,48,6,3,'#40213e')
  box(x-23,y-s-7,46*m.hp/m.max,4,2,m.elite?'#ffd04e':'#f57077')
  if(m.wind>0)text('!',x,y-s-14,23,'#ff343f')
  else if(m.elite)text('♛ 精英',x,y-s-14,15,'#ffdb46')
 }
 for(const d of huntLog().drops){
  if(a.vault||(d.field??Math.floor((d.x-1075)/5400))!==a.i)continue
  if(d.x<cam-60||d.x>cam+w+60)continue
  const y=519-d.y+5*Math.sin(b.time*5+d.x)
  text(d.chest?'🎁':'🪙',d.x,y,d.chest?36:22)
  if(d.gem)text('💎',d.x-23,y,20)
  if(d.gear!=null){
   const grade=items[d.gear].grade||0
   if(grade>=2){
    const color=['','','#6be4ff','#da91ff','#ffb334','#ff5874','#fff4a1'][grade]
    const top=y-54-10*grade
    const beam=c.createLinearGradient(0,top,0,y)
    beam.addColorStop(0,color+'00');beam.addColorStop(1,color+'dd')
    box(d.x+13,top,22,y-top,6,beam)
    text('✦',d.x+24,top+10*Math.sin(b.time*4),19,color)
   }
   text(itemName(d.gear).split(' ')[0],d.x+24,y,24)
  }
 }
}
function drawHuntEffects(a){
 const b=a.battle
 if(b.wave>b.time)box(a.x-W/scale,0,W/scale*2,760,0,`rgba(131,239,255,${b.wave-b.time})`)
 for(const e of b.effects){
  const p=(b.time-e.at)/.75,y=545-e.y
  c.save();c.globalAlpha=Math.max(0,1-p*p)
  if(e.poof){
   for(let j=0;j<7;j++)oval(e.x+Math.cos(j*6.28/7)*p*55,y+Math.sin(j*6.28/7)*p*48,7*(1-p),7*(1-p),'#fff1aa')
  }else{
   const label=(e.crit?'✦ ':'')+e.value
   text(label,e.x+2,y-57*p+2,e.crit?31:24,'#412152')
   text(label,e.x,y-57*p,e.crit?31:24,e.crit?'#ffda4f':'#fff')
  }
  c.restore()
 }
}
