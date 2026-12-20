// Adaptive difficulty: only each question's first attempt counts, so retries
// never push the game into "assist" mode by themselves.
const adaptiveNames=['辅助','轻松','标准','挑战']
function adaptiveLog(){
 saved.adaptive??={recent:[],mode:'auto'}
 saved.adaptive.recent??=[]
 return saved.adaptive
}
// Count a question's first attempt of the day (key stable per prompt) and feed
// the difficulty window. Returns true only on the day's first attempt.
function adaptiveFirst(key,ok){
 const a=adaptiveLog(),today=dayKey()
 if(a.day!==today){a.day=today;a.seen={}}
 a.seen??={}
 if(a.seen[key])return false
 a.seen[key]=true
 adaptiveNote(ok)
 return true
}
function adaptiveRate(){
 const r=adaptiveLog().recent
 return r.length?r.reduce((a,b)=>a+b,0)/r.length:0
}
function adaptiveTier(){
 const a=adaptiveLog()
 if(typeof a.mode==='number')return Math.max(0,Math.min(3,a.mode))
 const r=a.recent
 if(r.length<6)return 2
 const rate=adaptiveRate()
 return rate>=.9?3:rate>=.7?2:rate>=.5?1:0
}
const adaptiveScale=()=>[.78,.9,1,1.12][adaptiveTier()]
const adaptiveHurt=()=>[.55,.8,1,1.15][adaptiveTier()]
function adaptiveLabel(){
 const r=adaptiveLog().recent
 return `难度 ${adaptiveNames[adaptiveTier()]} · 首答 ${r.length?Math.round(adaptiveRate()*100)+'%':'—'}`
}
function adaptiveNote(ok){
 const a=adaptiveLog(),before=adaptiveTier()
 a.recent.push(ok?1:0)
 a.recent=a.recent.slice(-20)
 save()
 const after=adaptiveTier()
 if(before!==after&&a.recent.length>=6){
  const msg=`学习难度调整为「${adaptiveNames[after]}」`
  if(typeof voyage!=='undefined'&&voyage?.battle)skyHint(msg)
  else say(msg)
 }
}
function adaptiveHint(id){
 if(adaptiveTier()>0)return ''
 if(typeof id==='number'){
  try{return studyHint(id)}catch{}
 }
 return '<p class="studyNote">先圈出题干里的关键词，再排除两个明显不对的选项。</p>'
}
function adaptiveReport(){
 const a=adaptiveLog(),tier=adaptiveTier(),rate=Math.round(adaptiveRate()*100)
 const dots=a.recent.map(v=>v?'🟢':'🔴').join('')||'还没有记录'
 const setMode=mode=>{
  a.mode=mode;save();adaptiveReport()
 }
 modal(`学习难度 · ${a.mode==='auto'?'自动调节':adaptiveNames[a.mode]}`,`<p>最近 ${a.recent.length} 道首次作答正确率 <b>${rate}%</b><br>当前难度：<b>${adaptiveNames[tier]}</b></p>
  <div class="adaptiveDots">${dots}</div>
  <div class="relicStats">辅助：敌人生命 −22%，伤害 −45%，答错显示提示<br>轻松：敌人生命 −10%，伤害 −20%<br>标准：按正常数值战斗<br>挑战：敌人生命 +12%，伤害 +15%</div>
  <small>只统计每题当天第一次作答，重试不会拉低正确率。连续答对会逐步提高难度，答错较多时自动降低。家长也可以在这里固定难度。</small>`,
  [['自动调节',()=>setMode('auto'),a.mode==='auto'],
   ...adaptiveNames.map((name,i)=>[name,()=>setMode(i),a.mode===i]),
   ['返回',closePanel]])
}
