const strikes41=[
 ['横斩','回锋','挑斩','重劈','剑气'],
 ['星火','双星','炎球','落雷','元素爆破'],
 ['速射','双箭','三连','穿云','爆裂箭'],
 ['左刺','右刺','双刀','回旋','影袭'],
 ['锤击','盾击','横扫','光冲','圣裁'],
 ['点射','连射','散射','导弹','能量炮']
]
function chain41(a){
 const b=a.battle,n=b.time<b.chainEnd41?(b.chain41+1)%5:0
 b.chain41=n;b.chainEnd41=b.time+1.25
 b.action.step41=n
 return [1,1.04,1.09,1.14,1.45][n]
}
function pose41(j){
 const b=voyage?.battle,f=b?.action,n=f?.step41
 if(n==null||f.j!==j)return
 const p=(b.time-f.at)/f.duration
 if(p<0||p>=1)return
 const k=Math.sin(Math.PI*p)
 c.translate([12,2,-5,17,6,-8][j]*k*(n+1)/5,-[2,5,11,17,8][n]*k)
 c.rotate([.13,-.16,-.25,.34,.2][n]*k*(j===3?1.6:1))
}
function strikesDraw41(b){
 const f=b.action,n=f?.step41
 if(n==null)return
 const {j,sx,sy,x,y,dir}=f,p=(b.time-f.at)/f.duration
 if(p<0||p>=1)return
 const color=['#ffaf56','#bb97ff','#affe9d','#eea1ff','#ffdd65','#62ecff'][j]
 const u=sx+(x-sx)*p,v=sy+(y-sy)*p
 text(`${n+1} · ${strikes41[j][n]}`,sx,sy-106,18,color)
 c.save();c.globalAlpha=1-p*.6
 if(j===0||j===3){
  for(let i=0;i<(j===3?2:1);i++){
   c.beginPath();const angle=(n+i)*1.1+p*3
   c.arc(u,v,25+6*n+7*i,angle,angle+1.7+n*.35)
   c.strokeStyle=i?milk:color;c.lineWidth=6;c.stroke()
  }
 }else if(j===1){
  if(n===3)line(color,6,x,y-150,x-20,y-75,x+9,y-85,x,y)
  else for(let i=0;i<(n===1?2:1);i++)oval(u,v+i*23,9+n*4,9+n*4,n===2?'#ff843e':color)
 }else if(j===4){
  const size=12+8*n
  line(color,8,u-size,v,u+size,v);line(milk,5,u,v-size,u,v+size)
 }else{
  for(let i=0;i<([1,2,3,1,1][n]);i++){
   const h=v+(i-n/2)*13*(n<3)
   line(color,3+n*2,u-dir*(18+n*9),h,u,h)
   if(j===2)line(milk,3,u-dir*8,h-6,u,h,u-dir*8,h+6)
   else oval(u,h,8+n,5+n,color)
  }
 }
 if(n===4)for(let i=0;i<8;i++)sparkle(x+Math.cos(i*.785)*60*p,y+Math.sin(i*.785)*60*p,.65)
 c.restore()
}
function tactic41(a,m){
 const t=a.battle.time
 if(m.type.mode==='dash'&&m.flash>0&&t>=(m.evade41||0)&&Math.abs(a.x-m.x)<70){
  m.evade41=t+4
  m.x=Math.max(m.home-95,Math.min(m.home+95,a.x+32*(Math.sign(a.x-m.x)||1)))
  m.wind=0;m.rest=.5
 }
 if(m.type.mode==='bolt'&&Math.abs(a.y-m.base)<65&&Math.abs(a.x-m.x)<205&&!m.rest&&!m.wind&&!m.flash){
  m.wind=1;m.target41=a.x
 }
}
function boss41(a,m){
 const b=a.battle,t=b.time,ice=a.g===5,stage=Math.min(2,Math.floor(m.phase/2))
 if(m.stage41!==stage){
  m.stage41=stage;m.next41=t+1;m.zone41=null
 }
 if(!m.zone41&&t>=m.next41&&Math.abs(a.x-m.x)<420){
  const gap=ice?115:140
  const offsets=stage===0?[0]:stage===1?[-gap,gap]:[-gap,0,gap]
  m.zone41={at:t,end:t+1.65-stage*.12,r:ice?36:48,
   xs:offsets.map(v=>a.x+v),name:(ice?['冰锥','双冰柱','极寒风暴']:['龙尾','双陨石','龙焰爆发'])[stage]}
 }
 const z=m.zone41
 if(z&&t>=z.end){
  m.zone41=null;m.next41=t+3-stage*.6
  b.impact41={...z,ice}
  if(z.xs.some(x=>Math.abs(x-a.x)<=z.r)&&(ice||stage===1||a.y<85))skyHurt(m)
 }
}
function royal41(a,m,x,y){
 const ice=a.g===5,k=m.stage41||0,t=a.battle.time,color=ice?'#81efff':'#ffae45'
 text(['Ⅰ 初临','Ⅱ 展翼','Ⅲ 觉醒'][k],x,y-215,19,color)
 if(k)for(const s of [-1,1])at(x,y-86,1,()=>{
  c.scale(s,1);c.rotate(.13*Math.sin(t*6))
  path('M15 0 Q74 -80 122 -70 L96 -32 111 -38 70 5 78 7 16 25Z',k===2?'#ffe160':color,plum,3)
 })
 if(ice)at(x,y,1,()=>{
  path('M-13 -98L-58 -8 0 0 58 -8 13 -98Z','#3075bd',milk,3)
  for(let i=-2;i<=2;i++)line(color,4,0,-85,i*20,-10)
  egg(0,-104,29,28,'#ffddbe',plum,3)
  for(const s of [-1,1])oval(10*s,-102,4,6,plum)
  path('M-32 -116L-36 -145 -13 -132 0 -155 14 -132 36 -145 30 -116Z',color,milk,3)
  line(milk,5,46,-27,53,-115);sparkle(53,-115,1.4)
 })
 const z=m.zone41
 if(z)for(const u of z.xs){
  oval(u,538,z.r,10,'#ff4040ad')
  text(z.name+' !',u,489,17,'#a81829')
  box(u-z.r,510,z.r*2*(z.end-t)/(z.end-z.at),5,2,'#ff553e')
 }
}
function effects41(a){
 const b=a.battle,z=b.impact41
 strikesDraw41(b)
 if(z&&b.time-z.end<.35)for(const x of z.xs)line(z.ice?'#a5faff':'#ffab44',z.r*1.6,x,540,x,360)
 for(const f of b.pick41||[]){
  const p=(b.time-f.at)/.32
  if(p>=0&&p<1)text(f.icon,f.x+(a.x-f.x)*p,515-f.y+(f.y-a.y)*p-62*Math.sin(p*Math.PI),23)
 }
}
