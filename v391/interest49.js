const names49=['萌芽','成长','探索','挑战','大师']
function protected49(){
 return pace49()<0||!hub.policy.protect49?0:level()<=10?2:level()<=20?1:0
}
function rule49(key){
 const p=hub.policy
 if(pace49()<0)return key==='revive'?p.reviveCount47:hub.rules[key]
 const band=protected49()
 const value=({loss45:p.loss49,heal45:p.heal49,revive:p.reviveCount47})[key]??hub.rules[key]
 if(!band)return value
 if(key==='heal45')return Math.max(value,band===2?5:4)
 const ceiling={loss45:[5,2],hp:[80,60],hurt:[60,40],revive:[2,1]}[key]
 return ceiling?Math.min(value,ceiling[band-1]):Math.max(value,[150,200][band-1])
}
function classify49(ok){
 const root=$('panel').querySelector('[data-doc47]')
 if(!root)return false
 const id=root.dataset.doc47
 const repeat=root.dataset.tried49||saved.retry49===id
 saved.retry49=ok?null:id
 if(repeat){
  if(ok)say('坚持试到答对，真棒！')
  return true
 }
 root.dataset.tried49='1'
 const independent=!!ok&&!root.dataset.lookup43&&!root.dataset.help49
 ;(saved.results49??={})[id]=Number(independent)
 note49(saved,independent)
 if(ok)say(independent?'自己答对了，真棒！':'用线索找到答案了！')
 return false
}
function paceReport49(){
 const recent=saved.recent49||[]
 const rate=recent.length?Math.round(100*recent.reduce((a,b)=>a+b,0)/recent.length)+'%':'刚刚开始'
 modal('学习节奏 · '+names49[pace49()],`<p>最近 ${recent.length} 道冒险练习 · 独立首答 ${rate}</p>
 <p>${recent.map(x=>x?'🌟':'🌱').join(' ')}</p>
 <p>🌟 自己答对　🌱 正在学习<br>再试几次都可以，同一题重试不会再扣血。</p>
 <p>答错 −${rule49('loss45')}% · 答对 +${rule49('heal45')}% · 知识复活 ${rule49('revive')} 题</p>
 <small>${protected49()?'新手保护中 · ':''}${hub.policy.mode49==='auto'?'自动调节，每 5 题最多调整一档。':'家长已固定难度。'}</small>`,[['继续冒险',closePanel,true]])
}
