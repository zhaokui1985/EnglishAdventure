// Six-grade practice uses stable keys: q<station ID> or <mode><unit>:<word index>.
const unitNames=['校园表演','诚实的故事','人物与发明','关爱长辈','城市清洁','保护地球','回收再利用','生活的变化']
const studyModes={w:'词义',l:'听力',s:'拼写',r:'阅读'}
const unitReading=[
 ['Last week, Bobby and Sam saw a new poster at school. Su Hai was afraid of acting in front of many people. Her friend asked her to practise with her.',
  'Where did the boys see the poster?|At school.|At home.|In a shop.|at school 表示在学校。',
  'What worried Su Hai?|Acting in front of a crowd.|Making a poster.|Going to school.|be afraid of 表示害怕，many people 与 a crowd 意思相近。'],
 ['Meng Xin needed money to buy food. His ox was sick. He refused to sell it to others and got a good name.',
  'Why did Meng Xin need money?|To buy food.|To buy an ox.|To buy a book.|to buy food 说明需要钱的目的。',
  'What did he refuse to do?|Sell the sick ox.|Feed the ox.|Buy food.|refuse to do 表示拒绝做某事。'],
 ['Yuan Longping studied farming when he grew up. He did a lot of studies on rice. His work helped feed people all over the world.',
  'What did he study when he grew up?|Farming.|Painting.|History.|第一句的 studied farming 表示研究农学。',
  'Who benefited from his work?|People around the world.|Only his family.|Only his classmates.|all over the world 表示全世界。'],
 ['On the Double Ninth Festival, we visited our grandparents. We did chores before lunch. After lunch we took a family photo and wished them a long life.',
  'What did we do before lunch?|Housework.|Take a photo.|Play chess.|chores 是家务，注意 before lunch。',
  'Who did we visit?|Our grandparents.|Our teachers.|Our neighbours.|第一句的 visited 后面是拜访的对象。'],
 ['We will meet at the school gate and go plogging next weekend. We will jog and pick up rubbish at the same time.',
  'Where will we meet?|At the school gate.|At a bus stop.|In the library.|meet at 后接集合地点。',
  'What does plogging mean here?|Jogging while picking up rubbish.|Walking to school.|Sorting books.|at the same time 表示同时做两件事。'],
 ['For Earth Hour, people in many countries turn off their lights for an hour. We can also save paper by using both sides.',
  'How long are the lights off?|One hour.|One day.|Two hours.|for an hour 表示持续一小时。',
  'How can we save paper?|Use both sides.|Use one side only.|Buy more paper.|by 后面的动作说明具体方法。'],
 ['A truck took the old bottles to a recycling centre. The workers there put them into different groups. Then they made new things from the bottles.',
  'Where did the truck go?|To a recycling centre.|To a farm.|To a school.|took ... to ... 中 to 后面是目的地。',
  'What does “them” mean?|The old bottles.|The trucks.|The workers.|回看上句，工人分类的是旧瓶子。'],
 ['Twenty years ago, I went to shops and paid in cash. Now I often shop online and pay on my smartphone. Sometimes I work from home.',
  'How did I pay in the past?|In cash.|On a smartphone.|By email.|Twenty years ago 提示要从第一句找答案。',
  'Where do I sometimes work now?|At home.|On a train.|In a shop.|work from home 指居家办公。']
]
const unitKeys=unitWords.map((words,u)=>[
 ...Object.keys(studyModes).slice(0,3).flatMap(m=>words.map((_,i)=>m+u+':'+i)),
 `r${u}:0`,`r${u}:1`
])
const comboCrit=()=>Math.min(5,huntLog().chain)*.02
function studyLog(){
 saved.isles??={}
 return islandLog(6).study??={days:{},done:{},due:{},total:0,recent:[],spellCount:0,badges:[]}
}
function studyDay(){
 const days=studyLog().days
 return days[dayKey()]??={first:{},seconds:0,tries:0,correct:0,claimed:false}
}
function huntSubject(){
 const u=studyLog().unit
 return u==null?'猎场专项题':`猎场 U${u+1} · ${unitNames[u]}`
}
// Count visible time on each answered prompt. A long idle pause counts at most one minute.
let hiddenStudyTime=0,hiddenSince=document.hidden?performance.now():null
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)hiddenSince=performance.now()
 else if(hiddenSince!=null){hiddenStudyTime+=performance.now()-hiddenSince;hiddenSince=null}
})
const studyClock=()=>(hiddenSince??performance.now())-hiddenStudyTime
const dueNow=t=>t.at<=Date.now()||t.after<=studyLog().total
const dueKeys=()=>Object.keys(studyLog().due).filter(k=>dueNow(studyLog().due[k]))
const dailyScore=d=>Object.values(d.first).filter(Boolean).length
function recordStudy(k,ok,start){
 const s=studyLog(),d=studyDay(),t=s.due[k]
 const scheduled=t&&dueNow(t)
 s.total++;d.tries++;d.correct+=Number(ok)
 d.seconds+=Math.min(60,Math.max(0,(studyClock()-start)/1000))
 d.first[k]??=ok
 s.recent.push(Number(ok));s.recent=s.recent.slice(-10)
 if(!ok)s.due[k]={step:0,after:s.total+3,at:Date.now()+600000}
 else{
  if(k[0]==='s'&&!s.done[k])s.spellCount++
  s.done[k]=s.total
  if(scheduled){
   if(t.step===3)delete s.due[k]
   else s.due[k]={step:t.step+1,at:Date.now()+[1,3,7][t.step]*86400000}
  }
 }
 for(const day in s.days)if(day<dayKey(-29))delete s.days[day]
}
function studyLevel(){
 const r=studyLog().recent
 if(r.length<5)return 1
 const rate=r.reduce((a,b)=>a+b,0)/r.length
 return rate<.6?0:rate>=.85?2:1
}
function shuffledStudy(items){
 const a=items.slice()
 for(let i=a.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1))
  ;[a[i],a[j]]=[a[j],a[i]]
 }
 return a
}
function nextWord(u,mode='',exclude=[]){
 const s=studyLog(),level=studyLevel()
 const pool=shuffledStudy(unitKeys[u].filter(k=>(!mode||k[0]===mode)&&!exclude.includes(k)))
 const ready=pool.find(k=>s.due[k]&&dueNow(s.due[k]))
 if(ready)return ready
 const allowed=mode||['w','wlr','wlsr'][level]
 const eligible=pool.filter(k=>allowed.includes(k[0])&&!s.due[k])
 const list=eligible.length?eligible:pool
 return list.sort((a,b)=>(s.done[a]||0)-(s.done[b]||0))[0]
}
function studyTopic(k){
 if(k[0]==='q'&&Number(k.slice(1))>=bridgeStart)return '五下衔接复习'
 return k[0]==='q'?skyTopics[Number(k.slice(1))%12]:`U${Number(k[1])+1} ${studyModes[k[0]]}`
}
const studyPercent=(n,d)=>d?Math.round(n*100/d)+'%':'—'
function studyReport(){
 const s=studyLog(),weak={}
 let n=0,right=0,seconds=0,tries=0
 const week=Array.from({length:7},(_,i)=>{
  const date=dayKey(i-6),day=s.days[date],first=day?.first||{}
  for(const [k,ok] of Object.entries(first)){
   const rec=weak[studyTopic(k)]??={n:0,r:0}
   rec.n++;rec.r+=Number(ok)
  }
  const count=Object.keys(first).length,hits=Object.values(first).filter(Boolean).length
  n+=count;right+=hits;seconds+=day?.seconds||0;tries+=day?.tries||0
  return `<div><b>${studyPercent(hits,count)}</b><i style="height:${count?hits/count*55+3:3}px"></i>${date.slice(5)}<br>${count}题</div>`
 }).join('')
 const gaps=Object.entries(weak).filter(([,r])=>r.r<r.n).sort((a,b)=>a[1].r/a[1].n-b[1].r/b[1].n).slice(0,4)
 modal('六年级 · 家长报告',`<p>近七天首答正确率 <b>${studyPercent(right,n)}</b>（${right}/${n}）<br>共作答 ${tries} 次 · 答题约 ${Math.round(seconds/60)} 分钟</p>
 <div class="week">${week}</div>
 <p>建议复习（首答正确 / 总题数）<br>${gaps.map(([topic,r])=>`${topic}　${r.r}/${r.n}`).join('<br>')||(n?'本周首答全对':'完成练习后查看')}</p>
 <small>每题每天只计首次作答。用时仅统计已提交题目的前台停留时间，每题最多 60 秒。记录保存在当前设备的角色存档中。</small>`,
 [['单元营地',studyCamp,true],['返回路线',()=>routePage(6)],['关闭',closePanel]])
}
function studyCamp(){
 const s=studyLog(),d=studyDay(),score=dailyScore(d),due=dueKeys().length
 const rows=unitNames.map((name,u)=>`<button data-unit="${u}">${s.badges.includes(u)?'★ ':''}U${u+1} ${name}<br>${unitKeys[u].filter(k=>s.done[k]).length}/${unitKeys[u].length} 练习</button>`).join('')
 const actions=[]
 if(score>=20&&!d.claimed)actions.push(['领取学习奖励',()=>{
  if(studyDay()===d&&!d.claimed){d.claimed=true;saved.gold+=20;saved.gems+=2;coinSound();save()}
  studyCamp()
 },true])
 if(due)actions.push([`到期复习（${due}）`,()=>studyReview(),true])
 if(s.unit!=null)actions.push(['切回专项猎场',()=>{delete s.unit;save();studyCamp()}])
 modal('天空岛 · 单元营地',`<div class="spell">今日首答正确 ${score}/20 · ${d.claimed?'已领取':'20 金币 + 2 水晶'}<br><progress max="20" value="${score}"></progress><br>建议每天 15～20 分钟 · ${huntSubject()}</div>
 <div class="studyUnits">${rows}</div>
 <small>错题将在另答 3 题或 10 分钟后出现，复习答对后间隔 1、3、7 天再练。待巩固 ${Object.keys(s.due).length} 题。<br>百词竞赛按主题分组 · 首次拼对每个词条，宠物成长 +1。</small>`,
 [...actions,['家长报告',studyReport],['返回路线',()=>routePage(6)],['关闭',closePanel]])
 for(const button of $('panel').querySelectorAll('[data-unit]'))button.onclick=()=>unitMenu(Number(button.dataset.unit))
}
function unitMenu(u){
 const s=studyLog()
 modal(`Unit ${u+1} · ${unitNames[u]}`,`<p>百词竞赛 · ${unitWords[u].length} 个单词和短语<br>智能练习：${['词义打基础','词义、听力和阅读','加入拼写挑战'][studyLevel()]}，优先到期错题。</p>
 <small>单元首领有五层护盾，首答正确至少 4 题即可通关。${s.badges.includes(u)?'已获得单元星章。':'首通获得 3 水晶。'}<br>切换猎场题库后，小怪和精英使用本单元题目，未完成的战斗题保留。</small>`,
 [['智能练习',()=>unitRun(u),true],...Object.entries(studyModes).map(([m,label])=>[label+'训练',()=>unitRun(u,m)]),
 ['挑战单元首领',()=>unitRun(u,'boss')],['本单元打怪',()=>{s.unit=u;save();embark(6,dock(u,6))}],['返回营地',studyCamp]])
}
function unitRun(u,mode=''){
 const boss=mode==='boss',limit=mode==='r'?2:5,seen=[]
 let score=0
 function step(){
  if(seen.length===limit){
   const s=studyLog(),passed=boss&&score>=4,first=passed&&!s.badges.includes(u)
   if(first){s.badges.push(u);saved.gems+=3;save();coinSound()}
   return modal(boss?(passed?'★ 单元首领已击败':'再练一次，挑战首领'):'本轮完成',
    `<p>Unit ${u+1} · 答对 ${score}/${limit}</p><p>${first?'获得单元星章 · 水晶 +3':boss?'答对 4 题即可通关':'今日首答正确 '+dailyScore(studyDay())+'/20'}</p>`,
    [['再来一轮',()=>unitRun(u,mode)],['选择题型',()=>unitMenu(u)],['返回营地',studyCamp]])
  }
  const k=nextWord(u,boss?'wlsrs'[seen.length]:mode,seen)
  const title=boss?`${skyTypes[Math.min(u,6)].name} · 已破盾 ${score}/4`:unitNames[u]+' · '+(studyModes[k[0]]||'练习')
  presentStudy(k,title,(ok,answer,first,retried)=>{
   seen.push(k);score+=Number(ok&&(!boss||!retried))
   studyFeedback(k,ok,answer,step,()=>unitMenu(u),boss)
  },()=>unitMenu(u))
 }
 step()
}
function studyReview(){
 const k=dueKeys()[0]
 if(!k)return studyCamp()
 presentStudy(k,'到期复习',(ok,answer)=>{
  if(ok&&k[0]==='q'){
   const log=islandLog(6),id=Number(k.slice(1))
   log.review=log.review.filter(n=>n!==id)
   if(!log.mastered.includes(id)){
    log.mastered.push(id)
    if(id>=12)saved.gold+=2
   }
   if(id<12&&!log.won.includes(id)){log.won.push(id);saved.gold+=5}
   save()
  }
  studyFeedback(k,ok,answer,studyReview,studyCamp)
 },studyCamp)
}
function studyFeedback(k,ok,answer,next,back,boss=false){
 modal(ok?(boss?'破盾成功！':'回答正确！'):'已安排复习',`<p>正确答案：${answer}</p>${studyHint(k)}`,
 [['继续练习',next,true],['返回',back]])
}
function wordBattle(k,m){
 presentStudy(k,m.elite?'精英破盾':'猎场挑战',(ok,answer,first)=>{
  if(ok){expeditionDay().correct++;if(first)saved.gold+=2}
  huntAnswer(m,k,ok,answer,first)
 },closePanel,m)
}
function studyCard(k){
 const mode=k[0]
 if(mode==='q'){
  const id=Number(k.slice(1)),[prompt,answer,...others]=skyRow(id)
  return {prompt,answer,others,audio:prompt}
 }
 const [u,i]=k.slice(1).split(':').map(Number)
 if(mode==='r'){
  const passage=unitReading[u][0], [question,answer,b,c,hint]=unitReading[u][i+1].split('|')
  return {prompt:passage+'<br><br>'+question,answer,others:[b,c],audio:passage,hint}
 }
 const [en,zh]=unitWords[u][i],audio=en.split('/')[0].replace(/sb\./g,'somebody').replace(/sth\./g,'something').replace(/…/g,' ')
 const pool=unitWords[u].filter(([e,z])=>e!==en&&z!==zh)
 const others=[...new Set(shuffledStudy(pool).map(row=>row[1]))].slice(0,2)
 const hint=`${en}：${zh}。`+(mode==='s'?'注意单词顺序、空格和词尾。':'')
 if(mode==='s')return {prompt:zh,answer:en,hint,audio}
 return {prompt:mode==='l'?'听英语，选择对应的中文意思。':en,answer:zh,others,audio,hint}
}
const spellingForm=s=>s.toLowerCase().trim().replace(/’/g,"'").replace(/…|\.+/g,' ').replace(/\s+/g,' ').trim()
function presentStudy(k,title,finish,exit,enemy=null){
 const card=studyCard(k),spell=k[0]==='s',listen=k[0]==='l',started=studyClock()
 const first=!studyLog().done[k]
 let submitted=false
 function answer(value){
  if(submitted)return
  submitted=true
  window.speechSynthesis?.cancel()
  const ok=spell?card.answer.split('/').some(a=>spellingForm(a)===spellingForm(value)):value===card.answer
  if(ok)chargeNova(k,enemy)
  recordStudy(k,ok,started);save()
  const prompt=$('panel').querySelector('.spell b')
  if(!ok&&firstMiss(prompt,$('studyInput'))){
   submitted=false
   if(enemy){voyage.battle.streak=huntLog().chain=0;save()}
   if(listen)read()
   return
  }
  finish(ok,card.answer,first,!!prompt.dataset.retry)
 }
 function submit(){
  const input=$('studyInput')
  if(!input.value.trim())return input.focus()
  answer(input.value)
 }
 const choices=spell?[['提交拼写',submit,true],['暂时不会',()=>answer('')]]:shuffledStudy([card.answer,...card.others]).map(o=>[o,()=>answer(o)])
  const reveal=()=>{
   const prompt=$('panel').querySelector('.spell b')
   prompt.textContent=card.audio
   if(prompt.dataset.hinted&&hintQuestions.get(prompt)?.line)prompt.classList.add('redClue')
   enableDictionary()
  }
 const read=()=>listen&&!window.speechSynthesis?reveal():speak(card.audio)
 modal(title,`<div class="spell">${starPrompt(enemy,k)}<b>${card.prompt}</b>
 ${spell?'<input id="studyInput" aria-label="英文拼写" placeholder="输入英文" spellcheck="false" autocomplete="off" autocapitalize="off" autocorrect="off"><br>按百词表拼写，某人用 sb.，某事用 sth.':''}</div>`,
 [...choices,[listen?'🔊 播放听力':'🔊 朗读',read],...(listen?[['听不到？显示英文',reveal]]:[]),['离开',()=>{window.speechSynthesis?.cancel();exit()}]],spell?0:choices.length)
 setupAdventureHint($('panel').querySelector('.spell b'),6,k[0],card.answer)
 if(spell){
  $('studyInput').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();submit()}}
  $('studyInput').focus()
 }
 if(listen)read()
}

// Numbers correspond to the original worksheets, independently of station order.
const grammarNotes={
 '03':{
  1:'three days ago 表示过去，take 的过去式是 took。',3:'叙述已经发生的事，stop 双写 p 再加 ed。',6:'last year 提示过去时，forget 变 forgot。',
  7:'这里在邀请对方参加周末的计划，will 后用原形。',8:'Who 问买车的人，buy 加 er 表示买主。',9:'a great 后需要表示人的单数名词，inventor 指发明家。',
  11:'now 提示正在进行，主语是一个男孩，用 is 加 writing。',12:'tomorrow 提示将来，will 后接 sell 原形。',13:'next weekend 表示将来，will 后用原形。',
  15:'日期用序数词，one 的序数词是 first。',16:'practise 后面接动词的 ing 形式。',19:'yesterday 提示用 get 的过去式 got。',
  21:'one of 意为其中一个，后面的名词要用复数。',22:'这里表示第二个故事，用序数词 second。',23:'last Sunday 表示过去，teach 变 taught。',
  27:'tomorrow 表示未来，用 will 加动词原形。',29:'Will 提到句首后，谓语仍用原形。',34:'修饰 dancing 要用副词 well。',
  35:'exciting 的开头是元音音素，单数名词前选 an。',36:'修饰 walks 要用副词 slowly。',37:'主语 the Great Wall 是单数，be 动词用 is。',
  43:'表示从事科学研究的人用 scientist。',45:'不同的梦想有多个，dream 要加 s。',49:'情态动词 should 后接原形。',50:'many 后面接可数名词复数。',
  51:'be good at 后接动名词，jog 双写 g 加 ing。',53:'next week 表示将来，用 will finish。',55:'表示第五天，five 的序数词是 fifth。',
  62:'tooth 的不规则复数是 teeth。',64:'those 表示多个，box 以 x 结尾，加 es。',67:'practise 后接动名词，dance 去 e 再加 ing。',
  70:'try one’s best 中要用物主代词，we 对应 our。',74:'two 后用复数，wolf 去 f 加 ves。',75:'修饰 repaired 要用副词 carefully。',
  79:'for 是介词，后面用动名词 feeding。',83:'keep us 后接形容词，表示让我们保持健康。'
 },
 '07':{
  1:'usually 配合第三人称单数 reads，今晚的计划用 will watch。',2:'give it a try 是固定搭配，意思是试一试。',3:'act in a play 表示参演一部戏。',4:'Honesty 指诚实，所以要说实话。',5:'答句用 I will，问句以 Will 开头。',
  6:'主语是 5G，make ... possible 意为使某事成为可能。',7:'taught 是 teach 的过去式，提示职业是教师。',8:'love to 后面接动词原形。',9:'垃圾应放在垃圾桶里面，用 in。',10:'重阳节是敬老的节日。',
  11:'直接感叹形容词 nice，用 How。',12:'with 在这里表示用某种材料制作。',13:'did 后接原形，回答过去的事用 ate。',14:'does 后用原形，She 作主语时用 feels。',15:'was 提示过去时，打碎杯子会难过。',16:'刷牙时关闭水龙头是 turn off the tap。',
  18:'yesterday 提示一般过去时，fall 变 fell。',19:'用现金支付是 pay in cash。',20:'这里用纸质书与现在常读的电子书作对比。',
  21:'袁隆平是研究杂交水稻的科学家。',22:'at an early age 指小时候，单数主语用 was。',24:'stop doing 表示停止做某事，never stop trying 就是不断尝试。',25:'端午节在农历五月初五，月和日都用序数词。',
  26:'worked 和 at last 表明比赛已经结束，win 变 won。',27:'do with 表示处理，recycling centre 是回收中心。',28:'try one’s best to do 表示尽力做某事。',29:'提议未来的安排用 will，步行 on foot 更环保。',30:'should 表示应该，Don’t waste it 表示别浪费。',
  31:'cry for help 是呼救，没人应答用 nobody answered。',32:'习惯用 gets up，今天早上已经迟到用 was。',33:'is wasting 表示正在浪费，to clean 说明用水的目的。',34:'but now 提示过去和现在对比，用 took 和 walks。',35:'塑料瓶属于可回收物，题中对应蓝色回收桶。',
  36:'先出生 was born，后去世 passed away。',37:'父母两人用 both，肯定句末表示也用 too。',38:'bought 提示过去，八十岁生日用序数词 eightieth。',39:'需要鼓励说明项目很难；尽你所能是 try your best。',40:'注意 NOT，更多使用塑料制品对地球不利。',
  41:'long long ago 提示过去，there be 紧跟单数 a house 用 was。',42:'保护环境要捡垃圾，也不能在墙上乱画。',43:'节约用水和用电符合绿色生活的要求。',44:'honest 形容诚实的人，tell the truth 表示说实话。',45:'袁隆平是科学家，hybrid rice 是杂交水稻。',
  46:'诗句描写新年换桃符，对应春节。',47:'四大发明中还缺指南针 compass。',48:'日期写作 the 加序数词，再加 of 和月份。',49:'为某人画画用 for，具体生日当天用 on。',50:'蜡烛是复数，代词 them 放在 blow 和 out 中间。',
  51:'big 是形容词，用 How；fun 是不可数名词，用 What。',52:'just now 指刚才，you 对应 were，go 变 went。',53:'6 月 5 日是世界环境日。',54:'plastic 是不可数材料用 much，bags 可数用 many。',55:'不应浪费纸，use ... to make 表示用来制作。',
  57:'能看出原材料用 made of，产地用 made in。',58:'this Friday 的演讲尚未举行，用 will give。',59:'节约食物就要吃完，eat up 表示吃光。',60:'work on a project 表示从事一个项目。',
  61:'We’ll 表示将来，选 tomorrow。',62:'to ask 表示使用应用程序的目的。',63:'中秋节是农历八月十五，日和月都用序数词。',64:'铅笔盒已经做好，用 make 的过去式 made。',65:'practise doing 表示练习做某事。',
  66:'摘树上的苹果要爬树，climb up 表示爬上去。',67:'对方主动帮忙，可以用 It’s very kind of you 表示感谢。',68:'bread 不可数，感叹名词短语用 What，不加 a。',69:'裙子已经买了用 bought，在网上用 on the internet。',70:'努力多年实现梦想，对应有志者事竟成。',
  71:'like 后接 living，单数 grandma 的否定用 doesn’t。',72:'newspapers 是复数，代词 them 放在 pick 和 up 之间。',73:'水很干净，说明没有垃圾；rubbish 和 water 都不可数。',74:'always 提示习惯，Helen 用 walks；home 前不加 to。',75:'just now 用过去式 threw，should 后接原形 put。',
  76:'昨晚没完成用 didn’t，I’ll 后接原形。',77:'本周用 is，下周用 will be。',78:'Don’t 和 Let’s 后面都用动词原形。',79:'双面用纸、骑车上学和植树都有助于环保。',80:'问将做什么用 What，答句用 will do。',
  82:'祈使句以动词原形开头，used 表示用过的。',83:'袋子是用旧衣服做成的，用被动结构 is made with。',84:'What should I do with ... 表示我该如何处理。',85:'cake 在这里是单数可数名词，感叹用 What a。',
  86:'贫穷却不骗人用 but，因此赢得好名声用 so。',87:'直接感叹形容词 excited 用 How。',88:'没有冠词，需用不可数名词 weather。',89:'How 加形容词可以构成简短感叹句。',90:'夸赞礼物可用 What a 加形容词和单数名词。',
  91:'从商店购买用 from，在网上用 on。',92:'rode 和 watched 都是过去式，问的是过去的生活。',93:'一千年前没有电子设备，人们用毛笔写字。',94:'移动支付中用手机靠近终端。',95:'多年前用 walked，现在经常乘地铁用 takes。',
  96:'but 表示转折，从过去不会到现在会。',97:'took 是过去式，后半句用 didn’t 代替没有乘公交。',98:'答句用过去时描述学校以前的样子，用 How was ... before 提问。',99:'表示第几次用序数词，twelve 变 twelfth。',100:'在某朝代用 in，try to do 表示努力做某事。'
 }
}
function studyHint(id){
 const key=String(id)
 if(/^[wlsr]/.test(key))return `<p class="studyNote">${studyCard(key).hint}</p>`
  const n=Number(key.replace(/^q/,''))
 if(n>=bridgeStart)return `<p class="studyNote">解析 · ${skyRow(n).hint}</p>`
 const [sheet,num]=skySets[n%12][Math.floor(n/12)].source.split('-')
 return `<p class="studyNote">解析 · ${grammarNotes[sheet][num]}</p>`
}
