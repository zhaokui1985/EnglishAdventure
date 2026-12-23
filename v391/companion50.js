const buddy50=seed50(saved,hub.study)
let cheer50=0,feeling50='happy'
function celebrate50(mood){
 cheer50=performance.now()+1900
 feeling50=mood
}
function grant50(){
 if(!saved.look)return []
 const gifts=[]
 rewards50.forEach(([need,title,kind],i)=>{
  if(buddy50.paid.includes(i)||(kind?buddy50.mastered:buddy50.count)<need)return
  const item={1:[0,0,2],3:[0,2,3],5:[2,1,3],7:[0,2,4]}[i]
  if(item)put(makeRelic(...item))
  if(i===0){saved.gold+=20;saved.gems++}
  if(i===2)saved.gems+=2
  if(i===4)buddy50.cloak=true
  if(i===6)buddy50.ride=true
  buddy50.paid.push(i)
  gifts.push(title)
 })
 if(gifts.length){
  save();hub.flush47()
  celebrate50('star')
  notice45('成长奖励到账 · '+gifts.length+' 项',gifts.length===1?gifts[0]:'打开「小龙与奖励」查看')
 }
 return gifts
}
function reply50(ok,review=false){
 const root=$('panel').querySelector('[data-doc47]')
 if(!root)return
 const solo=ok&&!review&&!root.dataset.retry&&!root.dataset.lookup43&&!root.dataset.seen50&&saved.retry49!==root.dataset.doc47
 root.dataset.seen50='1'
 const hint=learn50(buddy50,root.dataset.doc47,ok,solo,review)
 celebrate50(ok?'happy':'care')
 if(!grant50().length&&!buddy50.hide&&buddy50.count){
  if(ok)notice45(forms50[stage50(buddy50)],hint)
  else{
   let message=$('encourage50')
   if(!message){
    message=document.createElement('small')
    message.id='encourage50'
    message.setAttribute('role','status')
    root.after(message)
   }
   message.textContent=' 🐲 '+hint
  }
 }
}
function room50(){
 const b=buddy50,stage=stage50(b),next=steps50[stage+1]
 const list=rewards50.map(([n,name,kind],i)=>{
  const v=kind?b.mastered:b.count,paid=b.paid.includes(i)
  return `<div class="gift50"><span>${paid?'✅':'🎁'} ${name}</span><small>${kind?'独立答对':'答对'} ${Math.min(n,v)}/${n}</small></div>`
 }).join('')
 const toggle=k=>{b[k]=!b[k];save();room50()}
 modal('小龙与奖励',`<div class="nest50">
  <canvas id="baby50" width="300" height="234" aria-label="${forms50[stage]}"></canvas>
  <strong>${brief50(b)}</strong>
  <progress value="${Math.min(b.energy,next||120)}" max="${next||120}"></progress>
  <div>${next?`再收集 ${next-b.energy} 点能量，进化为${forms50[stage+1]}`:'所有形态都已解锁！'}</div>
  <small>每道不同题第一次答对 +1，首次订正再 +1。满 10 点孵化，25、60、120 点继续进化。不登录也不会掉级。</small></div>
  <p>训练营和冒险共享记录。使用提示后答对也算。装备自动放入背包，背包满时进入暂存。穿戴商城坐骑时优先显示商城坐骑。</p>${list}`,
  [['摸摸小龙',()=>{celebrate50('star');say('有你陪我，我很开心！')},true],
   [b.hide?'让小龙跟随':'暂时收起小龙',()=>toggle('hide')],
   ...(b.paid.includes(4)?[[b.cloak?'收起星夜斗篷':'穿上星夜斗篷',()=>toggle('cloak')]]:[]),
   ...(b.paid.includes(6)?[[b.ride?'收起月牙飞毯':'骑上月牙飞毯',()=>toggle('ride')]]:[]),
   [b.quiet?'开启装备光效':'关闭装备光效',()=>toggle('quiet')],
   ['原有宠物培养',petMenu],['返回冒险',closePanel]])
 const el=$('baby50')
 function paint(ms){
  if(!el.isConnected||$('shade').hidden||!hub.live())return
  const old=c
  try{
   c=el.getContext('2d')
   c.setTransform(2,0,0,2,150,132)
   c.clearRect(-75,-66,150,117)
   at(0,3,1.14,()=>baby50(novaMotion.matches?0:ms/1000,stage))
  }finally{c=old}
  requestAnimationFrame(paint)
 }
 requestAnimationFrame(paint)
}
function baby50(t,n){
 const ink='#29324f',cream='#fff3c6',gold='#ffcc51',body=['#fff4c8','#73e3bb','#80cfff','#ff9060','#ffe27b'][n]
 const mood=performance.now()<cheer50?feeling50:''
 const beat=Math.sin(t*5),lift=mood&&mood!=='care'?Math.abs(Math.sin(t*7))*8:0
 c.translate(0,-lift)
 if(!n){
  egg(0,0,21,28,cream,ink,3,beat*.1)
  path('M-20 3L-10 9 0 1 10 9 20 3 Q15 28 0 28Q-16 28 -20 3Z','#7edacb',ink,2)
  sparkle(1,-11,.8)
  return
 }
 path('M-8 14Q-40 27 -44 2Q-32 14 -13 1Z',body,ink,2)
 at(-13,6,1,()=>{c.rotate(beat*.32);path('M0 0Q-14 -30 -33 -23L-26 -14 -33 -9Q-20 -11 -8 8Z',n>=3?'#ff7064':'#a497ff',ink,2)})
 egg(0,10,21,18,body,ink,2.6)
 egg(5,13,12,12,cream)
 for(const x of [-10,13])egg(x,25,7,4,body,ink,2)
 for(const x of [-12,18])path(`M${x-4} -22l-3 -14 14 13Z`,gold,ink,2)
 egg(3,-9,27,22,body,ink,3)
 egg(6,0,18,10,cream)
 for(const x of [-6,16]){
  if(mood==='happy'||t%4<.12)path(`M${x-4} -8q4 -7 8 0`,null,ink,2)
  else{egg(x,-10,4,5,ink);egg(x+1,-12,1.6,1.6,'white')}
  egg(x,-2,4,2,'#fc9390')
 }
 path('M1 1Q5 6 10 1',null,ink,2)
 if(n===4)path('M-10 -29L-15 -43 -4 -38 2 -48 9 -38 19 -43 15 -29Z',gold,ink,2)
 if(n>1||mood)sparkle(-36,-22,.65+beat*.15)
 if(n>2||mood==='star')sparkle(36,-12,.9)
 if(mood)text(mood==='care'?'♡':'♥',30,-32,17,'#ff7299')
}
function layers50(t,lift){
 const b=buddy50
 if(novaMotion.matches)t=0
 at(px,545-py-lift,1,()=>{
  c.scale(facing,1)
  if(b.ride&&!saved.studio?.wear.ride){
   const dy=Math.sin(t*4)*2
   at(0,dy,1,()=>{
    path('M-66 -8Q-5 7 63 -6L46 9Q-6 23 -56 8Z','#7567cc','#ffda6b',3)
    path('M-13 2Q-3 13 12 1Q-1 21 -13 2Z','#fff1ad')
    sparkle(-62,7,.7)
   })
  }
  if(b.cloak){
   path(`M-12 -92Q-46 -70 -65 ${Math.round(-23+Math.sin(t*5)*7)}L-20 -12 4 -79Z`,'#464694','#ffda75',3)
   sparkle(-37,-40,.7)
  }
  if(!b.quiet){
   const grade=Math.max(0,...saved.worn.map(id=>items[id]?.grade||0))
   if(grade){
    const color=['','#73f2b2','#62cdff','#c196ff','#ffbc49','#ff586f','#fff4ab'][grade]
    egg(0,0,45+grade*3,10,color+'33',color,2)
    for(let i=0;i<grade;i++){
     const a=t*1.8+i*6.28/grade
     const x=Math.sin(a)*54,y=-12-((t*34+29*i)%110)
     egg(x,y,3,3,grade===6?`hsl(${i*60},92%,72%)`:color)
     if(grade>=3)sparkle(x,y,.47)
    }
   }
  }
  if(!b.hide&&b.count)at(-86,-125+Math.sin(t*3)*5,.7+stage50(b)*.045,()=>baby50(t,stage50(b)))
 })
}
