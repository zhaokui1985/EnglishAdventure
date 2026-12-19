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
 return log
}
function seaChart(){
 saved.isles??={}
 modal('六岛远征 · 选择年级','<div class="sea"></div><small>任意年级均可直达 · 进度为已通过地点数</small>',
 [['经典三地图',()=>{leaveSea();classicAtlas()}],['返回',closePanel]])
 const sea=$('panel').querySelector('.sea')
 ports.forEach((name,g)=>{
  const b=document.createElement('button')
  const n=g?islandLog(g).won.length:0
  b.innerHTML=emblems[g]+' '+(g?g+'年级 · ':'')+name+(g?`<progress max="12" value="${n}"></progress>${n}/12 ${n===12?'🏅':''}`:' · 六座码头')
  b.onclick=()=>g?routePage(g):embark(0)
  sea.append(b)
 })
}
function routePage(g){
 const log=islandLog(g)
 modal(ports[g],`<p>${g} 年级 · 探索 ${log.seen.length}/12 · 通过 ${log.won.length}/12 · 作答 ${log.tries} 次<br>跳上浮台收集星星 ${log.stars.length}/11 · 每颗 +1 水晶</p><div class="route"></div>`,
 [['继续探索',()=>embark(g,log.x),true],['返回航海图',seaChart]])
 districts[g].forEach((name,i)=>{
  const b=document.createElement('button')
  b.textContent=(log.won.includes(i)?'✓ ':log.seen.includes(i)?'◆ ':'')+name
  b.onclick=()=>embark(g,dock(i))
  $('panel').querySelector('.route').append(b)
 })
}
const dock=i=>320+540*i
function embark(g,x=320){
 saved.isles??={}
 stop();closePanel()
 voyage={g,x,y:0,speed:0,dir:1}
 document.querySelector('main').classList.add('sailing')
 markPort()
}
function leaveSea(){
 voyage=null;delete saved.sailing;stop();save()
 document.querySelector('main').classList.remove('sailing')
 closePanel();guide()
}
function markPort(){
 const {g,x}=voyage,i=Math.round((x-320)/540)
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
 if(Math.abs(x-dock(i))>105)return g?routePage(g):seaChart()
 if(!g)return embark(i+1)
 lesson(g,i)
}
function lesson(g,i){
 const [prompt,answer,...others]=lessons[g][i]
 const options=[...others]
 options.splice(Math.floor(Math.random()*3),0,answer)
 modal(districts[g][i],`<div class="spell">${g} 年级 · ${i+1}/12<b>${prompt}</b></div>`,
 [...options.map(o=>[o,()=>{
  const log=islandLog(g),ok=o===answer,first=ok&&!log.won.includes(i)
  log.tries++
  if(first){log.won.push(i);saved.gold+=5;coinSound()}
  save()
  modal(ok?'回答正确！':'再听一遍吧',`<p>${prompt}<br>正确答案：${answer}</p><p>${first?'金币 +5 · ':''}通过 ${log.won.length}/12 ${log.won.length===12?'🏅 岛屿守护者':''}</p>`,
  [[ok?'下一站':'再试一次',()=>ok?embark(g,dock((i+1)%12)):lesson(g,i),true],['返回岛屿',closePanel],['航海图',seaChart]])
 }]),['🔊 朗读',()=>speak(prompt)],['离开',closePanel]])
 if(g===1)speak(prompt)
}
$('visit').onclick=visitPort
function hop(){if(voyage.speed===0)voyage.speed=740}
function skyTrail(g,i){
 const h=88+((g+i)%3)*13
 return [[dock(i)+155,h],[dock(i)+318,h+96]]
}
function trailStep(a,dt){
 const from=a.y
 a.speed-=1700*dt
 a.y=from+a.speed*dt
 if(a.y<=0)a.y=a.speed=0
 if(!a.g)return
 const i=Math.floor((a.x-320)/540)
 if(i<0||i>=11)return
 const log=islandLog(a.g)
 for(const [x,h] of skyTrail(a.g,i)){
  if(Math.abs(a.x-x)<=73&&from>=h&&a.y<=h){a.y=h;a.speed=0}
 }
 const [x,h]=skyTrail(a.g,i)[1]
 if(Math.abs(a.x-x)<45&&Math.abs(a.y-h)<55&&!log.stars.includes(i)){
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
},true)
function islandFrame(dt){
 const a=voyage,{g}=a,w=W/scale,t=clock
 const end=dock(districts[g].length-1)+300
 const dir=$('shade').hidden?Math.sign(dx+!!(keys.KeyD||keys.ArrowRight)-!!(keys.KeyA||keys.ArrowLeft)):0
 if(dir)a.dir=dir
 a.x=Math.max(50,Math.min(end,a.x+dir*dt*345))
 if($('shade').hidden)trailStep(a,dt)
 const nearest=Math.round((a.x-320)/540)
 if(Math.abs(a.x-dock(nearest))<=105&&nearest!==a.i)markPort()
 const nearPort=Math.abs(a.x-dock(a.i))<=105
 $('visit').textContent=nearPort?(g?'挑战':'登船')+' · E':(g?'岛内传送':'航海图')
 const cam=Math.max(0,Math.min(end-w+50,a.x-w*.43))
 const hue=[195,163,328,202,34,215,260][g]
 box(0,0,w,760,0,grad(0,570,`hsl(${hue},63%,55%)`,`hsl(${hue},78%,87%)`,'#fff3cf'))
 oval(w*.74,170,66,66,'#fff6ce')
 for(let j=0;j<25;j++){
  const x=j*214-cam*.28
  oval(x,500,165,115+95*Math.sin(j*7),`hsla(${hue},48%,48%,.38)`)
  oval(x+25+15*Math.sin(t*.25),155+45*Math.sin(j),86,19,'#ffffff99')
 }
 box(0,465,w,295,0,'#48b8ca')
 c.save();c.translate(-cam,0)
 for(let j=0;j<end/80+1;j++){
  const x=j*80
  if(x<cam-90||x>cam+w+90)continue
  box(x,545,81,216,0,`hsl(${g===5?203:26},40%,${38+j%3*3}%)`)
  box(x,545,81,22,4,['#e3aa65','#8ad664','#ffa1b4','#ffdf95','#ffc668','#effaff','#d1adff'][g])
  oval(x+28,591+j%3*28,13,7,'#ffffff29')
 }
 districts[g].forEach((name,i)=>{
  const x=dock(i)
  if(x<cam-320||x>cam+w+320)return
  if(g===1||g===2)groveTree(x+175,545,.82,g===2)
  else if(g===4)at(x+140,545,1,()=>path('M-110 0L0 -205L110 0Z','#e7a44b','#b97644',4))
  else if(g===5)at(x+160,545,1,()=>path('M-97 0L0 -238L97 0Z','#faffff','#98bada',5))
  else text(emblems[g],x+164,485+9*Math.sin(t+i),94,milk)
  if(i%3===0)cottage(x-153,545,.62,false)
  if(g&&i<11){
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
 const old=[px,py,moving,grounded,facing]
 px=a.x;py=a.y;moving=!!dir;grounded=!a.y;facing=a.dir
 courier(t)
 ;[px,py,moving,grounded,facing]=old
 c.restore()
 const bw=Math.min(390,w*.65)
 box(18,22,bw,80,20,'#203553e8')
 text(ports[g]+(g?' · '+islandLog(g).won.length+'/12 · ★ '+islandLog(g).stars.length+'/11':''),18+bw/2,53,21,milk)
 text('← → 移动 · 空格跳跃 · E 互动',18+bw/2,81,16,'#ffdd89')
}
