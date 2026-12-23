import json
from release45 import read,replace

def upgrade50(html):
    pre,tail=html.split('const clients=',1)
    d,n=json.JSONDecoder().raw_decode(tail)
    h=tail[n:].replace('V49','V50')
    shared=read('bond50.js')+'\n'
    h=replace(h,'const plans49=',shared+'const plans49=')
    h=replace(h,' const hub=window.v30={',""" const companion=seed50(s.game,s.study)
 const hub=window.v30={
  buddyText:brief50(companion),buddyReply:'',""")
    h=replace(h,'   s.study=copy(data);progress(s,x,copy(result));commit()',"""   hub.buddyReply=learn50(companion,x.id,result.ok,result.first,result.reviewing||result.wrong>0)
   hub.buddyText=brief50(companion)
   s.study=copy(data);progress(s,x,copy(result));commit()""")
    st=d['study']
    st=replace(st,'<h1>今天，学一点新知识。</h1>','<h1>今天，学一点新知识。</h1><p>${hub.buddyText}</p>')
    st=replace(st,'+${r.gain} 分<br>你的答案：','+${r.gain} 分<br>${hub.buddyReply} ${hub.buddyText}<br>你的答案：')
    g=d['game']
    for a,b in [
      ('function schoolGear(){',shared+read('companion50.js')+'\nfunction schoolGear(){'),
      ('schoolGear()\nif(hub.sandbox)','schoolGear()\ngrant50()\nif(hub.sandbox)'),
      ('saved.look=look;schoolGear();save()', 'saved.look=look;schoolGear();grant50();save()'),
      (' const retry49=pace49()', ' reply50(ok)\n const retry49=pace49()'),
      ('  state.streak=ok?state.streak+1:0','  reply50(ok,true)\n  state.streak=ok?state.streak+1:0'),
      ('function ascend45(before,after){','function ascend45(before,after){\n celebrate50("star")'),
      (' const lift39=drawStudio39(t)',' const lift39=drawStudio39(t)+(buddy50.ride&&!saved.studio?.wear.ride?17:0)\n layers50(t,lift39)'),
      ("[['学习节奏',adaptiveReport]", "[['🐲 小龙与奖励',room50,true],['学习节奏',adaptiveReport]"),
      ("['头顶显示',labels44]", "['🐲 小龙与奖励',room50],['头顶显示',labels44]"),
      ("['宠物',petMenu]", "['🐲 小龙与奖励',room50],['宠物',petMenu]"),
      ("[...actions,['返回成长',growthMenu]]","[['🐲 小龙与奖励',room50,true],...actions,['返回成长',growthMenu]]"),
      ("<p>搭档：${['花芽精灵'", "<p>${brief50(buddy50)}</p><p>搭档：${['花芽精灵'"),
      ('#notice45{',"""#panel .nest50{display:grid;justify-items:center;gap:6px;padding:12px;color:white;border-radius:20px;background:radial-gradient(ellipse at top,#5765a8,#26254d)}
 #panel .nest50 small{color:#e2e7ff}#panel .nest50 progress{width:90%;accent-color:#68e4c6}
 #panel #baby50{display:block;position:static;max-width:100%;width:150px;height:117px}
 .gift50{display:flex;justify-content:space-between;gap:6px;flex-wrap:wrap;text-align:left;padding:7px;border-bottom:1px solid #aaa5}
 #notice45{"""),
    ]:g=replace(g,a,b)
    d.update(game=g,study=st)
    return pre+'const clients='+json.dumps(d,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')+h
