// The slot number is permanent. New cards do not share the legacy review ID space.
const extra43=__BANK43__
const topics43=g=>g===6?skyTopics:snowTopics
const originals43=(g,i)=>(g===6?skySets:snowSets)[i]
const cards43=(g,i)=>originals43(g,i).map(row=>['经典',...row]).concat(extra43[g][i])
function book43(g,i){
 const log=islandLog(g)
 const book=(log.maps43??={})[i]??={rows:{},turn:0,recent:[]}
 if(!book.migrated){
  const old=originals43(g,i)
  for(let j=0;j<old.length;j++){
   const id=i+12*j,passed=log.mastered.includes(id),wrong=log.review.includes(id)
   if(passed||wrong)book.rows[j]={passed,wrong,legacy:true,errors:Number(wrong)}
  }
  book.migrated=true
 }
 return book
}
function mapStats43(g,i){
 const rows=Object.values(book43(g,i).rows)
 const count=k=>rows.filter(r=>r[k]).length
 return {seen:rows.length,passed:count('passed'),solo:count('solo'),fluent:count('fluent'),long:count('long'),wrong:count('wrong')}
}
function mapRecord43(g,i,j,ok,retry,lookup=false){
 const book=book43(g,i),row=book.rows[j]??={},day=dayKey()
 if(!retry){
  book.turn++;book.recent=[j,...book.recent.filter(k=>k!==j)].slice(0,6)
 }
 row.turn=book.turn
 if(!ok){
  if(!retry)row.errors=(row.errors||0)+1
  delete row.legacy
  row.wrong=true;row.missedDay=day
  return
 }
 row.passed=true
 if(retry||lookup){row.wrong=true;row.missedDay=day;return}
 row.solo=true;row.wrong=false
 if(row.last===day)return
 if(row.fluent&&row.last<=dayKey(-30))row.long=true
 row.days=(row.days||0)+1
 row.last=day
 row.fluent=row.days>=3
 row.due=dayKey([1,3,7,14,30][Math.min(4,row.days-1)])
}
function legacyRecord43(g,id,ok,root){
 if(g<5||g>6||id<0||Math.floor(id/12)>=originals43(g,id%12).length)return
 mapRecord43(g,id%12,Math.floor(id/12),ok,!!root?.dataset.retry,!!root?.dataset.lookup43)
}
function pick43(g,i,boss=false,filter='',exclude=-1){
 const book=book43(g,i),today=dayKey(),cards=cards43(g,i)
 const pool=[]
 for(const [j,[kind]] of cards.entries()){
  const r=book.rows[j]
  if(j===exclude||filter==='待复习'&&!r?.wrong||filter&&filter!=='待复习'&&kind!==filter)continue
  const gap=book.turn-(r?.turn||0)
  const weak=r?.wrong&&(gap>=3||r.legacy||r.missedDay&&r.missedDay<today)
  const rank=weak?0:r?.due<=today&&!r.wrong?1:!r?(boss&&kind==='首领综合'?2:3):r.wrong?4:!r.solo?5:!r.fluent?6:!r.long?7:8
  const recent=book.recent.indexOf(j)
  pool.push({j,score:(recent>=0&&!weak?1000-recent*10:0)+rank*100-
   (weak?Math.min(15,r.errors||1)*3:0)+Math.random()*2})
 }
 return pool.sort((a,b)=>a.score-b.score)[0]?.j
}
function mapBattle43(g,i,enemy,holder,other){
 const j=holder.slot43??pick43(g,i,!enemy.hunt,'',other?.slot43)
 holder.slot43=j
 save()
 if(j<originals43(g,i).length){
  holder.id=i+12*j
  return lesson(g,holder.id,false,enemy)
 }
 mapQuiz43(g,i,j,enemy,holder)
}
function mapQuiz43(g,i,j,enemy=null,holder=null,filter=''){
 if(stageLocked(g,i))return blockedStage(g,i)
 const log=islandLog(g),book=book43(g,i),[kind,q,a,...wrong]=cards43(g,i)[j]
 const id=i+12*j,legacy=j<originals43(g,i).length,key=`map${g}:${i}:${j}`
 const fresh=!book.rows[j]?.passed,started=studyClock()
 const options=shuffledStudy([a,...wrong]),back=()=>mapDetails43(g,i)
 let attempts=0,done=false
 function choose(v){
  if(done)return
  const ok=v===a,root=$('panel').querySelector('.spell b')
  mapRecord43(g,i,j,ok,attempts>0||!!holder?.revealed43,!!root.dataset.lookup43)
  log.tries++
  adaptiveFirst(key,ok)
  if(legacy){
   if(ok&&!log.mastered.includes(id))log.mastered.push(id)
   if(!ok&&!log.review.includes(id))log.review.push(id)
   if(ok)log.review=log.review.filter(n=>n!==id)
  }
  if(g===5)noteSnowLesson(id,ok,started)
  else{
   const s=studyLog(),d=studyDay()
   d.tries++;d.correct+=Number(ok);s.total++
   d.first[legacy?'q'+id:key]??=ok
   if(!attempts)d.seconds+=Math.min(60,Math.max(0,(studyClock()-started)/1000))
   s.recent.push(Number(ok));s.recent=s.recent.slice(-10)
   for(const day in s.days)if(day<dayKey(-29))delete s.days[day]
  }
  if(!ok){
   attempts++
   if(enemy)voyage.battle.streak=huntLog().chain=0
   save()
   if(attempts<3){
    firstMiss(root)
    $('feedback43').textContent=`再想一想 · 第 ${attempts} 次尝试`
    return
   }
  }
  done=true
  if(enemy&&!ok){holder.revealed43=true;save()}
  if(enemy&&ok){
   delete holder.slot43;delete holder.revealed43
   chargeNova(key,enemy)
   if(g===6){expeditionDay().correct++;if(fresh)saved.gold+=2}
   return enemy.hunt?huntAnswer(enemy,key,true,a,fresh):skyAnswer(enemy,key,true,a,fresh)
  }
  save()
  const next=()=>{
   const n=pick43(g,i,false,filter)
   if(n==null)return back()
   mapQuiz43(g,i,n,null,null,filter)
  }
  const msg=ok?(book.rows[j].wrong?'已答对，稍后再独立试试。':'首次作答正确！'):'已加入本站待复习。'
  modal(ok?'答对啦':'一起订正',`<p>${escape41(q)}</p><p>正确答案：${escape41(a)}</p>${msg}`,
   enemy?[['重新作答',()=>mapQuiz43(g,i,j,enemy,holder),true],['返回战场',closePanel]]:
    [['下一题',next,true],['返回地图进度',back]])
 }
 const title=enemy?(enemy.hunt?(enemy.elite?'精英破盾':'猎场挑战'):enemy.type.name+' · 破盾'):'本站练习'
 const scene=g===5&&j>=52&&j<56?snowScenes[i][0]:null
 const prompt=scene?`Mia: ${scene[2]}\nPip: ${scene[3]}\n${q}`:q
 modal(title+' · '+kind,`<small>${topics43(g)[i]} · 第 ${j+1}/100 题</small>
 <div class="spell">${enemy?starPrompt(enemy,key):''}<b style="white-space:pre-line;line-height:1.45">${escape41(prompt)}</b></div>
 <div id="feedback43" role="status"></div>`,
 [...options.map(o=>[o,()=>choose(o)]),[enemy?'离开':'返回地图进度',enemy?closePanel:back]],options.length)
 const root=$('panel').querySelector('.spell b')
 setupAdventureHint(root,g,kind==='拼写'?'s':kind==='语序'?'order':['阅读','首领综合'].includes(kind)?'r':'',a)
}
function mapDetails43(g,i){
 const s=mapStats43(g,i),locked=stageLocked(g,i)
 const kinds=[...new Set(cards43(g,i).map(row=>row[0]))]
 const practice=(filter='')=>{
  const j=pick43(g,i,false,filter)
  if(j!=null)mapQuiz43(g,i,j,null,null,filter)
 }
 modal(`${districts[g][i]} · ${topics43(g)[i]}`,`<p>已学 ${s.seen}/100　答对 ${s.passed}　独立答对 ${s.solo}<br>
 熟练 ${s.fluent}　长期掌握 ${s.long}　待复习 ${s.wrong}<br>
 守卫击败 ${islandLog(g).guards[i]?.kills||0} 次</p>
 <progress max="100" value="${s.solo}"></progress> 独立掌握 ${s.solo}%
 <p><small>独立指本轮首答正确且未查词。跨 3 天独立答对为熟练，熟练后间隔至少 30 天再次独立答对为长期掌握。旧档只计已知答题记录。练习不发战斗奖励，不要求刷满。</small></p>
 <div class="route" id="mapPicker43"></div>`,
 [...(locked?[]:[['进入猎场',()=>embark(g,dock(i,g)),true],['智能练习',()=>practice()],
  ...(s.wrong?[['复习错题',()=>practice('待复习')]]:[]),...kinds.map(k=>[k,()=>practice(k)])]),
 ['返回路线',()=>routePage(g)]])
 districts[g].forEach((name,k)=>{
  const btn=document.createElement('button')
  btn.textContent=`${k+1} · ${topics43(g)[k]} ${mapStats43(g,k).passed}/100`
  btn.disabled=k===i;btn.onclick=()=>mapDetails43(g,k)
  $('mapPicker43').append(btn)
 })
}
