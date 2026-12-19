const ports=['创世冒险城','精灵森林岛','蘑菇童话岛','蔚蓝海洋岛','黄金遗迹岛','冰雪王国岛','天空神域岛']
const emblems=['⚓','🌱','🍄','🐚','🏺','❄️','🌙']
const districts=[
 '森林码头 蘑菇码头 海洋码头 遗迹码头 冰雪码头 天空码头',
 '精灵村庄 蜜桃邮局 彩虹花田 苹果果园 蓝水湖 古树森林 木桥峡谷 树根洞穴 水晶矿洞 云端花园 森林神殿 树精王座',
 '兔子村 萝卜田 牛奶铺 家庭小屋 花帽街 果汁店 蘑菇谷 鸟巢树 蜂蜜园 露珠湖 孢子塔 蘑菇王宫',
 '贝壳港 珊瑚坡 珍珠湾 海豚桥 灯塔村 海星滩 潮汐洞 海龟岛 船长室 鲸鱼港 深蓝宫 海王殿',
 '沙丘营地 日晷台 绿洲 驼队站 集市 金砂巷 太阳门 石碑林 秘密回廊 迷宫 古代祭坛 守卫神殿',
 '雪松镇 冰湖 极光桥 雪人村 温泉屋 冰雕园 冬青谷 雪山腰 冰晶洞 白熊堡 风雪塔 冰龙殿',
 '云端港 星图馆 浮空桥 晨星台 月华村 风之谷 飞艇厂 星尘井 雷鸣塔 时间门 天空城 星辰王座'
].map(s=>s.split(' '))

let voyage=null
const classicAtlas=$('atlas').onclick
$('atlas').textContent='六岛航海图 · M'
$('atlas').onclick=$('port').onclick=seaChart
function islandLog(g){
 const log=saved.isles[g]??={seen:[],won:[],tries:0}
 log.stars??=[]
 log.review??=[]
 if(g===6){
  log.wide=true
  log.guards??={}
  log.mastered??=log.won.slice()
  log.hunt??={kills:0,chain:0,drops:[],bonus:{},pending:{}}
  if(!log.hunt.target){
   const hunt=log.hunt
   hunt.target=hunt.kills>=2?3:nextHuntTarget()
   if(hunt.kills>=3){
    hunt.kills=3
    hunt.station??=Math.max(0,Math.min(11,Math.round(((log.x||320)-320)/1080)))
   }
  }
 }
 return log
}
function seaChart(){
 saved.isles??={}
 modal('六岛远征 · 选择年级','<div class="sea"></div><small>任意年级均可直达 · 进度为已通过地点数</small>',
 [['角色成长',growthMenu],['主城商街',cityMarket],['怪物图鉴',monsterBook],['每日委托',expeditionBoard],['经典三地图',()=>{leaveSea();classicAtlas()}],['返回',closePanel]])
 const sea=$('panel').querySelector('.sea')
 ports.forEach((name,g)=>{
  const b=document.createElement('button')
  const log=g&&islandLog(g),n=g?log.won.length:0
  b.innerHTML=emblems[g]+' '+(g?g+'年级 · ':'')+name+(g?`<progress max="12" value="${n}"></progress>${n}/12 ${n===12?'🏅':''}`:' · 六座码头')
  if(g&&log.review.length)b.append(` · 待复习 ${log.review.length}`)
  b.onclick=()=>g?routePage(g):embark(0)
  sea.append(b)
 })
}
function routePage(g){
 const log=islandLog(g)
 const info=g===6?`<br>答对 ${log.mastered.length}/${skySets.flat().length} 题 · 每 2～3 只小怪一题 · ↑↓ 攀爬 · J 群攻 · K 职业技`:''
 modal(ports[g],`<p>${g} 年级 · 探索 ${log.seen.length}/12 · 通过 ${log.won.length}/12 · 作答 ${log.tries} 次<br>跳上浮台收集星星 ${log.stars.length}/11 · 每颗 +1 水晶${info}</p><div class="route"></div>`,
  [['继续探索',()=>embark(g,log.x),true],
   ...(log.review.length?[[`复习错题（${log.review.length}）`,()=>lesson(g,log.review[0],true)]]:[]),
   ...(g===6?[['猎场指南',huntGuide],['怪物图鉴',monsterBook],['星门线索',vaultClue]]:[]),['返回航海图',seaChart]])
 districts[g].forEach((name,i)=>{
  const b=document.createElement('button')
  b.textContent=(log.review.some(id=>id%12===i)?'↻ ':log.won.includes(i)?'✓ ':log.seen.includes(i)?'◆ ':'')+name
  if(g===6){
   const count=log.mastered.filter(id=>id%12===i).length
   b.append(document.createElement('br'),`${skyTopics[i]} ${count}/${skySets[i].length}`,document.createElement('br'),`${log.guards[i]?.kills?'★ ':''}${skyType(i).name}`)
  }
  b.onclick=()=>embark(g,dock(i,g))
  $('panel').querySelector('.route').append(b)
 })
}
const dock=(i,g=voyage?.g)=>320+(g===6?1080:540)*i
const guardianX=i=>dock(i,6)+795
// V7 saved the last dock in pixels on a half-width map.
if(saved.isles?.[6]&&!saved.isles[6].wide){
 const legacy=saved.isles[6]
 if(legacy.x)legacy.x=320+(legacy.x-320)*2
 if(saved.sailing?.g===6)saved.sailing.x=320+(saved.sailing.x-320)*2
 legacy.wide=true
 save()
}
const cooldown=i=>Math.max(0,Math.ceil(((islandLog(6).guards[i]?.until||0)-Date.now())/1000))
function guardianQuiz(enemy){
 if(enemy.vault)return vaultQuiz(enemy)
 const i=enemy.i
 const log=islandLog(6)
 if(!enemy.hunt&&cooldown(i))return routePage(6)
 const guard=log.guards[i]??={}
 const holder=enemy.hunt?(log.hunt.pending[i]??={}):guard
 if(!holder.id){
  const ids=skySets[i].slice(1).map((_,j)=>i+12*(j+1))
  if(!guard.queue?.length){
   guard.queue=[]
   while(ids.length)guard.queue.push(ids.splice(Math.floor(Math.random()*ids.length),1)[0])
   if(guard.queue[0]===guard.last)guard.queue.push(guard.queue.shift())
  }
  const other=enemy.hunt?guard.id:log.hunt.pending[i]?.id
  const next=guard.queue.findIndex(id=>id!==other&&id!==guard.last)
  holder.id=guard.queue.splice(Math.max(0,next),1)[0]
  save()
 }
 lesson(6,holder.id,false,enemy)
}
function embark(g,x=320){
 saved.isles??={}
 stop();closePanel()
 voyage={g,x,y:0,speed:0,dir:1}
 document.querySelector('main').classList.toggle('skyBattle',g===6)
 markPort()
 if(g===6)startSkyCombat(voyage)
 document.querySelector('main').classList.add('sailing')
}
function leaveSea(){
 voyage=null;delete saved.sailing;stop();save()
 document.querySelector('main').classList.remove('sailing','skyBattle')
 closePanel();guide()
}
function markPort(i=voyage.g===6?Math.max(0,Math.min(11,Math.floor((voyage.x-215)/1080))):Math.round((voyage.x-320)/540)){
 const {g}=voyage
 voyage.i=i
 saved.sailing={g,x:dock(i)}
 if(g){
  const log=islandLog(g)
  if(!log.seen.includes(i))log.seen.push(i)
  log.x=dock(i)
 }
 save()
}
function visitPort(){
 if(!voyage||!$('shade').hidden)return
 const {g,i,x}=voyage
 if(g===0&&marketAt(x)>=0)return cityShop(marketAt(x))
 if(g===6&&skyInteraction(voyage,true))return
 if(Math.abs(x-dock(i))>105)return g?routePage(g):seaChart()
 if(!g)return embark(i+1)
 lesson(g,i)
}
function lesson(g,id,review=false,enemy=null){
 const log=islandLog(g)
 const i=id%12,guard=id>=12
 const [prompt,answer,...others]=g===6?skySets[i][Math.floor(id/12)]:lessons[g][i]
 const options=[...others]
 options.splice(Math.floor(Math.random()*3),0,answer)
 const title=enemy?.vault?`星门试炼 · ${skyTopics[i]}`:enemy?.hunt?`${enemy.elite?'精英破盾':'猎场挑战'} · ${skyTopics[i]}`:enemy?`${enemy.type.name} · 英语魔法 ${enemy.phase+1}/${enemy.phases}`:districts[g][i]+(g===6?` · ${skyTopics[i]}`:'')
 modal(title,`<div class="spell">${review?`错题复习 · 剩余 ${log.review.length} 题`:`${g} 年级 · ${i+1}/12`}<b>${prompt}</b></div>`,
 [...options.map(o=>[o,()=>{
  const ok=o===answer,first=ok&&!guard&&!log.won.includes(i)
  const fresh=ok&&g===6&&!log.mastered.includes(id)
  if(fresh)log.mastered.push(id)
  if(ok)log.review=log.review.filter(q=>q!==id)
  else if(!log.review.includes(id))log.review.push(id)
  if(guard&&fresh){saved.gold+=2;coinSound()}
  log.tries++
  if(g===6&&ok)expeditionDay().correct++
  if(first){log.won.push(i);saved.gold+=5;coinSound()}
  if(enemy?.vault)return vaultAnswer(enemy,id,ok,answer,fresh)
  if(enemy)return enemy.hunt?huntAnswer(enemy,id,ok,answer,fresh):skyAnswer(enemy,id,ok,answer,fresh)
  save()
  const next=districts[g].map((_,j)=>(i+j+1)%districts[g].length).find(id=>!log.won.includes(id))
  const back=()=>routePage(g)
  const action=!ok?['再试一次',()=>lesson(g,id,review)]:
   review?(log.review.length?['下一题',()=>lesson(g,log.review[0],true)]:['完成复习',back]):
   next===undefined?['查看岛屿进度',back]:['下一站',()=>embark(g,dock(next,g))]
  const note=!ok?'已记入错题本':(guard&&fresh?'金币 +2 · ':'')+(review?(log.review.length?`还剩 ${log.review.length} 题`:'本岛错题全部答对！'):'')
  modal(ok?'回答正确！':'再试试吧',`<p>${prompt}<br>正确答案：${answer}</p><p>${first?'金币 +5 · ':''}通过 ${log.won.length}/12 ${log.won.length===12?'🏅 岛屿守护者':''}</p><small>${note}</small>`,
  [[...action,true],...(review?[['返回路线',back]]:[['返回岛屿',closePanel]]),['航海图',seaChart]])
 }]),['🔊 朗读',()=>speak(prompt)],['离开',review?()=>routePage(g):closePanel]])
 if(g===1)speak(prompt)
}
$('visit').onclick=visitPort
$('skyBag').onclick=()=>backpack()
function hop(){if(voyage.speed===0){voyage.climb=null;voyage.grab=.32;voyage.speed=740}}
function skyTrail(g,i){
 if(g===6)return fieldDecks(i)
 const h=88+((g+i)%3)*13
 return [[dock(i)+155,h],[dock(i)+318,h+96]]
}
function trailStep(a,dt){
 if(a.g===6&&!a.vault&&climbSky(a,dt))return
 const from=a.y
 a.speed-=1700*dt
 a.y=from+a.speed*dt
 if(a.y<=0)a.y=a.speed=0
 if(!a.g||a.vault)return
 const i=Math.floor((a.x-320)/(a.g===6?1080:540))
 if(i<0||i>=(a.g===6?12:11))return
 const log=islandLog(a.g)
 for(const [x,h] of skyTrail(a.g,i)){
  if(Math.abs(a.x-x)<=(a.g===6?212:73)&&from>=h&&a.y<=h){a.y=h;a.speed=0}
 }
 const [x,h]=skyTrail(a.g,i)[1]
 if(i<11&&Math.abs(a.x-x)<45&&Math.abs(a.y-h)<55&&!log.stars.includes(i)){
  log.stars.push(i);saved.gems++;save();coinSound()
 }
}
$('jump').addEventListener('pointerdown',e=>{
 if(voyage){e.stopImmediatePropagation();hop()}
},true)
window.addEventListener('keydown',e=>{
 if(!$('shade').hidden)return
 if(e.code==='KeyM'){e.stopImmediatePropagation();seaChart();return}
 if(!voyage)return
 e.stopImmediatePropagation()
 if(e.repeat)return
 keys[e.code]=true
 if(e.code==='Space'){e.preventDefault();hop()}
 if(e.code==='KeyE')visitPort()
 if(voyage.g===6&&e.code==='KeyB')backpack()
 if(e.code==='KeyN')monsterBook()
 if(e.code==='KeyG')growthMenu()
 if(voyage.g===6&&e.code==='KeyJ')skyAttack(false)
 if(voyage.g===6&&e.code==='KeyK')skyAttack(true)
},true)
function skyLandmark(x,i,t){
 const palette=['#67e0ed','#ffa66d','#b7a2ff'],accent=palette[Math.floor(i/4)]
 const y=427-12*(i%4)
 box(x-36,y,72,545-y,8,'#504b91')
 box(x-29,y,49,545-y,5,'#7268b2')
 for(let k=0;k<3;k++)box(x-23+18*k,y+18,10,34,5,'#ffe999')
 for(let k=0;k<3;k++)box(x-49+k*9,y-k*12,98-k*18,13,5,accent)
 oval(x,y-45,15,15,'#fff6b5')
 text(['⚓','✧','➤','☀','⚖','✈','⚙','♥','ϟ','◷','♫','♛'][i],x,y-38,19,'#473275')
}
function islandFrame(dt){
 const a=voyage,{g}=a,w=W/scale,t=clock
 const left=g===6?dock(a.i)-215:50
 const end=g===6?dock(a.i)+990:dock(districts[g].length-1)+300
 const dir=$('shade').hidden?Math.sign(dx+!!(keys.KeyD||keys.ArrowRight)-!!(keys.KeyA||keys.ArrowLeft)):0
 if(dir)a.dir=dir
 a.x=Math.max(left,Math.min(end,a.x+dir*dt*(345+(g===6?stat('speed'):0))))
 if($('shade').hidden)trailStep(a,dt)
 const station=Math.round((a.x-320)/540)
 if(g!==6&&station>=0&&station<districts[g].length&&Math.abs(a.x-dock(station))<=105&&station!==a.i)markPort()
 const nearPort=Math.abs(a.x-dock(a.i))<=105
 $('visit').textContent=nearPort?(g?'挑战':'登船')+' · E':(g?'岛内传送':'航海图')
 if(g===6)$('visit').textContent=skyInteraction(a,false)||$('visit').textContent
 if(!g&&marketAt(a.x)>=0)$('visit').textContent=marketNames[marketAt(a.x)]+' · E'
 if(g===6&&$('shade').hidden)tickSkyCombat(a,dt)
 const cam=g===6?fieldCamera(a,w):Math.max(0,Math.min(end-w+50,a.x-w*.43))
 const hue=[195,163,328,202,34,215,260][g]
 box(0,0,w,760,0,grad(0,570,`hsl(${hue},63%,55%)`,`hsl(${hue},78%,87%)`,'#fff3cf'))
 if(g===6){
  drawFieldSky(a,w,t)
  for(let j=0;j<55;j++){
   const sx=((j*173-cam*.09)%w+w)%w,sy=22+j*79%290
   oval(sx,sy,1.6+Math.sin(t+j),1.6+Math.sin(t+j),'#fff7ca')
  }
 }
 oval(w*.74,170,66,66,'#fff6ce')
 for(let j=0;j<25;j++){
  const x=j*214-(g===6?(cam-dock(a.i)):cam)*.28
  oval(x,500,165,115+95*Math.sin(j*7),`hsla(${hue},48%,48%,.38)`)
  oval(x+25+15*Math.sin(t*.25),155+45*Math.sin(j),86,19,'#ffffff99')
 }
 box(0,465,w,295,0,g===6?'#c5b5ed':'#48b8ca')
 if(g===6)for(let j=0;j<w/110+2;j++)oval(j*110-cam*.15%110,490,95,51+14*Math.sin(j),'#fff7ed')
 c.save();c.translate(-cam,0)
 for(let j=Math.floor(cam/80);j<(cam+w)/80+1;j++){
  const x=j*80
  if(x<cam-90||x>cam+w+90)continue
  box(x,545,81,216,0,`hsl(${g===5?203:26},40%,${38+j%3*3}%)`)
  box(x,545,81,22,4,['#e3aa65','#8ad664','#ffa1b4','#ffdf95','#ffc668','#effaff','#d1adff'][g])
  oval(x+28,591+j%3*28,13,7,'#ffffff29')
 }
 districts[g].forEach((name,i)=>{
  if(g===6&&(a.vault||i!==a.i))return
  const x=dock(i)
  if(x<cam-(g===6?840:420)||x>cam+w+320)return
  if(g===1||g===2)groveTree(x+175,545,.82,g===2)
  else if(g===4)at(x+140,545,1,()=>path('M-110 0L0 -205L110 0Z','#e7a44b','#b97644',4))
  else if(g===5)at(x+160,545,1,()=>path('M-97 0L0 -238L97 0Z','#faffff','#98bada',5))
  else if(g===6)skyLandmark(x-112,i,t)
  else if(g)text(emblems[g],x+164,485+9*Math.sin(t+i),94,milk)
  if(g&&g!==6&&i%3===0)cottage(x-153,545,.62,false)
  if(g===6)drawHuntDecks(i,t)
  else if(g&&i<11){
   const trail=skyTrail(g,i)
   for(const [sx,h] of trail){
    box(sx-72,545-h,144,22,10,'#825346')
    box(sx-74,541-h,148,13,6,g===5?'#e9fcff':'#b5e96f')
   }
   const [sx,h]=trail[1]
   if(!islandLog(g).stars.includes(i)){
    oval(sx,492-h,27,27,'#ffef7b88')
    text('⭐',sx,503-h+5*Math.sin(t*4),34)
   }
  }
  sprite('character_'+['pink','yellow','purple'][i%3]+'_idle',x+65,546,84,110+3*Math.sin(t*3))
  const done=g&&islandLog(g).won.includes(i)
  box(x-96,312,192,43,16,done?'#176950':'#283855ed')
  text((done?'✓ ':'')+name,x,341,21,milk)
  if(!done)questBadge(x+65,400,t)
 })
 if(!g)drawMarket(t)
 if(g===6){drawFieldGates(a,t);drawHunt(a,cam,w);drawSkyEnemies(a,cam,w)}
 const old=[px,py,moving,grounded,facing]
 px=a.x;py=a.y;moving=!!dir;grounded=!a.y;facing=a.dir
 courier(t)
 if(g===6&&islandLog(6).expedition?.title){
  box(a.x-55,351-a.y,110,26,12,'#422460df')
  text(islandLog(6).expedition.title,a.x,370-a.y,16,'#fff2a7')
 }
 if(g===6)drawDragon(t)
 if(g===6)drawSkyAttack(a)
 ;[px,py,moving,grounded,facing]=old
 c.restore()
 const bw=Math.min(390,w*.65)
 box(18,22,bw,80,20,'#203553e8')
 text(a.vault?`星门秘境 · 第 ${a.vault.stage+1}/3 关`:(g===6?districts[6][a.i]:ports[g])+(g?' · '+islandLog(g).won.length+'/12 · ★ '+islandLog(g).stars.length+'/11':''),18+bw/2,53,21,milk)
 text(g===6?`J 攻击 · K ${job()[3]} · N 图鉴 · 空格跳跃`:g?'← → 移动 · 空格跳跃 · E 互动':'码头间有商店 · 靠近按 E 互动',18+bw/2,81,16,'#ffdd89')
 if(g===6)drawSkyStatus(a,bw)
}
