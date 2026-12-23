const growth41=()=>saved.pets41?.[saved.studio?.wear?.pal]||0
const stage41=()=>evolution39(growth41())
const item39=i=>hub.extras[i-43]
function pace39(){return saved.studio?.wear.ride?1.12:1}
function drawStudio39(t){
 const kit=saved.studio?.wear
 if(!kit)return 0
 const lift=kit.ride?32-Math.sin(t*4)*3:0
 c.save();c.translate(px,545-py)
 if(facing<0)c.scale(-1,1)
 for(const k of ['trace','ring','ride','pal','plume','strike','banner']){
  if(k==='plume')c.translate(0,-lift)
  if(!kit[k])continue
  const item=item39(kit[k])
  if(!item)continue
  const flip=k==='banner'&&facing<0
  if(flip)c.scale(-1,1)
  layer39(c,item,t,stage41(),k==='trace'?moving:k!=='strike'||swing>0||voyage?.battle?.delay>0)
  if(flip)c.scale(-1,1)
 }
 c.restore()
 return lift
}
function studio39(filter='全部'){
 const room=saved.studio??={owned:[],wear:{},tiles:{}}
 const ids=room.owned.filter(i=>item39(i)?.[4]!=='decor')
 const tabs=['全部',...new Set(ids.map(i=>item39(i)[3]))]
 const next=goals39[stage41()+1]
 modal('星光衣橱',`<div style="font-size:15px;line-height:1.6">出战伙伴 · ${forms39[stage41()]}期　成长 ${growth41()} · 训练独立答对每题每天 +1
 <br>${next?`再获 ${next-growth41()} 点进化，扩大五六年级拾取范围`:'已达星冠期'} · 坐骑加速 12%<br>
 ${tabs.map((v,i)=>`<button data-tab="${i}" style="opacity:${v===filter?1:.7}">${v}</button>`).join('')}
 <div id="closet39" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(136px,1fr));gap:6px;margin:10px 0">
 ${ids.filter(i=>filter==='全部'||item39(i)[3]===filter).map(i=>{
  const [icon,name,,,k]=item39(i),on=room.wear[k]===i
  const xp=saved.pets41?.[i]||0
  return `<button data-wear="${i}" style="margin:0;${on?'background:#ffdf90;color:#422d14':''}">${icon} ${name}<br>${k==='pal'?forms39[evolution39(xp)]+'期 · '+xp+' ':''}${on?'✓ 卸下':'装备'}</button>`
 }).join('')||'在学习商城兑换新品，首次兑换自动穿戴。'}</div></div>`,
 [['布置庭院',()=>garden39(),true],['经典收藏',academyCloset],['返回冒险',closePanel]])
 for(const el of $('panel').querySelectorAll('[data-tab]'))el.onclick=()=>studio39(tabs[+el.dataset.tab])
 for(const el of $('closet39').querySelectorAll('button'))el.onclick=()=>{
  const i=+el.dataset.wear,k=item39(i)[4]
  if(room.wear[k]===i)delete room.wear[k];else room.wear[k]=i
  save();studio39(filter)
 }
}
function garden39(selected=null){
 const room=saved.studio??={owned:[],wear:{},tiles:{}},tiles=room.tiles
 const objects=room.owned.filter(i=>item39(i)?.[4]==='decor')
 const pets=room.owned.filter(i=>item39(i)?.[4]==='pal')
 const display=room.visitor??room.wear.pal??pets[0]
 modal('我的星光庭院',`<style>
 #yard39{display:grid;grid-template-columns:repeat(6,1fr);padding:6px;background:linear-gradient(#8ddcf4,#ffefbc 22%,#9bd677 22%,#52aa85);border-radius:16px}
 #yard39 button{box-sizing:border-box;min-height:39px;margin:1px;padding:2px;font-size:27px;background:#ffffff20;box-shadow:none;border:1px dashed #ffffff87}
 #yard39 button.picked{background:#ffe48d}
 @keyframes roam39{from{transform:translateX(-80px)}to{transform:translateX(80px)}}
 #pal39{display:inline-block;animation:roam39 5s ease-in-out infinite alternate;font-size:29px}
 </style><small>${selected?item39(selected)[1]+' · 点目标格移动或交换':'点装饰再点目标格移动，可交换位置。'}</small>
 <div id="yard39">${Array.from({length:30},(_,k)=>`<button data-cell="${k}" class="${selected&&tiles[k]===selected?'picked':''}">${item39(tiles[k])?.[0]||' '}</button>`).join('')}</div>
 ${pets.length?`<div style="text-align:center"><span id="pal39">${item39(display)?.[0]||''}</span></div>`:''}
 <div id="shelf39">${objects.filter(i=>!Object.values(tiles).includes(i)).map(i=>`<button data-place="${i}">${item39(i)[0]} ${item39(i)[1]}</button>`).join('')}</div>
 <small>${objects.length}/30 件装饰 · 学习商城「庭院」兑换</small>`,
 [...(selected?[['收回仓库',()=>{for(const k in tiles)if(tiles[k]===selected)delete tiles[k];save();garden39()}],['取消选择',()=>garden39()]]:[]),
 ...(pets.length?[['抚摸伙伴',()=>{ $('pal39').textContent=item39(display)[0]+'💕';say('伙伴开心地蹭了蹭你！')}]]:[]),
 ...(pets.length>1?[['换只伙伴',()=>{room.visitor=pets[(pets.indexOf(display)+1)%pets.length];save();garden39()}]]:[]),
 ['星光衣橱',()=>studio39()],['返回冒险',closePanel,true]])
 for(const el of $('shelf39').children)el.onclick=()=>garden39(+el.dataset.place)
 for(const el of $('yard39').children)el.onclick=()=>{
  const k=el.dataset.cell
  if(!selected)return tiles[k]&&garden39(tiles[k])
  const old=Object.keys(tiles).find(x=>tiles[x]===selected)
  if(old!=null){if(tiles[k])tiles[old]=tiles[k];else delete tiles[old]}
  tiles[k]=selected;save();garden39()
 }
}
