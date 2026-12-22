// Stable keys: mission type, station number and item number. Never reorder.
const snowMissions=[
 ['失物招领','🧤|🧣|🧦','gloves|scarf|socks','手套|围巾|袜子','Please find the #.','These are my gloves.','这是我的手套。'],
 ['堆雪人','🥕|🍎|🍌','carrot|apple|banana','胡萝卜|苹果|香蕉','Bring me the #, please.','I am making a snowman.','我正在堆雪人。'],
 ['露营清单','⛺|🔦|🎒','tent|torch|schoolbag','帐篷|手电筒|书包','We need the #.','We will camp by the lake.','我们会在湖边露营。'],
 ['早起计划','🕕|🕖|🕗','six|seven|eight','六点|七点|八点','Set the clock for #.','I get up at seven.','我七点起床。'],
 ['生日派对','🎂|🎈|🎁','cake|balloon|gift','蛋糕|气球|礼物','Please bring the #.','My birthday is in May.','我的生日在五月。'],
 ['冰湖测量','10 cm|30 cm|40 cm','ten|thirty|forty','十厘米|三十厘米|四十厘米','Find the fish that is # centimetres long.','My fish is longer than yours.','我的鱼比你的长。'],
 ['整理书桌','🔑|🪙|📕','key|coin|book','钥匙|硬币|书','Put the # on the desk.','The key is under the book.','钥匙在书下面。'],
 ['指路小队','⬅️|⬆️|➡️','left|straight ahead|right','左转|直行|右转','Go # at the crossing.','Turn left at the park.','到了公园向左转。'],
 ['看医生','🦷|👂|👃','tooth|ear|nose','牙齿|耳朵|鼻子','My # hurts.','I need to see a dentist.','我需要去看牙医。'],
 ['雪地追踪','🐇|🐺|🐌','rabbit|wolf|snail','兔子|狼|蜗牛','Can you see the #?','The rabbit has a short tail.','兔子有一条短尾巴。'],
 ['厨房帮手','🥣|🥄|🥛','bowl|spoon|glass','碗|勺子|玻璃杯','Please wash the #.','We wash the dishes after dinner.','我们晚饭后洗碗。'],
 ['夜行向导','🏮|🕯️|🔦','lantern|candle|torch','灯笼|蜡烛|手电筒','Please take the #.','Meet me at the north gate.','在北门和我见面。']
].map(([title,icons,words,zh,line,sentence,translation])=>({
 title,icons:icons.split('|'),words:words.split('|'),zh:zh.split('|'),line,sentence,translation
}))
const labNames={listen:'听指令',order:'连词成句',spell:'拼写'}
function labLog(){
 const log=islandLog(5)
 return log.lab??={cards:{},days:{}}
}
function noteSnowLesson(id,ok,started){
 const days=islandLog(5).lessonDays??={}
 const day=days[dayKey()]??={first:{},attempts:0,seconds:0}
 day.first[id]??=ok
 day.attempts++
 day.seconds+=Math.min(60,Math.max(0,(studyClock()-started)/1000))
 for(const date in days)if(date<dayKey(-29))delete days[date]
}
function snowReport(){
 const log=islandLog(5),byStation=districts[5].map(()=>({count:0,correct:0}))
 let count=0,correct=0,seconds=0,attempts=0
 const week=Array.from({length:7},(_,j)=>{
  const date=dayKey(j-6),day=log.lessonDays?.[date]
  const entries=Object.entries(day?.first||{})
  const hits=entries.filter(([,ok])=>ok).length
  count+=entries.length;correct+=hits;seconds+=day?.seconds||0;attempts+=day?.attempts||0
  for(const [id,ok] of entries){
   const row=byStation[id%12]
   row.count++;row.correct+=Number(ok)
  }
  return `<div><b>${studyPercent(hits,entries.length)}</b><i style="height:${entries.length?hits/entries.length*55+3:3}px"></i>${date.slice(5)}<br>${entries.length}题</div>`
 }).join('')
 const weak=byStation.map(({count,correct},i)=>({i,count,correct})).filter(r=>r.count>r.correct)
  .sort((a,b)=>a.correct/a.count-b.correct/b.count).slice(0,3)
 const lab=Object.entries(labLog().days).filter(([date])=>date>=dayKey(-6)).flatMap(([,d])=>Object.values(d.first))
 modal('五年级 · 家长报告',`<p>近七天 · 岛上题库首答正确率 ${studyPercent(correct,count)}（${correct}/${count}）<br>提交 ${attempts} 次 · 约 ${Math.round(seconds/60)} 分钟</p>
 <div class="week">${week}</div>
 <p>建议复习的站点（首答正确 / 题数）<br>${weak.map(r=>`${districts[5][r.i]} · ${snowTopics[r.i]}　${r.correct}/${r.count}`).join('<br>')||(count?'本周首答全对':'还没有本周记录')}</p>
 <p>英语营独立首答 ${lab.filter(Boolean).length}/${lab.length} · 到期 ${labPool('review').length} 题</p>
 <small>岛上题库包含战斗、剧场、专项练习及错题复习，每天每题只取首次提交。单次答题前台用时最多计 60 秒。英语营另计，使用提示不算独立答对。仅记录更新后的学习活动。</small>`,
 [...(log.review.length?[[`复习岛上错题（${log.review.length}）`,()=>lesson(5,log.review[0],true)]]:[]),['英语营记录',labReport],['返回路线',()=>routePage(5)],['关闭',closePanel]])
}
function labPool(mode){
 const {cards}=labLog()
 const keys=[]
 for(let i=0;i<12;i++){
  if(stageLocked(5,i))continue
  for(const [kind,count] of [['listen',3],['order',1],['spell',10]]){
   for(let j=0;j<count;j++){
    const key=`${kind}:${i}:${j}`,record=cards[key]
    if(mode==='review'?record?.due<=dayKey():mode===kind)keys.push(key)
   }
  }
 }
 const rank=k=>!cards[k]?1:cards[k].due<=dayKey()?0:2
 return shuffledStudy(keys).sort((a,b)=>rank(a)-rank(b))
}
function labNote(key,ok,helped){
 const {days,cards}=labLog(),today=dayKey()
 const day=days[today]??={first:{},attempts:0}
 for(const date in days)if(date<dayKey(-29))delete days[date]
 day.attempts++
 const independent=ok&&!helped,first=day.first[key]==null
 if(first)day.first[key]=independent
 const old=cards[key]
 if(!independent)cards[key]={step:0,due:dayKey(1)}
 else if(!old||old.due<=today){
  const step=Math.min(3,(old?.step||0)+1)
  cards[key]={step,due:dayKey([0,1,3,7][step])}
 }
 if(first&&independent&&(!old||old.due<=today)){saved.gold++;coinSound()}
 save()
}
function snowLab(){
 const {days,cards}=labLog(),first=Object.values(days[dayKey()]?.first||{})
 const review=labPool('review').length
 const modes=Object.keys(labNames).filter(k=>labPool(k).length)
 modal('❄️ 冰雪英语营',`<p>今天独立首答正确 ${first.filter(Boolean).length}/${first.length} · 到期 ${review} 题</p>
 <small>每轮最多 5 题。新题或到期题独立首答正确 +1 金币。使用提示也能完成任务，明天再独立试一次。</small>
 <div class="labModes">${modes.map(k=>{
  const keys=labPool(k)
  return `<button data-mode="${k}">${({listen:'🎧',order:'🧩',spell:'✏️'})[k]} ${labNames[k]}<br><small>独立答对 ${keys.filter(key=>cards[key]?.step).length}/${keys.length}</small></button>`
 }).join('')||'暂无开放站点'}</div>`,
 [...(review?[[`复习到期题（${review}）`,()=>labRun('review'),true]]:[]),['小皮的委托',pipAlbum],['冰雪剧场',snowTheatre],['学习记录',labReport],['返回路线',()=>routePage(5)]])
 for(const b of $('panel').querySelectorAll('[data-mode]'))b.onclick=()=>labRun(b.dataset.mode)
}
function labReport(){
  const {days,cards}=labLog()
 const recent=Object.entries(days).filter(([date])=>date>=dayKey(-6))
 const rows=Object.entries(labNames).map(([kind,label])=>{
  const hits=recent.flatMap(([,d])=>Object.entries(d.first).filter(([k])=>k.startsWith(kind+':')))
  const count=hits.filter(([,ok])=>ok).length
  return `<p>${label} · ${hits.length?`${count}/${hits.length}（${Math.round(count*100/hits.length)}%）`:'还未练习'}</p>`
 })
 modal('英语营 · 近七天',`<small>只统计英语营。每天每题首次作答计算一次，使用提示计入练习，独立答对才计入正确。</small>${rows.join('')}
 <p>练习 ${recent.length} 天 · 共提交 ${recent.reduce((n,[,d])=>n+d.attempts,0)} 次</p>
 <small>累计 ${Object.values(cards).filter(c=>c.step===3).length} 题完成三次间隔验证。按 1、3、7 天复习，答错或用提示后次日再练。</small>`,[['返回英语营',snowLab]])
}
function labRun(mode,queue=labPool(mode).slice(0,5),mission=null){
 let n=0,score=0
 function step(){
  if(mission!==null&&n===queue.length)return pipQuest(mission)
  if(n===queue.length)return modal('本轮完成',`<p>独立答对 ${score}/${n} 题</p>`,[['返回英语营',snowLab,true],['查看记录',labReport]])
  const key=queue[n],[kind,x,y]=key.split(':'),i=Number(x),j=Number(y)
  if(stageLocked(5,i))return snowLab()
  const m=snowMissions[i],listening=kind==='listen',order=kind==='order'
  const [word,meaning,example]=snowPractice[i][j]
  const line=listening?m.line.replace('#',m.words[j]):order?m.sentence:word
  const clue=listening?m.zh[j]:order?m.translation:meaning
  const answer=order?line.slice(0,-1):word
  let helped=false,done=false,task
  function finish(ok,typed=''){
   if(done||!$('panel').querySelector('.labTask'))return
   if(stageLocked(5,i))return snowLab()
   if(ok)campPraise('答对了！继续保持！')
    if(!ok&&firstMiss(task.firstElementChild,$('labInput'))){
     helped=true
     labNote(key,false,true)
     if(task.firstElementChild.dataset.hinted&&hintButton)hintButton.hidden=false
     if(listening){
      if(task.firstElementChild.dataset.hinted&&settings.line)
       task.firstElementChild.innerHTML='🦊 再听一次：<span class="redClue">'+m.line.replace('#','___')+'</span>'
     listen(.62)
    }
    return
   }
   done=true
   labNote(key,ok,helped)
   if(mission!==null&&ok){
    const stamps=pipStamps()
    if(!stamps.includes(key)){
     stamps.push(key)
     if(pipKeys(i).every(k=>stamps.includes(k)))saved.gems++
     save()
    }
   }
   if(ok&&!helped)score++
   n++
   modal(ok?(helped?'借助提示完成':'挑战成功！'):'一起读一读',`<div class="labResult"><div>${listening?m.icons[j]:ok?'⭐':'🦊'}</div>
    <div id="labCorrection"></div>
    <div class="spell"><b>${line}</b></div>${clue}${kind==='spell'?`<p>${example.replace('___',word)}</p>`:''}</div>
    <small>${ok&&!helped?'':'明天再独立试一次。'} 下次复习：${labLog().cards[key].due}</small>`,
    [[n===queue.length?(mission===null?'查看本轮':'查看委托'):'继续挑战',step,true],['🔊 跟读',()=>speak(line,null,.7)],['返回英语营',snowLab]])
   if(!ok&&typed){
    const target=order?answer.split(' '):Array.from(answer)
    const given=order?typed.split(' '):Array.from(typed)
    const diff=target.findIndex((t,p)=>t.toLowerCase()!==given[p]?.toLowerCase())
    const issue=diff<0?'末尾有多余内容。':`第 ${diff+1} ${order?'个词':'个位置'}应为 ${target[diff]===' '?'空格':target[diff]}。`
    $('labCorrection').textContent=`你写的是：${typed}。${issue}`
   }
  }
  const title=`${labNames[kind]} ${n+1}/${queue.length} · ${m.title}`
  const body=listening?'点小喇叭听小皮说话，再选对应的图。':order?`按顺序点词，再点一次可撤回。<br>${clue}`:`${clue}<br>${example}`
  const controls=listening?'':order?'<div id="labLine"></div><div id="labWords"></div>':'<input id="labInput" placeholder="输入英文单词或短语" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" aria-label="英文拼写">'
  const tokens=answer.split(' '),chosen=[]
  function submit(){
   const typed=order?chosen.map(b=>b.textContent).join(' '):$('labInput').value.trim().replace(/\s+/g,' ')
   if(!typed||order&&chosen.length!==tokens.length){$('labHint').textContent=order?'请用上所有词。':'请先输入答案。';return}
   finish(typed.toLowerCase()===answer.toLowerCase(),typed)
  }
  function hint(){
   helped=true
   $('labHint').textContent=listening?line:order?`开头：${tokens[0]}`:word.replace(/\b([A-Za-z])([a-z]*)/gi,(_,a,b)=>a+'＿'.repeat(b.length))
  }
  function listen(rate=.83){
   speak(line,()=>{
    if(task?.isConnected&&!done){
     if(listening)hint()
     else $('labHint').textContent='设备无法朗读，可以根据例句和中文完成拼写。'
    }
   },rate)
  }
  modal(title,`<section class="labTask"><div>🦊 ${body}</div><p id="labHint" aria-live="polite"></p>${controls}</section>`,
   [...(listening?shuffledStudy([0,1,2]).map(k=>[m.icons[k],()=>finish(k===j)]):[['提交答案',submit,true]]),
   ...(!order?[['🔊 '+(listening?'听指令':'听单词'),()=>listen()]]:[]),
   ...(listening?[['慢速听',()=>listen(.62)]]:[]),
   [listening?'显示字幕':'给我提示',hint],mission===null?['返回英语营',snowLab]:['返回委托',()=>pipQuest(i)]],listening?3:0)
  task=$('panel').querySelector('.labTask')
  setupAdventureHint(task.firstElementChild,5,listening?'l':order?'order':'s',word)
  const settings=hintQuestions.get(task.firstElementChild)
  const hintButton=[...$('panel').querySelectorAll('button')].find(el=>el.textContent==='给我提示')
  if(hintButton)hintButton.hidden=!task.firstElementChild.dataset.hinted
  if(listening){
   listen()
   for(const b of $('panel').querySelectorAll('[data-answer]'))b.classList.add('labPicture')
  }else if(order){
   const pool=shuffledStudy(tokens)
   if(pool.join(' ')===answer)pool.push(pool.shift())
   for(const t of pool){
    const b=document.createElement('button');b.textContent=t
    b.onclick=()=>{
     if(chosen.includes(b)){chosen.splice(chosen.indexOf(b),1);$('labWords').append(b)}
     else{chosen.push(b);$('labLine').append(b)}
    }
    $('labWords').append(b)
   }
  }else{
   $('labInput').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();submit()}}
   $('labInput').focus()
  }
 }
 step()
}
// A station quest can be resumed one task at a time, including after a reload.
const pipStamps=()=>labLog().stamps??=[]
const pipKeys=i=>[`listen:${i}:${i%3}`,`order:${i}:0`,`spell:${i}:${[1,7,0,2,5,6,7,5,0,0,6,2][i]}`]
function pipAlbum(){
 const stamps=pipStamps()
 modal('小皮的委托',`<p>收集站点贴纸 · ${snowMissions.filter((_,i)=>pipKeys(i).every(k=>stamps.includes(k))).length}/12</p>
 <small>听指令、连词成句、拼写各完成一次，即可获得本站贴纸和 1 水晶。也可以在每站起点左边找小皮。</small>
 <div class="route"></div>`,[['返回英语营',snowLab]])
 snowMissions.forEach((m,i)=>{
  const b=document.createElement('button'),count=pipKeys(i).filter(k=>stamps.includes(k)).length
  b.disabled=stageLocked(5,i)
  b.textContent=`${b.disabled?'🔒':count===3?snowScenes[i][0][0]:'◇'} ${m.title} ${count}/3`
  b.onclick=()=>{if(!stageLocked(5,i)){embark(5,dock(i,5));pipQuest(i)}}
  $('panel').querySelector('.route').append(b)
 })
}
function pipQuest(i){
 if(stageLocked(5,i))return blockedStage(5,i)
 const keys=pipKeys(i),left=keys.filter(k=>!pipStamps().includes(k))
 const scene=snowScenes[i][0]
 modal(`小皮 · ${snowMissions[i].title}`,`<div class="pipStage"><canvas width="680" height="200" id="pipCanvas"></canvas><span>${scene[0]}</span></div>
 <div class="snowComic"><p>👧 Mia: ${scene[2]}</p><p>🦊 Pip: ${scene[3]}</p></div>
 <p>${left.length?`已完成 ${3-left.length}/3 · 下一步：${labNames[left[0].split(':')[0]]}`:`${scene[0]} 贴纸已收集 · 首次完成奖励 1 水晶已领取`}</p>`,
 [...(left.length?[['开始委托',()=>labRun('mission',left,i),true]]:[]),
 ['🔊 听对话',()=>speak(scene.slice(2).join(' '))],['贴纸册',pipAlbum],['返回猎场',closePanel]])
 const canvas=$('pipCanvas'),ctx=canvas.getContext('2d')
 const motion=!matchMedia('(prefers-reduced-motion: reduce)').matches
 function frame(time){
  if(!canvas.isConnected||$('shade').hidden)return
  ctx.clearRect(0,0,680,200)
  ctx.save()
  ctx.translate(225,178);ctx.scale(1.7,1.7)
  drawPip(ctx,time/1000)
  ctx.restore()
  if(motion)requestAnimationFrame(frame)
 }
 frame(0)
}
function drawPip(ctx,t){
 ctx.save()
 const orange='#f68a32',ink='#55293a',cream='#fff5da'
 function shape(d,color,stroke=ink){
  const p=new Path2D(d)
  ctx.fillStyle=color;ctx.fill(p)
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=2.6;ctx.stroke(p)}
 }
 function dot(x,y,w,h,col){
  ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,Math.PI*2);ctx.fill()
 }
 dot(0,1,36,6,'#23456440')
 ctx.save();ctx.translate(-11,-11);ctx.rotate(.14*Math.sin(t*4))
 shape('M0 0Q-45 9 -47 -39Q-35 -24 -20 -25Q0 -24 0 0Z',orange)
 shape('M-45 -34L-29 -23L-33 -20L-26 -14L-38 -14Z',cream,null)
 ctx.restore()
 dot(-13,-4,10,6,ink);dot(13,-4,10,6,ink)
 ctx.translate(0,Math.sin(t*3)*2)
 shape('M-18 -36Q-33 -3 0 -5Q33 -3 18 -36Z',orange)
 dot(0,-19,11,12,cream)
 shape('M-22 -40Q0 -33 22 -40L26 -30L15 -28L28 -17L17 -13L8 -27Q-7 -24 -23 -30Z','#1ba4ab')
 ctx.rotate(.045*Math.sin(t*2))
 shape('M-32 -61L-34 -92L-12 -76Q0 -80 12 -76L34 -92L32 -61L40 -47Q0 -19 -40 -47Z',orange)
 for(const s of [-1,1]){
  ctx.save();ctx.scale(s,1)
  shape('M19 -74L30 -84L28 -68Z','#ffceaa',null)
  dot(15,-55,3.6,Math.sin(t*3)>.98?.6:5,ink)
  dot(23,-49,5,2.5,'#ef6356')
  ctx.restore()
 }
 shape('M-35 -46Q-18 -42 0 -51Q18 -42 35 -46Q0 -24 -35 -46Z',cream,null)
 dot(0,-49,4.5,3,ink)
 shape('M-5 -44Q0 -39 5 -44',cream)
 ctx.restore()
}
