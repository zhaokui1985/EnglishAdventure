function rankCost(){return hub.policy.skillCost47}
function coinCount47(){return saved.coins47||0}
function spend47(kind,id,previous){
 const cost=kind==='coin'?hub.policy.coinCost47:rankCost()
 if(hub.study.points<cost){alert(`还差 ${cost-hub.study.points} 学习积分。可在训练营答题赚取积分。`);return false}
 if(!hub.canSpend(cost)){alert('已超出家长设置的每日积分限额。');return false}
 const label=kind==='coin'?'兑换 1 枚复活币':`将「${abilities()[id][0]}」升至 ${previous+1} 级`
 if(!confirm(`花费 ${cost} 学习积分${label}？\n当前 ${hub.study.points} 分，消费后剩余 ${hub.study.points-cost} 分。`))return false
 save()
 if(!hub.spend47(saved,kind,id,previous,cost,label)){
  alert('余额、限额或技能等级已变化，未扣积分。')
  return false
 }
 return true
}
function raiseSkill(id){
 if(saved.fallen47||!Number.isInteger(id)||!abilities()[id])return
 const rank=skillRank(id)
 if(rank>=10||level()<abilities()[id][3])return
 if(spend47('skill',id,rank)){
  training(id)
  notice45(`技能升级 · ${abilities()[id][0]} Lv.${rank+1}`,`剩余 ${hub.study.points} 学习积分`)
 }
}
function exchange47(back){
 if(spend47('coin',null,coinCount47()))back()
}
function track47(ok){
 const id=$('panel').querySelector('[data-doc47]')?.dataset.doc47
 if(!id)return
 const ids=(saved.wrong47||[]).filter(v=>v!==id)
 if(!ok)ids.unshift(id)
 saved.wrong47=ids.slice(0,200)
}
function down47(){
 if(saved.fallen47)return
 life=0
 if(voyage?.battle){
  voyage.battle.streak=0
  huntLog().chain=0
 }
 saved.fallen47={streak:0,recent:[]}
 save();hub.flush47()
 reviveMenu47()
}
function reviveModal47(title,body,actions,answers=0){
 modal(title,`<section id="revive47">${body}</section>`,actions,answers,true)
}
function reviveMenu47(){
 const state=saved.fallen47
 if(!state)return
 const cost=hub.policy.coinCost47,price=coinCount47()
 const need=hub.policy.reviveCount47
 const actions=[]
 if(price)actions.push(['消耗 1 枚复活币 · 原地满血',()=>restore47(true),true])
 else actions.push([`兑换 1 枚复活币 · ${cost} 积分`,()=>exchange47(reviveMenu47)])
 actions.push([`知识复活 · 连对 ${need} 题`,()=>question47(),true])
 reviveModal47('体力耗尽 · 选择复活方式',`
  <p>复活币 × ${price}　学习积分 ${hub.study.points}</p>
  <p>使用复活币立即满血。没有复活币也可免费答题复活，优先复习错题。答错会重新计数。</p>
  <progress max="${need}" value="${state.streak}"></progress>　已连对 ${state.streak}/${need}
  <p><small>两种方式都会回满生命，获得 3 秒保护。回家庭中心会保留待复活状态。</small></p>`,actions)
}
function restore47(coin){
 const state=saved.fallen47
 if(!state||!hub.live())return
 if(coin){
  if(!coinCount47())return reviveMenu47()
  saved.coins47--
 }else if(state.streak<hub.policy.reviveCount47)return
 delete saved.fallen47
 life=maxHP();grace=3;danger=0;flash=0
 if(voyage?.battle){voyage.battle.grace=3;voyage.battle.held=false}
 save();hub.flush47()
 closePanel()
 notice45('满血复活',`${coin?'复活币 −1':'知识挑战成功'} · 获得 3 秒保护`)
}
function question47(){
 const state=saved.fallen47
 if(!state)return
 const need=hub.policy.reviveCount47
 if(state.streak>=need)return restore47(false)
 const all=hub.bank.filter(x=>hub.terms.includes(x.g))
 // Omit ambiguous prompts from the recovery quiz when alternatives exist.
 const clear=all.filter(x=>x.guide46?.[1]?.length)
 const pool=clear.length?clear:all
 const weak=pool.filter(x=>hub.study.log?.[x.id]?.wrong||saved.wrong47?.includes(x.id)||
   Object.values(saved.isles||{}).some(log=>log.campMiss?.[x.id]))
 const fresh=list=>list.filter(x=>!state.recent.includes(x.id))
 const candidates=[fresh(weak),fresh(pool),pool.filter(x=>x.id!==state.recent[0]),pool].find(a=>a.length)
 const x=pool.find(x=>x.id===state.pending)||candidates[Math.floor(Math.random()*candidates.length)]
 state.pending=x.id
 save()
 let done=false
 function choose(v){
  if(done||saved.fallen47!==state||state.pending!==x.id||!hub.live())return
  done=true
  const ok=v===x.a
  state.streak=ok?state.streak+1:0
  delete state.pending
  state.recent=[x.id,...state.recent.filter(id=>id!==x.id)].slice(0,Math.min(6,Math.max(0,pool.length-1)))
  if(!ok)track47(false)
  if(state.streak>=need)return restore47(false)
  save();hub.flush47()
  if(ok)return question47()
  reviveModal47('本题未答对 · 重新计数',`<p>${escape41(x.q)}</p>
   <p>参考答案：${escape41(x.a)}</p><small>${escape41(x.h||'')}</small>`,
   [['继续答题',question47,true],['选择复活方式',reviveMenu47]])
 }
 const choices=shuffledStudy([...(x.o||[])])
 const prompt=[x.p,x.context,x.q].filter(Boolean).join('\n')
 reviveModal47(`知识复活 · 连对 ${state.streak}/${need}`,
  `<small>${escape41(x.g)} · ${escape41(x.t)}　${weak.includes(x)?'错题复习':'文档练习'}</small>
   <div class="spell"><b style="white-space:pre-line">${escape41(prompt)}</b></div>
   <small>答错清零，不消耗积分。${choices.length?'':'多个空按顺序用空格隔开。'}</small>`,
  [...choices.map(v=>[v,()=>choose(v)]),['选择复活方式',reviveMenu47]],choices.length)
 if(!choices.length)typed45(x.a,choose)
 setupAdventureHint($('panel').querySelector('.spell b'),x)
}
