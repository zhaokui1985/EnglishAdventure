const atlas35=`冰雪新手村 🏠 邮差 letter 信件 把迟到的信送往山顶 传送
雪松森林 🌲 护林员 seed 种子 帮雪松找回春天的种子 弹跳
冰封湖泊 🧊 渔夫 fish 鱼 将小鱼送回没结冰的水湾 滑冰
水晶矿洞 💎 矿工 lamp 矿灯 给矿车司机送一盏灯 升降
雪山营地 ⛺ 队医 blanket 毛毯 给受困队员送去毛毯 篝火
冰雪瀑布 🌊 向导 rope 绳子 为瀑布救援队带回绳子 升降
极光森林 ✨ 精灵 light 光 收集照亮归途的光 传送
冰龙峡谷 🐉 工匠 wood 木材 找到修复栈道的木材 栈桥
圣诞小镇 🎄 店主 gift 礼物 帮迷路的驯鹿找回礼物 篝火
冰封遗迹 🗿 学者 key 钥匙 找回遗迹大门的钥匙 栈桥
暴风雪山巅 🌨️ 气象员 flag 旗帜 找到标记风向的旗帜 强风
冰雪女王城堡 🏰 骑士 crown 王冠 将王冠归还给冰雪女王 传送
天空港口 🛩️ 船长 map 地图 为飞船取回航线图 强风
彩虹浮岛 🌈 画师 colour 颜色 帮彩虹找回最后一种颜色 弹跳
巨树之森 🌳 园丁 leaf 叶子 将树冠的新叶交给园丁 弹跳
风车小镇 🌬️ 磨坊主 flour 面粉 把面粉送到早餐店 升降
云端神殿 🏛️ 祭司 bell 钟 找到唤醒神殿的晨钟 栈桥
雷霆峡谷 ⚡ 电工 battery 电池 为避雷塔送去备用电池 雷击
机械工厂 ⚙️ 技师 wheel 轮子 给机器人换上新轮子 传送带
星光森林 🌌 守夜人 star 星星 帮萤火虫点亮星星 传送
熔岩火山 🌋 地质员 rock 岩石 带回火山岩石样品 喷泉
遗忘古城 🏺 考古员 book 书 把古书送回图书馆 栈桥
时空裂缝 🌀 钟表匠 clock 时钟 找回停摆的时钟 传送
天空龙王城 🐲 龙骑士 sword 剑 寻回守护王城的剑 强风`.split('\n').map(s=>s.split(' '))
for(const g of [5,6])districts[g]=atlas35.slice((g-5)*12,(g-4)*12).map(r=>r[0])
function region(a){
 if(a.region35)return a.region35
 const n=(a.g-5)*12+a.i,o=dock(a.i,a.g),theme=atlas35[n]
 const flags=(saved.explore35??={})[n]??={}
 const decks=originalDecks(a.i),ropes=[],lifts=[]
 const [[x,h],[u,v]]=decks
 ropes.push({x:x-155,lo:0,hi:h},{x:(x+u)/2,lo:h,hi:v})
 const columns=[]
 for(let j=0;j<8;j++){
  const cx=o+900+j*477+Math.round(36*Math.sin(n*4+j*3))
  const base=114+(n*11+j*17)%31
  const col=[]
  for(let k=0;k<3;k++){
   const p=[cx+Math.round(49*Math.sin(n+j+k)),base+k*(116+(n+j*3)%19),180]
   decks.push(p);col.push(p)
  }
  columns.push(col)
  if(j!==3)ropes.push({x:cx,lo:0,hi:col[2][1]})
 }
 for(let j=0;j<3;j++){
  const p=[o+1130+j*1430,70,96]
  lifts.push(p);decks.push(p)
 }
 decks.push([o-420,137,166],[o-635,265,164])
 ropes.push({x:o-420,lo:0,hi:137})
 const bridge=[o+2331,columns[3][2][1],390]
 if(flags.switch)decks.push(bridge)
 const nodes=[]
 const add=(id,name,icon,p)=>nodes.push({id,name,icon,x:p[0],y:p[1]})
 add('guide',theme[2],'🧑‍✈️',[o+155,0])
 add('switch',theme[6]+'师','🧑‍🔧',[o+1260,0])
 add('finish','收件人','🧝',columns[7][2])
 add('cargo',theme[5],'🎒',columns[4][1])
 add('door','暗道','🚪',[o+2100,0])
 add('return','返回地面','🪜',[o+2100,-335])
 ;[decks[0],columns[2][0],columns[6][1],decks[30],[o+2930,-335]].forEach((p,i)=>add('box'+i,i>=3?'秘藏宝箱':'宝箱','🎁',p))
 return a.region35={n,o,theme,flags,decks,ropes,columns,lifts,bridge,nodes,time:0}
}
function fieldDecks(i){return voyage?.g>=5&&voyage.i===i?region(voyage).decks:originalDecks(i)}
function skyClimbs(i){return region(voyage).ropes}
function scoutPlace(i,k){
 const r=region(voyage)
 if(k<15)return [470+k*213+Math.round(88*Math.sin(k+r.n)),0]
 const p=k===24?r.columns[6][2]:r.columns[(k+r.n)%8][(k+r.n)%3]
 return [p[0]-r.o,p[1]]
}
function worldStep(a,dt){
 const r=region(a),m=r.theme[6],x=a.x-r.o
 r.time+=dt
 if(a.below){
  a.x=r.o+Math.max(1960,Math.min(3080,x))
  a.speed-=1700*dt;a.y+=a.speed*dt
  if(a.y<=-335){a.y=-335;a.speed=0}
  a.rise=-305
  return
 }
 for(const [i,p] of r.lifts.entries()){
  const old=p[1]
  p[1]=65+(1-Math.cos(r.time*(m==='升降'?1.55:1)+i*2))*162
  if(!a.climb&&!a.speed&&Math.abs(a.x-p[0])<=p[2]&&a.y===old)a.y=p[1]
 }
 if(x>1470&&x<1880&&!a.climb){
  if(m==='强风'||m==='传送带'||m==='滑冰')a.x+=dt*(m==='滑冰'?a.dir*145:m==='强风'?95:175)
  if((m==='喷泉'||m==='弹跳')&&!a.speed&&a.y===0)a.speed=1210
  if(m==='雷击'&&r.time%4<.4&&a.y===0)a.x-=dt*270
  if(m==='篝火'&&life<maxHP()&&r.time>=(r.heal||0)){life++;r.heal=r.time+2}
 }
 if(!climbSky(a,dt)){
  const from=a.y
  a.speed-=1700*dt;a.y+=a.speed*dt
  if(a.y<=0)a.y=a.speed=0
  for(const [sx,y,b=212] of r.decks)
   if(Math.abs(a.x-sx)<=b&&from>=y&&a.y<=y){a.y=y;a.speed=0}
 }
 const [sx,y]=r.decks[1],log=islandLog(a.g)
 if(a.i<11&&Math.abs(a.x-sx)<45&&Math.abs(a.y-y)<55&&!log.stars.includes(a.i)){
  log.stars.push(a.i);saved.gems++;save();coinSound()
 }
 a.rise=(a.rise||0)+(Math.max(0,a.y-170)-(a.rise||0))*Math.min(1,dt*10)
}
function worldPercent(a){return Object.keys(region(a).flags).length*10}
function worldBook(){
 const a=voyage,r=region(a),[name,icon,who,en,cn,mission,m]=r.theme
 modal(icon+name+' · '+worldPercent(a)+'%',`<p>${who}：${mission}。${cn} = ${en}</p>
 <p>码头右侧接委托 → 第五座高台中层取物 → 最右高台顶层交付。沿梯子长按 ↑↓ 或推摇杆，横移离开梯子。</p>
 <p>${m}区在工匠右侧。修好机关可架桥，工匠处可往返山顶。左侧浮台与地下各有秘藏。靠近按 E。</p>`+
 r.nodes.filter(p=>p.id!=='return').map(p=>`${r.flags[p.id]?'✅':'○'} ${p.name} · ${p.x-r.o} / 高 ${p.y}`).join('<br>'),[['继续探索',closePanel,true]])
}
function worldAction(a,activate){
 const r=region(a),f=r.flags,[name,icon,who,en,cn,mission,m]=r.theme
 const p=r.nodes.find(p=>Math.abs(a.x-p.x)<66&&Math.abs(a.y-p.y)<43&&(!f[p.id]||['door','guide','switch','finish'].includes(p.id)))
 if(!p)return ''
 const id=p.id
 if(!activate)return p.name+' · E'
 const move=q=>{a.x=q.x;a.y=q.y;a.speed=0;a.climb=null;a.below=q.y<0;a.rise=a.below?-305:Math.max(0,q.y-170);closePanel()}
 const done=()=>{
  if(voyage!==a||f[id])return
  f[id]=true
  if(id==='switch')r.decks.push(r.bridge)
  const prize=id==='finish'?35:8
  saved.gold+=prize
  if(id.startsWith('box'))saved.gems++
  save();coinSound();closePanel();skyHint(`${p.name} +${prize} 金币 · 探索 ${worldPercent(a)}%`)
 }
 const go=to=>move(r.nodes.find(n=>n.id===to))
 if(id==='return')go('door')
 else if(id==='door'&&f.door)go('return')
 else if(id==='guide'&&f.guide)worldBook()
 else if(id==='switch'&&f.switch||id==='finish'&&f.finish)
  modal('双向传送门','栈桥已通行。',[['传送',()=>go(id==='switch'?'finish':'switch')],['留下',closePanel]])
 else if(id==='cargo'&&!f.guide||id==='finish'&&(!f.cargo||!f.switch))worldBook()
 else if(id==='guide')modal(who+'的委托',`<p>${mission}。Find the ${en} on the middle floor.</p><p>先找右侧工匠修桥，去第五座高台中层取物，再到最右高台顶层交付。再次与我对话可看手册。</p>`,[['接受委托',done,true],['稍后',closePanel]])
 else{
  const rows=[['What does '+en+' mean?',cn],['选择正确拼写：'+cn,en],['The '+en+' ___ here.','is','are','be'],['Go down the ladder.','向下爬','向右走','向上爬'],['The box is under the bridge. Where is it?','桥下','桥上','河对岸']]
  let [q,answer,...others]=id==='door'?rows[3]:id==='switch'?['选择正确语序','Please fix the bridge.','Fix please bridge the.','Bridge please the fix.']:id==='finish'?['居民说 Thank you!','You’re welcome!','Good night.','I am ten.']:id==='cargo'?rows[1]:rows[+id.slice(-1)]
  if(!others.length)others=answer===en?[en.slice(1)+en[0],en+'e']:[1,2].map(j=>atlas35[(r.n+j)%24][4])
  modal(p.name,`<p>${q}</p><p id="feedback35"></p>`,[...[answer,...others].sort(()=>Math.random()-.5).map(v=>[v,()=>{
   if(v!==answer){if(!firstMiss($('panel').querySelector('p')))$('feedback35').textContent='再想一想，试试别的选项。';return}
   window.v30?.adventureAnswer?.();done();if(id==='door')go('return')
  }]),['稍后',closePanel]],3)
  setupAdventureHint($('panel').querySelector('p'),a.g)
 }
 return p.name
}
function worldBackdrop(a,w,t,cam){
 const r=region(a),n=r.n,offset=cam-r.o
 const tint=['#7ecaff','#2d8e92','#66daff','#412561','#faad81','#4b99ce','#203073','#665796','#90274b','#314671','#536988','#845bc1','#427fbd','#ed81ce','#267965','#e39453','#6985e1','#2f2352','#385470','#13294e','#962a25','#be7533','#533596','#2e2157'][n]
 box(0,0,w,760,0,grad(0,600,tint,tint+'77','#ffe9b5'))
 c.save();c.globalAlpha=.56
 for(let j=-2;j<w/350+3;j++){
  const x=j*350-offset*.17%350,y=440+38*Math.cos(j+n)
  if([1,6,8,14,19].includes(n)){
   groveTree(x,y,1.12+.23*Math.cos(j),a.g===6)
   for(let k=0;k<17;k++)oval(x+93*Math.sin(k*13),y-200+k*7+14*Math.sin(t+k),3,3,'#fffd90')
  }else if([0,4,11,16,21,23].includes(n)){
   for(let k=-1;k<=1;k++){
    const u=x+k*72,h=y-145-(k===0?96:0)
    box(u-38,h,76,530-h,7,tint)
    at(u,h,1,()=>path('M-46 0 L0 -76 L46 0Z','#fff5db',tint,4))
    for(let b=0;b<3;b++)box(u-8,h+22+b*47,16,27,8,'#ffeaa9')
   }
  }else if([15,18,22].includes(n)){
   box(x-22,y-190,44,300,8,tint)
   c.save();c.translate(x,y-187);c.rotate(t*(j%2?-.4:.4))
   for(let k=0;k<(n===15?4:12);k++){
    c.rotate(2*Math.PI/(n===15?4:12))
    box(-13,28,26,97,6,'#fff2d2')
   }
   oval(0,0,42,42,tint);oval(0,0,24,24,'#ffdb83');c.restore()
  }else if([2,5,12,13].includes(n)){
   const sy=y-174+15*Math.sin(t+j)
   oval(x,sy,112,42,'#fff4da')
   for(let b=-1;b<=1;b++)line(tint,4,x+70*b,sy+20,x+36*b,sy+85)
   box(x-55,sy+78,110,32,16,tint)
  }else{
   at(x,y,1,()=>path('M-230 90L-31 -220H31L230 90Z',tint,tint,3))
   at(x,y,1,()=>path('M-90 -128L-31 -220H31L87 -132L35 -168L4 -120L-42 -167Z',n===20?'#ff803d':'#fafaff',tint,2))
  }
 }
 c.restore()
}
function drawWorld(a,cam,w,t){
 const r=region(a),[name,icon,,,,,m]=r.theme,o=r.o
 const hue=(r.n*41+193)%360,col=`hsl(${hue},45%,36%)`,cap=`hsl(${hue},82%,82%)`
 const visible=x=>x>cam-400&&x<cam+w+400
 if(a.below){
  box(cam,560,w,690,0,'#201b40')
  for(let j=0;j<20;j++)crystal(o+1930+j*66,880,.45+.3*Math.sin(j))
  box(o+1890,880,1260,70,12,col)
 }else{
  for(const {x,hi} of r.ropes)if(visible(x)){
   for(const d of [-15,15])line(col,7,x+d,545-hi,x+d,545)
   for(let y=535;y>545-hi;y-=18)line('#ffe6a3',5,x-16,y,x+16,y)
  }
  for(const p of r.decks){
   const [x,h,b=212]=p,y=545-h
   if(!visible(x))continue
   const lift=r.lifts.includes(p)
   box(x-b,y,b*2,23,9,col);box(x-b,y-3,b*2,11,5,lift?'#ffbe58':a.g===5?'#fff':cap)
   if(lift)text('↕',x,y+20,18,milk)
   else for(let j=-b+20;j<b;j+=54)oval(x+j,y+15,4,4,cap)
  }
  for(const [j,colDeck] of r.columns.entries()){
   const [x,h]=colDeck[2]
   if(!visible(x))continue
   if(j%3===r.n%3)cottage(x-80,545-h,.39,a.g===5)
   else if(j%2)groveTree(x-92,545-h,.42,true)
   else crystal(x-92,545-h,.8)
   text(icon,x+90,523-h+6*Math.sin(t+j),40,milk)
  }
  const [sx,h]=r.decks[1]
  if(a.i<11&&!islandLog(a.g).stars.includes(a.i))text('⭐',sx,489-h,32,milk)
  box(o+1470,540,410,16,7,cap)
  text(m+' '+(m==='雷击'&&r.time%4<.4?'⚡':icon),o+1675,510,25,col)
  const storm=Math.sin(r.time*.19+r.n)
  for(let j=0;j<65+storm*30;j++){
   const x=cam+((j*197+t*(60+storm*48))%w),y=(j*113+t*(a.g===5?88:31))%760-(a.rise||0)
   oval(x,y,2+j%3,2+j%3,a.g===5?'#ffffffbc':'#fff4abac')
  }
 }
 for(const p of r.nodes){
  if(!visible(p.x)||!!a.below!==(p.y<0)||r.flags[p.id]&&(p.id.startsWith('box')||p.id==='cargo'))continue
  const y=545-p.y
  text(p.icon,p.x,y-12+4*Math.sin(t*3),45,milk)
  box(p.x-60,y-90,120,29,10,'#242044e6')
  text((r.flags[p.id]?'✓ ':'')+p.name,p.x,y-69,17,'#ffed9b')
 }
}
