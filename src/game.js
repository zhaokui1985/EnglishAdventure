const $=id=>document.getElementById(id); let c=$('world').getContext('2d'),pi=Math.PI
let W,H,scale,seed=38
function resize(){
 W=innerWidth;H=innerHeight;scale=H/760
 let d=Math.min(devicePixelRatio,2)
 c.canvas.width=W*d;c.canvas.height=H*d;c.setTransform(d*scale,0,0,d*scale,0,0)
}
onresize=resize;resize()
function oval(x,y,w,h,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,2*pi);c.fill()}
function box(x,y,w,h,r,col){c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
function line(col,w,...v){c.strokeStyle=col;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.beginPath();for(let i=0;i<v.length;i+=2)c.lineTo(v[i],v[i+1]);c.stroke()}
function text(s,x,y,size,col='#fff'){c.fillStyle=col;c.font=`900 ${size}px system-ui`;c.textAlign='center';c.fillText(s,x,y)}
function at(x,y,k,f){c.save();c.translate(x,y);c.scale(k,k);f();c.restore()}
const rand=()=> (seed=seed*16807%2147483647)/2147483647
const shadow=(x,y,w)=>oval(x,y,w,w*.32,'#235b4938')
function chair(x,y,col){
 shadow(x,y,36);for(let a of [-22,16])box(x+a,y-44,8,46,4,'#975738')
 box(x-29,y-67,58,30,7,col);box(x-31,y-26,62,14,6,'#925132');box(x-31,y-33,62,15,6,col)
 line('#ffffff80',4,x-21,y-62,x+18,y-62)
}
const lines=['The box is under the red chair.','Build a bridge.','Go across the bridge. Take the medicine to the little house.','Thank you!']
const slotNumber=Number(new URLSearchParams(location.search).get('slot'))
const profile=[1,2,3].includes(slotNumber)?slotNumber:1
const profileKey=n=>n===1?'groveV5':'groveV5_'+n
let saved={}
try{saved=JSON.parse(localStorage[profileKey(profile)]||localStorage[profileKey(profile).replace("V5","V4")]||localStorage[profileKey(profile).replace("V5","V3")]||(profile===1&&(localStorage.groveAdventure||localStorage.grove1))||'{}')}catch{}
let step=saved.step||0,px=[290,470,602,984][step],py=step===3?311:446,qx=px-48,qy=py+18,z=0,v=0,moving=false,build=-10,near='',keys={},dx=0,dy=0,stickId=null,clock=0
const day=()=>new Date().toDateString()
function save(){
 Object.assign(saved,{step})
 try{localStorage[profileKey(profile)]=JSON.stringify(saved)}
 catch{say('当前浏览器无法保存进度')}
}
function backupMenu(message=''){
 const key=profileKey(profile),backup=key+'.manual'
 let record
 try{record=JSON.parse(localStorage.getItem(backup))}catch{}
 const error=()=>backupMenu('操作失败，请检查浏览器存储空间。')
 const create=()=>{
  try{localStorage.setItem(backup,JSON.stringify({time:Date.now(),data:{...saved,step}}))}
  catch{return error()}
  backupMenu('已保存当前进度。')
 }
 const actions=[['备份当前角色',()=>record?modal('替换备份？','<p>会覆盖上一次手动备份。</p>',[['确认替换',create],['取消',()=>backupMenu()]]):create(),true]]
 if(record)actions.push(['恢复备份',()=>modal('恢复角色？','<p>当前进度会被此备份覆盖，确认后重新载入游戏。关卡锁保持不变。</p>',[
  ['确认恢复',()=>{
   try{localStorage.setItem(key,JSON.stringify(record.data))}catch{return error()}
   location.reload()
  }],['取消',()=>backupMenu()]])])
 modal('本地存档备份',`<p>角色 ${profile} · 当前 Lv.${level()} · ${saved.gold} 金币</p>
 <p>${record?`${new Date(record.time).toLocaleString()} · Lv.${1+Math.floor(record.data.xp/30)} · ${Number(record.data.gold)} 金币`:'尚无备份'}</p>
 <small>每个角色保留一份手动备份。清除浏览器数据会同时清除备份。${message}</small>`,[...actions,['返回',closePanel]])
}
function update(){
 $('stage').textContent='蜜桃邮局  /  '+['01 找药箱','02 修断桥','03 送药','任务完成 · 获得星章 ★'][step]
 $('goal').textContent=['听线索，找到药箱','前往河边的断桥','听指路，送到小屋','Thank you!'][step]
}
update()
let timer
function say(s){clearTimeout(timer);$('tip').hidden=false;$('tip').textContent=s;timer=setTimeout(()=>$('tip').hidden=true,3800)}
function speak(s=lines[step],fallback=null,rate=.83){
 const unavailable=()=>typeof fallback==='function'?fallback():say(s)
 if(!window.speechSynthesis||!window.SpeechSynthesisUtterance)return unavailable()
 speechSynthesis.cancel()
 const u=new SpeechSynthesisUtterance(s)
 u.lang='en-US';u.rate=rate
 u.onerror=e=>{if(e.error!=='canceled'&&e.error!=='interrupted')unavailable()}
 speechSynthesis.speak(u)
}
$('sound').onclick=()=>step===0?playClue():speak()
function stop(){dx=dy=0;stickId=null;keys={};$('nub').style.transform=''}
onblur=stop
function modal(title,body,actions,choiceCount=0){
 if($('panel').querySelector('.labTask,.labResult,.snowComic'))window.speechSynthesis?.cancel()
 stop();$('shade').hidden=false
 $('panel').innerHTML=`<h2>${title}</h2>${body}`
 $('panel').scrollTop=0
 const sky=document.querySelector('main').classList.contains('skyBattle')
 const answers=sky?choiceCount:0
 const choices=answers>=2&&answers<=4?document.createElement('div'):null
 if(choices){choices.className='skyAnswers';$('panel').append(choices)}
 let index=0
 for(let [label,fn,primary] of actions){
 let el=document.createElement('button');el.textContent=label;el.onclick=fn;if(primary)el.className='primary'
 if(index<choiceCount)el.dataset.answer=''
 if(choices&&index<answers){el.dataset.choice=String(index+1);choices.append(el)}
 else $('panel').append(el)
 if(fn===closePanel||label==='离开'||label==='取消'||String(label).startsWith('返回'))el.dataset.return=''
 index++
 }
 if(typeof enableDictionary==='function')enableDictionary()
}
function closePanel(){
 if($('panel').querySelector('.labTask,.labResult,.snowComic'))window.speechSynthesis?.cancel()
 $('shade').hidden=true;$('wordCard')?.close()
}
saved.gold??=0
saved.gems??=0
saved.paid??={}
saved.opened??=step===3
saved.defeated??=step===3?[true,true,true]:[]
let monsters=['墨滴怪','苔藓怪','森林首领 · 荆棘王']
let questions=[
 [['Which colour is the sky on a sunny day?','blue','red','green'],['Find the chair.','🪑','📦','🏠']],
 [['What do we use to build a wooden bridge?','wood','milk','water'],['Go ___ the bridge.（穿过）','across','under','behind']],
 [['The box is ___ the chair.（椅子下面）','under','on','in'],['___ a bridge.','Build','Eat','Drink'],['Take the medicine to the little ___.','house','water','wood']]
]
function equipment(){
 const status=saved.shield?'已装备 · 可抵挡一次伤害':saved.gold<10?'还差 '+(10-saved.gold)+' 金币':'购买后剩余 '+(saved.gold-10)+' 金币'
 modal('旅行补给店 · 🪙 '+saved.gold,`<p>守护护盾 · 10 金币<br>${status}</p><p>遇袭或答错时自动抵挡一次伤害。<br>苹果 · 10 金币，立即恢复 3 点生命（${life}/${maxHP()}）</p>`,[
 ...((saved.gold>=10&&life<maxHP())?[['买苹果',()=>{saved.gold-=10;life=Math.min(maxHP(),life+3);save();equipment()}]]:[]),
 ...(!saved.shield&&saved.gold>=10?[['确认购买',()=>{
   saved.gold-=10;saved.shield=true;save();closePanel();say('护盾已装备')
 },true]]:[]),['返回',closePanel]])
}
function useBattleSkill(i,round){
 skillUsed=true
 block=[0,3].includes(saved.job);cut=[1,5].includes(saved.job)
 if(saved.job===4)life=Math.min(maxHP(),life+4)
 battle(i,round,`<span class="spellBurst">✦ ${job()[3]} · ${job()[4]}</span>`)
}
function battle(i,round=0,note=''){
 if(!alive(i)||!readyForQuiz(i,round)||i===2&&(sealed()||(!area&&!saved.opened)))return
 casts=[];swing=0
 if(!round&&!note)skillUsed=block=cut=false
 grace=2;danger=0
 const deck=i<2&&saved.enemyDecks?.[area+':'+i]
 const list=deck?deck.map(([m,f,r])=>quizzes[m][f][r]):questions[i]
 if(round===list.length){
  defeated()[i]=true; retireEnemy(i);finishFight(i)
  collectDrop()
  const prize=rollLoot(i)
  life=Math.min(maxHP(),life+stat('heal'))
  near='';$('act').hidden=true
  const first=!area&&i===2&&!saved.core
  if(first){saved.core=true;saved.egg=true}
  save();guide();coinSound()
  modal('★ 击败'+monsters[i],`<p>${prize}${first?'<br>首次通关：龙之核心 × 1 · 龙蛋 × 1':''}${area&&i===2?'<br>获得'+places[area]+'星章！':''}</p>`,[['继续',closePanel,true]])
  return
 }
 const [prompt,...options]=list[round],start=Math.floor(Math.random()*3)
 modal(monsters[i],`<p>❤️ ${life}/${maxHP()}${saved.shield?' 🛡️':''}　敌方 ${'🟣'.repeat(list.length-round)} · 攻击 ${balance[+(i===2)][2]}</p>
 <p>${note||'选对答案发动攻击！'}</p><div class="spell">${starPrompt()}<b>${prompt}</b><progress value="${round}" max="${list.length}"></progress></div>`,[
  ...options.map((_,j)=>{
   const n=(start+j)%3
   const source=deck?deck[round]:[area,i,round]
   return [options[n],()=>{recordAnswer(...source,!n);
    if(!n){
     const before=saved.starEnergy
     chargeNova('classic')
     const gained=saved.starEnergy-before
     if(gained)say(`答对了！能量 +${gained} · ${saved.starEnergy}/100`)
    if(skillUsed&&saved.job===2)life=Math.min(maxHP(),life+1)
    saved.wordsSeen[source.join(":")]=true;save();cut=false;coinSound();if(advanceBoss(i,round))return;battle(i,round+1,'✨ 命中！敌方 −1');return
   }
   recordMiss(source[1],source[2],source[0])
   if(firstMiss($('panel').querySelector('.spell b')))return
   if(block){block=false;battle(i,round,'技能挡住了反击！答案：'+options[0]);return}
   const feedback=hit(i)
   if(!life){
    life=maxHP()
    modal('休息一下',`<p>${prompt}<br>答案：${options[0]}</p>`,[['恢复再战',()=>battle(i,round),true],['离开',closePanel]]);return
   }
   battle(i,round,'敌人反击！'+feedback+' · 答案：'+options[0])
  },true]
 }).filter(([label])=>!cut||label!==options[2]),
 ...skillUsed?[]:[['✦ '+job()[3],()=>useBattleSkill(i,round)]],['撤退',closePanel]],cut?2:3)
}
function reward(key,gold,gems=0){
 if(saved.paid[key]===day())return '今日已领奖'
 saved.paid[key]=day()
 saved.gold+=gold;saved.gems+=gems
 return `金币 +${gold}${gems?' · 水晶 +'+gems:''}`
}
function due(){return step===3&&saved.date!==day()&&!saved.review}
function guide(){
 if(area){areaGoal();return}
 update()
 if(step===1)$('goal').textContent=job()[0]+' · '+job()[5]
 if(step===0)clueStatus(clueState)
 if(step===2&&!saved.opened){
  $('stage').textContent='蜜桃邮局 / 过桥开宝箱'
  $('goal').textContent=px>2080?'← 回桥头找宝箱':'去对岸找宝箱 →'
 }
 if(step===2&&saved.opened&&!saved.defeated[2]){
  $('stage').textContent='蜜桃邮局 / 森林首领'
  $('goal').textContent=sealed()?(!defeated()[0]?'← 邮局右侧击败墨滴怪':'← 桥左侧击败苔藓怪'):'挑战小屋左边的荆棘王'
 }
 if(step===3)$('goal').textContent=sealed()?'← 返回桥左清理小怪':due()?'今日有看图复习':'地图 · 角色 → 风车云港'
}
function restart(){
 if(area)travel(0)
  collectDrop();resetActions();life=maxHP();grace=2;danger=0
  step=0;saved.opened=false;saved.defeated=[];resetPlayer();resetScouts();build=-10;save();guide();closePanel();say('点喇叭听线索')
}
$('menu').onclick=()=>modal(places[area]+' · 信使背包',`<p>🪙 ${saved.gold} 金币　💎 ${saved.gems} 水晶</p>
 <p>${$('goal').textContent}<br>A/D 移动 · 空格跳跃 · E 互动 · J 普攻<br>K 技能页 · Q/W/R 主动槽</p>
 <p>宝箱拼写：${saved.spelling||'待挑战'}　隔日复习：${saved.result||'待挑战'}</p>
 <p>击败怪物 ${defeated().filter(Boolean).length}/3 ${saved.core?' · 龙蛋 ×1 · 龙之核心 ×1':''}</p>`,
  [['继续',closePanel,true],['学习记录',learningReport],['切换角色',profiles],['技能点 '+spare(),training],['身上装备',equippedView],['补给店',equipment],...(!area&&due()?[['复习',()=>spell(true)]]:[]),
 ...(area&&cleared(area)?[['重挑战本图',()=>{saved.zones[area]=[];life=maxHP();save();travel(area)}]]:[]),
 ['重新送药',()=>modal('重置送药路线？','<p>测试版可随时切换地图。保留装备和奖励，同一怪物每日结算一次。</p>',[['取消',closePanel],['确定',restart]])]])
function puzzle(words=[]){
 const parts=job()[6].split('|')
 if(words.join('|')===job()[6]){
  saved.crossing=saved.job
  closePanel();build=clock;step=2;save();guide();say('道路已打通！去对岸开宝箱');return
 }
 modal('排列词块 · '+job()[5],`<p id="phrase">${words.join(' ')||parts.map(()=>'___').join('　')}</p>${words.length===parts.length?'<p>先放动作词，试着重新排列。</p>':''}`,[
 ...[parts.at(-1),...parts.slice(0,-1)].filter(w=>!words.includes(w)).map(w=>[w,()=>puzzle([...words,w]),true]),
 ['重排',()=>puzzle()],['听音',riverSound],['提示',()=>$('phrase').textContent=parts.join(' ')+'.'],['离开',closePanel]])
}
$('sound').onclick=()=>step===0?playClue():step===1?riverSound():speak()
function spell(review=false){
 const key=review?'picture':'chest'
 const progress=saved[key]??={hints:0,errors:0}
 function hint(){
  progress.hints=Math.min(6,progress.hints+1);save()
  $('msg').textContent='bridge'.slice(0,progress.hints)+' _'.repeat(6-progress.hints)
 }
 function check(){
  const answer=$('word').value.trim().toLowerCase()
  if(!answer)return
  if(answer!=='bridge'){
   progress.errors++;save()
   if(!firstMiss($('msg'),$('word')))$('msg').textContent='正确答案：bridge'
   return
  }
  const result=progress.hints?'提示后完成':progress.errors?'重试后拼对':'独立拼对'
  if(review){saved.review=!progress.hints;saved.date=day();saved.result=result}
  else{saved.opened=true;saved.spelling=result}
  const prize=progress.hints?'已完成练习，明天再独立挑战':reward(key,20,1)
  delete saved[key];save();guide();coinSound()
  modal('★ bridge · 桥',`<p>${result} · ${prize}</p><p>${review?'复习完成！':'挑战右边的荆棘王，再去送药！'}</p>`,[['继续',closePanel,true]])
 }
 modal(review?'隔日复习 · 看图拼写':'水晶宝箱 · 听音拼写',
 `<p id="msg">${review?'🌉 看图写单词':'点听音，写出刚才过河用的「桥」'}</p>
 <input id="word" aria-label="英文拼写" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false"><br>`,
 [['听音',()=>speak('bridge')],['提示',hint],['检查',check,true],['稍后',closePanel]])
 $('word').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)check()}
}
function market(){
 const a=1+Math.floor(Math.random()*3),b=1+Math.floor(Math.random()*3)
 const count=['','one','two','three']
 const order=`I’d like ${count[a]} apple${a>1?'s':''} and ${count[b]} banana${b>1?'s':''}.`
 const change=50-10*a-5*b
 let apples=0,bananas=0
 function basket(){
  modal('水果摊 · 帮忙装袋',`<p>${order}</p><p id="msg">🍎 × ${apples}　🍌 × ${bananas}</p>`,[
   ['🍎 +1',()=>{apples++;basket()}],['🍌 +1',()=>{bananas++;basket()}],
   ['清空',()=>{apples=bananas=0;basket()}],['结账',()=>{
    if(a!==apples||b!==bananas){$('msg').textContent+=a!==apples?' · 检查苹果数量':' · 检查香蕉数量';return}
    const options=[change-5,change,change+5],i=Math.floor(Math.random()*3)
    modal('收到了 50 金币',`<p>🍎 ${a} × 10　🍌 ${b} × 5</p><p id="msg">How much change? 应找回多少？</p>`,[
     ...options.map((_,j)=>options[(i+j)%3]).map(n=>[n+' 金币',()=>{
      if(n!==change){$('msg').textContent=`一共 ${50-change} 金币，用 50 减去总价。`;return}
      const prize=reward('market',10);save();coinSound()
      modal('Thank you!',`<p>找回 ${change} 金币 · ${prize}</p>`,[['再接一单',market],['离开',closePanel,true]])
     }]),['离开',closePanel]])
   },true],['离开',closePanel]])
 }
 basket()
}
function interact(){
 if(!near||!$('shade').hidden)return
 if(near==='交信')return deliverLetter();if(near==='星匣')return skyCache();if(near==='下跳'){if(!climbing)dropThrough();return};if(near==='开箱')return unlockSummit()
 if(near==='传送')return gateMenu();if(near==='对话')return talk()
 if(near==='封印')return say('先击败两只巡逻怪，解除封印')
 if(near==='战斗'||near==='挑战')return strike()
 if(step===0)return inspectChair()
 if(near==='过河')return puzzle()
 if(near==='修桥')modal('选出造桥的木材','<p id="msg">We need ___.</p>',[
  ...['water','wood','milk'].map(w=>[w,()=>{if(w==='wood')puzzle();else $('msg').textContent=w==='milk'?'milk 是牛奶，再试试。':'water 是水，再试试。'}]),['离开',closePanel]])
 if(near==='宝箱')spell()
 if(near==='送药'){
  step=3;saved.date=day();saved.review=false;saved.result='';save();guide();speak()
  modal('★ 蜜桃信使','<p>Thank you for the medicine!</p><p>星章和过河路线已保存，明天再来看图拼写。<br>往右走，到水果摊帮忙吧！</p>',[['继续探索',closePanel,true]])
 }
 if(near==='复习')spell(true)
 if(near==='摆摊')market()
}

$('act').onclick=interact
function jump(){if(climbing){climbing=null;grabDelay=.3;v=715;grounded=false;return}if(grounded&&py>0&&(keys.ArrowDown||keys.KeyS||dy>.5)){dropThrough();return}if(grounded){v=790;grounded=false}}
$('jump').onpointerdown=jump
onkeydown=e=>{if(!$('shade').hidden||e.repeat)return;keys[e.code]=true;if(e.code==='Space')jump();if(e.code==='KeyE')interact()}
onkeyup=e=>keys[e.code]=false
const pad=$('stick')
let padBounds=null,padFrame=0,nubX=0,nubY=0
const stickKnob=$('nub')
stickKnob.style.willChange='transform'
function paintStick(){
 padFrame=0
 if(stickId!==null)stickKnob.style.transform=`translate3d(${nubX}px,${nubY}px,0)`
}
addEventListener('resize',()=>{padBounds=null})
function drag(e){
 if(e.pointerId!==stickId)return
 const r=padBounds??=pad.getBoundingClientRect()
 const x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2
 const radius=r.width*.25,distance=Math.hypot(x,y)
 const scale=Math.max(1,radius,distance)
 // A smaller release threshold keeps slight finger drift from stopping a run.
 const idle=distance<radius*((dx||dy) ? .09 : .15)
 const horizontal=Math.abs(y)<Math.abs(x)*(dx&&!dy ? .55 : .36)
 const vertical=Math.abs(x)<Math.abs(y)*(dy&&!dx ? .55 : .36)
 dx=idle||vertical?0:x/scale
 dy=idle||horizontal?0:y/scale
 const nx=Math.round(dx*radius),ny=Math.round(dy*radius)
 if(nx===nubX&&ny===nubY&&stickKnob.style.transform)return
 nubX=nx;nubY=ny
 if(!padFrame)padFrame=requestAnimationFrame(paintStick)
}
pad.onpointerdown=e=>{
 if(e.button!==0||stickId!==null||!$('shade').hidden)return
 e.preventDefault()
 pad.setPointerCapture(e.pointerId)
 stickId=e.pointerId
 padBounds=null
 drag(e)
}
pad.onpointermove=drag
pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=e=>{
 if(e.pointerId!==stickId)return
 dx=dy=0;stickId=null;$('nub').style.transform=''
}
addEventListener('blur',stop)
// Map skill, battle skill, river instruction and word groups.
const jobs=[
 ['⚔️ 战士','冲锋','向前突进，短暂无敌','重击','击退敌人，抵挡一次反击','推原木入水','Push|the log|into|the water'],
 ['🔮 魔法师','冰冻','冻结巡逻怪 5 秒','火球','烧掉本题一个干扰项','冻结河水','Freeze|the|water'],
 ['🏹 弓箭手','鹰眼','8 秒内远距离挑战怪物','多重箭','之后每次命中恢复 1 点生命','向对岸射出绳索','Shoot|a rope|across|the river'],
 ['🗡️ 刺客','隐身','6 秒内避开巡逻攻击','分身','分身替你抵挡一次反击','跃过河流','Jump|across|the river'],
 ['🛡️ 圣骑士','护盾','5 秒内抵挡地图伤害','治疗','立即恢复 4 点生命','架起光桥','Make|a bridge|of light'],
 ['⚙️ 机械师','无人机','8 秒内每秒自动射击并吸取附近平台金币','炮台','自动排除本题一个干扰项','建一座桥','Build|a|bridge']
]
saved.job??=5
saved.xp??=0
saved.points??=[0,0]
saved.growth??={ranks:[0,0,0,0,0,0],paths:{},bond:0}
saved.treasures??={}
const level=()=>1+Math.floor(saved.xp/30)
const spare=()=>level()-1-saved.points[0]-saved.points[1]-saved.growth.ranks.reduce((sum,n)=>sum+n,0)
function gain(amount){
 const before=level()
 saved.xp+=amount
 const after=level()
 if(before!==after)life=maxHP()
 let unlocked=''
 if(after>before){
  const names=abilities().filter(s=>s[3]>before&&s[3]<=after).map(s=>s[0])
  if(names.length)unlocked=' · 解锁技能 '+names.join('、')
 }
 return `经验 +${amount}`+(before!==after?' · 升级！获得 1 技能点'+unlocked:'')
}
function training(selected=0){
 const [name,field]=job()
 const list=abilities(),lv=level()
 if(!Number.isInteger(selected)||selected<0||selected>=list.length)selected=0
 const chosen=list[selected],locked=lv<chosen[3]
 function spend(i){
  if(spare()>0&&saved.points[i]<6){saved.points[i]++;save();training(selected)}
 }
 function autoLoad(){
  const unlocked=list.map((_,i)=>i).filter(i=>lv>=list[i][3])
  const pick=[1]
  for(const i of unlocked.sort((a,b)=>list[b][3]-list[a][3])){
   if(pick.length>=4)break
   if(!pick.includes(i))pick.push(i)
  }
  while(pick.length<4){const i=unlocked.find(n=>!pick.includes(n));if(i==null)break;pick.push(i)}
  saved.bars[saved.job]=pick.slice(0,4).sort((a,b)=>a-b)
  save();skillTick(0);training(selected)
 }
  modal(`${name} · 技能库`,`
  <div>${combatRoles[saved.job][0]} · 普攻距离 ${classReach(saved.job,-1)} · 间隔 ${combatRoles[saved.job][2]} 秒</div>
 <div id="skillList"></div>
  <div id="skillInfo">${kindIcon[chosen[4]]||'✦'} ${chosen[0]} · Lv.${chosen[3]}${locked?' <b>未解锁</b>':' 已解锁'} · 冷却 ${chosen[2]} 秒 · ${voyage?.battle?fieldSkillNote(saved.job,selected):chosen[1]}</div>
 <div>点选技能，再点下方 4 个技能槽装配。经典战斗按 Q W R F，天空与冰雪战斗按 1 2 3 4 或点右侧圆钮释放。</div>
 <div id="skillSlots"></div>
 <div class="skillMeta">Lv.${lv}　经验 ${saved.xp%30}/30　技能点 ${spare()}　体魄 +${saved.points[1]}</div>`,[
  ...[field+' 冷却 −1 秒','体魄 +1'].flatMap((s,i)=>spare()>0&&saved.points[i]<6?[[s,()=>spend(i),true]]:[]),
  ['自动装配',autoLoad],['重置加点',()=>{saved.points=[0,0];life=Math.min(life,maxHP());save();training(selected)}],
  ['学习难度',adaptiveReport],['角色成长',growthMenu],['职业 / 换装',dress],['返回地图',closePanel,true]])
 const note=signatureNote(saved.job,selected)
 if(note){
  const detail=document.createElement('div')
  detail.textContent='✦ '+note
  $('skillInfo').append(detail)
 }
 list.forEach(([title],i)=>{
  const button=document.createElement('button')
  const l=lv<list[i][3]
  button.innerHTML=`${kindIcon[list[i][4]]||'✦'} ${title}${l?`<small>Lv.${list[i][3]} 解锁</small>`:''}`
  button.classList.toggle('locked',l)
  button.setAttribute('aria-pressed',i===selected)
  button.onclick=()=>training(i)
  $('skillList').append(button)
 })
 loadout().forEach((id,s)=>{
  const button=document.createElement('button'),sk=list[id],l=lv<sk[3]
  button.innerHTML=`<small>${hotkeys[s]} · ${s+1}</small>${l?'🔒 ':''}${sk[0]}`
  button.classList.toggle('assigned',id===selected&&!l)
  button.classList.toggle('locked',l)
  button.onclick=()=>{
   if(l)return training(selected)
   const slots=loadout(),old=slots.indexOf(selected)
   if(old>=0&&old!==s)slots[old]=slots[s]
   slots[s]=selected;save();skillTick(0);training(selected)
  }
  $('skillSlots').append(button)
 })
}
const summits=[null,[893,342],[1615,360]]
function summitChest(){
 const [x,y]=summits[area]
 at(x,543-y,.85,()=>{
  box(-43,-54,86,54,11,plum);box(-38,-49,76,44,7,area===1?'#db6843':'#8056c9')
  box(-42,-32,84,7,3,'#ffdb75');box(-10,-38,20,20,5,'#ffc541')
  sparkle(0,-70+Math.sin(clock*4)*6,1.2)
 })
}
function unlockSummit(){
 const [word,clue]=area===1?['wind','吹动风车的「风」']:['moon','夜空中的「月亮」']
 modal(places[area]+' · 高处宝箱',`<p id="msg">写出${clue}的英文</p><input id="word" spellcheck="false" autocomplete="off" autocapitalize="none"><br>`,[
 ['开箱',()=>{
  if($('word').value.trim().toLowerCase()!==word){$('msg').textContent='再试试，注意首字母 '+word[0];return}
  if(saved.treasures[area])return closePanel()
  saved.treasures[area]=true
  const msg=gain(15)+' · '+reward('summit'+area,20,1)
  save();coinSound();closePanel();say(msg)
 },true],['提示',()=>{$('msg').textContent=word.split('').join(' · ')}],['稍后',closePanel]])
}
function miniMap(w){
 at(w/2-167,647,1,()=>{
  box(0,0,334,90,18,'#2c203edb')
  text(`${job()[0]} Lv.${level()}   HP ${life}/${maxHP()}   🪙 ${saved.gold}   ◆ ${saved.gems}`,167,24,17)
  box(15,31,304,5,3,'#59455f')
  if(saved.xp%30)box(15,31,304*(saved.xp%30)/30,5,3,'#ffda74')
  const pos=x=>15+x*.115
  line('#dfcaca',2,15,77,319,77)
  for(const [x,y,width] of platforms)box(pos(x-width/2),75-y*.051,width*.115,3,1,'#8ee9d3')
  for(let i=0;i<3;i++)if(alive(i))oval(pos(enemyX(i,clock)),70,i===2?6:4,i===2?6:4,'#ff717d')
  if(area&&!saved.treasures[area])oval(pos(summits[area][0]),42,4,4,'#ffdb3b')
  if(!area&&step===2&&!saved.opened)oval(pos(2000),69,4,4,'#ffdb3b')
  mapMarks(pos);oval(pos(px),70-py*.051,5,5,milk)
 })
}
const job=()=>jobs[saved.job]
let combatBoost=0,active=0,freezeTime=0,skillUsed=false,block=false,cut=false
function skillArt(){
 drawCasts()
 if(!active)return
 const x=px,y=477-py
 const color=['#ffb140','#8ffaff','#cbff65','#c5aaff','#ffdf75','#64ffff'][saved.job]
 egg(x,y,63,79,color+'32',color,3)
 for(let j=0;j<6;j++)sparkle(x+63*Math.sin(clock*3+j),y+79*Math.cos(clock*3+j),.6)
 if(saved.job===0)for(let j=0;j<5;j++)line(color,4,x-facing*25,y+j*16-31,x-facing*(70+j*9),y+j*16-31)
 if(saved.job===1)for(let i=0;i<3;i++)if(alive(i))at(enemyX(i,clock),526,1,()=>{
  path('M-41 12 L-46 -43 L-16 -87 L0 -65 L22 -96 L45 -37 L40 12Z','#74f6ff77',milk,3)
 })
 if(saved.job===2)for(let i=0;i<3;i++)if(alive(i)&&Math.abs(px-enemyX(i,clock))<330){
  const a=enemyX(i,clock);egg(a,502,33,33,null,color,4);line(color,3,a-45,502,a+45,502);line(color,3,a,457,a,547)
 }
 if(saved.job===3)for(let j=1;j<4;j++)egg(x-facing*j*25,y,22,46,'#c594ff77')
 if(saved.job===4)path(`M${x} ${y-73}l58 20v51q0 57 -58 79q-58 -22 -58 -79v-51Z`,'#ffe47944',milk,4)
 if(saved.job===5){
  const a=x+60,b=y-98+6*Math.sin(clock*6)
  drawDroneShot(classicDrone,a,b)
  box(a-18,b-11,36,22,8,plum);oval(a,b,6,6,color)
  line(plum,4,a-29,b-13,a+29,b-13)
 }
}
function riverSound(){
 if(saved.job===5)return speak()
 const phrase=job()[6].replaceAll('|',' ')+'.'
 if(!window.speechSynthesis)return say(phrase)
 speechSynthesis.cancel()
 const u=new SpeechSynthesisUtterance(phrase)
 u.lang='en-US';u.rate=.8;u.onerror=()=>say(phrase);speechSynthesis.speak(u)
}
function riverPiece(x,y,i){
 switch(saved.crossing??5){
  case 0:box(x,y,34,26,10,'#8f5138');oval(x+17,y+10,13,9,'#e7ae65');break
  case 1:box(x,y,35,24,7,'#99edff');line(milk,3,x+6,y+16,x+23,y+4);break
  case 2:line('#945535',10,x,y+6,x+34,y+6);line(milk,3,x,y+2,x+34,y+2);break
  case 3:if(i%2)sparkle(x,y,.8);break
  case 4:box(x,y,35,21,5,'#ffdd68');box(x,y,35,9,4,milk);break
  default:box(x,y,34,28,6,'#773e46');box(x+2,y,30,20,4,'#f3aa63');oval(x+17,y+10,3,3,plum)
 }
}

const hotkeys=['Q','W','R','F']
const kindIcon={dash:'💨',strike:'⚔️',aoe:'💥',buff:'✨',guard:'🛡️',heal:'💚',control:'❄️',ulti:'🌟'}
// 每个职业 8 个技能：[名称, 说明, 冷却秒, 解锁等级, 类型, 倍率, 是否魔攻]
const skillKits=[
 [['冲锋','向前突进，沿途造成 1.2 倍物攻伤害，短暂无敌',12,1,'dash',1.2,0],['重击','击退敌人，抵挡一次反击',9,1,'strike',1.6,0],['跃斩','向前跃起，斩击前方敌人（1.5 倍物攻），短暂免伤',5,1,'dash',1.5,0],['旋风斩','卷起剑风，范围伤害',14,1,'aoe',2.0,0],
  ['战吼','恢复 2 生命，攻击提升',16,3,'buff',0,0],['裂地斩','震击周围敌人，打断蓄力',11,5,'aoe',2.4,0],['铁壁','3 秒内抵挡所有伤害',18,7,'guard',0,0],['狂龙斩','召唤龙魂横扫全场',26,9,'ulti',3.6,0]],
 [['冰冻','冻结巡逻怪 5 秒',12,1,'control',0,1],['火球','烧掉一个干扰项，重击敌人',9,1,'strike',2.2,1],['瞬移','向前闪现一段距离',5,1,'dash',0,1],['雷降','落雷锁定前方目标',14,1,'aoe',2.4,1],
  ['魔力涌动','恢复 3 生命，魔攻提升',16,3,'buff',0,1],['冰霜新星','冻结并震击周围敌人',11,5,'aoe',2.0,1],['奥术护盾','3 秒内抵挡所有伤害',18,7,'guard',0,1],['流星火雨','召唤流星轰击全场',26,9,'ulti',4.0,1]],
 [['鹰眼','8 秒内远距离挑战怪物',12,1,'buff',0,0],['多重箭','命中并恢复 1 生命',9,1,'strike',1.8,0],['后跃','向后跳开，拉开距离',5,1,'dash',0,0],['穿云箭','射出穿云箭，破甲重击',14,1,'strike',2.6,0],
  ['疾风步','短暂免伤并提升移速',16,3,'guard',0,0],['箭雨','覆盖前方大片区域',11,5,'aoe',2.2,0],['猎手印记','暴击与首领伤害提升',18,7,'buff',0,0],['贯星箭','贯穿全场的一箭',26,9,'ulti',3.8,0]],
 [['隐身','6 秒内避开巡逻攻击',12,1,'guard',0,0],['分身','分身抵挡一次反击',9,1,'strike',1.6,0],['影步','闪到前方并留下残影',5,1,'dash',0,0],['飞镖','投出旋转飞镖',14,1,'aoe',2.2,0],
  ['毒刃','命中后每秒追加首击伤害的 25%，持续 3 秒',16,3,'strike',1.4,0],['影袭','瞬移到敌群中爆发',11,5,'aoe',2.4,0],['暗影护体','3 秒内抵挡伤害',18,7,'guard',0,0],['千影乱舞','召唤影分身连续斩击',26,9,'ulti',4.2,0]],
 [['护盾','5 秒内抵挡地图伤害',12,1,'guard',0,0],['治疗','立即恢复 4 点生命',9,1,'heal',4,0],['圣跃','腾空并获得短暂保护',5,1,'dash',0,0],['光锤','召唤光锤，范围伤害',14,1,'aoe',2.2,1],
  ['祝福','恢复 3 生命并提升防御',16,3,'buff',0,0],['圣光审判','净化周围敌人',11,5,'aoe',2.4,1],['神圣壁垒','4 秒内抵挡所有伤害',18,7,'guard',0,0],['天堂之怒','降下光柱并恢复生命',26,9,'ulti',3.6,1]],
 [['无人机','8 秒内每秒自动射击最近敌人（60% 物攻，射程 320），同时吸取附近金币',12,1,'buff',.6,0],['炮台','自动排除一个干扰项',9,1,'strike',1.8,0],['喷射','喷射升空，可在空中使用',5,1,'dash',0,0],['电弧','释放电弧，连锁伤害',14,1,'aoe',2.2,0],
  ['维修','修复机甲，恢复 3 生命',16,3,'heal',3,0],['电磁脉冲','震停周围敌人',11,5,'aoe',2.0,0],['力场','3 秒内抵挡所有伤害',18,7,'guard',0,0],['轨道炮','呼叫轨道炮轰击',26,9,'ulti',4.0,0]]
]
const tint=['#ffac45','#9deaff','#b7ff71','#d8a3ff','#ffea77','#55f6ff']
function abilities(){return skillKits[saved.job]}
function skillOf(slot){return abilities()[loadout()[slot]]}
saved.bars??=[]
jobs.forEach((_,j)=>{
 const old=Array.isArray(saved.bars[j])?saved.bars[j]:[]
 const bar=old.slice(0,4).map(id=>Number.isInteger(id)&&id>=0&&id<8?id:0)
 while(bar.length<4)bar.push(bar.length)
 saved.bars[j]=bar
})
const loadout=()=>saved.bars[saved.job]
const timers=jobs.map(()=>[0,0,0,0,0,0,0,0])
let swing=0,casts=[]
const controls=document.createElement('div')
controls.id='controls'
controls.innerHTML=`<button id="attack" aria-label="普攻">⚔<span>普攻</span></button>
 ${hotkeys.map((key,i)=>`<button id="slot${i}" class="quick"><small>${key}</small><span></span></button>`).join('')}`
document.querySelector('main').append(controls)
const openSkills=document.createElement('button')
openSkills.id='openSkills';openSkills.textContent='✦ 技能'
openSkills.onclick=()=>training()
document.querySelector('main').append(openSkills)
function bindAction(button,fn){
 button.onpointerdown=e=>{
  if(e.button!==0)return
  e.preventDefault()
  fn()
 }
 button.onclick=e=>{if(e.detail===0)fn()}
}
bindAction($('attack'),()=>strike())
hotkeys.forEach((key,i)=>bindAction($('slot'+i),()=>cast(i)))
addEventListener('keydown',e=>{
 if(e.repeat||!$('shade').hidden||e.metaKey||e.ctrlKey||e.altKey)return
 const index=hotkeys.findIndex(key=>e.code==='Key'+key)
 if(index>=0)cast(index)
 if(e.code==='KeyJ')strike()
 if(e.code==='KeyK')training()
 if(e.code==='Space')e.preventDefault()
})
function resetActions(){
 delete foes.signature
 casts=[];swing=0;active=combatBoost=0
 skillTick(0)
}
function skillTick(dt){
 combatBoost=Math.max(0,combatBoost-dt)
 active=Math.max(0,active-dt);swing=Math.max(0,swing-dt)
 for(const bar of timers)for(let i=0;i<bar.length;i++)bar[i]=Math.max(0,bar[i]-dt)
 const skills=abilities(),lv=level()
 loadout().forEach((id,i)=>{
  const button=$('slot'+i),sk=skills[id],left=timers[saved.job][id],locked=lv<sk[3]
  const label=locked?'Lv.'+sk[3]:left?Math.ceil(left)+'s':sk[0]
  if(button.dataset.label!==label){
   button.dataset.label=label
   button.firstChild.textContent=locked?'🔒':left?sk[0]:hotkeys[i]
   button.lastChild.textContent=label
   button.setAttribute('aria-label',hotkeys[i]+' '+sk[0]+' '+label)
  }
  button.disabled=left>0||locked
 })
 $('attack').disabled=swing>0
 for(const fx of casts)fx.age+=dt
 casts=casts.filter(fx=>fx.age<fx.duration)
}
function syncSkySkills(b){
 const skills=abilities(),lv=level(),slots=loadout()
 for(let s=0;s<4;s++){
  const btn=$(s===1?'skySkill':'skySkill'+s)
  if(!btn)continue
  const sk=skills[slots[s]],left=s===1?(b.skill||0):((b.cd&&b.cd[s])||0),locked=lv<sk[3]
  const name=locked?'Lv.'+sk[3]:left?Math.ceil(left)+'s':sk[0]
  const label=btn.querySelector('b'),tag=btn.querySelector('small')
  if(label&&label.textContent!==name)label.textContent=name
  if(tag&&tag.textContent!==String(s+1))tag.textContent=String(s+1)
  btn.disabled=left>0||locked
  btn.classList.toggle('cool',left>0)
  btn.classList.toggle('locked',locked)
  btn.setAttribute('aria-label',`${s+1} ${sk[0]} ${locked?'未解锁':'就绪'}`)
 }
}
function skillNotice(s){say(s)}
function cast(slot=0){
 const id=loadout()[slot],j=saved.job,sk=abilities()[id]
 if(!$('shade').hidden||!sk||level()<sk[3]||timers[j][id])return
 const kind=sk[4]
 const dashHit=kind==='dash'&&sk[5]>0
 const origin=px
 const offensive=kind==='strike'||kind==='aoe'||kind==='ulti'
 if((offensive||dashHit)&&swing)return
 if(offensive&&findTarget(classicReach(id))<0&&!(j===5&&id===1))return skillNotice('射程内没有敌人 · 未消耗冷却')
 if(id===2||id===0&&j===0){climbing=null;grabDelay=.3}
 timers[j][id]=id===0?sk[2]-saved.points[0]:sk[2]
 if(offensive)strike(id)
 else{
  casts.push({id,x:px,y:py,dir:facing,age:0,duration:.65})
  if(id===0){
   active=[1,5,8,6,5,8][j];freezeTime=clock
   if(j===0)shiftPlayer(facing*206)
   if(j!==2&&j!==5)danger=0
  }else if(id===1){
   life=Math.min(maxHP(),life+4)
  }else if(id===2){
   grace=Math.max(grace,.9);danger=0
   shiftPlayer([100,210,-156,185,0,0][j]*facing)
   if(j!==1&&j!==3){
    v=Math.min(j===5?960:845,Math.sqrt(3640*Math.max(0,1080-py)))
    grounded=false
   }
  }else if(kind==='guard'){
   grace=Math.max(grace,2.6);danger=0;skillNotice('🛡️ 防护就绪')
  }else if(kind==='heal'||kind==='buff'){
   const add=kind==='heal'?sk[5]:[2,3,0,0,3,0][j]
   if(kind==='buff'&&j!==4)combatBoost=8
   life=Math.min(maxHP(),life+add);grace=Math.max(grace,j===4?3:1.1);danger=0
   skillNotice([add?`恢复 ${add} 生命`:'',combatBoost?'8 秒内伤害 +20%':'',j===4?'保护 3 秒':''].filter(Boolean).join(' · '))
  }else if(kind==='control'){
   active=[1,5,8,6,5,8][j];freezeTime=clock;danger=0;grace=Math.max(grace,1);skillNotice('❄️ 控场发动')
  }else if(kind==='dash'){
   grace=Math.max(grace,1.2);danger=0;shiftPlayer(facing*220)
  }
 }
 if(j===4&&id===6)beginSignature(null,id,0,px,py,0)
 if(j===5&&id===0){
  classicDrone={next:0}
  tickClassicDrone(0)
 }
 if(dashHit){
  const reach=Math.max(classicReach(id),Math.abs(px-origin))
  const targets=nearbyFoes(origin,reach,facing)
  if(targets.length)dealBlow(targets[0],id,targets)
 }
 skillTick(0)
}
function classicReach(id){
 const distance=classReach(saved.job,id)+stat('range')
 return active&&saved.job===2?distance+90:distance
}
function nearbyFoes(origin,reach,dir=0){
 const distance=i=>Math.hypot(enemyX(i,clock)-origin,py-enemyAltitude(i))
 return [0,1,2].filter(i=>alive(i)&&(i!==2||bossOpen())&&
  (enemyX(i,clock)-origin)*dir>=-16&&distance(i)<=reach)
  .sort((a,b)=>distance(a)-distance(b))
}
function shiftPlayer(distance){
 px=Math.max(40,Math.min(!area&&(step<2||clock-build<1.1)?1400:2590,px+distance))
}
function strike(id=-1){
 if(!$('shade').hidden||swing)return
 const j=saved.job
 const kind=id>=0?abilities()[id][4]:''
 const reach=classicReach(id)
 const target=findTarget(reach)
 const x=target<0?px+facing*reach:enemyX(target,clock)
 if(target>=0)facing=Math.sign(x-px)||facing
 swing=id<0?combatRoles[j][2]:.55
 animateHero(x,py,id>=0)
 const fx={id,x:px,y:py,dir:facing,age:0,duration:swing,end:x,target}
 if(id>=0&&(signatures[j].id===id||j===3&&id===5)){
  const stats=gearProfile()
  const power=(abilities()[id][6]?stats.magic:stats.attack)*(combatBoost?1.2:1)
  beginSignature(null,id,reach,x,target>=0?enemyAltitude(target):py,power)
 }
 if(kind==='aoe'||kind==='ulti')fx.targets=nearbyFoes(px,reach)
 casts.push(fx)
 fx.reach=reach
}
function resolveStrike(){
 const hit=casts.find(fx=>fx.target>=0&&fx.age>=fx.duration*.78)
 if(!hit||!$('shade').hidden)return
 const {id,target}=hit
 hit.target=-1
 if(!alive(target))return
 if(target===2){
  if(!area&&!saved.opened)return say('先过河打开宝箱')
  if(sealed())return say('先击败两只巡逻怪，解除封印')
 }
 casts=[]
 if(id>=0||Math.hypot(enemyX(target,clock)-px,py-enemyAltitude(target))<=hit.reach+48){
  dealBlow(target,id,hit.targets)
 }
}
function drawCasts(){
 const j=saved.job,color=tint[j]
 for(const fx of casts){
  const p=fx.age/fx.duration
  if(fx.id<0||abilities()[fx.id][4]!=='dash'){
   classCast(j,fx.id,fx.x,483-fx.y,fx.end??fx.x,fx.target>=0?495-enemyAltitude(fx.target):483-fx.y,p,fx.dir)
   continue
  }
  at(fx.x,483-fx.y,1,()=>{
   c.scale(fx.dir,1);c.globalAlpha=Math.min(1,(1-p)*5)
   if(fx.id===0||fx.id===2){
    const travel=(px-fx.x)*fx.dir,dy=fx.y-py
    for(let i=0;i<7;i++){
     const t=i/7
     egg(travel*t,dy*t,10+p*28,46*(1-p)+5,null,color,3)
    }
    if(fx.id===2&&j===5)for(const side of [-1,1])path(`M${travel+side*12} ${dy+55}l10 0l-5 ${55+20*Math.sin(28*p)}Z`,'#ffbf34',milk,3)
    return
   }
  })
 }
}

let area=0
const places=['蜜桃邮局','风车云港','月晶幽谷']
const residents=[monsters,['麦穗球','风铃鸟','云港首领 · 飓风狮'],['星尘灵','月翼蝠','幽谷首领 · 寒晶龙']]
const quizzes=[questions,[
 [['找出风车','windmill','window','water'],['The sun is ___.（黄色）','yellow','blue','pink']],
 [['A bird can ___.','fly','read','cook'],['Two birds and one bird make ___ birds.','three','two','four']],
 [['It is ___ today.（有风）','windy','rainy','snowy'],['The clouds are ___ us.（上方）','above','under','behind'],['What moves the windmill?','wind','milk','stone']]
],[
 [['夜晚','night','noon','morning'],['Find the moon.','🌙','☀️','🌳']],
 [['A bat has two ___.','wings','wheels','books'],['The stars are in the ___.','sky','river','box']],
 [['冰是冷的。Ice is ___.','cold','hot','warm'],['One star, five ___.','stars','star','stares'],['昨天看见了月亮。I ___ the moon yesterday.','saw','see','seeing']]
]]
saved.zones??=[null,[],[]]
const defeated=()=>area?saved.zones[area]:saved.defeated
const coinKey=x=>area?`map${area}-${x}`:x
function areaGoal(){
 $('stage').textContent=places[area]+' / '+(area===1?'天气与数字':'星空与时态')
 const d=defeated()
 $('goal').textContent=d[2]?'★ 已通关 · 前往传送门':d[0]&&d[1]?'挑战 '+monsters[2].split(' · ')[1]:`击败巡逻怪 ${+!!d[0]+ +!!d[1]} / 2`
}
function travel(n){
 if(!accessible(n)){say('先击败前一关的两只小怪和首领，完成主线');return}
 collectDrop()
 resetActions()
 danger=0;grace=2
 stop();closePanel();area=n;monsters=residents[n];questions=quizzes[n]
 platforms=routes[n];resetPlayer();resetScouts()
 if(n){px=310;scrollXGame=0}
 $('sound').hidden=!!n
 saved.area=n;save()
 guide();say(places[n]+' · '+$('goal').textContent)
}
$('atlas').onclick=()=>{
  modal('测试版 · 自由选关 · '+job()[0],'<div id="routes"></div>',[['角色属性',characterSheet,true],['任务日志',journal],['学习记录',learningReport],['职业 / 换装',()=>dress()],['身上装备',equippedView],['继续',closePanel]])
 places.forEach((name,i)=>{
  const b=document.createElement('button')
  b.className='place'
  b.style.background=['linear-gradient(115deg,#ab475c,#f79e75)','linear-gradient(115deg,#a4572a,#eeb249)','linear-gradient(115deg,#383778,#8475dc)'][i]
  b.disabled=!accessible(i)
  b.textContent=`0${i+1}　${['🌸','🌤️','🌙'][i]} ${name}　${cleared(i)?'★':''}${b.disabled?'🔒 先通关前一关':i===area?' · 当前':' →'}`
  b.onclick=()=>i===area?closePanel():travel(i)
  $('routes').append(b)
 })
}
const styles=[['蜜桃白','蜜糖棕','深栗色'],['栗子发','银蓝发','莓果发'],['兔耳帽','星巫帽','猫耳帽'],['青柠邮差','紫罗兰','暖阳骑士'],['无武器','流星杖','水晶剑']]
// MapleGallery class portraits, one set per job, cycled as outfits.
const jobOutfits=[
 ['ms_hero','ms_demonslayer','ms_aran'],
 ['ms_bishop','ms_luminous','ms_kanna'],
 ['ms_mercedes','ms_kain','ms_hayato'],
 ['ms_phantom','ms_xenon','ms_kain'],
 ['ms_aran','ms_hayato','ms_adele'],
 ['ms_xenon','ms_angelic','ms_kain']
]
saved.outfits??=[0,0,0,0,0,0]
let look=saved.look||[0,0,0,0,0]
function dress(){
 const old=look,oldOutfits=saved.outfits.slice()
 look=[...look]
  modal('我的冒险家',`<input id="nickname" maxlength="10" placeholder="输入昵称"> <select id="profession" aria-label="职业">${jobs.map((j,i)=>`<option value="${i}">${j[0]}</option>`).join('')}</select><div id="jobinfo"></div><div id="dress"><canvas id="portrait" width="232" height="288"></canvas><div id="slots"></div></div>`,[
 ['保存造型',()=>{
  saved.job=+$('profession').value;resetActions()
  for(const s of [2,6])if(saved.worn[s]!=null&&!fitsJob(saved.worn[s]))wear(s,null)
  saved.nickname=$('nickname').value.trim()||'小信使';saved.look=look;save();guide();closePanel();if(!saved.isles)seaChart();say(job()[0]+' · '+saved.nickname)
 },true],['取消',()=>{look=old;saved.outfits=oldOutfits;closePanel()}]])
 $('nickname').value=saved.nickname||''
 $('profession').value=saved.job
 $('jobinfo').before(document.createRange().createContextualFragment(classFace))
 const ob=document.createElement('button')
 $('slots').append(ob)
 const refreshOutfit=()=>{
  const j=+$('profession').value
  styles.forEach((items,i)=>{
   const b=$('slots').children[i+1]
   const labels=j<2&&i===4?['职业武器','流星杖','水晶剑']:j<2&&i===3?['原色','配色二','配色三']:items
   if(b)b.textContent='↻ '+labels[look[i]]
  })
  if(j<2){ob.textContent='↻ '+['晨曦','暮色','极光'][saved.outfits[j]||0];return}
  ob.textContent='↻ 装扮 '+((saved.outfits[j]||0)+1)
 }
 ob.onclick=()=>{
  const j=+$('profession').value
  const set=jobOutfits[j]
  saved.outfits[j]=((saved.outfits[j]||0)+1)%set.length
  refreshOutfit();renderPortrait(j)
 }
 $('profession').onchange=()=>{
  const j=jobs[+$('profession').value]
  $('jobinfo').innerHTML=`地图 · ${j[1]}：${j[2]}<br>战斗 · ${j[3]}：${j[4]}<br>过河 · ${j[6].replaceAll('|',' ')}.`
  refreshOutfit();renderPortrait(+$('profession').value)
 }
 $('profession').onchange()
 refreshOutfit()
 styles.forEach((items,i)=>{
  const b=document.createElement('button');b.textContent='↻ '+items[look[i]]
  b.onclick=()=>{look[i]=(look[i]+1)%items.length;refreshOutfit();renderPortrait(+$('profession').value)}
  $('slots').append(b)
 })
 refreshOutfit()
 renderPortrait(+$('profession').value)
}
function renderPortrait(job=saved.job){
 const ctx=c
 c=$('portrait').getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,232,288)
 if(job<2){
  try{c.translate(98,260);c.scale(1.48,1.48);drawHero(job,1,false,false,null,true)}
  finally{c=ctx}
  return
 }
 const name=jobOutfits[job][saved.outfits[job]||0]
 const img=art[name]
 if(img?.naturalWidth){
  const h=252,w=img.naturalWidth*h/img.naturalHeight
  c.drawImage(img,116-w/2,272-h,w,h)
 }else{
  c.fillStyle='#0e1a2f';c.fillRect(0,0,232,288);c.fillStyle='#7ea6d8';c.font='14px system-ui';c.textAlign='center';c.fillText('立绘加载中',116,144)
 }
 c=ctx
}
function portal(x,n,t){
 at(x,542,1,()=>{
  egg(0,-58,46,69,'#372c7bea','#ffd673',7)
  for(let j=0;j<3;j++)egg(0,-58,34+3*Math.sin(t*3+j),55-j*5,null,['#7d9dff','#63f6ec',milk][j],3)
  for(let j=0;j<6;j++)sparkle(Math.sin(t+j)*25,-(j*20+t*25)%110,.55)
  box(-74,-167,148,30,12,plum);text('✧ 传送站',0,-145,20)
 })
}
function mill(x,y,k,t){
 at(x,y,k,()=>{
  path('M-73 0 L-40 -220 H40 L73 0Z','#ffedbf','#924657',5)
  path('M-60 -204 Q0 -365 60 -204Z','#c65153',plum,5)
  box(-21,-72,42,74,16,'#88454d')
  for(let i of [-1,1])egg(34*i,-109,11,17,'#ffb444',plum,4)
  c.translate(0,-205);c.rotate(t*.48+x)
  for(let i=0;i<4;i++){
   c.rotate(pi/2);line(plum,7,0,0,0,-158)
   path('M0 -48 L31 -57 L43 -157 H0Z','#fff7d7','#994848',4)
   line('#eb7652',9,4,-137,38,-137)
  }
  egg(0,0,17,17,'#ffba3c',plum,4)
 })
}
function crystal(x,y,k){
 at(x,y,k,()=>{
  for(let a of [-1,1,0]){
   c.save();c.rotate(a*.41)
   const h=a?-112:-185
   path(`M-24 0 V${h+42} L0 ${h} L25 ${h+42} V0Z`,grad(h,0,'#fffaff','#61e6ff','#8551e0'),'#42347e',4)
   path(`M0 ${h} L25 ${h+42} L0 -10Z`,'#ffffff8a');c.restore()
  }
 })
}
function landscape(t){
 const night=area===2,w=W/scale
 box(0,0,w,760,0,night?grad(0,680,'#171749','#524db5','#fa91c2'):grad(0,580,'#60bde6','#ffe7ab','#ff9782'))
 seed=38
 const sun=w*.77-scrollXGame*.045
 for(const r of [111,86,64])oval(sun,144,r,r,r===64?'#fff9d5':'#fff6d429')
 if(night){
  for(let i=0;i<90;i++)sparkle(rand()*w,rand()*335,.15+.35*Math.abs(Math.sin(t+i)))
  for(let j=0;j<4;j++)path(`M0 ${90+j*8} Q${w*.5} ${300+j*10} ${w} ${12+j*16}`,null,'#71ffef26',13)
 }
 for(let layer=0;layer<2;layer++)for(let i=-1;i<22;i++){
  const x=i*206-scrollXGame*(.14+layer*.25),y=170+rand()*155+layer*100
  if(night)path(`M${x-150} 620 L${x-50} ${y+84} L${x} ${y} L${x+150} 620Z`,layer?'#453882':'#7964ad')
  else{
   oval(x,y+204,178,216,layer?'#d87d65':'#ffa977')
   oval(x,y+180,163,193,layer?'#ec9a59':'#ffc46e')
   if(!layer&&i%2)mill(x,y,.44,t)
  }
  for(let j=0;j<5;j++)oval(x+40*j,y+87,58,25+rand()*32,night?'#bc91fa21':'#fffbe797')
 }
 c.save();c.translate(-scrollXGame,viewY)
 if(night){
  for(let x=0;x<2800;x+=135)crystal(x,557,.45+rand()*1.6)
  for(let x of [430,1110,1940,2420]){
   box(x-16,0,32,179,8,'#31275d');line('#efad65',3,x,170,x,228)
   egg(x,237,32,42,'#ffcb6744');egg(x,237,14,22,'#fff3a1','#bd6279',4)
  }
 }else{
  for(let x of [30,780,1590,2370])mill(x,550,x===780?1.33:.98,t)
  for(let x=0;x<2750;x+=24){
   const h=rand()*56+14;line('#8e713c',4,x,550,x+6,550-h)
   egg(x+6,550-h,6,18,'#ffdf65','#bf713d',2,.28)
  }
 }
}
function ledge(x,y,w,h){
 if(!area)return turf(x,y,w,h)
 const night=area===2
 box(x,y,w,h,21,night?'#28204e':'#7a3b42')
 box(x+5,y+7,w-10,h-14,15,grad(y,y+h,...(night?['#7059bf','#25204f']:['#d17b47','#803c3c'])))
 for(let j=16;j<w-10;j+=34){
  if(night)path(`M${x+j-15} ${y}h30l-15 ${24+rand()*32}Z`,'#82a9ed')
  else box(x+j-12,y+6,29,31,5,'#e39c52')
 }
 box(x-2,y-6,w+4,20,10,night?'#58cfe6':'#f4a335')
 box(x,y-7,w,10,5,night?'#e3fffe':'#fff197')
}

// 前三个位置及编号 0–8 沿用原存档。每件实物只在背包或装备栏的一处。
const slots=['帽子','上衣','主武器','下装','鞋子','戒指 1','副手','手套','披风','肩饰','戒指 2','吊坠 1','吊坠 2','耳环','腰带','脸饰','眼饰','徽章','纹章','勋章','口袋道具','机器人','心脏']
const pages={常用:[0,1,2,3,4,5],武器:[2,6],防具:[0,1,3,4,7,8,9],饰品:[5,10,11,12,13,14,15,16],特殊:[17,18,19,20,21,22]}
const unlock={10:2,12:3,20:3,21:4,22:5}
const statNames={hp:'生命上限',guard:'减伤',heal:'胜利回血',speed:'移速',range:'互动范围'}
const items=[]
function defineGear(name,positions,stat,value,cost,profession){
 items.push({name,positions,stat,value,cost,profession})
}
;['🍃 芽叶冠','🧥 桃花甲','🗡️ 荆棘剑','🪶 羽翼帽','🥋 云纹衣','🪄 风铃杖','👑 月晶冠','🛡️ 星光甲','⚔️ 霜月剑'].forEach((name,id)=>{
 const s=id%3,r=1+Math.floor(id/3)
 defineGear(name,[s],['guard','hp','heal'][s],s===1?r*2:r,0)
})
defineGear('👖 信使短裤',[3],'hp',1,5)
defineGear('🥾 轻步靴',[4],'speed',18,5)
defineGear('💍 蜜桃戒',[5,10],'hp',1,5)
defineGear('💍 流星戒',[5,10],'speed',12,10)
defineGear('📿 贝壳链',[11,12],'hp',1,8)
defineGear('📿 月光链',[11,12],'heal',1,12)
defineGear('🥻 星夜套服',[1,3],'hp',5,25)
defineGear('🧤 丝绒手套',[7],'range',8,8)
defineGear('🧣 晨风披风',[8],'speed',12,12)
defineGear('🔰 铜肩甲',[9],'hp',1,8)
defineGear('💎 露珠耳环',[13],'hp',1,8)
defineGear('🎗️ 藤编腰带',[14],'hp',1,8)
defineGear('🌸 桃花贴',[15],'hp',1,8)
defineGear('👓 星镜',[16],'range',10,8)
defineGear('🎖️ 邮局徽章',[17],'hp',1,8)
defineGear('⚜️ 云港纹章',[18],'speed',10,10)
defineGear('🏅 星光勋章',[19],'heal',1,12)
defineGear('🧭 指南针',[20],'range',8,10)
defineGear('🤖 小齿轮',[21],'hp',2,15)
defineGear('💗 动力心脏',[22],'heal',1,15)
;['🛡️ 铁木盾','📘 星火魔导书','🏹 羽箭筒','🗡️ 影匕','🛡️ 圣光盾','🔧 扭矩扳手'].forEach((name,j)=>defineGear(name,[6],['guard','heal','range','speed','hp','hp'][j],[1,1,12,18,3,2][j],10,j))
// Keep the original template IDs. Each drop or improved legacy item has
// its own ID, which can move between equipment, bag and overflow storage.
const gearStart=items.length
const grades=['普通','优良','稀有','史诗','传说','神话','创世']
const gradeColors=['#536579','#277745','#1b64bb','#7b38b6','#b05b0b','#b62442','#9f337f']
saved.gearRecords??=[]
saved.wordsSeen??={}
saved.misses??={}
const reviewNotes=[
 ['晴天的天空是蓝色的。','chair 是椅子。','wood 是木头，wooden 是木制的。','go across 表示从一边走到另一边。','under 表示在……下面。','build a bridge 表示建一座桥。','little house 是小屋。'],
 ['wind 是风，windmill 是风车。','yellow 是黄色。','can 后接动词原形，fly 是飞。','two 加 one 等于 three。','wind 是风，windy 表示有风的。','above 表示在……上方。','风吹动风车，wind 是风。'],
 ['night 是夜晚，noon 是中午。','moon 是月亮。','wing 是翅膀，两只要用复数 wings。','in the sky 表示在天空中。','cold 是冷的，hot 是热的。','五颗星用复数 stars。','yesterday 表示昨天，see 的过去式是 saw。']
]
function recordMiss(i,round,map=area){
 const key=[map,i,round].join(':')
 saved.misses[key]=(saved.misses[key]||0)+1
 save()
}
function reviewBook(){
 const queue=Object.keys(saved.misses).sort((a,b)=>saved.misses[b]-saved.misses[a])
 const total=queue.length
 modal('战斗错题本',total?`<p>还有 ${total} 题，先练出错次数多的题。</p>
 <small>答错会看到讲解，稍后再试。答对移出错题本，练习不扣生命。</small>`:'<p>没有待练的错题啦！</p>',
 [...(total?[['开始复习',next,true]]:[]),['返回档案',characterSheet]])
 function next(){
  if(!queue.length)return modal('复习完成',`<p>这次练会了 ${total} 题！</p>`,[['返回档案',characterSheet],['继续冒险',closePanel,true]])
  const key=queue.shift(),[map,i,r]=key.split(':').map(Number)
  const [prompt,...choices]=quizzes[map][i][r]
  const start=Math.floor(Math.random()*choices.length)
  const note=reviewNotes[map][i*2+r]
  modal(`错题本 · ${places[map]}`,`<p>已完成 ${total-queue.length-1} / ${total}　曾答错 ${saved.misses[key]} 次</p><b>${prompt}</b>`,
   [...choices.map((_,j)=>{
    const n=(start+j)%choices.length
    return [choices[n],()=>{
     if(n){
      saved.misses[key]++;save()
      if(firstMiss($('panel').querySelector('b')))return
      queue.push(key)
     }
     else delete saved.misses[key]
     save()
     if(!n)coinSound()
     modal(n?'再记一记':'答对了！',`<p>${prompt}</p><b>答案：${choices[0]}</b><p>${note}</p>`,
      [[queue.length?n&&queue.length===1?'再试一次':'下一题':'查看结果',next,true],['返回档案',characterSheet]])
    },true]
   }),['稍后再练',characterSheet]])
 }
}
function refreshGear(index){
 const {base,grade,plus,bonus}=saved.gearRecords[index],template=items[base]
 const id=gearStart+index
 const value=template.value+Math.ceil(grade/2)+Math.floor(plus/3)
 items[id]={...template,base,grade,plus,bonus,value,cost:0,
  name:`${template.name} · ${grades[grade]}${plus?' +'+plus:''}`}
 decorateRelic(items[id],saved.gearRecords[index])
 return id
}
saved.gearRecords.forEach((_,i)=>refreshGear(i))
saved.dust??=0
saved.sigils??=[0,0]
function makeGear(base,grade=0,plus=0,bonus=0){
 saved.gearRecords.push({base,grade,plus,bonus})
 return refreshGear(saved.gearRecords.length-1)
}
function rollGear(base){
 const roll=Math.random()*1000
 const grade=[420,710,865,950,985,998].filter(v=>roll>=v).length
 return makeGear(base,grade,0,Math.floor(Math.random()*3))
}
function attackBonus(id){
 const item=items[id]
 return item?(item.bonus||0)+(item.plus||0)+(item.grade||0):0
}
function power(){return gearProfile().attack}
function characterSheet(){
 const pet=petStage()
 modal('冒险家档案 · Lv.'+level(),`${classFace}<p>${job()[0]} · ${combatRoles[saved.job][0]}　经验 ${saved.xp%30}/30</p>
 <div class="vitals"><b>生命 ${life} / ${maxHP()}</b><b>攻击 ${power()}</b>
 <b>减伤 ${stat('guard')}</b><b>胜利回血 ${stat('heal')}</b>
 <b>移动 ${294+stat('speed')}</b><b>攻击范围 +${stat('range')}</b></div>
  ${profileLine()}
  <p>经典地图每 3 次连击触发暴击 · 破盾后答题</p>
 <p>搭档：${['花芽精灵','龙蛋','幼年星龙','晨光星龙'][pet]}<br>不同战斗题答对 ${Object.keys(saved.wordsSeen).length} / 21</p>
  <small>${petSummary()}</small>`,
 [['错题本 · '+Object.keys(saved.misses).length,reviewBook],['身上装备',equippedView],['背包',()=>backpack()],['装备强化',forge],['技能',()=>training()],['返回游戏',closePanel,true]])
}
function petStage(){
 if(!saved.egg)return 0
 const total=petXP()
 return total>=16?3:total>=8?2:1
}
function drawDragon(t){
 const stage=petStage()
 if(stage<2)return false
 at(px-facing*75,465-py+Math.sin(t*4)*7,stage===3?1.16:.9,()=>{
  c.scale(facing,1)
  const color=stage===3?'#ffbd51':'#81dbf6'
  path('M-9 -1 Q-51 16 -55 -17 Q-30 3 -16 -15Z',color,plum,3)
  egg(-7,0,21,18,color,plum,3)
  at(-18,-6,1,()=>{
   c.rotate(.38*Math.sin(t*10))
   path('M0 0 Q-12 -25 -38 -20 L-30 -10 L-39 -5 Q-14 9 0 0','#b790ed',plum,2)
  })
  for(const x of [0,18])path(`M${x} -28l-4 -16 13 16Z`,'#ffe98c',plum,2)
  egg(10,-16,23,19,color,plum,3)
  egg(19,-8,15,8,milk,plum,2)
  for(const x of [6,25]){egg(x,-18,3.5,5,plum);egg(x+1,-20,1.4,2,'white')}
  if(stage===3)sparkle(-42,-18,.62)
 })
 return true
}
function forge(){
 const options=[]
 saved.worn.forEach((id,s)=>{
  if(id==null||s===3&&suit(id))return
  options.push([slots[s]+' · '+itemName(id),()=>forgeSlot(s)])
 })
 modal('星火锻造台 · 🪙 '+saved.gold,`<p>${options.length?'选择已穿戴的装备':'请先在背包穿戴装备'}</p>
 <small>强化必定成功，每级攻击 +1，每 3 级主属性 +1。最高 +10。</small>`,
  [...options,['星铸工坊',()=>workshop()],['打开背包',()=>backpack()],['退出',closePanel]])
}
function forgeSlot(s,fromGear=false){
 const id=saved.worn[s],it=items[id]
 if(!it)return forge()
 const plus=it.plus||0,grade=it.grade||0,fee=5+plus*3
 const allowed=plus<10&&saved.gold>=fee
 modal('装备强化',`<p style="color:${gradeColors[grade]}">${it.name}</p>
 <p>${effect(id)}</p><p>${plus>=10?'已满级':`+${plus} → +${plus+1}　攻击 +1${(plus+1)%3?'':' · 主属性 +1'}<br>金币 ${saved.gold} / 费用 ${fee}`}</p>`,
 [...(allowed?[['确认强化',()=>{
   if(saved.worn[s]!==id||saved.gold<fee||(items[id].plus||0)!==plus)return
   if(it.base==null){
     const next=makeGear(id,0,1)
     if(gearLocked(id)){saved.lockedGear[next]=true;delete saved.lockedGear[id]}
    saved.worn[s]=next
    if(suit(id))saved.worn[1]=saved.worn[3]=next
   }else{
    const index=id-gearStart
    saved.gearRecords[index].plus++
    refreshGear(index)
   }
   saved.gold-=fee;save();coinSound();forgeSlot(s,fromGear)
  },true]]:[]),...(fromGear?[['返回身上装备',()=>equippedView(s)]]:[['返回',forge],['完成',closePanel]])])
}

const itemName=id=>items[id].name
const effect=id=>statNames[items[id].stat]+' +'+items[id].value+(attackBonus(id)?' · 攻击 +'+attackBonus(id):'')+relicEffect(items[id])
const suit=id=>items[id]?.positions.includes(1)&&items[id].positions.includes(3)
const fitsJob=id=>items[id].profession==null||items[id].profession===saved.job
saved.worn=slots.map((_,s)=>saved.worn?.[s]??null)
const capacity=50
saved.reserve??=[]
if(!saved.packVersion){
 const old=(saved.bag||[]).filter(id=>!saved.worn.includes(id))
 saved.bag=Array.from({length:capacity},(_,i)=>old[i]??null)
 saved.reserve.push(...old.slice(capacity))
 saved.packVersion=1
 save()
}
const used=()=>saved.bag.filter(id=>id!=null).length
function put(id){
 const index=saved.bag.indexOf(null)
 if(index===-1){saved.reserve.push(id);return false}
 saved.bag[index]=id
 return true
}
function refill(){
 while(saved.reserve.length&&saved.bag.includes(null))put(saved.reserve.shift())
}
function stat(key){return gearProfile()[key]||0}
const rank=s=>saved.worn[s]==null?0:suit(saved.worn[s])?3:Math.floor((items[saved.worn[s]].base??saved.worn[s])/3)+1
const maxHP=()=>6+stat('hp')+saved.points[1]
function requirement(s){
 if(level()<(unlock[s]||1))return 'Lv.'+unlock[s]+' 开放'
 if(s===22&&saved.worn[21]==null)return '先装备机器人'
 return ''
}
function wear(s,id,index=saved.bag.indexOf(id)){
 if(id!=null){
  if(saved.bag[index]!==id||!items[id].positions.includes(s)||!fitsJob(id)||levelLocked(id)||requirement(s))return false
  saved.bag[index]=null
 }
 const targets=suit(id)?[1,3]:[s]
 const displaced=new Set(targets)
 if(s===21&&id==null)displaced.add(22)
 for(const pos of displaced){
  const old=saved.worn[pos]
  if(old==null)continue
  if(suit(old))saved.worn[1]=saved.worn[3]=null
  saved.worn[pos]=null
  put(old)
 }
 for(const pos of targets)saved.worn[pos]=id
 refill()
 life=Math.min(life,maxHP());save()
 return true
}
saved.lockedGear??={}
const gearLocked=id=>!!saved.lockedGear[id]
function backpack(index=-1,slot=null,filter='全部'){
 collectDrop()
 const picking=slot!=null
 const categories=['全部','武器','防具','饰品','特殊','锁定']
 const include=v=>filter==='全部'||(v!=null&&(filter==='锁定'?gearLocked(v):items[v].positions.some(s=>pages[filter].includes(s))))
 if(!picking&&!include(saved.bag[index]))index=-1
 const matches=value=>value!=null&&items[value].positions.includes(slot)
 const candidates=picking?saved.bag.filter(matches):[]
 if(picking&&!matches(saved.bag[index]))index=-1
 const id=saved.bag[index],it=items[id]
 const pending=saved.reserve.length
 const actions=[]
 let detail=picking?(candidates.length?'选中一件装备，查看穿戴前后的属性变化。':`背包里没有${slots[slot]}装备。`):'点击物品查看属性与穿戴位置'
 if(it){
  detail=it.name+' · '+grades[it.grade||0]+' · '+effect(id)+(suit(id)?' · 占上下装':'')
  detail+=compareRelic(id,slot)
  if(suit(id)&&saved.worn[1]!=null&&saved.worn[3]!=null&&!suit(saved.worn[1])&&used()===capacity)detail+='<small>背包已满，换下的第二件装备将放入暂存。</small>'
  if(!fitsJob(id))detail+=' · 仅限'+jobs[it.profession][0]
  else if(levelLocked(id))detail+=` · 需要 Lv.${it.required}`
  else for(const s of picking?[slot]:suit(id)?[1]:it.positions){
   if(requirement(s)){detail+=' · '+slots[s]+requirement(s);continue}
   const replacing=saved.worn[s]!=null||suit(id)&&(saved.worn[1]!=null||saved.worn[3]!=null)
   actions.push([(replacing?'替换':'穿上')+' · '+slots[s],()=>{
    if(!wear(s,id,index))return backpack(-1,slot)
    if(picking)equippedView(s)
    else backpack(-1,null,filter)
   },true])
  }
 }
 if(it&&!picking){
  actions.push([gearLocked(id)?'解除锁定':'锁定装备',()=>{
   if(gearLocked(id))delete saved.lockedGear[id]
   else saved.lockedGear[id]=true
   save();backpack(index,null,filter)
  }])
  if(gearLocked(id))detail+='<small>🔒 已保护，无法出售、分解或重铸。</small>'
 }
 if(it&&!picking&&!gearLocked(id)){
  if(it.setId!=null)actions.push(['重铸潜能',()=>rerollRelic(index)])
  if(it.base!=null)actions.push(['分解',()=>salvageRelic(index)])
  actions.push(['出售',()=>modal('出售 '+it.name+'？','<p>此件装备换回 2 金币。</p>',[
   ['取消',()=>backpack(index)],['确认出售',()=>{
    if(saved.bag[index]===id&&!gearLocked(id)){saved.bag[index]=null;saved.gold+=2;refill();save()}
    backpack()
   }]])])
 }
 const back=()=>equippedView(slot)
 const controls=picking?
  [['返回身上装备',back],['装备店',()=>gearShop('常用',slot)]]:
  [['整理',sortBag],['快速穿戴',quickGear],['身上装备',equippedView],['装备图鉴',relicBook],['星铸工坊',()=>workshop()],['强化',forge],['返回游戏',closePanel]]
 modal(picking?`🎒 背包 · ${slots[slot]}（${candidates.length}）`:`🎒 背包 ${used()}/${capacity}　🪙 ${saved.gold}　✦ ${saved.dust}`,`
  ${pending?`<div>暂存 ${pending} 件 · 腾出空格后自动补收</div>`:''}
  ${picking?'':'<nav id="bagFilters"></nav>'}
  <div id="packGrid" class="${picking?'slotPicker':''}"></div><div id="itemDetail" aria-live="polite">${detail}</div>`,
  [...actions,...controls])
 if(!picking)for(const name of categories){
  const tab=document.createElement('button')
  tab.textContent=name;tab.setAttribute('aria-pressed',name===filter)
  tab.onclick=()=>backpack(-1,null,name)
  $('bagFilters').append(tab)
 }
 const currentScore=gearScore()
 saved.bag.forEach((value,i)=>{
  if(picking?!matches(value):!include(value))return
  const b=document.createElement('button')
  b.disabled=value==null;if(items[value]?.grade!=null)b.style.borderColor=gradeColors[items[value].grade]
  b.title=(i+1)+' · '+(b.disabled?'空格':itemName(value))
  if(!b.disabled&&fitsJob(value)&&!levelLocked(value)){
   const positions=picking?[slot]:items[value].positions
   const gain=Math.max(0,...positions.filter(s=>!requirement(s)).map(s=>gearScore(previewStats(value,s))-currentScore))
   if(gain){b.classList.add('upgrade');b.title+=` · 可提升战力 +${gain}`}
  }
  b.setAttribute('aria-label',b.title)
   b.textContent=b.disabled?i+1:picking?itemName(value):itemName(value).split(' ')[0]
   if(!b.disabled&&!picking){const score=document.createElement('small');score.textContent='战力 '+gearScoreOf(value);b.append(score)}
   if(picking){
    const gear=items[value]
    b.dataset.index=i
    b.setAttribute('aria-pressed',String(i===index))
    const status=document.createElement('small')
    status.textContent=!fitsJob(value)?'职业不符':levelLocked(value)?`需要 Lv.${gear.required}`:`${grades[gear.grade||0]} · ${statNames[gear.stat]} +${gear.value} · 战力 ${gearScoreOf(value)}`
    b.append(status)
   }
   if(items[value]?.setId!=null){
    b.style.backgroundColor=relicSets[items[value].setId].color
    b.classList.add('relicSlot')
    b.dataset.quality=grades[items[value].grade][0]
   }
  b.classList.toggle('locked',gearLocked(value))
  b.classList.toggle('chosen',i===index)
  b.onclick=()=>{
   const scroll=$('packGrid').scrollTop
   backpack(i,slot,filter)
   $('packGrid').scrollTop=scroll
  }
  $('packGrid').append(b)
 })
 if(!picking&&!$('packGrid').children.length)$('packGrid').innerHTML='<span style="grid-column:1/-1;color:white">该分类暂无装备</span>'
}
const packButton=document.createElement('button')
packButton.id='packButton';packButton.textContent='🎒 背包';packButton.onclick=()=>backpack()
document.querySelector('main').append(packButton)
addEventListener('keydown',e=>{
 if(e.code==='KeyC'&&!e.repeat&&$('shade').hidden)characterSheet();if(e.code==='KeyT'&&!e.repeat&&$('shade').hidden)journal()
})
function equippedView(focusSlot=null){
 if(!Number.isInteger(focusSlot))focusSlot=null
 const count=saved.worn.filter(id=>id!=null).length
 modal(`身上装备 · ${count}/${slots.length} 槽`,
  `<div id="paperDoll"><div id="leftSlots"></div>
   <div id="gearModel"><b>Lv.${level()} ${className()}</b>
   <canvas id="portrait" width="232" height="288"></canvas>
   <span>战力 ${gearScore()}</span><span>攻击 ${power()} · 减伤 ${stat('guard')}</span><span>生命 ${life}/${maxHP()}</span></div>
   <div id="rightSlots"></div></div>
   <div id="wornDetail" aria-live="polite"></div><div id="wornActions"></div>`,
  [['背包',()=>backpack()],['快速穿戴',()=>quickGear(true)],['装备店',()=>gearShop()],['角色属性',characterSheet],['返回游戏',closePanel,true]])
 function select(s){
  const id=saved.worn[s],item=items[id],detail=$('wornDetail')
  for(const slot of $('paperDoll').querySelectorAll('button'))slot.setAttribute('aria-pressed',String(+slot.dataset.slot===s))
  detail.textContent=item?`${slots[s]} · ${item.name} · ${grades[item.grade||0]}${item.setId!=null?' · '+relicSets[item.setId].name+'套装':''}\n${effect(id)}${suit(id)?' · 占上下装':''}`:`${slots[s]} · ${requirement(s)||'未穿戴'}`
  if(saved.reserve.length)detail.textContent+=`\n暂存 ${saved.reserve.length} 件 · 背包腾出空格后自动收取`
  const actions=$('wornActions')
  actions.replaceChildren()
  function add(label,fn){
   const btn=document.createElement('button')
   btn.textContent=label;btn.onclick=fn;actions.append(btn)
  }
  if(!requirement(s)){
   add(item?'更换装备':'选择装备',()=>backpack(-1,s))
   actions.firstChild.className='primary'
  }
  if(item){
   add('强化',()=>forgeSlot(s,true))
   add('卸下',()=>{
    wear(s,null)
    equippedView(s)
   })
  }
 }
 const order=[0,15,16,13,1,8,3,9,4,7,14,20,2,6,5,10,11,12,17,18,19,21,22]
 order.forEach((s,i)=>{
  const item=items[saved.worn[s]],btn=document.createElement('button')
  btn.dataset.slot=s
  btn.title=slots[s]+' · '+(item?.name||requirement(s)||'未穿戴')
  btn.setAttribute('aria-label',btn.title)
  const icon=document.createElement('b')
  icon.textContent=item?item.name.split(' ')[0]:requirement(s)?'🔒':'＋'
  btn.append(icon,slots[s])
  if(item){
   btn.className='worn'
   btn.style.setProperty('--rarity',gradeColors[item.grade||0])
   if(item.plus)btn.dataset.plus='+'+item.plus
  }
  btn.onclick=()=>select(s)
  $(i<12?'leftSlots':'rightSlots').append(btn)
 })
 renderPortrait()
 select(focusSlot??(saved.worn[2]!=null?2:order.find(s=>saved.worn[s]!=null)??2))
}
function gearShop(page='常用',selected=null){
 const visible=pages[page]
 modal(`装备店${selected==null?'':' · '+slots[selected]} · 🪙 ${saved.gold}`,
 `<nav id="gearTabs"></nav><p>${used()===capacity?'背包已满，请先整理背包':'购买后可在背包查看并穿上'}</p><div id="bag"></div>`,
  selected==null?[['返回身上装备',equippedView],['背包',()=>backpack()],['返回游戏',closePanel]]:
   [['返回背包',()=>backpack(-1,selected)],['返回身上装备',()=>equippedView(selected)]])
 function button(parent,label,fn,chosen=false){
  const b=document.createElement('button')
  b.textContent=label;b.onclick=fn;b.classList.toggle('chosen',chosen);$(parent).append(b)
  return b
 }
 if(selected==null)for(const p of Object.keys(pages))button('gearTabs',p,()=>gearShop(p),page===p)
 items.forEach((it,id)=>{
  if(!fitsJob(id))return
  if(!it.cost||saved.bag.includes(id)||saved.worn.includes(id))return
  const choices=it.positions.filter(s=>selected==null?visible.includes(s):s===selected)
  if(!choices.length)return
  const s=choices.find(n=>!requirement(n)&&saved.worn[n]==null)??choices[0]
  const hint=levelLocked(id)?'需要 Lv.'+it.required:requirement(s)
  const label=it.name+' · '+effect(id)+(suit(id)?' · 占上下装':'')+(hint?' · '+hint:' · 🪙 '+it.cost)
  const b=button('bag',label,()=>{
    modal('确认购买？',`<p>${it.name} · ${effect(id)}<br>花费 ${it.cost} 金币，剩余 ${saved.gold-it.cost} 金币。</p>`,[
     ['取消',()=>gearShop(page,selected)],['买入背包',()=>{
       if(saved.gold>=it.cost&&used()<capacity&&!saved.bag.includes(id)){
         saved.gold-=it.cost;put(id);save()
       }
      backpack(saved.bag.indexOf(id),selected)
     },true]])
  })
  b.disabled=!!hint||saved.gold<it.cost||used()===capacity
 })
 if(!$('bag').children.length)$('bag').textContent='暂无可购装备，可以去猎场打怪或在星铸工坊制作。'
}
function extraArt(){
 const on=s=>saved.worn[s]!=null
 if(on(3))box(-15,-19,31,9,3,suit(saved.worn[3])?'#8256ba':'#4773ae')
 if(on(4))for(const a of [-1,1])egg(a*11,-7,12,6,relicColor(4,'#47af87'),plum,2)
 if(on(5)||on(10))sparkle(23,-25,.56)
 if(on(11)||on(12))egg(1,-31,4,5,'#85efff',plum,1)
 if(on(6))text(itemName(saved.worn[6]).split(' ')[0],-28,-18,24)
 if(on(7))oval(20,-25,6,6,relicColor(7,'#fff6b3'))
 if(on(8))cape(clock)
 if(on(9))egg(-17,-38,8,6,'#f9b857',plum,2)
 if(on(13))oval(-25,-54,3,4,'#91faff')
 if(on(14))box(-17,-20,34,4,2,'#fbc23e')
 if(on(15))flower(26,-53,.42)
 if(on(16))for(const a of [-1,1])egg(7+a*14,-62,11,9,'#7dc9ff33',plum,2)
 if(on(17))egg(-10,-33,4,4,'#ffd249',plum,1)
 if(on(18))sparkle(-39,-47,.54)
 if(on(19)){line('#df324c',4,10,-38,12,-30);egg(12,-28,4,5,'#ffdf6f',plum,1)}
 if(on(20))box(-21,-21,10,10,3,'#995539')
 if(on(21))text(on(22)?'💗':'🤖',-51,-66,19)
}

function cleared(n){
 const flags=n?saved.zones[n]:saved.defeated
 return (n!==0||step===3)&&[0,1,2].every(i=>flags[i])
}
function accessible(n){return Number.isInteger(n)&&n>=0&&n<places.length}
function sealed(){return !defeated()[0]||!defeated()[1]}
function validBalance(v){
 return Array.isArray(v)&&v.length===2&&v.every(row=>Array.isArray(row)&&row.length===3&&row.every((n,i)=>Number.isInteger(n)&&n>=(i===2?1:0)&&n<=(i===2?10:100)))
}
let balance=validBalance(saved.balance)?saved.balance:[[85,40,1],[100,100,2]]
if(location.protocol.startsWith('http')){
 fetch('balance.txt',{cache:'no-store'}).then(r=>r.json()).then(data=>{
  if(validBalance(data)){saved.balance=balance=data;save()}
 }).catch(()=>{})
}
function wornArt(){
 const colors=['','#91db70','#ffd667','#75e6ff']
 if(rank(1)){
  path('M-17 -43 L0 -35 L17 -43 L19 -18 L0 -12 L-19 -18Z',relicColor(1,colors[rank(1)]),plum,2)
  path('M-9 -32 L0 -29 L9 -32 L7 -23 L0 -19 L-7 -23Z',plum)
  sparkle(0,-26,.42)
 }
 extraArt()
 if(rank(0))at(-21,-99,.85,()=>{
  if(rank(0)===1)for(const a of [-1,1])egg(a*9,-5,13,6,relicColor(0,colors[1]),plum,2,-a*.62)
  if(rank(0)===2)for(let i=0;i<3;i++)egg(-6,-6-i*5,16,5,milk,plum,2,.2+i*.3)
  if(rank(0)===3)path('M-16 0 L-20 -22 L-7 -14 L0 -30 L8 -14 L20 -22 L16 0Z',colors[3],plum,3)
  egg(0,0,6,6,'#ff678b',plum,2)
 })
 wornWeapon()
}
function wornWeapon(){
 const colors=['','#91db70','#ffd667','#75e6ff']
 if(items[saved.worn[2]]?.setId!=null)drawRelicWeapon()
 else if(rank(2))at(22,-26,1,()=>{
  c.rotate(.76)
  line(plum,7,0,11,0,-52)
  if(rank(2)===2){
   egg(0,-52,14,14,'#ffd667',plum,3);sparkle(0,-52,1)
   line('#dd5c68',4,-5,-40,-16,-28)
  }else{
   path('M-7 -14 L-10 -43 L0 -68 L10 -43 L7 -14Z',colors[rank(2)],plum,3)
   path('M0 -61 L7 -42 L0 -16Z',milk)
   line(plum,8,-14,-13,14,-13);line('#ffbf4c',4,-14,-13,14,-13)
  }
 })
}
let life=maxHP(),danger=0,grace=2,attacker=-1,flash=0,dropAge=0
function rollLoot(i){
 const key=area?'zone'+area+':'+i:'fight'+i
 if(saved.paid[key]===day())return '今日已结算'
 saved.paid[key]=day()
 const [coins,items]=balance[+(i===2)]
 const gold=Math.random()*100<coins?(i===2?25:10):0
 const id=Math.random()*100<items?rollGear(area*3+i):null
 const xp=gain(i===2?30:15)
 if(!gold&&id===null)return xp+' · 这次没有掉落'
 saved.drop={gold,id,x:enemyX(i,clock)}
 dropAge=0
 return xp+'<br>'+[gold?`🪙 ${gold}`:'',id===null?'':itemName(id)].filter(Boolean).join('　')+' · 继续后自动拾取'
}
function collectDrop(){
 if(!saved.drop)return
 const {gold,id}=saved.drop
 let total=gold,label=''
 if(id!==null){
  label=itemName(id)+(put(id)?' 已入背包':' 背包已满，已暂存')
 }
 saved.gold+=total;delete saved.drop;save();coinSound()
 say((total?'金币 +'+total+'　':'')+label)
}
function fieldEffects(){
 if(saved.drop){
  const {x,id,gold}=saved.drop,p=Math.min(1,dropAge/1.1)
  if(id!==null&&!novaMotion.matches){
   c.save();c.globalAlpha=(1-p)*.7
   const beam=c.createLinearGradient(x,360,x,540)
   beam.addColorStop(0,'transparent');beam.addColorStop(1,'#ffdc68')
   c.fillStyle=beam;c.fillRect(x-16,360,32,180)
   for(let j=-1;j<=1;j++)sparkle(x+j*19,510-110*p-20*Math.abs(j),.8)
   c.restore()
  }
  const ax=x+(px-x)*p,ay=495-Math.sin(pi*p)*112-p*py
  if(gold)text('🪙',ax-22,ay,35)
  if(id!==null)text(itemName(id).split(' ')[0],ax+22,ay,40)
 }
 if(danger>0){
  const x=enemyX(attacker,clock)
  egg(x,544,108,13,'#ff365650','#ff4455',3)
  warningRing(x,attacker===2?309:385);text('!',x,attacker===2?323:399,39,'#ffdb43')
 }
 if(flash>0)text('受击',px,381-py,23,'#ff435d')
 box(px-39,389-py,78,11,5,plum)
 box(px-37,391-py,74*life/maxHP(),7,3,'#72fa91')
}
// Player damage follows the character, independently of monster hit effects.
const playerHits=[]
function drawPlayerHits(x,feet){
 for(let i=playerHits.length-1;i>=0;i--){
  const hit=playerHits[i]
  if(hit.scene!==(voyage||area)||hit.age>=.95){playerHits.splice(i,1);continue}
  const p=hit.age/.95
  const pop=p<.12?.75+4*p:1+.23*Math.max(0,1-(p-.12)/.16)
  const rise=62*(1-(1-p)**2)
  c.save()
  c.translate(Math.max(42,Math.min(W/scale-42,x)),Math.max(34,feet-166-rise-i*38))
  c.scale(pop,pop)
  c.globalAlpha=Math.min(1,(1-p)*3)
  c.font='italic 1000 44px "Arial Black",system-ui'
  c.textAlign='center';c.textBaseline='middle';c.lineJoin='round'
  const label='−'+hit.amount
  c.lineWidth=10;c.strokeStyle='#511333';c.strokeText(label,0,2)
  c.lineWidth=5;c.strokeStyle='#fff7de';c.strokeText(label,0,0)
  c.fillStyle=grad(-18,17,'#ff8173','#ff2846','#b90038')
  c.fillText(label,0,0)
  c.restore()
 }
}
function hit(i){
 if(saved.shield){saved.shield=false;save();return '护盾挡住了攻击！'}
 const base=balance[+(i===2)][2]-stat('guard')
 const damage=Math.min(life,Math.max(1,Math.round(base*adaptiveHurt())))
 life-=damage
 if(damage>0)playerHits.unshift({scene:voyage||area,amount:damage,age:0})
 return '生命 −'+damage
}
function patrol(dt){
 if(saved.drop&&(dropAge+=dt)>=1.1)collectDrop()
 grace=Math.max(0,grace-dt);flash=Math.max(0,flash-dt)
 if(active&&![2,5].includes(saved.job)){danger=0;return}
 const next=monsters.findIndex((_,i)=>alive(i)&&!foes[i].stun&&(i!==2||(!sealed()&&(area||saved.opened)))&&Math.abs(py-enemyAltitude(i))<64&&Math.abs(px-enemyX(i,clock))<108)
 if(next!==attacker||grace||next<0){attacker=next;danger=0;return}
 danger+=dt
 if(danger<1)return
 takeFieldHit(next)} function takeFieldHit(next){danger=0;grace=1.6;flash=.55
 say(monsters[next]+' · '+hit(next))
 if(!life){
  modal('回营地恢复','<p>跳起或离开红圈可躲避攻击。已有进度和装备保留。</p>',[['恢复出发',()=>{
   life=maxHP();travel(area)
  },true]])
 }
}

const plum='#63374a',milk='#fff9df',rose='#ff8193',leaf='#439664'
let facing=1,grounded=true,scrollXGame=0,previous=0
const routes=[
 [[605,130,190],[842,237,168],[1120,125,180],[2050,135,192]],
 [[390,120,180],[635,235,205],[893,342,208],[1165,219,190],[1470,118,228],[1740,251,180],[1980,340,175]],
 [[545,135,248],[805,265,192],[1085,140,220],[1360,280,174],[1615,360,210],[1885,210,205],[2120,105,166]]
]
let platforms=routes[0]
const stars=new Set()
const chairs=[
 {x:702,color:'#3c96df',word:'blue'},
 {x:926,color:'#ffbe16',word:'yellow'},
 {x:1160,color:'#ef434c',word:'red'}
]
let target,clueState='idle',clueAudio,attempt=0,audioContext
function unlockSound(){
 const Context=window.AudioContext||window.webkitAudioContext
 if(!Context)return
 audioContext??=new Context()
 if(audioContext.state==='suspended'||audioContext.state==='interrupted')audioContext.resume().catch(()=>{})
}
for(const event of ['pointerdown','touchend','keydown'])addEventListener(event,unlockSound,{capture:true,passive:true})
function coinSound(){
 const ctx=audioContext
 if(!ctx)return
 const notes=stars.size===platforms.length?[784,988,1175,1568]:[988,1319,1568]
 const start=ctx.currentTime
 notes.forEach((hz,i)=>{
  const osc=ctx.createOscillator(),env=ctx.createGain(),when=start+i*.065
  osc.frequency.value=hz
  env.gain.setValueAtTime(0,when)
  env.gain.linearRampToValueAtTime(clueState==='playing'?.022:.105,when+.007)
  env.gain.exponentialRampToValueAtTime(.0001,when+.24)
  osc.connect(env).connect(ctx.destination);osc.start(when);osc.stop(when+.25)
 })
}
function clueStatus(state){
 clueState=state
 $('goal').textContent={idle:'点喇叭听线索',playing:'正在听线索…',ready:'找到线索里的椅子'}[state]
 $('act').hidden=true
}
function cancelClue(){
 attempt++
 if(clueAudio)clueAudio.pause()
 if(window.speechSynthesis)speechSynthesis.cancel()
}
function playClue(){
 if(step!==0||clueState==='playing')return
 cancelClue()
 const id=attempt
 clueStatus('playing')
 function finish(){
  if(id===attempt&&step===0)clueStatus('ready')
 }
 function failed(){
  if(id!==attempt||step!==0||clueState!=='playing')return
  clueStatus('idle')
  modal('声音播放失败',`<p>${lines[0]}</p><p>也可以读英文线索继续。</p>`,[
   ['重新播放',()=>{closePanel();playClue()}],['读完了',()=>{closePanel();finish()},true]])
 }
 if(typeof speaker!=='undefined'){
  const audio=clueAudio=new Audio()
  audio.onended=finish;audio.onerror=failed
  audio.src=(target.word==='red'?'find':target.word)+'.wav'
  audio.play().catch(failed)
 }else if(window.speechSynthesis){
  const u=new SpeechSynthesisUtterance(lines[0])
  u.lang='en-US';u.rate=.83;u.onend=finish;u.onerror=failed
  speechSynthesis.speak(u)
 }else failed()
}
function inspectChair(){
 if(clueState!=='ready'||!grounded||py!==0)return
 const chair=chairs.find(item=>Math.abs(px-item.x)<86)
 if(!chair)return
 near='';$('act').hidden=true
 if(chair!==target){
  clueStatus('idle');say('这里没有药箱，点喇叭再听一次颜色吧。');return
 }
 const prize=reward('chair-'+target.word,10)
 step=1;save();guide();say('拿到药箱！'+prize)
}
function resetPlayer(){
 cancelClue();near='';$('act').hidden=true
 target=chairs[Math.floor(Math.random()*chairs.length)]
 lines[0]=`The box is under the ${target.word} chair.`
 if(step===0)clueStatus('idle')
 px=[323,1100,1330,2370][step];py=0;v=0;grounded=true;facing=1;stars.clear()
 for(const [x] of platforms)if(saved.paid[coinKey(x)]===day())stars.add(x)
 scrollXGame=Math.max(0,px-W/scale*.39)
}
resetPlayer()
function paint(fill,stroke,w=3){
 if(fill){c.fillStyle=fill;c.fill()}
 if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}
}
function egg(x,y,a,b,col,edge=null,w=3,angle=0){
 c.beginPath();c.ellipse(x,y,a,b,angle,0,pi*2);paint(col,edge,w)
}
function path(d,col,edge=null,w=3){
 const p=new Path2D(d)
 if(col){c.fillStyle=col;c.fill(p)}
 if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke(p)}
}
function grad(y1,y2,...cols){
 const g=c.createLinearGradient(0,y1,0,y2)
 cols.forEach((col,i)=>g.addColorStop(i/(cols.length-1),col));return g
}
function flower(x,y,s,color=milk){
 at(x,y,s,()=>{
 for(let i=0;i<5;i++)oval(Math.sin(i*1.257)*6,Math.cos(i*1.257)*6,5,5,color)
 oval(0,0,4,4,'#ffb42f')
 })
}
function sparkle(x,y,s){
 at(x,y,s,()=>path('M0 -13 Q2 -2 10 0 Q2 2 0 13 Q-2 2 -10 0 Q-2 -2 0 -13',milk))
}
function groveTree(x,y,s,pink){
 at(x,y,s,()=>{
 path('M-84 3 Q-31 -28 -39 -177 L-120 -252 L-31 -204 L-19 -320 L47 -311 L31 -169 L126 -240 L43 -140 Q23 -35 94 3','#a4614f','#704047',6)
 path('M-48 0 Q-13 -46 -22 -186 L-74 -225 L-9 -196 L0 -245 Q12 -45 -48 0','#e99968')
 for(let i=-1;i<=1;i++)line('#7d4846',4,i*17,-34,i*17+6,-78,i*17+4,-104)
 let colors=pink?['#bf547a','#ef7197','#ff9fab','#ffd0bd']:['#228576','#46af77','#85cf65','#c7ed70']
 for(let [a,b,r] of [[-115,-225,82],[106,-233,87],[0,-235,107],[-67,-307,99],[72,-324,103],[0,-360,88]]){
 egg(a,b,r,r*.76,colors[0],pink?'#b54c71':'#328363',4)
 oval(a,b-r*.14,r*.99,r*.69,colors[1])
 for(let j=-1;j<2;j++)oval(a+j*r*.5,b-r*(j?.32:.51),r*.48,r*.39,colors[2])
 oval(a-13,b-r*.75,r*.32,r*.12,colors[3])
 for(let j=0;j<4;j++)flower(a+(rand()-.5)*r*1.5,b-r*.12-rand()*r*.5,.45+rand()*.45,pink?'#fff0d5':'#fffac5')
 }
 })
}
function cottage(x,y,s,post){
 at(x,y,s,()=>{
 const bark='#85424c'
 box(62,-249,34,100,9,bark);box(56,-259,46,19,6,'#fff5ca')
 path('M-116 -6 L-109 -163 Q0 -216 109 -163 L116 -6 Z',grad(-180,0,'#e89756','#fff4bc','#ffc57b'),bark,6)
 for(let a of [-75,75]){
 egg(a,-76,25,31,'#b6614a',bark,4);egg(a,-77,19,24,'#fff895')
 line(bark,4,a,-100,a,-53);line(bark,4,a-19,-77,a+19,-77)
 box(a-30,-50,60,10,4,bark)
 for(let j=0;j<3;j++)flower(a-17+j*17,-53,.82,j===1?'#ffcf40':'#ff7e80')
 }
 path('M-37 0 V-61 A37 37 0 0 1 37 -61 V0Z','#30938a',bark,6)
 for(let i=-2;i<=2;i++)line('#25777a',3,i*13,-73,i*13,-3)
 egg(20,-33,6,6,'#ffcf42',bark,2)
 path('M-143 -144 Q-139 -263 -36 -269 Q6 -294 45 -266 Q136 -262 145 -150 Q137 -120 107 -137 Q81 -113 49 -132 Q11 -108 -22 -129 Q-56 -108 -85 -131 Q-120 -111 -143 -144Z',grad(-272,-123,...(post?['#ffb098','#ff6978','#c43e65']:['#ffeb70','#ffad38','#ee6539'])),bark,6)
 path('M-130 -160 Q-105 -248 -41 -252 Q-106 -205 -97 -163 Q-120 -144 -130 -160','#ffdfb688')
 for(let a of [-65,-26,33,77])egg(a,-171+Math.sin(a)*23,5,9,'#ffefac',null,0,a*.12)
 path('M0 -260 Q-51 -254 -73 -282 Q-19 -304 0 -268 Q23 -310 64 -300 Q54 -259 0 -260','#89cf55','#467d4b',4)
 line('#7b4740',10,0,-263,8,-290)
 box(-59,-143,118,40,15,bark);box(-54,-139,108,31,11,'#b95f45');text(post?'POST':'HOME',0,-116,20,milk)
 box(-53,-9,106,12,5,bark)
 })
}
let heroAction
function animateHero(x,y,skill){
 if(saved.job<2)heroAction={job:saved.job,x,y,skill,start:performance.now()}
}
function drawHero(j,t,walk,air,action,preview=false){
 const mage=j===1,ink='#302440',gold='#ffd577'
 const tone=(saved.outfits[j]||0)+look[3]
 const cloth=(mage?['#5742ae','#236495','#247e84']:['#ce354c','#78366b','#20778b'])[tone%3]
 const light=mage?'#86faff':'#ffae45'
 const skin=['#ffdab8','#d99668','#945743'][look[0]],hair=['#884345','#6682bc','#b83f74'][look[1]]
 const step=walk?Math.sin(t*14):0,breath=Math.sin(t*2.5)
 const p=action?(performance.now()-action.start)/(action.skill?520:290):1
 const wind=Math.sin(Math.min(1,p*4)*Math.PI),hit=Math.sin(Math.max(0,Math.min(1,(p-.2)*1.25))*Math.PI)
 const equipped=!preview||j===saved.job
 const armor=equipped&&rank(1)?relicColor(1,['', '#91db70','#ffd667','#75e6ff'][rank(1)]):mage?'#8979ed':'#b9d4ea'
 c.save()
 for(const side of [-1,1]){
  const x=side*(10+step*14),y=-7-(air?9+side*5:Math.max(0,side*Math.cos(t*14))*Number(walk)*10)
  line(ink,13,side*8,-28,x,y)
  egg(x,y,11,7,side<0?'#51304a':'#884451',ink,2)
  line(gold,2,x-5,y-3,x+4,y-3)
 }
 c.translate(hit*7-wind*3,breath-3*Math.abs(step))
 c.rotate(.06*Number(walk)+.09*hit-.08*wind)
 const tail=walk||air?24:0
 at(-15,-56,1,()=>{
  c.rotate(-.09*Math.sin(t*5)-tail*.021)
  path('M0 0 Q-21 7 -31 42 L-17 37 L-12 43 L9 33Z',cloth,ink,3)
  line(gold,2,-25,34,-16,30,-11,35,2,30)
 })
 egg(-19+step*10,-34,9,11,armor,ink,3)
 path('M-15 -55 L15 -55 L23 -18 L0 -13 L-23 -18Z',cloth,ink,3)
 path('M-18 -50 L0 -45 L18 -50 L14 -32 L0 -26 L-14 -32Z',armor,ink,2)
 line(gold,3,-15,-29,0,-24,15,-29)
 if(mage)for(const x of [-13,0,13])sparkle(x,-21,.32)
 egg(0,-46,24,7,cloth,ink,2)
 egg(1,-44,5,5,gold,ink,2)
 at(0,-80+breath,1,()=>{
  c.rotate(step*.045)
  egg(0,0,36,33,hair,ink,3)
  egg(4,6,31,25,skin,ink,2)
  path('M-29 8 Q-37 -31 0 -31 Q35 -31 36 0 L21 -9 L18 -2 L7 -12 Q0 0 -13 1 L-10 -8Z',hair,ink,2)
  for(const x of [-8,17]){
   if(t%3.8<.13)line(ink,3,x-4,9,x+4,9)
   else{oval(x,9,5,7,ink);oval(x-1,6,2,2,milk)}
   oval(x+(x<0?-6:6),16,5,2,'#f39489')
  }
  path('M1 18 Q5 22 10 17',null,ink,2)
  if(mage||look[2]===1){
   path('M-33 -20 Q-22 -64 20 -67 L38 -56 L19 -55 L34 -18Z',cloth,ink,3)
   egg(0,-20,47,9,cloth,ink,3);sparkle(0,-25,1)
   line(gold,2,35,-56,37,-46);egg(37,-43,4,4,light,ink,1)
  }else{
   path('M-37 -1 Q-39 -45 3 -41 Q33 -40 37 -7 L5 -14Z',armor,ink,3)
   path('M-6 -35 Q-19 -61 -44 -38 L-30 -39 L-34 -29Z',cloth,ink,3)
   line(gold,4,-30,-9,5,-20,31,-13)
  }
  if(look[2]!==1)for(const d of [-1,1])at(d*23,-30,.72,()=>{
   c.rotate(d*.35+step*.15)
   if(look[2]===2)path('M-12 0 L0 -24 L12 0Z',milk,ink,3)
   else{egg(0,-11,8,18,milk,ink,3);egg(0,-12,4,12,'#ffa7aa')}
  })
  if(equipped&&rank(0))sparkle(-23,-13,1.1)
 })
 at(23-step*9+hit*12,-35-wind*14,1,()=>{
  c.rotate(-wind*.85+hit*(mage?.53:1.34)+step*.12)
  if(equipped&&rank(2)){c.translate(-22,26);wornWeapon();c.translate(22,-26)}
  else{
   c.rotate(mage?.29:.66)
   line(ink,8,0,14,0,-55);line(gold,4,0,12,0,-54)
   if(look[4]===1||mage&&!look[4]){
    egg(0,-57,13,13,gold,ink,2)
    path('M0 -75 L10 -58 L0 -44 L-10 -58Z',light,ink,2);sparkle(0,-60,.65)
   }else{
    path('M-8 -12 L-10 -54 L0 -73 L10 -54 L8 -12Z',look[4]?'#72eeff':'#daeeff',ink,3)
    line('#6c96cb',3,0,-56,0,-14);line(gold,6,-14,-12,14,-12)
   }
  }
  egg(0,0,9,9,armor,ink,3)
 })
 c.restore()
}
function heroEffects(a,p){
 const ice=a.job===1,k=Math.min(1,Math.max(0,(p-.18)*1.6)),color=ice?'#74edff':'#ff8231'
 const x=(a.x-px)*facing,y=py-a.y-55
 c.save()
 c.globalAlpha*=Math.min(1,(1-p)*4)
 if(ice){
  at(0,-5,1,()=>{
   c.scale(1,.25);c.rotate(p*3)
   egg(0,0,53,53,'#77eaff44',color,3)
   for(let i=0;i<6;i++){c.rotate(Math.PI/3);line(milk,2,-37,-20,37,-20);sparkle(0,-44,.5)}
  })
  for(let i=a.skill?-2:0;i<=(a.skill?2:0);i++){
   const u=Math.max(0,Math.min(1,k*1.4-Math.abs(i)*.18))
   at(42+(x+i*25-42)*u,-90+(y+90)*u-75*Math.sin(Math.PI*u),1,()=>{
    c.rotate(u*1.4);path('M-8 0 L0 -16 L8 0 L0 28Z',color,'#4283d3',2);line(milk,3,0,-10,0,15)
   })
  }
 }else{
  at(30+(x-30)*k,-60+(y+60)*k,a.skill?1.25:.85,()=>{
   c.rotate(-1.1+1.6*k)
   path('M-40 -72 Q82 -5 -36 67 Q31 0 -40 -72','#ff562bcb',color,4)
   path('M-29 -65 Q60 0 -27 60',null,'#fff8af',5)
  })
 }
 if(k>.65)for(let i=0;i<10;i++){
  const r=(k-.65)*152,dx=Math.cos(i*2.4),dy=Math.sin(i*2.4)
  line(i%2?milk:color,3,x+dx*r,y+dy*r,x+dx*(r+10),y+dy*(r+10))
 }
 c.restore()
}
function courier(t){
 if(saved.job<2){
  const a=heroAction?.job===saved.job?heroAction:null
  const p=a?(performance.now()-a.start)/(a.skill?520:290):1
  at(px,545-py,1,()=>{
   c.scale(facing,1)
   c.save()
   c.rotate(-.29*flash)
   const land=Math.max(0,1-(t-landTime)*5)*.13
   c.scale(1+land,1-land)
   drawHero(saved.job,t,moving&&grounded,!grounded,p<1?a:null)
   c.restore()
   if(p<1)heroEffects(a,p)
  })
  return
 }
 const skin=['#ffdab8','#d99668','#945743'][look[0]],hair=['#884345','#6682bc','#b83f74'][look[1]]
 let run=moving&&grounded?Math.sin(15*t):0
 at(px,545-py-Math.abs(run)*4,1.05,()=>{
 c.scale(facing,1);pose(t)
 for(let a of [-1,1])egg(a*11,-9+a*run*6,11,8,'#a85145',plum,3,a*run*.3)
 egg(-21,-31,12,15,'#ba6442',plum)
 path('M-15 -46 Q-25 -31 -20 -16 Q2 -9 21 -16 L16 -45Z',['#31acaa','#9858cb','#ffab39'][look[3]],plum)
 line('#ffdb64',5,-14,-40,13,-19)
 if(look[4]&&!rank(2))at(22,-27,1,()=>{
  c.rotate(.65+run*.1);line(plum,6,0,14,0,-44)
  if(look[4]===1){egg(0,-48,13,13,'#ffab25',plum,3);sparkle(0,-48,.9)}
  else{path('M-7 -13 L-6 -48 L0 -61 L7 -48 L7 -13Z','#70edff',plum,3);line('#ffc642',6,-12,-13,12,-13)}
 })
 for(let a of [-1,1])egg(a*20,-27-run*a*4,6,8,skin,plum,2)
 path('M-10 -41 Q-40 -53 -51 -31 L-36 -31 L-38 -23 Q-23 -21 -10 -41','#ff6068',plum)
 box(-21,-46,43,10,5,'#eb455a')
 c.translate(0,Math.sin(t*3)*1.7)
 if(!look[2])for(let a of [-1,1]){
 let angle=a*.32+.1*Math.sin(t*4)
 egg(a*22,-104,12,29,milk,plum,3,angle)
 egg(a*22,-105,6,20,'#ffaba9',null,0,angle)
 }
 egg(0,-73,43,37,grad(-106,-39,'#fffff2','#ffedc7','#edbb99'),plum,3.5)
 egg(4,-69,35,28,'#87454a',plum,2)
 egg(6,-63,31,22,skin)
 path('M-27 -62 Q-33 -94 3 -93 Q32 -95 36 -67 Q22 -68 17 -78 Q11 -68 3 -69 L4 -78 Q-10 -65 -27 -62',hair)
 egg(-8,-84,11,3,'#bd6e5f',null,0,-.22)
 for(let a of [-1,1]){
 let x=7+a*14
 if(t%4<.14)line(plum,3,x-4,-62,x+4,-62)
 else{oval(x,-62,4.5,6.8,plum);oval(x-1,-65,1.9,2,'white')}
 oval(7+a*22,-56,5.6,3,'#ff9895')
 }
 path('M3 -55 Q7 -50 11 -55',null,plum,2)
 flower(-29,-94,1.13,'#ff6981')
 if(look[2]===1){
  path('M-41 -94 Q-26 -135 23 -146 L37 -132 L17 -132 L39 -94Z','#704bbc',plum,3)
  egg(0,-94,52,9,'#9568d1',plum);sparkle(0,-113,.8)
 }else if(look[2]===2)for(const a of [-1,1])at(24*a,-98,1,()=>{
  path('M-14 0 L0 -25 L14 0',milk,plum,3);path('M-8 0 L0 -16 L8 0','#ff8a9b')
 })
 wornArt()
 })
}
function friend(t){if(drawDragon(t))return
 at(px-facing*72,478-py+6*Math.sin(4*t),1,()=>{
 for(let a of [-1,1])egg(a*17,3+5*Math.sin(12*t),12,6,milk,'#896063',2,a*.3)
 egg(0,0,20,18,'#ffb5b6',plum,2.5);oval(0,5,15,11,'#ffecd1')
 for(let a of [-1,1]){
 oval(a*7,1,2.5,3.5,plum);egg(a*6,-19,9,4,'#8dce54','#487950',2,-a*.55)
 }
 oval(0,5,2,1.6,plum)
 })
}
function turf(x,y,w,h){
 at(x,y,1,()=>{
 box(0,0,w,h,28,'#884856');box(5,6,w-10,h-13,24,grad(5,h,'#a95148','#ce7959','#8c4855'))
 for(let i=0;i<w/32;i++){
 let a=16+rand()*(w-32),b=36+rand()*Math.max(1,h-53)
 egg(a,b,6+rand()*7,5,'#e49466','#a85a4e',2)
 }
 box(-3,-7,w+6,35,17,'#38764c')
 for(let i=16;i<w;i+=28)oval(i,21,17,13+rand()*12,'#38764c')
 for(let i=16;i<w;i+=28)oval(i,17,16,10+rand()*9,'#7ac341')
 box(-2,-6,w+4,26,13,'#95d849');box(2,-6,w-4,11,6,'#ddf76e')
 for(let i=15;i<w-12;i+=23)line('#bcf258',3,i,11,i+3,7)
 })
}
function sky(t){
 let width=W/scale
 box(0,0,width,760,0,grad(0,530,'#67ccec','#baf6ff','#fff3c8'))
 seed=86
 for(let i=0;i<12;i++){
 let x=i*238-scrollXGame*.13+Math.sin(t*.1+i)*9,y=60+rand()*154
 for(let a=-2;a<=2;a++)oval(x+a*36,y,43,47-Math.abs(a)*13,'#fffef0')
 }
 for(let n=0;n<2;n++)for(let i=0;i<22;i++){
 let x=i*152-scrollXGame*(.22+n*.16),r=rand()*150+206-n*94
 oval(x,530,158,r,n?'#7bcec2':'#9fdadf')
 oval(x-33,540,109,r,n?'#95e1c1':'#b0e9e3')
 }
 for(let i=0;i<22;i++){
 let x=i*145-scrollXGame*.54
 for(let j=0;j<4;j++)oval(x+j*42,526,64,65+rand()*70,j%2?'#63c586':'#5ec098')
 }
 box(0,557,width,220,0,grad(557,760,'#78fff6','#40cde7','#5583ca'))
 for(let i=0;i<84;i++){let x=rand()*width,y=570+rand()*180;line('#ffffff9a',3,x,y,x+18+10*Math.sin(t*3+i),y)}
}
let enemyNear=-1
const spriteNames=["fly_b","slime_spike_walk_b","slime_normal_walk_b","grass_purple","snail_walk_a","bee_b","gem_blue","gem_yellow","gem_red","slime_fire_walk_a","mushroom_red","character_yellow_idle","snail_walk_b","bee_a","grass","slime_spike_walk_a","character_purple_idle","slime_fire_walk_b","slime_normal_walk_a","character_pink_idle","fly_a","ms_slime","ms_bubbling","ms_mushroom","ms_jellyfish","ms_stump","ms_ghoststump","ms_skyguardian","ms_npc1","ms_npc2","ms_npc3","ms_adele","ms_demonslayer","ms_hero","ms_kain","ms_angelic","ms_aran","ms_bishop","ms_hayato","ms_kanna","ms_luminous","ms_mercedes","ms_phantom","ms_xenon"]
// Kenney New Platformer Pack 1.1 (CC0). Embedded for offline play.
const art={}
for(const name of spriteNames){
 const image=art[name]=new Image()
 image.src='assets/'+name+'.png'
}
function sprite(name,x,y,w,h=w){
 const img=art[name]
 if(!img?.naturalWidth)return false
 c.drawImage(img,x-w/2,y-h,w,h)
 return true
}
// Draw a sprite preserving its aspect ratio, scaled to the given height.
function spriteFit(name,x,y,h){
 const img=art[name]
 if(!img?.naturalWidth)return false
 const w=img.naturalWidth*h/img.naturalHeight
 c.drawImage(img,x-w/2,y-h,w,h)
 return true
}

// Routes are [center,height,width]; ramps use two endpoints above the ground.
routes[0].push([1100,340,176],[2290,253,185])
routes[1].push([2320,216,160])
routes[2].push([1850,341,156])
const slopes=[
 [[345,0,510,130],[926,237,1012,340]],
 [[2067.5,340,2240,216]],
 [[1720,360,1772,341],[2203,105,2380,0]]
]
const slopeAt=([a,h,b,k],x)=>x<a||x>b?null:h+(k-h)*(x-a)/(b-a)
let skipHeight=null
function dropThrough(){
 skipHeight=py;grounded=false;v=-130
}
function moveVertical(dt,fromX){
 const last=py
 v-=1820*dt
 let next=py+v*dt, floor=0;const liftH=fields[area].lift[2];if(v<=0&&last>=liftH&&skipHeight!==liftH&&Math.abs(px-liftX)<=74)floor=liftH
 if(skipHeight!=null&&last<skipHeight-18)skipHeight=null
 if(v<=0){
  for(const [x,y,w] of platforms){
   if(Math.abs(px-x)<=w/2+.01&&last>=y-.001&&skipHeight!==y)floor=Math.max(floor,y)
  }
  for(const ramp of slopes[area]){
   const y=slopeAt(ramp,px)
   if(y==null||skipHeight!=null)continue
   const prev=slopeAt(ramp,Math.max(ramp[0],Math.min(ramp[2],fromX)))
   if(grounded&&Math.abs(last-prev)<.1){
    floor=Math.max(floor,y);next=y
   }else if(last>=prev-.001&&next<=y)floor=Math.max(floor,y)
  }
  // Follow a descending ramp through the join with a horizontal ledge.
  if(grounded&&skipHeight==null)for(const ramp of slopes[area]){
   const prev=slopeAt(ramp,fromX)
   if(prev==null||Math.abs(prev-last)>.1)continue
   const end=px<ramp[0]?ramp[1]:px>ramp[2]?ramp[3]:null
   if(end!=null&&(end===0||platforms.some(([x,y,w])=>y===end&&Math.abs(px-x)<=w/2))){
    next=end;floor=end
   }
  }
 }
 grounded=next<=floor
 py=grounded?floor:next
 if(grounded){v=0;skipHeight=null}
}
function drawSlopes(){
 for(const [a,h,b,k] of slopes[area]){
  const y=550-h,z=550-k
  path(`M${a} ${y}L${b} ${z}v25L${a} ${y+25}Z`,['#845236','#974e39','#483270'][area],plum,3)
  for(let x=a+10;x<b;x+=18){
   const top=y+(z-y)*(x-a)/(b-a)
   line('#ffffff55',3,x,top+5,x,top+18)
  }
  line(['#7ccc50','#ffc64a','#75e8ff'][area],12,a,y,b,z)
  line('#fff8cb',3,a,y-5,b,z-5)
  sprite(['mushroom_red','grass','grass_purple'][area],a+6,y,39)
 }
}

// Defeated flags are permanent for progression. Respawns are a separate clock.
saved.respawns??={}

let scouts=[]
function resetScouts(){
 skipHeight=null
 scouts=fields[area].spawns.map(({x},i)=>({x,dir:i?-1:1,chasing:false}));resetField()
}
const alive=i=>!defeated()[i]||(i<2&&!(saved.respawns[area+':'+i]>0))
function rerollEnemy(i){
 const key=area+':'+i
 const history=saved.enemyHistory??={}
 const recent=history[key]??questions[i].map((_,r)=>[area,i,r].join(':'))
 const pool=quizzes.flatMap((group,m)=>group.flatMap((rows,f)=>
  rows.map((_,r)=>[m,f,r]))).filter(id=>!recent.includes(id.join(':')))
 const deck=questions[i].map(()=>pool.splice(Math.floor(Math.random()*pool.length),1)[0])
 saved.enemyDecks??={}
 saved.enemyDecks[key]=deck
 history[key]=recent.concat(deck.map(id=>id.join(':'))).slice(-10)
}
function retireEnemy(i){rememberFoe(i)
 if(i<2)saved.respawns[area+':'+i]=Date.now()+45000
}
const enemyX=(i,t)=>i===2?2160+Math.sin((active&&saved.job===1?freezeTime:t)*1.6+i)*10:scouts[i].x
function tickEnemies(dt){
 for(const [i,m] of scouts.entries()){
  const home=fields[area].spawns[i].x, key=area+':'+i
  if(!alive(i)){
   if(Date.now()>=saved.respawns[key]&&Math.abs(px-home)>145){
    delete saved.respawns[key];rerollEnemy(i);resetFoe(i);m.x=home;m.chasing=false;save()
   }
   continue
  }
  if(active&&saved.job===1||foes[i].stun>0)continue
  const delta=px-m.x,dist=Math.abs(delta)
  const limit=fields[area].spawns[i].radius
  if(foes[i].recoil>0){
   const step=Math.min(dt,foes[i].recoil)
   foes[i].recoil-=step
   m.x=Math.max(home-limit,Math.min(home+limit,m.x+m.dir*step*135))
   continue
  }
  m.chasing=Math.abs(py-enemyAltitude(i))<96&&dist<(m.chasing?255:175)&&Math.abs(px-home)<limit+95&&!(active&&saved.job===3)
  if(m.chasing){
   if(dist<48)continue
   m.dir=Math.sign(delta)
  }else if(Math.abs(m.x-home)>=limit-1)m.dir=m.x>home?-1:1
  m.x=Math.max(home-limit,Math.min(home+limit,m.x+m.dir*dt*(m.chasing?122:39)))
 }
}
function drawScout(i,x,t){
 const m=scouts[i]
 const name=[['snail_walk','slime_normal_walk'],['slime_fire_walk','bee'],['slime_spike_walk','fly']][area][i]
 const phase=active&&saved.job===1?freezeTime:t
 const frame=name+(Math.floor(phase*(m.chasing?9:5))%2?'_a':'_b')
 if(!art[frame]?.naturalWidth)return false
 at(x,547,1,()=>{
  c.scale(-m.dir,1)
  paintScout(frame,i,phase,m.chasing)
 })
 box(x-51,417,102,24,10,m.chasing?'#ba3546':'#342745dc')
 text((m.chasing?'! ':'')+monsters[i],x,435,16,milk)
 return true
}

const guideX=235
const missions=[
 ['桃桃','红色邮晶','red','帮我给三封信盖上红色邮戳吧！'],
 ['小麦','金色风晶','yellow','风车停了，我需要三颗金色风晶。'],
 ['露娜','蓝色月晶','blue','把三颗蓝色月晶带回来，点亮山谷吧。']
]
saved.errands??=[null,null,null]
const crystalStops=[[605,842,1120],[390,893,1470],[545,1360,1885]]
const taskStatus=n=>{
 const q=saved.errands[n]
 return !q?'未接取':q.done?'已交付':q.found.length===3?'待交付':q.found.length+' / 3'
}
function needsCrystal(x){
 const q=saved.errands[area]
 return q&&!q.done&&crystalStops[area].includes(x)&&!q.found.includes(x)
}
function drawCrystal(x,y,t){
 if(!needsCrystal(x))return
 const top=518-y+Math.sin(t*4)*5
 sprite('gem_'+missions[area][2],x+42,top,46)
 sparkle(x+55,top-36,.53)
}
function collectCrystal(x,y){
 if(!needsCrystal(x)||!grounded||Math.abs(py-y)>.1||Math.abs(px-x-42)>42)return
 saved.errands[area].found.push(x);save();coinSound()
 say(missions[area][1]+' · '+taskStatus(area)+(saved.errands[area].found.length===3?'，回传送站旁交付':''))
}
function drawGuide(t){
 const x=guideX,q=saved.errands[area]
 shadow(x,546,33);if(!q?.done)questBadge(x,370,t)
 sprite('character_'+['pink','yellow','purple'][area]+'_idle',x,549,85,110+Math.sin(t*3)*2)
 box(x-57,396,114,29,13,'#283855ed')
 text(missions[area][0]+' · '+(q?.done?'向导':'委托'),x,417,17,milk)
 text(!q?'❗':q.done?'✦':q.found.length===3?'✅':'◆ '+q.found.length+'/3',x,385+Math.sin(t*3)*4,24,'#ffde55')
}
function mapMarks(pos){const f=fields[area];for(const [x,lo,hi] of f.climbs)line("#ffc465",2,pos(x),75-lo*.051,pos(x),75-hi*.051);if(!saved.skyCaches[area])oval(pos(f.cache[0]),70-f.cache[1]*.051,4,4,"#ff9ad3");line("#aff",3,pos(liftX-74),75-f.lift[2]*.051,pos(liftX+74),75-f.lift[2]*.051)
 for(const [a,h,b,k] of slopes[area])line('#ffe297',2,pos(a),75-h*.051,pos(b),75-k*.051)
 for(const [x,y] of platforms)if(needsCrystal(x))oval(pos(x+42),70-y*.051,4,4,'#ffdd64')
 for(const x of area?[100,2540]:[68])oval(pos(x),70,4,5,'#be91ff')
 oval(pos(guideX),70,4,4,'#7ef994');if(lettersReady(area)){const [x,y]=letters[area];oval(pos(x),70-y*.051,4,4,'#ff9952')}
}
function talk(){if(saved.errands[area]?.done)return courierQuest()
 const [who,item,word,intro]=missions[area],q=saved.errands[area]
 let body=intro,actions=[]
 if(!q){
  actions.push(['接取委托',()=>{saved.errands[area]={found:[],done:false};save();talk()},true])
 }else if(q.done)body='谢谢你！想去其他地方吗？左边的传送站可以带你过去。'
 else if(q.found.length===3){
  body='最后帮我核对一下颜色吧！<br>'+item+' 的颜色用英语怎么说？'
  actions=['blue','red','yellow'].map(color=>[color,()=>{
   if(color!==word){if(!firstMiss($('panel').querySelector('p')))$('reply').textContent='正确答案：'+word;return}
   if(q.done)return
   q.done=true;saved.gold+=15;saved.gems++;save();coinSound()
   modal(who+' · 委托完成',`<p>Thank you! ${word} 是${item.slice(0,2)}。</p><p>金币 +15　水晶 +1</p>`,[['继续冒险',closePanel,true]])
  }])
 }else body=`收集${item} ${q.found.length}/3。跳上小地图黄点标记的平台，走到晶石旁，再回来找我。`
 modal(who+' · '+item,`<p>${body}</p><p id="reply"></p><small>收集 3 颗 · 奖励 15 金币和 1 水晶</small>`,[...actions,['任务日志',journal],['离开',closePanel]])
}
function journal(){
 modal('任务日志',`<p>主线 · ${places[area]}：${$('goal').textContent}</p>`+
 missions.map(([who,item],n)=>`<p>${places[n]} · ${who}<br>${item}　${taskStatus(n)}<small>${routeHint(n)}</small></p>`).join('')+
 '<small>向导在左侧传送站旁（绿点）。接取后寻找平台上的晶石。<br>↑ ↓ 或摇杆上下攀爬，空格跳离 · 粉点是天空星匣。↓ + 空格穿过平台 · 巡逻怪 45 秒后在安全距离外刷新，每日只结算一次。</small>',
 [['追踪 / 隐藏委托',toggleTracking],['查看路线',gateMenu],['返回',closePanel,true]])
}
function gateMenu(){
 const actions=[]
 for(const [n,name] of places.entries()){
  if(!accessible(n))continue
  actions.push([name+' · 向导',()=>{travel(n);px=310;py=0;scrollXGame=0;facing=-1},n!==area])
  if(accessible(n))actions.push([name+' · 终点',()=>{travel(n);px=2410;py=0;scrollXGame=Math.max(0,Math.min(2750-W/scale,px-W/scale*.42))}])
 }
 modal('星光传送站',`<p>当前位置 · ${places[area]}</p>`+
 places.map((name,i)=>`<small>${name} · ${'起点、终点已开放'}</small>`).join(''),
 [...actions,['取消',closePanel]])
}

function sortBag(){
 refill()
 saved.bag.sort((a,b)=>{
  if(a==null||b==null)return Number(a==null)-Number(b==null)
  return items[a].positions[0]-items[b].positions[0]||items[b].value-items[a].value||a-b
 })
 save();backpack()
}
function quickGear(fromGear=false){
 const back=fromGear===true?()=>equippedView():()=>backpack()
 const empty=new Set(saved.worn.map((id,i)=>id==null?i:-1))
 const plan=[]
 saved.bag.map((id,index)=>({id,index})).filter(({id})=>id!=null&&fitsJob(id)&&!levelLocked(id))
 .sort((a,b)=>items[b.id].value-items[a.id].value).forEach(({id,index})=>{
  const s=items[id].positions.find(p=>empty.has(p)&&!requirement(p))
  if(s==null||suit(id)&&(s!==1||!empty.has(3)||requirement(3)))return
  empty.delete(s);if(suit(id))empty.delete(3)
  plan.push({s,id,index})
 })
 const body=plan.map(({s,id})=>`${slots[s]} · ${itemName(id)}　${effect(id)}`).join('<br>')
 modal('快速穿戴',`<p>${body||'当前没有能填入空位的装备。'}</p><small>仅填充已开放的空位，保留已穿装备。</small>`,[
 ...(plan.length?[['确认穿戴',()=>{for(const p of plan)wear(p.s,p.id,p.index);back()},true]]:[]),
 [fromGear===true?'返回身上装备':'返回背包',back]])
}

function monster(i,t){
 const boss=i===2
 const x=enemyX(i,t),bounce=Math.abs(Math.sin(t*3+i))
 shadow(x,545,boss?53:32);if(!boss){c.save();c.translate(0,-enemyAltitude(i));const shown=drawScout(i,x,t);c.restore();if(shown)return}
 at(x,542-10*bounce,boss?1.65:1,()=>{
  const color=[['#7962cd','#55af73','#ad437c'],['#ef9643','#ffce51','#dd6346'],['#8270da','#b855ba','#308ad9']][area][i]
  if(area)for(const a of [-1,1])at(a*26,-35+4*Math.sin(t*7),1,()=>{
   c.scale(a,1)
   path(area===1?'M0 0Q23 -37 44 -29 Q37 6 0 10Z':'M0 0L37 -33L28 6L15 0L0 16Z',area===1?milk:'#8775ce',plum,3)
  })
  for(const a of [-1,1]){
   egg(a*19,-6,14,8,plum)
   egg(a*31,-39,11,19,color,plum,3,a*.65)
  }
  egg(0,-33,34,31,color,plum,4)
  if(boss){
   path('M-23 -56 L-28 -81 L-10 -70 L0 -91 L11 -70 L28 -81 L22 -56Z','#ffce48',plum,3)
   egg(0,-67,5,8,rose,plum,2)
  }else for(const a of [-1,1])egg(a*9,-65,13,6,'#aad954',plum,2,-a*.6)
  for(const a of [-1,1]){
   egg(a*13,-34,8,10,milk)
   oval(a*11,-33,4,6,plum)
   line(plum,4,a*5,-40,a*21,-46)
  }
  path('M-8 -19 Q0 -25 8 -19',null,plum,3)
  box(-34,-113,68,18,7,plum);text(boss?'BOSS':monsters[i],0,-99,14,milk)
  
 })
}
let lastGround=true,landTime=-5
function pose(t){
 const squish=Math.max(0,1-(t-landTime)*5)*.16
 const attack=Math.sin(Math.min(1,swing/.38)*Math.PI)
 c.translate(13*attack-10*flash,0)
 c.rotate(.17*attack-.29*flash+(moving?.065:0))
 c.scale(1+squish,1-squish+(grounded?0:.065))
}
function motion(t){
 if(!lastGround&&grounded)landTime=t
 lastGround=grounded
 const a=(t-landTime)*2.6
 if(a>=0&&a<1)for(let d of [-1,1])for(let i=0;i<5;i++){
  egg(px+d*(14+a*(38+i*10)),544-py-4*a*(1-a)*(10+i*5),10*(1-a),6*(1-a),'#fff5cebb')
 }
 if(moving&&grounded)for(let i=0;i<5;i++){
  const f=(t*2+i/5)%1
  egg(px-facing*(18+f*59),539-py-13*Math.sin(f*3),6*(1-f),3*(1-f),'#fffbe899')
 }
 for(const fx of casts){
  const u=fx.age/fx.duration
  if(fx.target<0||u<.48||u>.8)continue
  const r=(u-.48)*160
  at(fx.end,481,1,()=>{
   for(let j=0;j<9;j++){
    c.rotate(2*Math.PI/9)
    path(`M${r} 0 l22 -4 17 4 -17 4Z`,j%2?'#fff6a2':'white')
   }
   sparkle(0,0,1.7)
  })
 }
}
function warningRing(x,y){
 c.save(); c.beginPath();c.arc(x,y,23,-Math.PI/2,Math.PI*(2*danger-.5))
 c.lineWidth=5;c.strokeStyle='#ff4759';c.stroke();c.restore()
}
function weather(t,width){
 c.save();c.translate(scrollXGame,0)
 if(area===2){
  for(let j=0;j<3;j++){
   const g=grad(30,300,'#75ffe200','#73ffe644','#b994ff00')
   c.beginPath();c.moveTo(-10,0)
   for(let x=0;x<=width+20;x+=15)c.lineTo(x,195+j*32+48*Math.sin(x*.007+t*.55+j))
   c.lineTo(width+20,0);c.fillStyle=g;c.fill()
  }
 }else{
  for(let i=0;i<5;i++){
   let x=i*410-scrollXGame*.26+60*Math.sin(t*.18+i)
   path(`M${x} 0 h90 l-85 480 h-237Z`,grad(0,480,'#fff8bd44','#fffbe000'))
  }
 }
 for(let i=0;i<4;i++){
  const x=((i*507+t*22-scrollXGame*.45)%(width+250)+width+250)%(width+250)-110
  at(x,120+i*44+14*Math.sin(t+i),.65+i*.09,()=>{
   if(area===1){
    line('#694974',2,-15,15,-8,41);line('#694974',2,15,15,8,41)
    box(-10,38,20,14,4,'#b46843')
    egg(0,0,26,31,i%2?'#ff7070':'#699de9',plum,2)
    egg(0,0,11,30,'#fff1cb')
   }else if(!area){
    for(let d of [-1,1])at(d*10,-8,1,()=>{
     c.rotate(d*Math.sin(t*8+i)*.55);egg(0,0,10,4,milk)
    })
    box(-13,-6,26,18,3,milk);path('M-12 -5L0 4L12 -5',null,rose,2);egg(0,4,3,3,rose)
   }else{
    c.rotate(-.5);path('M0 0L-135 -4L-135 4Z','#c7ffff77');sparkle(0,0,1.2)
   }
  })
 }
 c.restore()
}
function foreground(t,width){
 const colors=[['#276d5c','#459457','#ffbbce'],['#478977','#75ae67','#ffe690'],['#352e65','#49458a','#8efffa']][area]
 for(let i=0;i<21;i++){
  const x=((i*131-scrollXGame*1.23)%(width+150)+width+150)%(width+150)-75
  at(x,775+22*Math.sin(i),1,()=>{
   c.rotate(.08*Math.sin(t+i))
   for(let d of [-1,1])egg(18*d,-30,20,58,colors[d>0?1:0],null,0,d*.55)
   if(i%3===0)flower(0,-76,.95,colors[2])
  })
 }
}

const scoutSkins=new Map(),exits=[]
function paintScout(frame,i,t,chasing){
 const type=area*2+i
 if(!scoutSkins.has(frame)){
  const img=art[frame],tile=document.createElement('canvas')
  tile.width=img.naturalWidth;tile.height=img.naturalHeight
  const brush=tile.getContext('2d')
  brush.filter=`hue-rotate(${[324,42,18,310,64,150][type]}deg) saturate(125%)`
  brush.drawImage(img,0,0)
  scoutSkins.set(frame,tile)
 }
 const bob=Math.sin(t*(chasing?12:5))
 const lift=area&&i?-28+Math.sin(t*6)*7:0
 c.translate(0,lift)
 const wind=foes[i]?.wind||0
 const squash=wind?.12:.035*bob
 c.scale(1+squash,1-squash)
 c.drawImage(scoutSkins.get(frame),-46.5,-93,93,93)
 at(type===0?11:0,type===0?-61:-48,.85,()=>{
  if(!area){
   line('#31623e',3,0,0,bob*3,-13)
   egg(-7+bob*3,-14,9,4,'#aaf36b','#31623e',2,.5)
   egg(7+bob*3,-17,9,5,'#62df95','#31623e',2,-.6)
  }else if(area===1){
   path('M-14 0L-18 -16L-7 -9L0 -21L7 -9L18 -16L14 0Z','#ffd356','#883b49',2)
   oval(0,-7,3,4,'#ed4771')
  }else{
   path('M0 -29L10 -15L0 -3L-10 -15Z','#9ffff9','#514586',2)
   path('M0 -26L0 -7L-7 -15Z','#fff')
  }
 })
}
function questBadge(x,y,t){
 at(x,y+4*Math.sin(t*3),1,()=>{
  egg(0,0,13,15,'#ffdb53','#72394a',2)
  text('!',0,8,22,'#753244')
 })
}
function rememberFoe(i){
 exits.push({area,x:enemyX(i,clock),y:495-enemyAltitude(i),age:0,boss:i===2})
}
function fadeFoes(dt){
 for(let j=exits.length-1;j>=0;j--){
  const e=exits[j]
  if(e.area!==area||(e.age+=dt)>.72)exits.splice(j,1)
 }
}
function drawExits(){
 for(const e of exits){
  if(e.area!==area)continue
  const p=e.age/.72
  at(e.x,e.y-65*p,e.boss?1.6:1,()=>{
   c.globalAlpha=1-p
   for(let j=0;j<10;j++){
    c.rotate(Math.PI/5)
    const r=18+65*p
    oval(r,0,8-6*p,8-6*p,j%2?'#ffdc72':'#fff')
   }
   sparkle(0,0,1+p)
  })
 }
}
function cape(t){
 const tail=-49+5*Math.sin(8*t),y=-13+4*Math.cos(8*t)
 path(`M-18 -43 Q-32 -25 ${tail} ${y} L-34 ${y-1} L-29 ${y+5} Q-17 -16 -18 -43Z`,relicColor(8,'#7248ae'),plum,2)
 line('#ffdb80',2,tail+6,y-3,-31,y-5)
}
function drift(t,w){
 c.save()
 for(let j=0;j<32;j++){
  const depth=.4+(j%4)*.28,span=w+50
  const x=((j*193-scrollXGame*depth+t*(area===1?51:12)*depth)%span+span)%span-25
  const y=((j*89+t*(area===2?-14:22)*depth)%700+700)%700-40+13*Math.sin(t+j)
  c.globalAlpha=.4+.23*Math.cos(t*2+j)
  at(x,y,depth,()=>{
   c.rotate(t+j)
   if(!area)egg(0,0,5,2.5,'#ffabc5','#fff1db',1)
   else if(area===1)path('M-16 4 Q0 -6 16 1 Q0 -3 -16 4Z','#fffbe2')
   else sparkle(0,0,.42)
  })
 }
 c.restore()
}
function reactMonster(i,t){
 const wind=foes[i]?.wind
 if(wind>0)at(enemyX(i,t),490-enemyAltitude(i),1,()=>{
  c.rotate(t*5)
  for(let j=0;j<8;j++){
   c.rotate(Math.PI/4)
   const r=38+wind*56
   line('#ff8046',5,r,0,r+12,0)
  }
 })
 const hit=numbers.find(n=>n.target===i&&n.age<.16)
 if(!hit)return monster(i,t)
 c.save()
 c.translate(Math.sin(hit.age*75)*(1-hit.age/.16)*7,0)
 monster(i,t)
 c.restore()
}
function burst(n){
 const k=n.age/.34
 if(k>=1)return
 at(n.x,n.y+92,n.crit?1.5:1,()=>{
  c.globalAlpha=1-k
  c.strokeStyle=n.crit?'#ffbf41':'#a8ffff'
  c.lineWidth=4*(1-k)
  c.beginPath();c.arc(0,0,10+46*k,0,2*Math.PI);c.stroke()
  for(let j=0;j<12;j++){
   c.rotate(Math.PI/6)
   const r=12+k*(j%2?78:54)
   line(j%2?'#fffce1':c.strokeStyle,3,r,0,r+14*(1-k),0)
  }
 })
}

function draw(t){
 const width=W/scale
 if(area)landscape(t)
 else{
 sky(t);c.save();c.translate(-scrollXGame,viewY);seed=18
 for(let [x,k,p] of [[-12,1.38,1],[490,.82,0],[989,.97,1],[1350,.61,0],[1920,.93,1],[2260,.9,0],[2630,1.3,1]])groveTree(x,538,k,p)
 for(let x of [198,2330])cottage(x,544,1.13,x===198)
 for(let x=10;x<2800;x+=21){
 if(x>1410&&x<1830)continue
 egg(x,536,17,9,'#529848',null,0,-.64)
 egg(x+10,535,15,9,'#88bd44',null,0,.77)
 if(rand()<.54)flower(x,525-rand()*12,.55+rand()*.56,rand()<.5?'#ffc35c':milk)
 }
 turf(-200,550,1630,410);turf(1810,550,1280,410)
 }
 weather(t,width);if(area)ledge(-200,550,3300,410);drawSlopes();drawGuide(t);drawClimbs(t);drawRecipient(t)
 for(let [x,y,w] of platforms){
 ledge(x-w/2,550-y,w,63)
 drawCrystal(x,y,t);if(!stars.has(x)){
 at(x,501-y+Math.sin(t*3+x)*6,1,()=>{
 egg(0,0,15,19,'#ffcd42','#b97533',3);sparkle(0,0,.96)
 })
 }
 }
 if(!area){
 portal(68,1,t)
 for(let i=0;i<12;i++){
 if(step<2||t-build<i*.08)continue
 let x=1424+i*33,y=544-Math.max(0,1-(t-build-i*.08)*6)*110
  riverPiece(x,y,i)
 }
 for(let x of [1410,1830]){
 box(x-10,476,20,74,5,'#884339');box(x-7,481,8,60,3,'#cb8048');oval(x,476,13,6,'#ffcd7e')
 }
 for(const seat of chairs)chair(seat.x,544,seat.color)
 at(2000,544,1,()=>{
  shadow(0,0,48)
  box(-42,-47,84,47,9,plum);box(-37,-42,74,37,6,'#c36040')
  box(-43,saved.opened?-85:-63,86,26,10,plum)
  box(-39,saved.opened?-81:-59,78,18,7,'#ffbb39')
  if(!saved.opened){
   box(-10,-48,20,23,5,'#ffdc61');oval(0,-38,4,5,plum)
   sparkle(29,-78,1+.3*Math.sin(t*5))
  }
 })
 at(2550,544,1,()=>{
  for(const x of [-66,56])box(x,-145,10,145,4,'#974942')
  box(-82,-60,164,57,9,plum);box(-77,-55,154,46,7,'#e98951')
  for(let i=0;i<7;i++){
   box(-91+i*26,-159,27,43,10,i%2?milk:rose)
   egg(-57+i*19,-68,12,13,i<4?'#ed4648':'#ffcd39',plum,2)
   egg(-52+i*19,-82,8,4,leaf,null,0,-.5)
  }
  text('FRUIT',0,-24,24,milk)
 })
  if(step===1||step===2&&(!saved.opened||saved.defeated[2]))text('▼',step===1?1385:saved.opened?2330:2000,step===2&&!saved.opened?451:412+Math.sin(t*4)*7,34,milk)
 if(step===3)text('★',2330,191,50,'#ffdf45')
 }else{
  portal(100,area-1,t);portal(2540,(area+1)%3,t)
  if(!saved.treasures[area])summitChest()
  if(defeated()[2])text('★',2160,368,70,'#ffe85a')
 }
 for(let i=0;i<3;i++)if(alive(i)){reactMonster(i,t);drawEnemyBar(i)}
 if(grounded)shadow(px,546-py,32)
 fieldEffects()
 c.save()
 if(!area&&saved.crossing===3&&step>=2&&px>1420&&px<1820)c.translate(0,-150*Math.sin(pi*(px-1420)/400))
 c.save()
 if(active&&saved.job===3)c.globalAlpha=.45
 drawExits();drawImpacts();friend(t);motion(t);courier(t);skillArt();c.restore()
 if(saved.nickname){
  box(px-78,552-py,156,26,12,'#362042cf');text(saved.nickname,px,571-py,15)
 }
 c.restore();c.restore()
 for(let i=0;i<27;i++){
 let x=(i*179+t*14)%width,y=(i*83+t*18)%530
  if(i%3)egg(x+20*Math.sin(t+i),y,5,2.5,['#ffbed0','#fff399','#90f9ff'][area],null,0,t+i)
  else sparkle(x,y,.34+.24*Math.sin(t*2+i))
 }
 foreground(t,width);drift(t,width);miniMap(width);combatHUD(width);showTracked()
 drawPlayerHits(px-scrollXGame,545-py+viewY)
}
function walk(dt){
 skillTick(dt)
 const pastChest=px>2080;rideLift(dt);const fromX=px
 let dir=Math.max(-1,Math.min(1,dx+!!(keys.ArrowRight||keys.KeyD)-!!(keys.ArrowLeft||keys.KeyA)))
 const onRope=climbStep(dt,dir);moving=!onRope&&Math.abs(dir)>.1
 if(moving){
 facing=Math.sign(dir)
  shiftPlayer(dir*dt*(294+stat('speed')))
 }
 if(!onRope)moveVertical(dt,fromX)
 tickEnemies(dt)
 for(let [x,y,w] of platforms){
 collectCrystal(x,y)
 if(!stars.has(x)&&(Math.abs(px-x)<33&&Math.abs(py-y)<55||active&&saved.job===5&&Math.hypot(px-x,py-y)<400)){
   stars.add(x);reward(coinKey(x),1);save();coinSound();say(`金币 +1　${stars.size} / ${platforms.length}`)
 }
 }
 
 const reach=91+stat('range')
 let by=x=>Math.abs(px-x)<reach&&py<64
 near=''
 if(!area){
 if(step===0&&clueState==='ready'&&grounded&&py===0&&chairs.some(item=>Math.abs(px-item.x)<86))near='查看'
 if(step===1&&by(1380))near=saved.job===5?'修桥':'过河'
 if(step===2){
  if(!saved.opened&&by(2000))near='宝箱'
  if(saved.opened&&saved.defeated[2]&&by(2330))near='送药'
  if(!saved.opened&&pastChest!==(px>2080))guide()
 }
 if(step===3)near=by(2550)?'摆摊':due()?'复习':''
 if(by(68))near='传送'
 }else if(by(100)||by(2540))near='传送'
 if(area&&!saved.treasures[area]&&grounded&&py===summits[area][1]&&Math.abs(px-summits[area][0])<85)near='开箱'
 enemyNear=monsters.findIndex((_,i)=>alive(i)&&(by(enemyX(i,clock))||active&&saved.job===2&&Math.abs(px-enemyX(i,clock))<330)&&(area||i!==2||saved.opened))
 if((!near||near==='复习')&&grounded&&py>0)near='下跳';if(!near&&enemyNear>=0)near=enemyNear===2?'挑战':'战斗'
 if(enemyNear>=0&&near==='复习')near='战斗'
 if(enemyNear===2&&sealed())near='封印';if(atCache())near='星匣';if(atRecipient())near='交信';if(Math.abs(px-guideX)<71&&py<45)near='对话'
 patrol(dt)
 resolveStrike()
 $('act').hidden=!near||near==='战斗'||near==='挑战';$('act').textContent=near
 viewY=Math.min(py+36,Math.max(py-320,viewY+(Math.max(0,py-218)-viewY)*Math.min(1,dt*10)));scrollXGame+=(Math.max(0,Math.min(2750-W/scale,px-W/scale*.39))-scrollXGame)*Math.min(1,dt*7)
}
function animate(ms){
 tickFaces(ms/1000)
 let dt=Math.min(.034,(ms-previous)/1000);previous=ms;clock=ms/1000
 if($('shade').hidden)for(const hit of playerHits)hit.age+=dt
 if(voyage){islandFrame(dt);requestAnimationFrame(animate);return}
 if($('shade').hidden){walk(dt);if($('shade').hidden)tickCombat(dt)}
 draw(clock);requestAnimationFrame(animate)
}
// Heights are measured from the ground. Each field owns its climb points,
// moving foothold, upper platforms, reward and independent spawn definitions.
const fields=[
 {spawns:[{x:520,radius:82,type:'walk'},{x:1280,radius:110,type:'jump'}],
  climbs:[[845,237,507,'ladder'],[1090,340,635,'rope']],
  decks:[[845,507,192],[1090,635,160],[354,638,190]],
  lift:[535,755,548],cache:[354,638,'Look ___ at the sky.','up','under','in']},
 {spawns:[{x:530,radius:145,type:'jump'},{x:1320,radius:155,type:'fly'}],
  climbs:[[650,235,493,'rope'],[895,342,625,'ladder']],
  decks:[[650,493,188],[895,625,190],[1430,724,205]],
  lift:[1050,1280,655],cache:[1430,724,'The wind ___ the clouds.','moves','move','moving']},
 {spawns:[{x:566,radius:132,type:'jump'},{x:1260,radius:148,type:'fly'}],
  climbs:[[800,265,548,'ladder'],[1360,280,676,'rope']],
  decks:[[800,548,210],[1360,676,195],[1580,785,170]],
  lift:[957,1205,606],cache:[1580,785,'Last night I ___ a star.','saw','see','seeing']}
]
fields.forEach((f,n)=>routes[n].push(...f.decks))
let climbing=null,grabDelay=0,viewY=0,liftClock=0,liftX=0
saved.skyCaches??={}
function resetField(){
 climbing=null;grabDelay=0;viewY=0;liftClock=0
 liftX=fields[area].lift[0]
 resetCombat()
}
function rideLift(dt){
 const [a,b,y]=fields[area].lift
 const last=liftX
 liftClock+=dt
 liftX=a+(b-a)*(.5-.5*Math.cos(liftClock*1.24))
 if(grounded&&py===y&&Math.abs(px-last)<=74)shiftPlayer(liftX-last)
}
function climbStep(dt,dir){
 grabDelay=Math.max(0,grabDelay-dt)
 const axis=Number(!!keys.ArrowUp)-Number(!!keys.ArrowDown)-dy
 const up=axis>.38,down=axis<-.38
 if(!climbing&&!grabDelay&&(up||down)){
  climbing=fields[area].climbs.find(([x,lo,hi])=>
   Math.abs(px-x)<33&&py>=lo-7&&py<=hi+7&&(up?py<hi:py>lo))
 }
 if(!climbing)return false
 if(Math.abs(dir)>.6&&!up&&!down){climbing=null;grabDelay=.22;return false}
 const [x,lo,hi]=climbing
 px=x;v=0;skipHeight=null;grounded=false
 py=Math.max(lo,Math.min(hi,py+(up?1:down?-1:0)*dt*224))
 if(py===hi||py===lo){grounded=true;climbing=null}
 return true
}
function drawClimbs(t){
 const f=fields[area]
 for(const [x,lo,hi,kind] of f.climbs){
  const top=550-hi,base=550-lo
  if(kind==='ladder'){
   for(const d of [-16,16]){
    line('#512e43',11,x+d,top-20,x+d,base)
    line('#e79550',6,x+d,top-20,x+d,base)
   }
   for(let y=base-14;y>top;y-=22){
    line('#733d38',10,x-17,y,x+17,y)
    line('#ffdb80',6,x-17,y-2,x+17,y-2)
   }
  }else{
   line('#582c46',10,x,top-15,x,base)
   line('#ffc16a',6,x,top-15,x,base)
   for(let y=base-14;y>top;y-=32)egg(x,y,7,5,'#ffdf88',plum,2)
  }
  if(Math.abs(px-x)<82&&Math.abs(py-lo)<35){
   box(x-56,base-203,112,30,13,'#283450e8')
   text('↑ 向上攀爬',x,base-182,17,milk)
  }
 }
 const [a,b,y]=f.lift
 line('#ffffff88',3,a,565-y,b,565-y)
 at(liftX,550-y,1,()=>{
  box(-74,-4,148,27,12,'#49385b');box(-72,-4,144,11,6,'#87f2ef')
  for(const d of [-1,1]){
   egg(d*49,24,14,7,'#ffe691',plum,2)
   sparkle(d*49,34+4*Math.sin(t*4),.45)
  }
  text('◀   ◆   ▶',0,19,13)
 })
 const [cx,cy]=f.cache
 at(cx,547-cy,1,()=>{
  box(-42,-55,84,54,12,'#4d376a')
  box(-37,-50,74,44,8,saved.skyCaches[area]?'#776485':'#c3588c')
  box(-41,-33,82,7,3,'#ffdf78')
  text(saved.skyCaches[area]?'✓':'★',0,-17,26,'#fff5a8')
  if(!saved.skyCaches[area])sparkle(26,-62,.8+.2*Math.sin(t*4))
 })
}
function atCache(){
 const [x,y]=fields[area].cache
 return !saved.skyCaches[area]&&grounded&&py===y&&Math.abs(px-x)<70
}
function skyCache(){
 if(!atCache())return
 const [,,sentence,answer,...wrong]=fields[area].cache
 const options=[...wrong];options.splice(Math.floor(Math.random()*3),0,answer)
 modal('天空星匣',`<p>${sentence}</p><small id="skyNote">选出合适的单词 · 30 金币和 2 水晶</small>`,[
  ...options.map(label=>[label,()=>{
   if(label!==answer){if(!firstMiss($('panel').querySelector('p')))$('skyNote').textContent='正确答案：'+answer;return}
   if(!atCache())return
   saved.skyCaches[area]=true;saved.gold+=30;saved.gems+=2
   const result=gain(15);save();closePanel();coinSound();say(result+' · 金币 +30 · 水晶 +2')
  }]),['稍后再来',closePanel]])
}

let foes=[],shots=[],numbers=[],chain=0,chainTime=0,lastFoe=-1
const bossOpen=()=>!sealed()&&!!(area||saved.opened)
function resetFoe(i){
 const max=i===2?34+area*10:28+area*9+i*4
 foes[i]={max,hp:max,phase:0,cool:2.2,wind:0,age:0,aim:0}
}
function resetCombat(){
 delete foes.signature
 shots=[];numbers=[];chain=chainTime=0;lastFoe=-1
 for(let i=0;i<3;i++)resetFoe(i)
}
function enemyAltitude(i){
 if(i===2)return 0
 const type=fields[area].spawns[i].type,t=foes[i].age
 if(type==='fly')return 46+29*Math.sin(t*2.7)
 if(type==='jump')return 95*Math.max(0,Math.sin(t*3.2))
 return 0
}
function findTarget(reach){
 let target=-1,best=Infinity
 for(let i=0;i<3;i++){
  if(!alive(i)||i===2&&!bossOpen())continue
  const diff=enemyX(i,clock)-px
  const distance=Math.hypot(diff,py-enemyAltitude(i))
  const score=distance+(diff*facing<0?80:0)
  if(distance<=reach&&score<best){best=score;target=i}
 }
 return target
}
function readyForQuiz(i,round){
 const f=foes[i]
 return f.hp===0&&(i!==2||round===f.phase||round===questions[i].length&&f.phase===round-1)
}
function dealBlow(i,id,targets=null){
 if(!alive(i)||i===2&&!bossOpen())return
 const f=foes[i]
 if(f.hp>0){
  chain=chainTime>0&&lastFoe===i?chain+1:1
  chainTime=1.65;lastFoe=i
  const stats=gearProfile(),crit=f.exposed||chain%3===0||Math.random()*100<stats.crit
  f.exposed=false
  if(crit&&i!==2)f.recoil=.14
  const def=id>=0?abilities()[id]:null
  const base=(def?def[6]:saved.job===1)?stats.magic:stats.attack
  const mult=def?def[5]:1
  const amount=Math.round(base*mult*(combatBoost?1.2:1)*(crit?1.65+stats.impact/100:1)*(i===2?1+stats.boss/100:1))
  const interrupt=id===5&&[0,1,5].includes(saved.job)?(saved.job===1?3:2):0
  if(interrupt)stunFoe(f,interrupt)
  if(targets||def&&['aoe','ulti'].includes(def[4])){
   splashDamage(i,targets||nearbyFoes(px,classicReach(id)),amount,.55,interrupt)
  }
  f.hp=Math.max(0,f.hp-amount)
  if(saved.job===3&&id===4&&f.hp>0)applyPoison(f,amount)
  numbers.push({target:i,x:enemyX(i,clock),y:(i===2?304:365)-enemyAltitude(i),amount,crit,skill:id>=0,age:0})
  if(i!==2)scouts[i].dir=Math.sign(enemyX(i,clock)-px)||1
  if(f.hp>0)return
 }
 f.wind=0;shots=shots.filter(s=>s.i!==i)
 const round=f.phase
 skillUsed=block=cut=false
 if(id===1)useBattleSkill(i,round)
 else if(id>=0&&abilities()[id][4]==='ulti'){skillUsed=block=true;battle(i,round,'终结技能 · 抵挡一次反击')}
  else battle(i,round,i===2?'答对击破封印':'护盾已破！答对英语题完成击败。')
}
function applyPoison(f,damage){
 f.poison={left:3,wait:1,damage:Math.max(1,Math.round(damage*.25))}
}
function tickPoison(f,dt,floor=0){
 const p=f.poison
 if(!p)return 0
 if(f.hp<=floor){delete f.poison;return 0}
 p.wait-=dt
 if(p.wait>1e-8)return 0
 p.wait+=1
 if(!--p.left)delete f.poison
 const loss=Math.min(f.hp-floor,p.damage)
 f.hp-=loss
 return loss
}
function stunFoe(f,seconds){
 f.stun=Math.max(f.stun||0,seconds)
 f.wind=0
}
function splashDamage(primary,targets,amount,ratio,interrupt=0){
 for(const k of targets){
  if(k===primary||!alive(k)||k===2&&!bossOpen()||foes[k].hp<=0)continue
  if(interrupt)stunFoe(foes[k],interrupt)
  if(foes[k].hp<=1)continue
  // Only the primary hit can trigger a quiz.
  const loss=Math.min(foes[k].hp-1,Math.max(1,Math.round(amount*ratio)))
  foes[k].hp-=loss
  numbers.push({target:k,x:enemyX(k,clock),y:345-enemyAltitude(k),amount:loss,crit:false,skill:true,age:0})
 }
}
function advanceBoss(i,round){
 if(i!==2||round+1===questions[i].length)return false
 const f=foes[i]
  f.phase++;f.hp=f.max;f.wind=0;f.cool=1.35;f.stun=0;delete f.poison
  chain=chainTime=0;grace=1.2;danger=0;shots=[];f.exposed=true
  closePanel();say(`破盾！下击必暴 · ${f.phase===1?'跳过双波':'离开红色落点'} · 能量 ${saved.starEnergy}/100`)
 return true
}
function finishFight(i){
 chain=chainTime=0;shots=shots.filter(s=>s.i!==i)
}
let classicDrone=null
function drawDroneShot(drone,x,y){
 if(!drone||drone.next<.8||drone.x==null)return
 line('#22bde8',5,x,y,drone.x,drone.y)
 line('#edffff',2,x,y,drone.x,drone.y)
}
function tickClassicDrone(dt){
 if(!active||saved.job!==5||!classicDrone||!$('shade').hidden)return
 if((classicDrone.next-=dt)>0)return
 const i=nearbyFoes(px,classicReach(0)).find(k=>foes[k].hp>0)
 if(i===undefined){classicDrone.next=0;return}
 Object.assign(classicDrone,{next:1,x:enemyX(i,clock),y:486-enemyAltitude(i)})
 dealBlow(i,0)
}
function tickCombat(dt){fadeFoes(dt)
 tickSignature(null,dt)
 if(!$('shade').hidden)return
 tickClassicDrone(dt)
 if(!$('shade').hidden)return
 chainTime=Math.max(0,chainTime-dt)
 if(!chainTime)chain=0
 numbers=numbers.filter(n=>(n.age+=dt)<.78)
 const frozen=active&&saved.job===1
 for(let i=0;i<3;i++){
  if(!alive(i)||i===2&&!bossOpen()||frozen)continue
  const f=foes[i],x=enemyX(i,clock)
  const loss=tickPoison(f,dt)
  if(loss){
   numbers.push({target:i,x,y:355-enemyAltitude(i),amount:loss,crit:false,age:0,poison:true})
   if(!f.hp){dealBlow(i,4);return}
  }
  if(f.stun>0){f.stun=Math.max(0,f.stun-dt);continue}
  f.age+=dt
  if(i!==2&&fields[area].spawns[i].type!=='fly')continue
  if(!f.hp||Math.abs(px-x)>425||py>235||active&&saved.job===3){f.wind=0;continue}
  if(f.wind>0){
   f.wind=Math.max(0,f.wind-dt)
   if(f.wind)continue
   const dir=f.aim<x?-1:1
   if(f.phase===2){
    for(const offset of [-135,0,135])shots.push({i,x:f.aim+offset,y:370,vx:0,vy:-390,age:0})
   }else{
    const speed=i===2?265:208
    shots.push({i,x,y:f.phase?24:56,vx:dir*speed,vy:0,age:0})
    if(f.phase===1)shots.push({i,x:x-dir*104,y:24,vx:dir*speed,vy:0,age:0})
   }
   f.cool=i===2?2.55-.35*f.phase:3.2
  }else if((f.cool-=dt)<=0){f.wind=.9;f.aim=px}
 }
 if(frozen)return
 const next=[]
 for(const s of shots){
  s.x+=s.vx*dt;s.y+=s.vy*dt;s.age+=dt
  if(s.age>2.6||s.y<0||s.x<0||s.x>2750)continue
  if(Math.abs(s.x-px)<36&&s.y>=py-10&&s.y<=py+105){
   if(!grace&&!(active&&![2,5].includes(saved.job))){
    takeFieldHit(s.i)
    if(!$('shade').hidden)break
   }
  }else next.push(s)
 }
 shots=next
}
function drawEnemyBar(i){
 const f=foes[i],x=enemyX(i,clock),y=(i===2?315:407)-enemyAltitude(i)
 if(i===2){
  box(x-91,y-30,182,25,10,'#381e4a')
  text(bossOpen()?`首领 · 阶段 ${f.phase+1} / 3`:'封印中',x,y-12,16,'#ffe8ac')
 }
 const w=i===2?175:98
 box(x-w/2-2,y-7,w+4,12,6,'#3a2143')
 if(f.hp>0)box(x-w/2,y-5,w*f.hp/f.max,8,4,i===2?'#ff9060':'#fd638a')
 else text('英语挑战',x,y-10,15,milk)
 if(f.wind>0){
  if(i===2)text(`${['跳过火球','跳过双波','离开红圈'][f.phase]} · ${f.wind.toFixed(1)}秒`,x,y-43,17,'#84203c')
  if(f.phase===2){
   for(const d of [-135,0,135]){
    egg(f.aim+d,537,45,11,'#fa365598','#ff5155',2)
    line('#ff555577',4,f.aim+d,174,f.aim+d,535)
   }
  }else{
   const y=f.phase?521:489
   line('#f04c6388',6,x,y,x+(f.aim<x?-430:430),y)
   sparkle(x,y,1.4-f.wind)
  }
 }
}
function drawImpacts(){
 drawSignature(foes)
 for(const s of shots){
  const y=545-s.y
  egg(s.x,y,23,23,'#ff49654a')
  egg(s.x,y,14,14,'#ff7c45','#ac2356',3)
  sparkle(s.x,y,.83)
 }
  for(const n of numbers){burst(n)
   if(n.age<.22&&!novaMotion.matches&&(n.crit||n.skill)){
    const p=n.age/.22
    c.save();c.globalAlpha=1-p
    c.strokeStyle=n.crit?'#ffe566':novaStyles[saved.job][1]
    c.lineWidth=6*(1-p)+1
    c.beginPath();c.arc(n.x,n.y+94,18+53*p,0,Math.PI*2);c.stroke()
    c.restore()
   }
  c.save();c.globalAlpha=Math.min(1,(.78-n.age)*3)
  const y=n.y-n.age*94,label=(n.poison?'中毒 ':n.crit?'暴击 ':'')+n.amount
  text(label,n.x+2,y+3,n.crit?39:31,'#5b233d')
  text(label,n.x,y,n.crit?39:31,n.crit?'#ffdf43':'#fff6cd')
  c.restore()
 }
}
function combatHUD(w){
 if(!chain)return
 box(w/2-86,56,172,42,18,'#39204cda')
 text(chain+' 连击  ·  '+foes[lastFoe].hp+' HP',w/2,83,20,'#ffe9ac')
 box(w/2-72,91,144*chainTime/1.65,4,2,'#ff9f67')
 if(chain%3===2){
  box(w/2-56,100,112,24,10,'#502143e6')
  text('下击必暴',w/2,118,16,'#ffdd62')
 }
}

// The delivery chain is independent from main-story and monster resets.
const letters=[
 [1118,340,'果园管家','请把信放在树下。',['Put','the letter','under','the tree.']],
 [1495,118,'风车工匠','风吹动了叶片。',['The wind','turns','the blades.']],
 [1908,210,'观星学者','昨晚我看见了月亮。',['I','saw','the moon','last night.']]
]
saved.letters??=[0,0,0]
saved.practiceDays??={}
saved.adaptive??={recent:[],mode:'auto'}
const lettersReady=n=>saved.letters[n]===1&&saved.skyCaches[n]
function routeHint(n){
 const q=saved.errands[n],who=missions[n][0]
 if(!accessible(n))return '完成前一张地图后开放'
 if(!q)return '找'+who+'接取委托'
 if(!q.done)return q.found.length<3?`收集${missions[n][1]} ${q.found.length}/3`:'返回'+who+'处交付晶石'
 if(!saved.letters[n])return '找'+who+'领取密信'
 if(saved.letters[n]===1)return lettersReady(n)?'送信给'+letters[n][2]:'打开高处的天空星匣'
 return saved.letters[n]===2?'找'+who+'领取装备':'密信已送达 · 委托完成'
}
function atRecipient(){
 const [x,y]=letters[area]
 return lettersReady(area)&&grounded&&py===y&&Math.abs(px-x)<72
}
function courierQuest(){
 const [who]=missions[area],recipient=letters[area][2],stage=saved.letters[area]
 if(stage===0){
  modal(who+' · 云端密信',`<p>晶石上的字显现了！这是给${recipient}的密信。请从高处的星匣取出印章，再将信送到橙点。</p><small>完成后回来领取一件稀有装备。</small>`,[
   ['收下密信',()=>{saved.letters[area]=1;saved.hideTracked=false;save();closePanel();say(routeHint(area))},true],['稍后再来',closePanel]])
 }else if(stage===2){
  const template=area*3+area
  modal(who+' · 回信',`<p>${recipient}的回信到了。谢谢你，信使！</p><p>稀有装备 · ${itemName(template)}</p>`,[
   ['领取装备',()=>{
    if(saved.letters[area]!==2)return
    saved.letters[area]=3
    const id=makeGear(template,2,0,1),packed=put(id)
    save();coinSound();closePanel();say(itemName(id)+(packed?' · 已放入背包':' · 已暂存'))
   },true],['稍后',closePanel]])
 }else modal(who+' · 云端密信',`<p>${routeHint(area)}</p>`,[['任务日志',journal],['继续冒险',closePanel,true]])
}
function drawRecipient(t){
 if(!lettersReady(area))return
 const [x,y,name]=letters[area]
 at(x,548-y,1,()=>{
  sprite('character_'+['yellow','purple','pink'][area]+'_idle',0,0,73,96+Math.sin(t*3)*2)
  box(-56,-129,112,26,12,'#5d334a')
  text(name,0,-110,16,milk)
  text('✉',0,-137+Math.sin(t*4)*4,26,'#ffd970')
 })
}
function deliverLetter(chosen=[],errors=0){
 if(!atRecipient())return
 const [,,name,meaning,parts]=letters[area]
 const full=chosen.length===parts.length
 if(full&&chosen.every((index,k)=>index===k)){
  saved.letters[area]=2;save();coinSound()
  modal(name+' · 收到密信',`<p>${parts.join(' ')}</p><p>请把回信带给${missions[area][0]}。</p>`,[['继续冒险',closePanel,true]])
  return
 }
 const order=[parts.length-1,...parts.slice(0,-1).map((_,i)=>i)]
 if(full)errors++
 modal(name+' · 排列词块',`<p>${meaning}</p><b>${chosen.map(i=>parts[i]).join(' ')||'…'}</b><small>${full&&errors>=2?'正确答案：'+parts.join(' '):'按英文顺序选择词块'}</small>`,[
  ...order.filter(i=>!chosen.includes(i)).map(i=>[parts[i],()=>deliverLetter([...chosen,i],errors),true]),
  ['重排',()=>deliverLetter([],errors)],['退出',closePanel]])
 if(full&&errors===1)firstMiss($('panel').querySelector('p'))
}
const tracker=$('tracker')
tracker.onclick=journal
function toggleTracking(){
 saved.hideTracked=!saved.hideTracked;save();closePanel()
}
function showTracked(){
 const hide=!!saved.hideTracked||saved.letters[area]===3
 if(tracker.hidden!==hide)tracker.hidden=hide
 if(hide)return
 const label='✉  '+routeHint(area)
 if(tracker.textContent!==label)tracker.textContent=label
}
function dayKey(offset=0){
 const d=new Date()
 d.setDate(d.getDate()+offset)
 return [d.getFullYear(),d.getMonth()+1,d.getDate()].map(n=>String(n).padStart(2,'0')).join('-')
}
function recordAnswer(n,i,r,correct){
 const stats=saved.practiceDays[dayKey()]??={attempts:0,correct:0,seen:{}}
 const key=[n,i,r].join(':'),fresh=!stats.seen[key]
 stats.attempts++
 if(correct)stats.correct++
 stats.seen[key]=true
 for(const date of Object.keys(saved.practiceDays))if(date<dayKey(-29))delete saved.practiceDays[date]
 save()
 if(fresh)adaptiveNote(correct)
}
function learningReport(){
 const week=Array.from({length:7},(_,i)=>dayKey(i-6))
 let attempts=0,correct=0
 const seen=new Set()
 const cells=week.map(key=>{
  const entry=saved.practiceDays[key]||{attempts:0,correct:0,seen:{}}
  attempts+=entry.attempts;correct+=entry.correct
  Object.keys(entry.seen).forEach(id=>seen.add(id))
  const rate=entry.attempts?Math.round(100*entry.correct/entry.attempts):0
  return `<div><b>${entry.attempts?rate+'%':'—'}</b><i style="height:${rate*.55+3}px"></i>${key.slice(5).replace('-','/')}</div>`
 }).join('')
 modal('近七天 · 学习记录',`<p>角色 ${profile}　战斗答题 ${attempts} 次　答对 ${correct} 次</p>
  <div class="week">${cells}</div><p>练习过 ${seen.size} 道不同题目 · 错题本 ${Object.keys(saved.misses).length} 题</p>
  <p class="studyNote">${adaptiveLabel()}</p>
  <small>每次战斗作答都计入正确率，包括重试。错题复习、任务和宝箱练习另算。数据保存在本机浏览器。</small>`,
  [['六年级家长报告',studyReport],['学习难度',adaptiveReport],['错题复习',reviewBook,true],['角色属性',characterSheet],['返回游戏',closePanel]])
}
function profiles(){
 const buttons=[]
 for(let n=1;n<=3;n++){
  let data
  try{data=n===profile?saved:JSON.parse(localStorage[profileKey(n)]||'null')}catch{}
  const caption=`${n} · ${data?(data.nickname||'小信使')+' Lv.'+(1+Math.floor((data.xp||0)/30)):'创建角色'}`
  buttons.push([caption+(n===profile?'（当前）':''),()=>{
   if(n===profile)return closePanel()
   collectDrop();save()
   const url=new URL(location.href)
   url.searchParams.set('slot',n)
   location.replace(url.href)
  },n===profile])
 }
 modal('选择冒险家','<p>每位角色分别保存装备、任务和英语记录。切换后从地图检查点继续。</p>',[...buttons,['返回',closePanel]])
}
