const themes51=['随装备品质','薄荷星轨','极光羽翼','落日流火','风暴闪电','彩虹星环','关闭光效']
function aura51(t,style){
 const grade=Math.max(0,...saved.worn.map(id=>items[id]?.grade||0))
 const mode=style||[0,1,1,2,3,4,5][grade]
 if(!mode||mode===6)return
 if(novaMotion.matches)t=0
 const hue=style?['','#64ffca','#cda0ff','#ffab48','#ff628c','#fffab6'][mode]:
  ['','#77f1aa','#66dafa','#c991ff','#ffb13f','#ff5375','#fff9ce'][grade]
 c.save()
 c.shadowColor=hue;c.shadowBlur=6
 egg(0,-3,58,10,hue+'33',hue,2)
 if(mode===2||mode===5){
  for(const side of [-1,1])at(0,-66,1,()=>{
   c.scale(side,1);c.rotate(.09*Math.sin(t*4))
   for(let k=0;k<4;k++){
    c.rotate(.22)
    path('M10 8 Q44 -18 77 -53 Q72 -1 10 8Z',hue+'88',hue,1.6)
   }
  })
 }
 for(let i=0;i<8;i++){
  const a=t*2+i*Math.PI/4,x=57*Math.cos(a),y=10*Math.sin(a)-3
  const color=mode===5?`hsl(${(i*45+t*65)%360},95%,70%)`:hue
  egg(x,y,3,2,color)
  const rise=((i*17+t*40)%120)
  if(mode===3)at(x,-rise*.65,1,()=>path('M0 0Q-11 -5 2 -23Q1 -14 6 -9Q9 -2 0 0Z','#ff7937','#ffe68e',1))
  if(mode===4&&i%2===0)at(x,-rise,1,()=>path('M-2 0L9 -19 1 -16 7 -34 -10 -10 -2 -11Z','#ffddff',hue,1.5))
  if(mode===1||mode===5)sparkle(x,-rise,.28+.23*Math.sin(a))
 }
 c.restore()
}
function style51(){
 const draft={hair:hair40(saved.job),eyes:face40(saved.job),action:'走路',glow:buddy50.quiet?6:saved.glow51||0}
 modal('造型工坊',`<canvas id="model51" width="540" height="446" style="position:static;display:block;width:min(270px,95%);height:auto;margin:auto;background:radial-gradient(#4d547e,#181933);border-radius:20px"></canvas>
 <div id="themes51">${themes51.map((v,i)=>`<button data-glow51="${i}">${v}</button>`).join('')}</div>
 <small>自选光效只改变外观。选择随装备品质时，按身上最高品质显示。</small>`,
 [['换发型',()=>draft.hair=(draft.hair+1)%6],['换眼型',()=>draft.eyes=(draft.eyes+1)%6],
 ['切换动作',()=>draft.action=draft.action==='走路'?'攻击':draft.action==='攻击'?'待机':'走路'],
 ['保存造型',()=>{
  saved.face40={hair:draft.hair,eyes:draft.eyes}
  buddy50.quiet=draft.glow===6
  saved.glow51=buddy50.quiet?0:draft.glow
  save();hub.flush47();equippedView()
 },true],['取消',()=>equippedView()]])
 const buttons=[...$('themes51').children]
 const choose=i=>{draft.glow=i;buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))}
 buttons.forEach((b,i)=>b.onclick=()=>choose(i))
 choose(draft.glow)
 previewOutfit40($('model51'),null,draft)
}
