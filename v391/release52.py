from release45 import read,replace
import json

def upgrade52(html):
    pre,t=html.split('const clients=',1)
    d,n=json.JSONDecoder().raw_decode(t)
    h=t[n:].replace('V51','V52')
    a=h.index('function questionEditor(')
    b=h.index('function giveItem(',a)
    h=h[:a]+h[a:b].replace('requireOk(isDev())','requireOk(manager52())').replace('db.edits[','edits52()[')+h[b:]
    for a,b in [
      ('function makeStudent(){\n return {study:', 'function makeStudent(){\n return {roster52:null,study:'),
      ('validateGame(u.game);validateStudy(u.study)','validateGame(u.game);validateStudy(u.study);validateSlots52(u)'),
      ('function validateStudy(d){',"""function validateStudy(d){
 if(d?.focus52!=null){
  const q=d.focus52
  requireOk(q.assignment==='pick52'&&Array.isArray(q.ids)&&q.ids.every(id=>typeof id==='string')&&nonneg(q.i)&&q.i<q.ids.length&&nonneg(q.n)&&nonneg(q.first)&&nonneg(q.pts),'选题进度损坏')
 }"""),
      ('validateGame(x.game);validateStudy(x.study)','validateGame(x.game);validateStudy(x.study);validateSlots52(x)'),
      ("'账户与备份',...(isDev()?['游戏配置','题库','操作日志']", "'题库','账户与备份',...(isDev()?['游戏配置','操作日志']"),
      ("else if(isDev()&&tab==='题库')body=bankPage()", "else if(manager52()&&tab==='题库')body=bankPage(s)"),
      ("  me=u;selected='';tab='首页'", "  reset52();me=u;selected='';tab='首页'"),
      ('selected=c.id;render()', 'selected=c.id;picked52.clear();render()'),
      ('function bank(){',read('family52.js')+"""
function bank(student){
 const parent=student?user(student.owner):me?.role==='parent'?me:me?.role==='student'?user(me.owner):null"""),
      ('Object.entries(db.edits)', 'Object.entries({...db.edits,...parent?.edits52})'),
      ('const enabled=()=>bank().filter','const enabled=student=>bank(student).filter'),
      ("  return reminder42()+`<section", """  return reminder42()+row(button('＋ 添加学生',()=>{navigate('账户与备份');$('newStudent52')?.scrollIntoView();$('newStudent52')?.querySelector('input')?.focus()},'on')+
   button('题库选题训练',()=>navigate('题库'))+`<b>共 ${children().length} 位学生 · 当前角色：${esc(roster52(s).names[roster52(s).index])}</b>`)+`<section"""),
      ("rerender('创建'+roles[role]+' '+u.name,u)\n }))","rerender('创建'+roles[role]+' '+u.name,u)\n },role==='student'?'newStudent52':'newParent52'))"),
      (" ${row(button('📚 进入训练营'", """ <p>当前角色：${esc(roster52(s).names[roster52(s).index])}</p>
 ${s.study.focus52?button('继续家长选题 · '+(s.study.focus52.i+1)+'/'+s.study.focus52.ids.length,()=>start52(s),'gold'):''}
 ${row(button('📚 进入训练营'"""),
      (" grid(card('🎮 冒险时间'", " roleCard52(s)+grid(card('🎮 冒险时间'"),
      ('function bankPage(){','function bankPage(s){'),
      ('every(w=>[x.g,x.t,x.q,x.p,x.context,...x.o,x.a,x.h,x.note,x.s]',r"every(w=>/^#\d+$/.test(w)?w==='#'+x.guide46?.[0]:[x.g,x.t,x.q,x.p,x.context,...x.o,x.a,x.h,x.note,x.s,x.guide46?.[2]]"),
      (" return card('同步题库 · '",""" return `<p>${isDev()?'开发者维护全局题库。':'修改仅影响你管理的学生。'} 支持多个关键词或 #题号 搜索。</p>`+card('同步题库 · '"""),
      ("page=0;searchText=f.search.trim();render()})+row(", "page=0;picked52.clear();searchText=f.search.trim();render()})+pickTools52(s,filtered)+row("),
      ('map(x=>line(`<small>${x.g} · ${esc(x.t)} · ${esc(x.s||"自录")}',"""map(x=>line(pickRow52(s,x)+`<small>${x.guide46?'#'+x.guide46[0]+' · ':''}${x.g} · ${esc(x.t)} · ${esc(x.s||"自录")}"""),
      ('function launch(mode,source,task){','function launch(mode,source,task,focus52=null){'),
      (' const bankRows=enabled(),policy=', ' const bankRows=enabled(s),policy='),
      (' const hub=window.v30={',""" let focused=!!focus52
 function studySave52(data){
  const next=copy(data)
  if(focused){
   if(next.run?.assignment==='pick52')next.focus52=next.run
   else if(!next.run){delete next.focus52;focused=false;delete data.focus52}
   else{focused=false;return next}
   next.run=s.study.run
  }
  return next
 }
 const hub=window.v30={
  role52:roster52(s).index,focus52:focus52?copy(focus52):null,"""),
      ('s.study=copy(data);','s.study=studySave52(data);'),
      ("${s.name} · ${sandbox?", "${s.name} · ${roster52(s).names[roster52(s).index]} · ${focus52?'选题训练':sandbox?"),
      ('if(!cap)return s.game.collection?.[i]||s.game.studio?.owned.includes(i)||receipts.some(c=>c.i===i)',"if(!cap)return s.game.collection?.[i]||s.game.studio?.owned.includes(i)||receipts.some(c=>c.i===i&&(c.role52??0)===roster52(s).index)"),
      ('badge:null,direct:true,cost}', 'badge:null,direct:true,cost,role52:roster52(s).index}'),
      ('badge,direct:true,cost:price}', 'badge,direct:true,cost:price,role52:roster52(s).index}'),
    ]:h=replace(h,a,b)
    st=replace(d['study'],'if(hub.assignment){',"""if(hub.focus52){
 d.run=hub.focus52
 quiz()
}else if(hub.assignment){""")
    st=replace(st,'c.i===i&&(!cap||(cap<0?', 'c.i===i&&(!cap?(c.role52??0)===hub.role52:(cap<0?')
    st=replace(st,' r=d.run;let x=question()',""" r=d.run;let x=question()
 if(x&&r.assignment==='pick52')d.g=x.g""")
    st=replace(st,"if(!x){d.run=null;return show(", """if(!x&&r.assignment==='pick52'){
  d.run=null
  return show(`<section><h1>选题训练完成！</h1><p>完成 ${r.i} 题 · 独立答对 ${r.first} 题 · 获得 ${r.pts} 积分</p><button class="on" onclick="hub.home()">返回学生首页</button></section>`)
 }
 if(!x){d.run=null;return show(""")
    d['study']=st
    pre=pre.replace('</style>','.pick52{padding:14px;margin:12px 0;border:1px solid #9dcbbb;background:#edf9f4;color:#154d46;border-radius:14px}.pick52 p{font-size:14px}input[data-pick52]{width:20px;height:20px;accent-color:#186653}</style>',1)
    return pre+'const clients='+json.dumps(d,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')+h
