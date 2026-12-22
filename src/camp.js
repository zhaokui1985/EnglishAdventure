// Keep camp IDs separate from the numeric IDs used for island progress and reviews.
const campRows=g=>campBank.filter(x=>x.g.startsWith(g===5?'五':'六'))
const ticketCount=()=>Number.isSafeInteger(saved.novaTickets)&&saved.novaTickets>0?saved.novaTickets:0
function campPraise(message){
 $('campPraise')?.remove()
 const el=document.createElement('aside')
 el.id='campPraise';el.setAttribute('role','status')
 el.style.cssText='position:fixed;top:7%;left:50%;transform:translateX(-50%);max-width:86vw;text-align:center;pointer-events:none;z-index:9999;border:3px solid #ffbf39;background:#fffae2;color:#442654;border-radius:20px;padding:10px 18px;font:bold 17px system-ui;box-shadow:0 5px 22px #24123433'
 el.textContent='🌟 '+message
 document.body.append(el)
 setTimeout(()=>el.remove(),1500)
}
async function redeemNova(){
 if(typeof academyRedeem==='function')return academyRedeem()
 const code=(prompt('请输入训练营的 16 位天罚券奖励码')||'').replace(/[-\s]/g,'').toUpperCase()
 if(!code)return
 const key=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(code))),x=>x.toString(16).padStart(2,'0')).join('')
 const n=novaCodes[key]
 if(!n)return alert('未找到天罚券。其他奖励请使用训练营的冒险联动版。')
 if(saved.academyUsed?.includes(key))return alert('这个角色已领取。')
 if(!confirm(`给角色 ${profile} 号增加 ${n} 次天罚？`))return
 const next={...saved,step,novaTickets:ticketCount()+n,academyUsed:[...(saved.academyUsed||[]),key]}
 try{localStorage.setItem(profileKey(profile),JSON.stringify(next))}catch{return alert('无法保存，未兑换。')}
 Object.assign(saved,next)
 alert(`已领取，剩余 ${ticketCount()} 次。`)
}
function choiceRows(g){
 return campRows(g).filter(x=>x.o?.length>=2&&(typeof hub==='undefined'||hub.terms.includes(x.g)))
}
function campPage(g){
 const rows=campRows(g),log=islandLog(g)
 const count=rows.filter(x=>log.campDone?.[x.id]).length
 modal('训练营同步题',`<p>${g} 年级 · 已答对 ${count} / ${rows.length} 题</p>
  <p>普通猎场轮流出现原题和同年级选择题，错题怪和首领保留原题。学习积分只在训练营发放。</p>
  <p>⚡ 天罚券 × ${ticketCount()} · 在冰雪岛、天空岛按 U 或点职业大招。满能量优先，能量不足自动用券，不扣现有能量。</p>`,
  [...(choiceRows(g).length?[[`选择题专练 · ${choiceRows(g).length} 题`,()=>campPractice(g,'choice')]]:[]),
   ...[...new Set(rows.map(x=>x.g))].map(term=>[term+' · '+rows.filter(x=>x.g===term).length+' 题',()=>campPractice(g,term)]),
   ['兑换天罚券',async()=>{await redeemNova();campPage(g)}],['返回路线',()=>routePage(g)]])
}
function pickCamp(g,term){
 const log=islandLog(g),rows=term==='choice'?choiceRows(g):campRows(g).filter(x=>!term||x.g===term)
 const due=rows.filter(x=>log.campMiss?.[x.id]&&x.id!==log.campLast)
 const fresh=rows.filter(x=>!log.campDone?.[x.id]&&x.id!==log.campLast)
 const pool=term==='choice'&&fresh.length?fresh:due.length?due:fresh.length?fresh:rows.filter(x=>x.id!==log.campLast)
 return pool[Math.floor(Math.random()*pool.length)]||rows[0]
}
function campPractice(g,term){campQuiz(g,pickCamp(g,term),null,term)}
function campCard(x){
 if(x.o)return {prompt:x.q,answer:x.a,options:[...x.o]}
 // Retain the original prompt and show the intended expression as a spelling clue.
 const text=x.a.split(' / ')[0],letters=[...text.matchAll(/[a-z]/gi)]
 const at=letters[Math.floor(letters.length*.55)].index
 const answer=text[at],alphabet=answer===answer.toUpperCase()?'ABCDEFGHIJKLMNOPQRSTUVWXYZ':'abcdefghijklmnopqrstuvwxyz'
 const options=[answer]
 for(const offset of [5,13])options.push(alphabet[(alphabet.indexOf(answer)+offset)%26])
 return {prompt:x.q+'<br>补出方框里的字母：'+text.slice(0,at)+' □ '+text.slice(at+1),answer,options}
}
function campQuiz(g,x,enemy=null,term=x.g){
 const log=islandLog(g),card=campCard(x),key='camp:'+x.id
 const options=card.options
 for(let i=options.length-1;i>0;i--){
  const k=Math.floor(Math.random()*(i+1));[options[i],options[k]]=[options[k],options[i]]
 }
 let done=false
 function choose(value){
  if(done)return
  const ok=value===card.answer
  log.campLast=x.id
  if(!ok){
   ;(log.campMiss??={})[x.id]=true
   if(enemy)voyage.battle.streak=huntLog().chain=0
   save()
   if(firstMiss($('panel').querySelector('.spell b')))return
  }
  done=true
  const fresh=!log.campDone?.[x.id]
  if(ok){
   ;(log.campDone??={})[x.id]=true
   if(log.campMiss)delete log.campMiss[x.id]
   if(enemy||fresh)chargeNova(key,enemy)
   else campPraise('复习正确！')
   if(enemy){
    if(fresh)saved.gold+=2
    return huntAnswer(enemy,key,true,x.a,fresh)
   }
  }
  save()
  if(enemy&&!ok){
   skyHurt(enemy,true,x.a)
   if($('panel').querySelector('.spell b')==null)return
  }
  modal(ok?'答对了！':'一起看线索',`<p>${x.q}</p><p>参考答案：${x.a}</p><small>${x.h||''}</small>`,
   [[ok?'下一题':'再试一次',()=>ok?campPractice(g,term):campQuiz(g,x,enemy,term),true],
    [enemy?'返回猎场':'返回同步题',enemy?closePanel:()=>campPage(g)]])
 }
 modal(`训练营 · ${x.g} · ${x.t}`,`${x.p?`<p>${x.p}</p><small>阅读判断：T 正确，F 错误</small>`:''}<div class="spell">${enemy||!log.campDone?.[x.id]?starPrompt(enemy,key):'已掌握 · 复习'}<b>${card.prompt}</b></div>${x.context?`<p>情境：${x.context}</p>`:''}`,
  [...options.map(v=>[v,()=>choose(v)]),['离开',enemy?closePanel:()=>campPage(g)]],options.length)
 setupAdventureHint($('panel').querySelector('.spell b'),g,x.p?'r':'')
}
