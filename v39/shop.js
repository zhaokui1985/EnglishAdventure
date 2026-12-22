catalog.push(...hub.extras)
const themes39=['#516572','#207553','#2268a6','#8740b3','#a55112','#b52f54']
const tips39={
 pal:'跟随冒险，在五、六年级自动拾取附近掉落。掌握题数达到 30、100、300、500 时改变外观并扩大拾取范围。',
 ride:'骑乘后地面移动速度提高 12%，保留原有跳跃和关卡规则。',
 crown:'主题头饰搭配同色衣装，卸下后恢复原来的配色。',plume:'随角色动作扇动的彩色羽翼。',
 ring:'脚下环绕旋转的光环。',strike:'挥击时出现的弧光，不改变伤害。',
 trace:'移动时留下逐渐消散的脚印。',banner:'显示在冒险角色上方的称号。',
 decor:'庭院摆件，可移动、交换位置、收回仓库。'
}
const savedWishes39=()=>[...new Set([d.wish,...(d.favs39||[])])].filter(i=>Number.isInteger(i)&&catalog[i])
let filter39=-1
function goalLine39(){
 if(d.wish==null||!catalog[d.wish])return ''
 const [icon,name,p]=catalog[d.wish]
 return `<small>♥ ${icon} ${name} · ${p>d.points?'还差 '+(p-d.points)+' 分':'积分已够'} </small>`
}
function heart39(i,mainGoal=false){
 const ids=savedWishes39()
 d.favs39=ids.filter(v=>v!==i)
 if(mainGoal||!ids.includes(i))d.favs39.unshift(i)
 d.wish=d.favs39[0]??null
 save()
 shop(tab,true)
}
function afterBuy39(i){
 d.favs39=savedWishes39().filter(v=>v!==i)
 d.wish=d.favs39[0]??null
 if(i>=43)owned39.add(i)
 shop('奖励码')
}
const owned39=new Set(hub.game.studio?.owned||[])
function shop(category=tab,retain=false){
 const y=retain?scrollY:0
 if(!retain)filter39=-1
 tab=category
 if(['成就','奖励码'].includes(category))return classicShop(category)
 const tabs=['推荐','心愿','已收藏',...new Set(catalog.slice(43).map(v=>v[3])),...new Set(catalog.slice(0,43).map(v=>v[3])),'全部','成就','奖励码']
 const wishes=savedWishes39()
 const ids=category==='推荐'?[67,69,101,126,139,163,181,196,219,43,88,89,113,128,148,168,184,214,40,42,0,1,8,13,18,26,32,33,36]:
 category==='心愿'?wishes:catalog.map((_,i)=>i).filter(i=>category==='全部'||catalog[i][3]===category||category==='已收藏'&&(owned39.has(i)||!!hub.game.collection?.[i]))
 const list=ids.filter(i=>filter39<0||catalog[i][7]===filter39)
 const cards=list.map(i=>{
  const [icon,name,p,group,k,,cap,r]=catalog[i],locked=owned39.has(i)?'已收藏':limit(i)
  const tone=themes39[r]||themes39[0]
  return `<article class="tile goods39" style="--ink:${tone}">
   <div class="row"><small class="fill">${r==null?group:ranks39[r]+' · '+group.replace('武器特效','武技')}</small>
   <button aria-label="心愿 ${name}" onclick="heart39(${i})">${wishes.includes(i)?'♥':'♡'}</button></div>
   <button class="try39" onclick="preview39(${i})"><span>${icon}</span>${name}<small>${i>=43?'动态预览':'查看详情'} ↗</small></button>
   ${category==='心愿'&&i!==d.wish?`<button onclick="heart39(${i},true)">设为当前目标</button>`:''}
   <button class="on" ${locked?'disabled':''} onclick="buy(${i})">${locked||'★ '+p+' 兑换'}</button></article>`
 }).join('')
 $('#praise')?.remove()
 main.innerHTML=`<style>
 .mall39{background:radial-gradient(ellipse at top right,#37777a,transparent 60%),linear-gradient(115deg,#123f39,#23675c);color:white;border-radius:24px;padding:18px}
 .mall39>div{margin:0;width:100%;padding:4px 0}.mall39 progress{max-width:220px;width:35%;margin-right:8px;vertical-align:middle}
 .mall39 strong{font-size:30px;color:#ffe29c}.mall39 small{color:#d0f4e8}.mall39 button{background:#fff8dd;color:#16443d}
 .tabs39{display:flex;gap:7px;flex-wrap:wrap;margin:12px 0}.tabs39 button{padding:9px 13px;min-height:38px}
 .merch39{display:grid;gap:12px;grid-template-columns:repeat(auto-fill,minmax(min(155px,45%),1fr))}
 .goods39{display:flex;flex-direction:column;gap:7px;border:1px solid #d6e4de;border-top:4px solid var(--ink);background:white;border-radius:18px;padding:10px;min-width:0}
 .goods39 .row{flex-wrap:nowrap}.goods39 .row button{font-size:22px;padding:5px 10px;color:#b43961}
 .goods39 small{color:var(--ink)}.try39{display:grid;place-items:center;gap:6px;padding:8px 1px;background:#f4f8f5;background:linear-gradient(white,color-mix(in srgb,var(--ink) 12%,white));color:#123f39;flex:1}
 .try39 span{font-size:42px;line-height:1.3}.try39 small{font-size:12px}
 #demo39{position:fixed;inset:0;z-index:1000;display:grid;place-items:center;background:#081f2caa;padding:14px;overflow:auto}
 #demo39 section{max-width:420px;width:100%;margin:auto;background:white;color:#143e37;padding:17px;border-radius:22px}
 #demo39 canvas{width:100%;max-height:32vh;object-fit:contain;border-radius:16px;background:linear-gradient(#102d49,#256d77)}
 </style><header class="mall39"><small>星光集市　/　${catalog.length} 件奖励</small>
 <div class="row"><strong class="fill">★ ${d.points}</strong><button onclick="shop('奖励码')">兑换记录</button><button onclick="home()">去学习</button></div>
 <small><progress max="177" value="${owned39.size}"></progress>新品 ${owned39.size}/177 · 兑换后自动装备，冒险菜单 → 星光衣橱</small></header>
 ${wish()}<div class="tabs39">${tabs.map(v=>`<button class="${v===tab?'on':''}" onclick="shop('${v}')">${v}</button>`).join('')}</div>
 ${ids.some(i=>i>=43)?`<div class="tabs39">${['全部品质',...ranks39].map((v,j)=>`<button class="${j-1===filter39?'on':''}" onclick="filter39=${j-1};shop(tab,true)">${v}</button>`).join('')}</div>`:''}
 <div class="merch39">${cards||'<section>这里还没有商品。换个分类或轻点 ♡ 收藏心愿。</section>'}</div>`
 scrollTo(0,y)
}
function preview39(i){
 const item=catalog[i],[icon,name,p,group,k,,cap,r]=item
 const locked=owned39.has(i)?'已收藏':limit(i)
 const count=Math.max(hub.mastered,d.best39||0)
 const el=document.createElement('div')
 el.id='demo39'
 el.innerHTML=`<section role="dialog" aria-label="商品预览">
 <div class="row"><b class="fill">${name} · ${ranks39[r]||group}</b><button id="done39">关闭</button></div>
 <canvas width="600" height="380"></canvas><p>${tips39[k]||group+' · '+(cap?(cap>0?'每天':'每周')+Math.abs(cap)+' 次':'永久收藏')}</p>
 ${k==='pal'?`<small>已掌握 ${count} 题 · ${forms39[evolution39(count)]}期</small><button id="grow39">预览进化</button>`:''}
 <div class="row"><button id="want39">${savedWishes39().includes(i)?'取消心愿':'♡ 加入心愿'}</button>
 <button id="get39" class="on fill" ${locked?'disabled':''}>${locked||'★ '+p+' 兑换'}</button></div></section>`
 main.append(el)
 el.querySelector('#done39').onclick=()=>el.remove()
 el.querySelector('#want39').onclick=()=>heart39(i)
 el.querySelector('#get39').onclick=()=>buy(i)
 let stage=evolution39(count)
 if(k==='pal')el.querySelector('#grow39').onclick=e=>{stage=(stage+1)%5;e.target.textContent='预览 · '+forms39[stage]+'期'}
 const ctx=el.querySelector('canvas').getContext('2d')
 ctx.setTransform(2,0,0,2,300,169)
 function frame(ms){
  if(!el.isConnected||!hub.live())return
  ctx.clearRect(-150,-169,300,190)
  const t=ms/1000
  const hero=i>=43&&k!=='decor'
  if(hero&&k!=='crown')layer39(ctx,item,t,stage)
  if(hero){
   ctx.save();ctx.translate(0,k==='ride'?-32+3*Math.sin(t*4):0)
   ctx.fillStyle=k==='crown'?fabric39(item):'#ffc26c';ctx.beginPath();ctx.roundRect(-18,-65,36,51,12);ctx.fill()
   ctx.fillStyle='#14354a';ctx.fillRect(-16,-20,12,18);ctx.fillRect(4,-20,12,18)
   ctx.font='49px system-ui';ctx.textAlign='center';ctx.fillText('🧑',0,-58)
   ctx.restore()
   if(k==='crown')layer39(ctx,item,t,stage)
  }else layer39(ctx,item,t,stage)
  requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
}
