// Only adventure uses HP; store the fraction for changes of class.
function change45(rate,ok){
 const points=ok?(hub.rules.heal45??2):-(hub.rules.loss45??10)
 return Math.max(0,Math.min(1,Math.round((rate+points/100)*1e6)/1e6))
}
function art45(item){
 const src=hub.art45[item[0]],hue=(item[1].codePointAt(0)*13+item[1].length*17)%360
 return `<span style="display:grid;place-items:center;margin:4px auto 8px;width:100%;border-radius:18px;background:radial-gradient(ellipse at 50% 25%,#fff9db,transparent 65%),linear-gradient(135deg,hsl(${hue},74%,91%),hsl(${hue+38},80%,77%));box-shadow:inset 0 0 0 2px #ffffff90"><img alt="" width="86" height="86" style="position:static;object-fit:contain;filter:drop-shadow(0 6px 4px #24305140)" src="${src}"></span>`
}
const sprites45=new Map()
function draw45(ctx,icon,x,y,size){
 if(!hub.art45[icon])return false
 if(!sprites45.has(icon)){
  const im=new Image()
  im.src=hub.art45[icon]
  sprites45.set(icon,im)
 }
 const im=sprites45.get(icon)
 if(!im.naturalWidth)return false
 ctx.drawImage(im,x-size/2,y-size/2,size,size)
 return true
}
