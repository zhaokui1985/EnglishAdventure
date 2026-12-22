// Original creature illustrations in a 100-unit view box, cached at 3x.
const creatureImages=new Map()
const creatureColors=['#a4deff','#83c8ff','#54ccff','#25b5b3','#558dea','#be76ef','#754cad','#f06432','#ff8040','#be784e','#b6cfe7','#ff6336','#42b88e','#ffc043']
function creatureImage(type){
 const key=type.mask+':'+type.tint+':'+(type.bookId>=17)
 if(creatureImages.has(key))return creatureImages.get(key)
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=300
 const ctx=canvas.getContext('2d'),id=type.mask
 ctx.scale(3,3);ctx.lineJoin=ctx.lineCap='round'
 const ink='#252341',white='#fffdf4',gold='#ffb52d',pink='#ff9288',blue='#415584'
 const coat=type.tint||creatureColors[id]
 function shade(color,f){
  const n=parseInt(color.slice(1),16)
  return 'rgb('+[16,8,0].map((s,i)=>Math.round(((n>>s)&255)*(1-Math.abs(f))+(f>0?255:[23,21,64][i])*Math.abs(f))).join(',')+')'
 }
 const dark=shade(coat,-.46),light=shade(coat,.56)
 function paint(shape,color,width){
  if(color){ctx.fillStyle=color;ctx.fill(shape)}
  if(width){ctx.strokeStyle=ink;ctx.lineWidth=width;ctx.stroke(shape)}
 }
 function path(d,color,width=2.6){paint(new Path2D(d),color,width)}
 function line(d,color=ink,w=2){ctx.lineWidth=w;ctx.strokeStyle=color;ctx.stroke(new Path2D(d))}
 function oval(x,y,rx,ry,color,w=0,angle=0){
  const p=new Path2D();p.ellipse(x,y,rx,ry,angle,0,Math.PI*2);paint(p,color,w)
 }
 function gem(x,y,rx,ry,color,w=2.6){
  const g=ctx.createRadialGradient(x-rx*.32,y-ry*.47,1,x,y,Math.max(rx,ry)*1.08)
  g.addColorStop(0,shade(color,.62));g.addColorStop(.55,color);g.addColorStop(1,shade(color,-.42))
  oval(x,y,rx,ry,g,w)
 }
 function pair(fn){ctx.save();fn();ctx.translate(100,0);ctx.scale(-1,1);fn();ctx.restore()}
 function eye(x,y,s=1){
  oval(x,y,5*s,6.7*s,ink);oval(x,y+2.8*s,3.2*s,2.3*s,'#536fa2')
  oval(x-1.5*s,y-2.7*s,1.95*s,2.1*s,white);oval(x+1.8*s,y+1.5*s,.85*s,.85*s,white)
 }
 function shine(x,y,s=1){ctx.save();ctx.translate(x,y);ctx.scale(s,s);path('M0 -7 Q1 -1 6 0 Q1 1 0 7 Q-1 1 -6 0 Q-1 -1 0 -7',white,0);ctx.restore()}
 function happy(y){
  pair(()=>{eye(36,y);oval(29,y+7,5,2.4,pink)})
  line(`M45 ${y+5} q5 6 10 0`)
 }
 if(id===0){
  pair(()=>line('M30 69 L12 50 M17 55 L8 56 M16 54 L17 44','#664331',4))
  gem(50,71,31,24,coat)
  path('M59 59 Q80 57 82 84 L73 81 L69 89 L56 64','#e54154')
  gem(50,53,26,9,'#e74154');gem(50,35,24,21,'#e1f5ff')
  path('M28 23 L25 6 L40 16 L49 4 L58 16 L75 7 L71 23 Q50 17 28 23',coat)
  gem(50,16,4,5,gold,1.5);happy(34)
  path('M51 37 L32 42 L51 44 Q56 41 51 37','#ff8635',1.6)
  for(const y of [68,81])gem(50,y,3.3,3.3,blue,1.4)
 }else if(id===1||id===9){
  if(id===1){
   path('M59 81 C103 86 99 39 83 17 Q84 36 67 41 Q83 42 75 57 L55 63',coat)
   path('M83 19 Q85 34 69 41 L80 39 L78 47 L87 42 L93 48 Q93 30 83 19',white,0)
   path('M65 75 Q87 71 89 53 Q93 78 65 79',dark,0)
  }else{
   path('M71 69 Q86 44 94 52 Q92 70 71 69',white)
   for(const d of ['M31 34 Q18 21 23 6 M23 18 L12 12','M47 34 Q61 22 56 5 M56 17 L68 10']){
    line(d,ink,8);line(d,gold,4)
   }
  }
  for(const x of [34,48,67,77])gem(x,82,6,12,x%2?dark:coat)
  gem(57,68,28,18,coat)
  for(const x of [61,70,77])oval(x,61+x%3*3,2.5,2,white)
  ctx.save();ctx.translate(39,47);ctx.scale(1,id===9?.84:1)
  for(const sign of [-1,1]){
   ctx.save();ctx.scale(sign,1)
   path('M9 -12 Q20 -29 31 -30 Q32 -9 21 0',coat)
   path('M15 -10 L27 -24 L23 -7',pink,0);ctx.restore()
  }
  path('M-26 -1 Q-21 -20 0 -19 Q23 -18 26 -1 L32 6 L25 6 L30 12 Q0 33 -30 12 L-25 6 L-32 6 Z',coat)
  path('M-26 6 Q-12 3 0 11 Q14 1 26 7 Q2 33 -26 6',white,0)
  eye(-13,0);eye(12,0);oval(-1,10,4,2.8,ink);line('M-1 12 Q-3 17 -7 14 M-1 12 Q2 17 5 14',ink,1.4)
  ctx.restore()
 }else if([2,5,6].includes(id)){
  pair(()=>{
   if(id===5){
    path('M46 56 C-4 29 4 94 29 87 Q42 84 46 56',dark)
    path('M45 60 C15 68 1 31 6 12 Q39 14 45 60',coat)
    path('M38 51 Q16 49 12 21 Q33 26 38 51',light,0)
    gem(24,37,7,9,blue,1.8);shine(24,36,.8);gem(27,72,6,6,gold,1.4)
    line('M47 40 Q35 14 42 12');oval(42,12,3,3,gold,1)
   }else{
    path('M41 54 Q27 15 8 20 L12 28 Q0 43 6 74 Q16 57 23 71 Q29 59 42 76 Z',dark)
    path('M38 54 L13 29 Q6 39 6 63 L16 50 L22 64 L26 51 L38 65 Z',coat,1.4)
    line('M13 30 L26 51 M13 30 L16 50',light,1.7)
    path('M34 47 L31 21 Q46 27 47 43',coat)
    path('M36 40 L35 28 L43 39',pink,0)
   }
  })
  gem(50,71,14,17,dark);oval(50,74,8,9,light)
  gem(50,54,21,18,coat)
  pair(()=>{eye(40,52,.87);if(id!==5)path('M42 61 L46 68 L48 61',white,1.3)})
  line('M45 60 Q50 63 55 60')
  if(id===2)path('M42 38 L50 21 L58 38 L50 45 Z','#b5ffff',1.8)
  if(id===6)pair(()=>line('M34 44 L45 48','#ff6569',3))
 }else if(id===3||id===11){
  const fire=id===11
  path('M48 70 Q79 64 94 35 Q98 58 84 69 L96 65 Q80 90 46 84',fire?gold:dark)
  path('M43 67 Q49 29 84 7 L81 25 L94 19 Q91 34 79 41 L90 39 Q78 60 43 67',coat)
  line('M51 58 Q72 42 80 23 M61 55 L80 41',light,3)
  gem(44,66,26,21,coat);oval(36,70,15,13,white)
  path('M28 40 Q19 23 37 8 L37 24 L53 12 L47 34',fire?gold:light)
  gem(33,47,22,19,fire?coat:'#fff4cf')
  path('M19 46 Q4 45 4 59 Q10 54 22 56',gold)
  eye(28,46);line('M20 37 L35 42',ink,3)
  path('M46 55 Q64 69 83 56 Q80 70 66 71 L72 76 Q49 78 46 55',dark)
  line('M50 60 Q58 68 72 65',light,2)
  for(const x of [30,44])oval(x,87,7,4,gold,1.8)
 }else if(id===4||id===8){
  path('M65 60 Q71 25 94 23 Q97 44 85 53 Q98 63 93 82 Q73 83 65 60',coat)
  line('M73 56 L89 36 M74 61 L88 72',light,3)
  if(id===8)path('M24 35 Q41 12 63 19 L57 25 L71 31 L55 42',coat)
  else{
   line('M39 36 Q36 12 20 18 M39 34 Q46 9 57 15','#53c6ff',5)
   for(const [x,y] of [[17,22],[60,19],[43,8]])gem(x,y,3,4,'#50c6f9',1)
  }
  gem(42,57,36,28,id===8?'#fff2cc':coat)
  if(id===8){
   path('M14 41 Q30 24 45 33 Q47 46 35 51 Q22 47 14 41 M52 34 Q73 39 75 56 L65 67 Q48 56 52 34',coat,0)
  }
  path('M8 63 Q33 76 76 57 Q70 82 44 84 Q15 82 8 63',white,0)
  eye(25,54);oval(30,63,6,3,pink);line('M9 62 Q15 67 20 61')
  path('M43 61 Q45 83 65 79 Q64 66 43 61',coat,2)
  oval(36,38,9,3,'#ffffffaa',0,-.17)
 }else if(id===7){
  for(const x of [15,34]){line(`M25 69 L${x} 36`,ink,5);gem(x,36,5,5,gold,1.8)}
  gem(62,51,30,31,dark)
  line('M82 67 C100 32 52 12 41 43 C31 71 75 79 74 52 Q72 36 57 44 Q49 51 60 55',coat,7)
  line('M83 47 L74 52 M50 26 L54 42 M43 57 L35 61',gold,2)
  path('M7 70 Q7 49 25 50 Q42 50 44 71 Q66 82 94 79 Q91 94 36 91 Q8 91 7 70',coat)
  eye(17,66,.75);eye(32,66,.75);line('M21 74 Q25 78 29 74')
  line('M17 84 Q39 92 80 85',light,3)
 }else if(id===10){
  pair(()=>oval(38,88,9,5,gold,2))
  gem(50,61,33,30,coat);oval(50,67,22,21,white)
  pair(()=>{
   path('M25 54 Q7 62 12 85 Q30 83 32 61',dark)
   path('M23 37 L17 11 Q36 19 43 32',coat)
   line('M37 70 l5 4 l5 -4 M43 79 l4 3 l3 -3',dark,1.8)
  })
  gem(50,42,34,25,coat)
  pair(()=>{oval(35,43,15,16,white);gem(36,43,11,12,gold,1.6);eye(36,43,1.24)})
  path('M44 53 L50 49 L56 53 L50 61 Z',gold,1.6)
 }else if(id===12){
  path('M6 26 Q29 19 50 33 Q71 19 94 26 L94 87 Q71 79 50 91 Q28 80 6 87 Z',coat)
  pair(()=>{
   path('M11 21 Q34 12 50 30 L50 83 Q32 69 11 78 Z','#fff2cc',2)
   line('M17 32 Q29 28 42 35 M17 39 Q28 35 38 40',dark,2)
   eye(33,53);oval(28,61,6,3,pink)
  })
  path('M68 72 L68 94 L74 88 L80 94 L80 71','#e24955',1.6)
  gem(50,65,7,7,gold,1.8);shine(50,65,.72)
 }else{
  gem(50,18,12,12,gold);oval(50,18,6,6,white,2)
  gem(50,83,10,11,gold)
  path('M13 72 Q24 62 24 46 Q25 23 50 23 Q75 23 76 46 Q76 62 87 72 Z',coat)
  path('M31 51 Q31 29 50 30 Q38 35 37 51',light,0)
  happy(51);gem(50,73,39,9,coat);oval(50,77,30,4,dark)
  shine(65,36)
 }
 if(type.bookId>=17){
  ctx.save();ctx.shadowColor='#ff9c15';ctx.shadowBlur=9
  shine(12,14,1.35);shine(90,9,.7);ctx.restore()
 }
 creatureImages.set(key,canvas)
 return canvas
}
function paintCreature(type,size){
 c.imageSmoothingEnabled=true
 c.imageSmoothingQuality='high'
 c.drawImage(creatureImage(type),-size/2,-size,size,size)
}
function creaturePortrait(type){
 const art=creatureImage(type)
 if(!art.portrait){
  const thumb=document.createElement('canvas')
  thumb.width=thumb.height=120
  const pen=thumb.getContext('2d')
  pen.imageSmoothingQuality='high'
  pen.drawImage(art,0,0,120,120)
  art.portrait=thumb.toDataURL()
 }
 return art.portrait
}
