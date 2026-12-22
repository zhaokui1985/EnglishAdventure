// Same layer geometry in the storefront and the two adventure renderers.
const ranks39=['普通','优秀','稀有','史诗','传说','神话']
const goals39=[0,30,100,300,500]
const evolution39=n=>goals39.filter(v=>v<=n).length-1
const forms39=['幼年','成长','闪耀','守护','星冠']
const fabric39=(item,light=46)=>`hsl(${(item[5]*47+165)%360},68%,${light}%)`
function layer39(ctx,item,t,stage=0,active=true){
 const [icon,name,,,kind,j]=item
 const hue=(j*47+165)%360
 const color=`hsl(${hue},85%,68%)`
 const wave=Math.sin(t*4),bob=wave*3
 ctx.save()
 ctx.textAlign='center';ctx.textBaseline='middle'
 const stamp=(x,y,size,glyph=icon)=>{
  ctx.font=`${size}px system-ui`;ctx.fillStyle='white';ctx.fillText(glyph,x,y)
 }
 ctx.lineWidth=3;ctx.strokeStyle=color;ctx.fillStyle=color
 switch(kind){
 case 'pal':
  ctx.translate(-86,-34+bob*2)
  if(stage>=2){
   ctx.beginPath();ctx.arc(0,0,23+stage*2,0,Math.PI*2);ctx.stroke()
   stamp(24*Math.cos(t*2),24*Math.sin(t*2),15,'✨')
  }
  if(stage>=3)for(const side of [-1,1])stamp(side*27,-5+bob,19,'✨')
  stamp(0,0,30+stage*5)
  if(stage===4)stamp(0,-29,21,'👑')
  break
 case 'ride':
  ctx.translate(0,-21+bob)
  ctx.scale(-1,1);stamp(0,0,69)
  break
 case 'crown':stamp(0,-119+bob,32);break
 case 'plume':
  for(const side of [-1,1]){
   ctx.save();ctx.scale(side,1);ctx.translate(15,-55);ctx.rotate(.24*wave)
   for(let k=0;k<3;k++){
    ctx.rotate(.36);ctx.fillStyle=`hsla(${hue+k*15},92%,${70+k*9}%,.88)`
    ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(0,-40,51-k*6,-65)
    ctx.quadraticCurveTo(55,-10,0,0);ctx.fill()
   }
   stamp(27,-30,23);ctx.restore()
  }
  break
 case 'ring':
  ctx.beginPath();ctx.ellipse(0,-4,55,11,0,0,Math.PI*2);ctx.stroke()
  for(let k=0;k<3;k++)stamp(Math.cos(t*2+2.094*k)*55,-7+11*Math.sin(t*2+2.094*k),17)
  break
 case 'trace':
  if(active)for(let k=0;k<4;k++){
   const p=(k+t*4)%4;ctx.globalAlpha=1-p/4;stamp(-20-p*24,-2+(k%2)*6,17)
  }
  break
 case 'strike':
  if(active){
   const a=Math.sin(t*15)*.76
   ctx.lineWidth=6;ctx.beginPath();ctx.arc(20,-55,58,a-1.2,a+.45);ctx.stroke()
   stamp(20+58*Math.cos(a),-55+58*Math.sin(a),29)
  }
  break
 case 'banner':
  ctx.fillStyle='#183747';ctx.fillRect(-54,-160,108,23)
  ctx.font='bold 14px system-ui';ctx.fillStyle='#ffe29a';ctx.fillText(icon+' '+name,0,-148)
  break
 default:stamp(0,-48+bob,72)
 }
 ctx.restore()
}
