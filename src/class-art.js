// Base attack reach, recovery, ordinary targets and class colours.
const combatRoles=[
 ['近战 · 重剑横扫',155,.34,4,'#ff6030','#ffdf79'],
 ['远程 · 星火法术',300,.36,2,'#8657ff','#8cfbff'],
 ['远程 · 追风连射',350,.27,2,'#00ab97','#b3ff97'],
 ['近战 · 双刃速攻',144,.21,2,'#ad46ff','#ff98ea'],
 ['中程 · 圣锤守护',212,.35,3,'#ffb725','#fff8be'],
 ['中程 · 电磁炮击',265,.30,3,'#128dff','#6affff']
]
function classReach(j,id){
 if(id<0)return combatRoles[j][1]
 return [
  [206,206,135,240,0,270,0,355],
  [320,365,210,405,0,300,0,455],
  [0,420,160,500,0,440,0,560],
  [0,190,195,315,180,245,0,310],
  [0,0,110,295,0,265,0,385],
  [320,330,165,355,0,285,0,425]
 ][j][id]
}
function fieldSkillNote(j,id){
 const [,,,,kind,mult,magic]=skillKits[j][id]
 const range=classReach(j,id)
 if(j===5&&id===0)return '8 秒内每秒自动射击 · 物攻 × 0.6 · 射程 320 · 伤害 +20%'
 if(j===3&&id===4)return `射程 ${range} · 物攻 × ${mult} · 每秒中毒 25%，持续 3 秒`
 if(kind==='dash')return `${j===2?'后撤':'前冲'} ${range}${skillKits[j][id][5]?` · 物攻 × ${skillKits[j][id][5]}`:''} · 保护 1.2 秒（秘境内原地保护）`
 if(kind==='guard')return `清除飞弹 · 保护 ${id===0?(j===3?6:5):j===4?4:3} 秒`
 if(kind==='control')return `距离 ${range} · 打断并暂停攻击 5 秒`
 if(kind==='heal')return `恢复 ${mult} 生命 · 保护 1.4 秒`
 if(kind==='buff')return j===4?'恢复 3 生命 · 保护 3 秒':j===2&&id===0?'8 秒内射程 +90':(j<2?`恢复 ${j+2} 生命 · `:'')+'8 秒内伤害 +20%'
 const extra=id===1?['保护 2 秒','打断 2 秒','恢复 1 生命','保护 2 秒','','打断 2 秒'][j]:
  id===5&&[0,1,5].includes(j)?`打断 ${j===1?3:2} 秒`:j===4&&id===7?'恢复 2 生命':''
 return `距离 ${range} · ${magic?'魔攻':'攻击'} × ${mult}${extra?' · '+extra:''}`
}
function avatar(canvas,j,time,alert=false){
 const old=c
 try{
  c=canvas.getContext('2d')
  c.setTransform(canvas.width/144,0,0,canvas.height/144,72,76)
  c.clearRect(-72,-76,144,144)
  const t=novaMotion.matches?1:time,ink='#281d40',gold='#ffda78'
  const [, , , ,accent,shine]=combatRoles[j]
  const skin=['#ffdbba','#da976a','#995c49'][look[0]]
  const hair=['#603044','#364a91','#ab305c'][look[1]]
  const cloth=[accent,'#4a5499','#116b7c'][((saved.outfits[j]||0)+look[3])%3]
  const aura=c.createRadialGradient(0,-12,5,0,-12,86)
  aura.addColorStop(0,shine);aura.addColorStop(.68,accent);aura.addColorStop(1,'#22204a')
  c.fillStyle=aura;c.fillRect(-72,-76,144,144)
  for(let i=0;i<8;i++){
   const theta=t*.38+i*.785
   line('#ffffff47',5,0,0,110*Math.cos(theta),110*Math.sin(theta))
  }
  c.translate(0,1.6*Math.sin(t*2.8))
  egg(0,2,54,59,hair,ink,4)
  egg(0,70,61,28,cloth,ink,4)
  path('M-40 46L-6 65L0 46L7 65L40 46L27 76H-29Z',ink,gold,3)
  c.rotate(.035*Math.sin(t*2))
  for(const s of [-1,1])egg(s*46,15,9,12,skin,ink,3)
  egg(0,7,47,44,skin,ink,3)
  path('M-49 18Q-65 -37 -24 -51Q30 -73 52 -18L48 17L33 -10L25 2L16 -20Q1 -4 -16 -3L-9 -17Q-31 0 -39 -2Z',hair,ink,3)
  path('M-40 -21Q-24 -44 12 -40Q-20 -35 -40 -21','#ffffff52')
  const blink=t%4.1<.14
  for(const s of [-1,1]){
   const x=s*20
   oval(x*1.53,27,8,3.8,'#f4738277')
   line(ink,3,x-8*s,alert?7:2,x+7*s,alert?1:0)
   if(blink)line(ink,4,x-7,17,x,19,x+7,17)
   else{
    egg(x,16,9,12,'#fff',ink,2)
    const u=x+Math.sin(t*1.3)*1.4
    oval(u,16,7.4,10,ink);oval(u,21,5,4,accent)
    oval(u-2,11,3.6,4,'white');oval(u+3,17,1.5,1.5,'white')
   }
  }
  if(j===3){
   path('M-44 23Q0 36 44 23L32 48L0 58L-32 48Z',ink,accent,3)
   line(shine,2,-16,39,0,46,16,39)
  }else if(alert)egg(0,36,4,5,ink)
  else path('M-9 33Q0 37 9 33Q0 49 -9 33Z','#ee6d7a',ink,2)
  if(j===1){
   path('M-50 -34Q-35 -81 21 -74L54 -52L20 -56L45 -26Z',cloth,ink,4)
   egg(0,-30,67,12,cloth,ink,4,-.08)
   text('✦',7,-27,34,gold)
  }else if(j===5){
   for(const s of [-1,1]){
    egg(s*53,11,10,20,ink,shine,3)
    egg(s*23,-31,23,19,ink,gold,4)
    egg(s*23,-31,15,12,'#2587ba',shine,2)
    line('white',3,s*23-5,-31,s*23+2,-37)
   }
  }else{
   path('M-52 -27Q0 -48 52 -27L48 -12Q0 -30 -48 -12Z',cloth,ink,3)
   for(const s of [-1,1]){
    c.save();c.scale(s,1)
    if(j===0)path('M27 -28L56 -58L50 -33L63 -39L45 -14Z',gold,ink,3)
    if(j===2||j===4)path('M35 -22Q57 -29 66 -58L66 -34L54 -23L64 -24L48 -11Z',j===2?shine:'white',ink,2)
    if(j===3)path('M36 -31L54 -66L54 -18Z',cloth,ink,3)
    c.restore()
   }
   path(j===4?'M-31 -26L-35 -53L-14 -40L0 -68L14 -40L35 -53L31 -26L0 -15Z':'M0 -49L15 -32L0 -15L-15 -32Z',gold,ink,3)
   egg(0,-32,6,8,accent,'white',2)
  }
  text('✦',-53,39,14+4*Math.sin(t*3),shine)
 }finally{c=old}
}
function tickFaces(t){
 if(tickFaces.next>t)return
 tickFaces.next=t+1/15
 const badge=$('heroBadge'),portrait=$('classFace')
 if(voyage?.battle&&$('shade').hidden)avatar(badge,saved.job,t,life*3<=maxHP())
 if(portrait&&!$('shade').hidden)avatar(portrait,Number($('profession')?.value??saved.job),t)
}
const classFace='<canvas id="classFace" width="288" height="288" aria-label="职业头像"></canvas>'
function classCast(j,id,sx,sy,x,y,p,dir){
 if(p>=1)return
 const kind=id<0?'basic':skillKits[j][id][4]
 const [, , , ,color,light]=combatRoles[j]
 const basic=id<0,ult=id===7,q=Math.min(1,p*1.8)
 const r=basic?36:ult?108:68
 const beam=(w,...v)=>{line(color,w,...v);line(light,w*.5,...v);line('#ffffff',Math.max(1,w*.18),...v)}
 c.save()
 c.globalAlpha=Math.min(1,(1-p)*3)
 if(kind==='buff'||kind==='guard'||kind==='heal'||kind==='control'){
  c.translate(sx,sy)
  const radius=kind==='control'?classReach(j,id)*q:54+q*27
  egg(0,54,radius,radius*.22,color+'3a',light,4)
  if(kind==='guard')egg(0,0,58,76,color+'42',light,4)
  for(let k=0;k<8;k++){
   const a=k*pi/4+p*3
   text(kind==='heal'?'✚':kind==='control'?'❄':kind==='guard'?'⬡':'✦',Math.cos(a)*radius,Math.sin(a)*radius*.26+45-102*p,25,kind==='heal'?'#75ffac':light)
  }
  if(j===5&&id===0)for(const s of [-1,1]){box(s*50-16,-75,32,18,6,'#192a55');oval(s*50,-66,7,6,light)}
 }else if(kind==='dash'){
  for(let k=0;k<7;k++){
   const z=k/7
   egg(sx+(x-sx)*z,sy+(y-sy)*z,8+10*p,44*(1-p)+8,color+'39',light,2)
  }
 }else{
  const tx=sx+(x-sx)*q,ty=sy+(y-sy)*q
  if(j===0||j===3&&id!==3){
   const count=basic?1:ult?6:id===1?2:3
   for(let k=0;k<count;k++){
    c.save();c.translate(x,y);c.scale(dir,1)
    c.rotate((j===0?-1:1)*(.45-p*1.4)+k*pi/count)
    c.scale(r/65,r/65)
    path('M-114 38Q0 -89 106 -11Q3 -52 -114 38Z',color,light,3)
    path('M-85 16Q0 -72 86 -20Q0 -58 -85 16Z','white')
    c.restore()
   }
   if(j===0&&id===5)for(let k=-2;k<=2;k++)beam(9,x+k*42,y+44,x+k*50,y-80*q)
  }else if(j===1){
   if(id===3||ult){
    for(let k=ult?-2:0;k<=(ult?2:0);k++){
     const xx=x+k*48,h=420*(1-q)
     if(ult){line('#ff6538aa',28,xx+60,y-h-170,xx,y-h);oval(xx,y-h,19,24,'#ffe65a')}
     else beam(17,xx+25,y-520,xx-27,y-160,xx+18,y-194,xx,y)
    }
   }else if(id===5){
    for(let k=0;k<10;k++)at(x,y,1,()=>{c.rotate(k*pi/5);path(`M-10 0L0 ${-132*q}L10 0Z`,'#50dafe',light,2)})
   }else{
    const fire=id===1
    line(fire?'#ff63169c':color+'99',basic?10:24,sx,sy,tx,ty)
    oval(tx,ty,r*.44,r*.44,fire?'#ff6731':color);oval(tx,ty,r*.27,r*.27,fire?'#fff0a1':light)
   }
  }else if(j===2){
   for(let k=basic?0:-2;k<=(basic?0:2);k++){
    const rain=id===5,ax=rain?x+k*35:tx,ay=rain?y-330*(1-q):ty+k*(id===1?21:7)
    c.save();c.translate(ax,ay);c.rotate(rain?pi/2:Math.atan2(y-sy,x-sx))
    beam(ult?12:5,ult?-260:-82,0,0,0)
    path('M10 0L-15 -9L-9 0L-15 9Z','white',light,2);c.restore()
   }
  }else if(j===3){
   at(tx,ty,1,()=>{c.rotate(p*20);path('M0 -42L8 -8L42 0L8 8L0 42L-8 8L-42 0L-8 -8Z',color,light,4)})
  }else if(j===4){
   if(basic)beam(10,sx,sy,tx,ty)
   else if(id===3)at(x,y-225*(1-q),1,()=>{beam(14,0,-104,0,5);box(-48,-24,96,46,7,'#a96622');box(-43,-21,86,38,6,light);text('✦',0,10,30,color)})
   else for(const k of [-1,0,1])beam(ult?31:14,x+k*49,y-460,x+k*49,y+24)
  }else{
   if(id===3||id===5){
    for(let k=0;k<10;k++){
     const z=k/10
     beam(8,sx+(x-sx)*z,sy+(y-sy)*z,sx+(x-sx)*(z+.05),sy+(y-sy)*z+23*Math.sin(k*4+p*22),sx+(x-sx)*(z+.1),sy+(y-sy)*(z+.1))
    }
   }else{
    beam(ult?42:basic?7:19,ult?x:sx,ult?y-680:sy,ult?x:tx,ult?y:ty)
    if(!basic)for(const s of [-1,1])for(const d of [-1,1])line(light,5,x+s*42,y+25*d,x+s*42,y+42*d,x+s*25,y+42*d)
   }
  }
  if(p>.26){
   egg(x,y,r*p,r*p*.72,color+'22',light,3)
   for(let k=0;k<(basic?5:12);k++){
    const a=k*2.4,l=r*p*(1+k%3*.42)
    line(k%2?light:'white',3,x+Math.cos(a)*l,y+Math.sin(a)*l,x+Math.cos(a)*l*.72,y+Math.sin(a)*l*.72)
   }
  }
 }
 c.restore()
}
