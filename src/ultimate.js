// Indexed by the same job IDs as the skill loadout.
const novaStyles=[
 ['焚天巨剑','#ff6428','#ffe47e','⚔'],
 ['滚焰爆星','#fa4921','#ffe365','🔥'],
 ['流星箭雨','#00a890','#85ffdc','➶'],
 ['幻影十字斩','#9b42ec','#ff9de6','✧'],
 ['圣光裁决','#ffa52d','#fff9b1','☀'],
 ['天轨重剑','#167bff','#69ffff','⚙']
]
const novaName=()=>novaStyles[saved.job][0]
const novaMotion=matchMedia('(prefers-reduced-motion: reduce)')
const novaWind=job=>novaMotion.matches?0:[.34,.5,.38,0,0,.34][job]
const novaAfterglow=job=>job===1?1.85:job===2?1.06:.82
// One volley per cast. Spread the same number of arrows across all targets.
function novaRain(f,age){
 const calm=novaMotion.matches,count=calm?9:51
 c.save()
 for(let i=0;i<count;i++){
  const {x,y}=f.bolts[i%f.bolts.length]
  const lane=(i*7%17)-8
  const t=age-f.wind-(calm?0:Math.floor(i/17)*.18+(i%5)*.024)
  if(t<-.38||t>.58)continue
  const fall=calm?0:Math.max(0,-t/.38)
  const h=fall*(1050-200*fall)
  const dx=lane*17+Math.sin(i*7)*7
  c.save()
  c.globalAlpha=Math.max(0,Math.min(1,(.58-t)*3))
  c.translate(x+dx+h*.16,y+15+Math.sin(i*4)*12-h)
  if(t>=0){
   const ring=Math.min(1,t*4)
   oval(0,0,16,5,'#00696199')
   if(!calm&&ring<1)egg(0,0,5+ring*23,3+ring*8,null,'#a0fff1',3*(1-ring))
  }
  c.rotate(.16)
  if(h>0)line('#64ffd999',5,0,-32,0,-168)
  line('#074555',6,0,-5,0,-65)
  line('#adffea',2,0,-5,0,-66)
  path('M0 3L-8 -18L0 -14L8 -18Z','#ffed87','#074555',1.5)
  path('M0 -47L-7 -55L-7 -69L0 -62L7 -69L7 -55Z','#42edc4','#066365',1.5)
  c.restore()
 }
 c.restore()
}
function novaFireball(f,age){
 const calm=novaMotion.matches,t=age-f.wind
 const target=f.bolts[0],dir=Math.sign(target.x-f.originX)||f.dir
 const end=target.x,ground=target.y+23
 const start=end-dir*Math.max(145,Math.abs(end-f.originX))
 const progress=f.wind?Math.min(1,age/f.wind):1
 c.save()
 // Embers stay at the original cast coordinates as the camera moves.
 for(let i=0;i<=18;i++){
  const u=i/18
  if(u>progress)break
  const fade=Math.min(1,Math.max(0,(1.45+u*.4-t)*1.75))
  const x=start+(end-start)*u,y=f.originY+(ground-f.originY)*u
  const flicker=calm?0:Math.sin(age*19+i*2)
  c.save();c.translate(x,y);c.globalAlpha=fade
  oval(0,0,20,6,'#a12a15aa')
  c.scale(dir*(.7+i%3*.13),(.65+i%4*.16+.19*flicker)*fade)
  path('M-15 0Q-22 -15 -6 -29L-8 -15Q9 -29 3 -49Q28 -22 14 0Z','#fb4a13')
  path('M-9 0Q-13 -12 3 -26Q0 -13 9 -15L7 0Z','#ffdc4a')
  c.restore()
 }
 if(t<0){
  const r=36+26*progress
  c.translate(start+(end-start)*progress,f.originY+(ground-f.originY)*progress-r)
  c.rotate(dir*progress*8)
  oval(0,0,r+10,r+10,'#ff78184d')
  oval(0,0,r,r,'#e62e0a')
  for(let i=0;i<6;i++){
   c.rotate(Math.PI/3)
   c.save();c.scale(r/60,r/60)
   path('M-5 -16Q-56 -45 -8 -80Q-19 -50 16 -43Q37 -36 19 -10Z','#ff9815')
   path('M-7 -14Q-35 -35 -15 -54Q-20 -39 16 -29L9 -9Z','#ffed71')
   c.restore()
  }
  oval(0,0,r*.38,r*.38,'#fff9c2')
 }else if(t<.64){
  const p=t/.64
  for(const {x,y} of f.bolts){
   const r=calm?46:20+Math.sqrt(p)*137
   c.globalAlpha=(1-p)*.9
   oval(x,y-22,r,r*.83,'#ff581fcc')
   egg(x,y-22,r,r*.83,null,'#ffcf5a',9*(1-p))
   oval(x,y-22,r*.62,r*.56,'#fff19c')
   if(!calm)for(let i=0;i<16;i++){
    const a=i*2.4,d=r*(1.12+i%3*.15)
    const dx=Math.cos(a)*d,dy=Math.sin(a)*d-36+60*p*p
    line(i%2?'#ff6415':'#ffe65d',5,x+dx*.82,y+dy*.82,x+dx,y+dy)
   }
  }
 }
 c.restore()
}
function novaTone(job,impact){
 const ctx=audioContext
 if(!ctx||ctx.state!=='running')return
 const t=ctx.currentTime
 const notes=impact?[[165,36,.42,.16],[65,31,.6,.11],[job===5?1300:780,185,.22,.035]]:[[job===5?180:420,1100,.18,.025],[750,92,.31,.05]]
 notes.forEach(([start,end,seconds,volume],i)=>{
  const tone=ctx.createOscillator(),gain=ctx.createGain()
  tone.type=i===1?'sine':'triangle'
  tone.frequency.setValueAtTime(start,t)
  tone.frequency.exponentialRampToValueAtTime(end,t+seconds)
  gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(volume,t+.012)
  gain.gain.exponentialRampToValueAtTime(.0001,t+seconds)
  tone.connect(gain).connect(ctx.destination)
  tone.start(t);tone.stop(t+seconds+.02)
 })
}
function novaSword(mech,base,light,age){
 c.save()
 c.shadowColor=base;c.shadowBlur=20
 const metal=mech?'#16264e':'#773128'
 const blade=c.createLinearGradient(-38,0,38,0)
 for(const [i,col] of [light,'#fff',base,metal,base,'white',light].entries())blade.addColorStop(i/6,col)
 path('M0 19 L-36 -61 L-36 -218 L-48 -246 L0 -284 L48 -246 L36 -218 L36 -61Z',blade,light,4)
 c.shadowBlur=0
 path('M0 6 L-11 -75 L-10 -225 L0 -243 L10 -225 L11 -75Z',metal)
 line(light,4,0,-216,0,-45)
 for(let j=0;j<4;j++){
  const y=-92-32*j
  line(light,3,-18,y,0,y+14,18,y)
 }
 box(-11,-339,22,93,6,metal)
 for(let y=-324;y<-274;y+=10)line(light,3,-10,y,10,y-4)
 for(const s of [-1,1]){
  c.save();c.scale(s,1)
  if(mech){
   path('M0 -268H71L102 -300V-253L71 -225H48V-80L40 -51V-246H0Z',metal,light,4)
   for(let j=0;j<3;j++)box(22+j*14,-260,8,20,2,light)
   path('M58 -275L71 -377L82 -276Z',grad(-377,-275,'#00ffff00',light,'white'))
  }else{
   path('M0 -273 Q59 -261 99 -311 Q96 -259 54 -244 L72 -223 L10 -237Z','#ffb932',metal,4)
   path('M40 -62 Q72 -115 52 -170 Q86 -138 57 -215 Q104 -153 40 -62Z',grad(-212,-62,'#ff260000',base,light))
  }
  c.restore()
 }
 c.save();c.translate(0,-254);c.rotate(mech?age*4:Math.PI/4)
 box(-23,-23,46,46,5,metal);box(-15,-15,30,30,3,light);box(-8,-8,16,16,3,'white')
 c.restore()
 path('M0 -363 L16 -340 L0 -321 L-16 -340Z',light,metal,3)
 c.restore()
}
function drawNovaEffect(f,age){
 if(f.job===1)return novaFireball(f,age)
 if(f.job===2)return novaRain(f,age)
 const {job,bolts,wind}=f,[,base,light]=novaStyles[job]
 const sword=job===0||job===5,small=novaMotion.matches
 const p=Math.max(0,(age-wind)/.82),fall=wind?Math.min(1,age/wind):1
 c.save()
 c.globalAlpha=Math.min(1,(1-p)*2)
 for(const [index,{x,y}] of bolts.entries()){
  c.save();c.translate(x,y)
  const size=small?.6:1
  c.scale(size,size)
  if(sword&&index===0){
   egg(0,0,112-38*fall,23,null,light,4)
   c.save()
   c.scale(1,.33);c.rotate(age*(job===5?2:-1.6))
   for(let j=0;j<16;j++){
    c.rotate(Math.PI/8)
    line(j%2?light:base,4,98,0,j%2?112:133,0)
    if(!(j%4))path('M116 -12L145 0L116 12L126 0Z',light)
   }
   c.restore()
   if(fall===1&&!small){
    for(let j=0;j<8;j++){
     const s=j%2?1:-1,r=28+j*17
     line(base,5,0,0,s*r*.45,8,s*r*.6,-2,s*r,6+j*2)
     const z=4+j%3*3
     c.save();c.translate(s*r*(.3+p),-r*3*p*(1-p)+p*25)
     c.rotate(j+7*p);box(-z,-z,z*2,z*1.6,2,j%2?light:base);c.restore()
    }
   }
   for(let j=-3;j<=3;j++)line(base+'88',3,j*21,-600,j*21,-50-155*(1-fall))
   c.save()
   c.translate(0,-(1-fall**3)*(y+40))
   novaSword(job===5,base,light,age)
   c.restore()
  }else if(!sword){
   c.shadowColor=base;c.shadowBlur=12
    if(job===3){
    for(const s of [-1,1]){
     c.save();c.rotate(s*.8)
     path(`M-155 -32Q0 ${-83+65*p} 155 -32Q0 ${-30+50*p} -155 -32`,light,base,3)
     c.restore()
    }
   }else if(job===4){
    box(-35,-760,70,771,10,light+'aa')
    line('#ffffff',12,0,-650,0,0)
    line(light,16,-81,-138,81,-138)
    egg(0,-170,86,26,null,light,7)
   }
   c.shadowBlur=0
  }
  if(fall===1){
   const radius=35+Math.sqrt(p)*(sword&&index===0?210:100)
   egg(0,0,radius,radius*.24,base+'33',light,6*(1-p))
   egg(0,0,radius*.82,radius*.18,null,'#ffffff',2)
   if(p<.36)oval(0,-14,82*(1-p*2),45*(1-p*2),'#fffbd1bb')
   for(let j=0;j<(small?5:22);j++){
    const angle=j*2.4,d=radius*(.5+j%5*.17)
    const u=Math.cos(angle)*d,v=-Math.abs(Math.sin(angle))*d+95*p*p
    line(j%2?light:base,2+j%4,u,v,u*.84,v+9)
   }
  }
  c.restore()
 }
 c.restore()
}
