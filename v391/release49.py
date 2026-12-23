import json
from release45 import read,replace

def upgrade49(html):
    pre,t=html.split('const clients=',1)
    d,n=json.JSONDecoder().raw_decode(t)
    h=t[n:].replace('V48','V49')
    for a,b in [
      ('const limits=()=>({timed:true',read('parent49.js')+'\nconst limits=()=>({...plan49(0),timed:true'),
      ('function policyPage(s){\n const p=s.policy','function policyPage(s){\n const p=defaults49(s.policy)'),
      ("form(row(box('启用冒险计时'", "form(settings49(p)+row(box('启用冒险计时'"),
      ('  const rates=numbers(f,',"""  const pace=numbers(f,['plan49','loss49','heal49','new49','review49'])
  requireOk(Object.values(pace).every(v=>nonneg(v)&&v<=100)&&plans49[pace.plan49]&&pace.new49+pace.review49<=100,'新题与巩固题比例相加不能超过 100%')
  requireOk(['legacy','auto','0','1','2','3','4'].includes(f.mode49),'请设置难度')
  Object.assign(p,pace,{protect49:!!f.protect49,mode49:f.mode49})
  const rates=numbers(f,"""),
      ("  rerender('已保存学习与冒险权限',s)", "  Object.assign(s.policy,p)\n  rerender('已保存学习与冒险权限',s)"),
      ('policy={skillCost47:50,coinCost47:100,reviveCount47:3,...copy(s.policy)}','policy={coinCost47:100,...defaults49(copy(s.policy))}'),
    ]:h=replace(h,a,b)
    shared=read('pace49.js')+'\n'
    s=d['study']
    s=replace(s,'function start(a){',shared+"""function warmup49(){
 const available=bank.filter(x=>hub.terms.includes(x.g)&&x.o.length>=2)
 const group=available.some(x=>x.g===d.g)?d.g:available[0]?.g
 if(!group)return
 const batch=available.filter(x=>x.g===group).sort((a,b)=>
  (a.q.length+(a.p||'').length+(a.context||'').length)-(b.q.length+(b.p||'').length+(b.context||'').length))
 start(mix(batch.slice(0,15)).slice(0,Math.min(3,d.goal)))
}
function start(a){""")
    s=replace(s,'<button class="coin" onclick="start(current())">',"""${pace49()>=0&&bank.some(x=>hub.terms.includes(x.g)&&x.o.length>=2)?'<button class="on" onclick="warmup49()">🌱 选择题热身 · 最多3题（授权学期）</button> ':''}<button class="coin" onclick="start(current())">""")
    s=replace(s,' let first=r.right&&!r.n&&!r.help',' let first=r.right&&!r.n&&!r.help\n if(pace49()>=0)note49(d,first)')
    s=replace(s,'d.run={ids:mix(a).sort((a,b)=>rank(a)-rank(b)).slice(0,d.goal).map(x=>x.id),i:0',
      """const batch=pace49()<0||a.length===1||a.every(x=>log(x).wrong)?mix(a).sort((a,b)=>rank(a)-rank(b)).slice(0,d.goal):
  mix49(a.map(x=>({x})),d.goal,hub.game).map(v=>v.x)
 d.run={ids:batch.map(x=>x.id),i:0""")
    s=replace(s,'再想一想 · 已尝试 ${r.n} 次',"${r.n===1?'没关系，慢慢读一遍题目。':'再试一次吧，答完可以一起看解析。'}")
    g=d['game']
    for key in ['loss45','heal45','xp','loot','hp','hurt']:
        g=g.replace('hub.rules.'+key, "rule49('"+key+"')")
    g=g.replace('hub.policy.reviveCount47',"rule49('revive')")
    for a,b in [
      ('function monster45(',shared+read('interest49.js')+'\nfunction monster45('),
      (' track47(ok)\n const hp=',""" const retry49=pace49()>=0&&classify49(ok)
 track47(ok)
 if(!ok&&retry49){save();return true}
 const hp="""),
      ('function adaptiveTier(){',"""function adaptiveTier(){
 if(pace49()>=0)return [0,1,2,2,3][pace49()]"""),
      ('function adaptiveLabel(){',"""function adaptiveLabel(){
 if(pace49()>=0)return names49[pace49()]+' · '+(protected49()?'新手保护':hub.policy.mode49==='auto'?'随学习调整':'固定难度')"""),
      ('function adaptiveReport(){',"""function adaptiveReport(){
 if(pace49()>=0)return paceReport49()"""),
      ('function adaptiveNote(ok){','function adaptiveNote(ok){\n if(pace49()>=0)return'),
      ('const adaptiveHurt=()=>[.55,.8,1,1.15][adaptiveTier()]',"""const adaptiveHurt=()=>pace49()<0?[.55,.8,1,1.15][adaptiveTier()]:[.8,.9,1,1,1][pace49()]"""),
      ('const adaptiveScale=()=>[.78,.9,1,1.12][adaptiveTier()]',"""const adaptiveScale=()=>pace49()<0?[.78,.9,1,1.12][adaptiveTier()]:[.8,.9,1,1,1][pace49()]"""),
      (' return pool.sort((a,b)=>a.score-b.score)[0]?.j',""" if(pace49()>=0&&!filter&&pool.length){
  const fresh=pool.filter(v=>!book.recent.includes(v.j))
  const list=(fresh.length?fresh:pool).map(({j})=>{
   const r=book.rows[j]
   return {j,x:mapDoc45(g,i,j).x,known:r?.solo,weak:r?.wrong||r?.due<=today}
  })
  return mix49(list,1,saved)[0].j
 }
 return pool.sort((a,b)=>a.score-b.score)[0]?.j"""),
      (' const due=rows.filter(x=>log.campMiss',""" if(pace49()>=0&&rows.length>1){
  return mix49(rows.filter(x=>x.id!==log.campLast).map(x=>({x,known:log.campDone?.[x.id],weak:log.campMiss?.[x.id]})),1,saved)[0]?.x
 }
 const due=rows.filter(x=>log.campMiss"""),
      ('if(g===6&&enemy.hunt&&!enemy.elite){\n  const bridge=', 'if(g===6&&enemy.hunt&&!enemy.elite&&![0,1].includes(pace49())){\n  const bridge='),
      ("state.message.textContent=`还没答对 · 第 ${state.misses} 次尝试`","state.message.textContent=state.misses===1?'没关系，慢慢读题，再试一次。':'我们一起找线索，想想题目问的是什么。'"),
      ('`再想一想 · 第 ${attempts} 次尝试`', "pace49()>=0?'同一题再试不会重复扣血。':'再试一次。'"),
      ('已加入本站待复习。','这题已经记下了，下次再练一次。'),
      ('<p>正确答案：${escape41(a)}</p>${msg}',"""<p>正确答案：${escape41(a)}</p>${msg}${!ok?'<p>'+escape41(mapDoc45(g,i,j).x.h||'')+'</p>':''}"""),
      ("[['返回家庭中心',()=>hub.home()]", "[['学习节奏',adaptiveReport],['返回家庭中心',()=>hub.home()]"),
    ]:g=replace(g,a,b)
    d.update(game=g,study=s)
    return pre+'const clients='+json.dumps(d,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')+h
