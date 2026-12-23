$('mall44').onclick=$('skyMall44').onclick=()=>suppliesShop()
function tabs44(active){
 return `<div class="mallTabs44">⭐ ${hub.study.points} 积分　🪙 ${saved.gold} 金币<br>${['积分兑换','金币装备','旅行补给'].map((name,i)=>`<button data-tab44="${i}" aria-pressed="${active===i}">${name}</button>`).join('')}</div>`
}
$('panel').addEventListener('click',e=>{
 const tab=e.target.closest('[data-tab44]')
 if(tab)[()=>suppliesShop(),()=>gearShop(),equipment][+tab.dataset.tab44]()
})
function labels44(){
 modal('头顶显示','称号优先显示每日委托中佩戴的称号，未佩戴时显示学习称号。',
  [...['角色名字','称号','名字和称号','隐藏'].map((name,i)=>[
   ((saved.label44??0)===i?'✓ ':'')+name,()=>{saved.label44=i;save();closePanel()},(saved.label44??0)===i
  ]),['返回游戏',closePanel]])
}
function drawLabel44(x,y){
 const mode=saved.label44??0
 if(mode===3)return
 const name=saved.nickname||'小信使',title=saved.isles?.[6]?.expedition?.title||hub.title||'英语学徒'
 const lines=mode===2?[title,name]:[mode===1?title:name]
 c.save()
 c.font='bold 18px system-ui'
 c.textAlign='center'
 c.textBaseline='middle'
 lines.forEach((line,i)=>{
  const w=Math.min(240,c.measureText(line).width)+24,cy=y-30*(lines.length-i-1)
  box(x-w/2,cy-14,w,28,12,'#282039e6')
  c.fillStyle=mode===1||mode===2&&!i?'#ffdf85':'#fff'
  c.fillText(line,x,cy,240)
 })
 c.restore()
}
function tiers44(set){
 return `<p>${set.name}套装<br>${set.tiers.map((t,i)=>`${2*i+2} 件 · ${relicLine(t)}`).join('<br>')}</p>`
}
function reserve44(back){
 modal('暂存装备','背包腾出空格后自动收取。',[
  ['返回背包',back],
  ...saved.reserve.map(id=>[itemName(id),()=>modal(itemName(id),stats44(id),[['返回暂存',()=>reserve44(back)]])])
 ])
}
function stats44(id){
 const it=items[id]
 return `<b>${it.name}</b><p>${it.positions.map(s=>slots[s]).join(' / ')} · ${grades[it.grade||0]} · 强化 +${it.plus||0} · 战力 ${gearScoreOf(id)}</p>${effect(id)}${it.setId==null?'':tiers44(relicSets[it.setId])}`
}
