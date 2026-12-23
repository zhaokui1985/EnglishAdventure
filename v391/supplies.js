// Preserve each catalog ID: prices, purchases, wishes and outfits use these indices.
function suppliesShop(message='',group='全部',page=0){
 const list=hub.supplies.map(i=>i<43?catalog[i]:item39(i))
 const groups=['全部','心愿','可兑换',...new Set(list.map(x=>x[3]))]
 const points=hub.study.points
 const reason=i=>hub.limit(i)||(points<hub.prices[i]?'差 '+(hub.prices[i]-points)+' 分':!hub.canSpend(hub.prices[i])?'超过今日限额':'')
 const wishes=new Set([hub.study.wish,...(hub.study.favs39||[])])
 const ids=hub.supplies.filter(i=>group==='全部'||group===list[i][3]||group==='心愿'&&wishes.has(i)||group==='可兑换'&&!reason(i))
 const pages=Math.max(1,Math.ceil(ids.length/12))
 page=Math.min(page,pages-1)
 const back=()=>suppliesShop('',group,page)
 function detail(i){
  const [icon,name,,category,k,,cap]=list[i],cost=hub.prices[i],locked=reason(i)
  const usage=i>=43?k==='decor'?'收入庭院，空位已满时请从仓库布置。':'自动穿戴，可在星光衣橱卸下。':
   ['补给','套装','家园','宠物','外观'].includes(category)?'在学习收藏中使用或穿戴。':'购买后直接到账。'
  const actions=[['取消',back]]
  if(!locked)actions.push(['确认购买',()=>{
   if(!hub.buySupply(saved,i,cost))return suppliesShop('余额、限购或价格已变化，请重新确认。',group,page)
   coinSound()
   suppliesShop('已到账：'+name+'。'+usage,group,page)
  },true])
  modal('确认购买',`<b>${icon} ${name}</b><br>${i>=43&&k!=='decor'?'<canvas id="try40" width="540" height="446" style="position:static;display:block;width:min(240px,90%);height:auto;margin:auto;background:#183453;border-radius:18px"></canvas>':''}
   <small>${cap?(cap>0?'每天':'每周')+'限购 '+Math.abs(cap)+' 次':'永久收藏'} · ${usage}</small>
   <p>${cost} 分 · ${locked||`购买后剩余 ${points-cost} 分`}</p>`,actions)
  if($('try40'))previewOutfit40($('try40'),i)
 }
 modal('学习积分商店',`<div>⭐ ${points} 分　${group} ${ids.length} / ${list.length} 件</div>
 <small>${message||'点击商品看详情，确认后才扣分。限购与训练营共用。'}</small>
 <div style="margin:8px auto"><select id="storeGroup" aria-label="商品分类" style="max-width:50%;font-size:16px;padding:6px">${groups.map(t=>`<option ${t===group?'selected':''}>${t}</option>`).join('')}</select>
 <button id="prev40" ${page?'':'disabled'}>‹</button>${page+1}/${pages}<button id="next40" ${page+1<pages?'':'disabled'}>›</button></div>
 <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:5px">
 ${ids.slice(page*12,page*12+12).map(i=>`<button data-good="${i}" style="margin:0;font-size:14px;min-height:50px">${list[i][0]} ${list[i][1]}<br>${hub.prices[i]} 分 ${reason(i)}</button>`).join('')||'当前分类暂无商品。'}</div>`,
 [['星光衣橱',()=>studio39()],['学习收藏',academyCloset],['装备店',()=>gearShop()],['返回游戏',closePanel]])
 $('storeGroup').onchange=e=>suppliesShop('',e.target.value)
 $('prev40').onclick=()=>suppliesShop('',group,page-1)
 $('next40').onclick=()=>suppliesShop('',group,page+1)
 for(const el of $('panel').querySelectorAll('[data-good]'))el.onclick=()=>detail(+el.dataset.good)
}
function previewOutfit40(canvas,id,draft=null){
 const ctx=canvas.getContext('2d'),item=item39(id)
 const wear={...saved.studio?.wear}
 if(item)wear[item[4]]=id
 let last=-100
 function frame(ms){
  if(!canvas.isConnected||$('shade').hidden||!hub.live())return
  requestAnimationFrame(frame)
  if(ms-last<66)return
  last=ms
  const t=ms/1000,old=c,room=saved.studio,oldStyle=saved.face40
  ctx.setTransform(2,0,0,2,270,408);ctx.clearRect(-135,-204,270,223)
  try{
   saved.studio={wear};c=ctx
   if(draft)saved.face40=draft
   for(const key of ['trace','ring','ride','pal','plume','strike','banner']){
    if(key==='plume'&&wear.ride)ctx.translate(0,-32+3*Math.sin(t*4))
     if(wear[key])layer39(ctx,item39(wear[key]),t,stage41())
   }
   const action=draft?.action||'走路'
   const cast=action==='攻击'?{start:performance.now()-ms%1200,skill:true}:null
   drawHero(saved.job,t,action==='走路',false,cast)
   if(wear.crown)layer39(ctx,item39(wear.crown),t)
  }finally{saved.studio=room;saved.face40=oldStyle;c=old}
 }
 requestAnimationFrame(frame)
}
