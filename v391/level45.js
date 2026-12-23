function talent45(id){return saved.talents45?.[saved.job]?.[id]||0}
function spent45(){
 return Object.values(saved.talents45||{}).reduce((n,row)=>n+row.reduce((a,v)=>a+v,0),0)
}
function canTrain45(id){
 return spare()>0&&level()>=abilities()[id][3]&&talent45(id)<9
}
function pointLabel45(id){
 const p=gearProfile(),field=!!voyage?.battle,now=mastery(id,p,field)
 const next=mastery(id,p,field,skillRank(id),talent45(id)+1)
 const key=now.attack?'damage':({heal:'recovery',guard:'guard',buff:saved.job===4?'guard':'buff',control:'control',dash:'protection'})[abilities()[id][4]]
 return `${({damage:'伤害',recovery:'治疗',guard:'免伤秒数',buff:'增益秒数',control:'冻结秒数',protection:'保护秒数'})[key]} ${now[key]} → ${next[key]}`
}
function addPoint45(id,menu=false){
 if(!canTrain45(id))return
 const effect=pointLabel45(id),name=abilities()[id][0]
 const points=(saved.talents45??={})[saved.job]??=Array(8).fill(0)
 points[id]++
 save()
 if(menu)training(id)
 notice45(`${name}  +${points[id]}`,`${effect}　剩余 ${spare()} 点`)
}
function notice45(title,note){
 document.getElementById('notice45')?.remove()
 const el=document.createElement('div')
 el.id='notice45';el.setAttribute('role','status')
 const heading=document.createElement('strong')
 heading.textContent=title
 el.append(heading,document.createElement('br'),note)
 document.body.append(el)
 setTimeout(()=>el.remove(),3100)
}
function ascend45(before,after){
 const count=after-before
 const fx=ascend45.fx??={start:0,count:0}
 fx.start=0;fx.count+=count
 notice45(`✦ 升级！ Lv.${before} → Lv.${after}`,`生命已回满 · 获得 ${fx.count} 技能点 · 点技能旁的 ＋`)
}
function aura45(x,y){
 const fx=ascend45.fx
 if(!fx||!$('shade').hidden)return
 const time=performance.now()
 if(!fx.start)fx.start=time
 const t=(time-fx.start)/2200
 if(t>=1){ascend45.fx=null;return}
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 c.save()
 c.translate(x,y)
 c.globalAlpha=Math.min(1,(1-t)*3)
 if(!reduced){
  c.save()
  c.globalCompositeOperation='lighter'
  const beam=c.createLinearGradient(0,-330,0,10)
  beam.addColorStop(0,'#62fcff00');beam.addColorStop(.6,'#ffcb4838');beam.addColorStop(1,'#fff4a295')
  c.fillStyle=beam
  for(let n=-3;n<=3;n++){
   const u=n*19+6*Math.sin(t*7+n)
   c.fillRect(u-6,-320,12,320)
  }
  c.shadowColor='#ffb52b';c.shadowBlur=10
  for(let i=0;i<3;i++){
   const phase=(t*2+i/3)%1
   c.beginPath();c.ellipse(0,-phase*92,44+phase*80,14+phase*22,0,0,Math.PI*2)
   c.lineWidth=4-phase*3;c.strokeStyle=i===1?'#95fffc':'#ffe36b';c.stroke()
  }
  for(let i=0;i<32;i++){
   const z=(t*1.4+i*.618)%1,angle=i*2.4+t*4
   const u=Math.cos(angle)*(54+50*z),v=-z*240+Math.sin(angle)*20
   const r=(3+i%6)*Math.sin(z*Math.PI)
   c.fillStyle=i%3?'#fff7a8':'#80f9ff'
   c.beginPath();c.moveTo(u,v-r*1.8);c.lineTo(u+r,v);c.lineTo(u,v+r*1.8);c.lineTo(u-r,v);c.fill()
  }
  c.restore()
 }
 c.font='900 26px system-ui';c.textAlign='center'
 c.lineWidth=6;c.strokeStyle='#502555';c.fillStyle='#ffec87'
 const msg=`LEVEL UP  ·  Lv.${level()}`
 const top=-178-(reduced?0:22*t)
 c.strokeText(msg,0,top);c.fillText(msg,0,top)
 c.restore()
}
// Separate click targets allow upgrades even while the cast button is cooling down.
function plus45(btn,id){
 let badge=btn.point45
 if(!canTrain45(id)){
  if(badge&&!badge.hidden)badge.hidden=true
  return
 }
 if(!badge){
  badge=btn.point45=document.createElement('button')
  badge.className='plus45';badge.textContent='＋'
  badge.onpointerdown=e=>e.stopPropagation()
  badge.onclick=e=>{
   e.stopPropagation()
   if($('shade').hidden&&!badge.hidden)addPoint45(badge.skill)
  }
  btn.parentElement.append(badge)
  const place=()=>{
   badge.style.left=(btn.offsetLeft+btn.offsetWidth*.07)+'px'
   badge.style.top=(btn.offsetTop+btn.offsetHeight*.16)+'px'
  }
  new ResizeObserver(place).observe(btn)
  place()
 }
 if(badge.hidden)badge.hidden=false
 const stamp=[saved.job,id,spare(),talent45(id)].join(':')
 if(stamp!==badge.dataset.stamp){
  badge.dataset.stamp=stamp;badge.skill=id
  badge.title=`强化${abilities()[id][0]} · ${pointLabel45(id)} · 剩余 ${spare()} 点`
  badge.setAttribute('aria-label',badge.title)
 }
}
