function suppliesShop(message=''){
 const points=hub.study.points
 const actions=hub.supplies.map(i=>{
  const [icon,name]=catalog[i],cost=hub.prices[i]
  const reason=cost>points?'积分不足':!hub.canSpend(cost)?'超过今日限额':''
  return [`${icon} ${name} · ${cost} 分${reason?' · '+reason:''}`,()=>{
   if(reason)return suppliesShop(reason)
   modal('确认购买',`<p>${icon} ${name}</p><p>使用 ${cost} 学习积分，剩余 ${points-cost} 分。</p>`,[
    ['取消',()=>suppliesShop()],['确认购买',()=>{
     if(!hub.buySupply(saved,i,cost))return suppliesShop('余额或限额不足，请重新确认。')
     coinSound()
     suppliesShop('已到账：'+name)
    },true]])
  }]
 })
 modal('学习积分商店',`<p>⭐ ${points} 学习积分　🪙 ${saved.gold} 金币　💎 ${saved.gems||0} 宝石</p>
 <p>${message||'任务金币可直接在装备店使用。这里用训练积分购买，药水和护盾可在学习收藏中使用。'}</p>`,
 [...actions,['装备店',()=>gearShop()],['返回游戏',closePanel]])
}
