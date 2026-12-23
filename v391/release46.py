from release45 import read,replace,between,here
from audit46 import annotate
import json

def guided(html):
    prefix,tail=html.split('const clients=',1)
    d,n=json.JSONDecoder().raw_decode(tail)
    hub=tail[n:].replace('V45 · 家庭设置','V46 · 家庭设置').replace(' /　V45',' /　V46')
    annotate(d['bank'],here.parent.parent/'V46-1049题逐题核查表.csv')
    for a,b in [
      ('<b>冒险答题提示</b>','<b>分级答题提示</b>'),
      ("fields(select('五年级 · 冰雪岛'", """fields(['campLevel46','islandLevel46'].map((k,i)=>select(['训练营 · 提示上限','冒险岛 · 提示上限'][i],k,[[0,'关闭'],[1,'一级 · 红线'],[2,'二级 · 红线和考点'],[3,'三级 · 加解题步骤']],p[k]??3)).join(''))+
 fields(select('五年级 · 冰雪岛'"""),
      ("Object.assign(p,{hint5:", """requireOk([f.campLevel46,f.islandLevel46].every(v=>/^[0-3]$/.test(v)),'请选择提示级别')
   Object.assign(p,{campLevel46:+f.campLevel46,islandLevel46:+f.islandLevel46,hint5:"""),
      ('只对当前学生生效，与训练营分开。两种提示都不勾选时不显示提示。选择答错两次后提示时，第二次答错后仍可再答一次。答题结束后的解析不受影响。','按学生设置。训练营需开启允许提示，五年级可主动点提示；下方年级时机、红线与中文开关只管冒险岛。逐步展开至所选上限。没有可靠线索的题不画线，答后仍可看解析。'),
      ("row(box('红色下划线'","row(box('冒险岛红色下划线'"),("box('中文提示'","box('冒险岛中文提示'"),
      ('for(const [id,x] of Object.entries(db.edits))rows.set(id,x)',"""for(const [id,x] of Object.entries(db.edits)){
  const base=rows.get(id)
  const same=base&&['q','a','context','p','o'].every(k=>JSON.stringify(base[k]||'')===JSON.stringify(x[k]||''))
  rows.set(id,{...x,guide46:same?base.guide46:undefined})
 }"""),
    ]:hub=replace(hub,a,b)
    s=d['study']
    s=between(s,'function markHints(root)','const archiveKey',read('clues46.js')+'\n')
    s=between(s,'function gradeSixHint(', 'function quiz(){','')
    s=between(s,' const earlySix=', ' show(`<section id="question">','')
    s=between(s,' ${earlySix&&',' ${x.o.length?r.opts','')
    s=between(s,' `${hub.policy.hints&&(r.n||r.hint)?', '${free?', """ `${r.n?`<div class="hint">再想一想 · 已尝试 ${r.n} 次</div>`:''}<p>""")
    s=between(s,' if(earlySix||r.n||r.hint){',' if(!r.floor41',""" if(!r.done){
  const stem=$('#question h3')
  guide46(stem,x,'camp',r.n,r.more46,stem,true,n=>{r.more46=n;r.help=true;save()})
 }
""")
    s=replace(s,'${safe40([x.g,x.t,x.s]',"${x.guide46?'#'+x.guide46[0]+' · ':''}${safe40([x.g,x.t,x.s]")
    s=replace(s,'const text=[x.g,x.t,x.q','const text=[x.guide46?`#${x.guide46[0]}`:\"\",x.g,x.t,x.q')
    s=replace(s,'${x.g} · ${x.t}　${r.i+1}',"${x.guide46?'#'+x.guide46[0]+' · ':''}${x.g} · ${x.t}　${r.i+1}")
    s=replace(s,'r.right=x.a.split',"""const input46=x.guide46?.[0]===405?v.replace(/[;；]/g,' '):v
 r.right=x.a.split""").replace('norm(a)===norm(v)','norm(a)===norm(input46)')
    g=d['game']
    g=between(g,'function paintClues(root){','</script>',read('clues46.js')+'\n'+read('adventure46.js')+'\n')
    g=between(g,'const baseQuiz=guardianQuiz\n','// Same layer geometry','')
    for a,b in [
      ("setupAdventureHint(root,g,'',a)","setupAdventureHint(root,mapDoc45(g,i,j).x)"),
      ("setupAdventureHint($('panel').querySelector('.spell b'),5)","setupAdventureHint($('panel').querySelector('.spell b'),x)"),
      ("setupAdventureHint($('panel').querySelector('.spell b'),g,x.p?'r':'')","setupAdventureHint($('panel').querySelector('.spell b'),x)"),
      ("setupAdventureHint($('panel').querySelector('.spell b'),g)","setupAdventureHint($('panel').querySelector('.spell b'),doc.x)"),
      ('hint:doc.hint,document45:true','hint:doc.hint,document45:true,source46:doc.x'),
      ("setupAdventureHint($('panel').querySelector('.spell b'),6,k[0],card.answer)","setupAdventureHint($('panel').querySelector('.spell b'),card.source46)"),
      ("if(prompt.dataset.hinted&&hintQuestions.get(prompt)?.line)prompt.classList.add('redClue')",''),
      ("$('questFeedback45').textContent=errors>1?'参考答案：'+x.a:hint||'请再试一次'", """if(!firstMiss($('panel').querySelector('.spell b'))){
    done=true
    modal('一起订正',`<p>参考答案：${escape41(x.a)}</p>`,[['再试一次',()=>quest45(title,g,n,finish),true],['离开',closePanel]])
   }"""),
      ('if(!x.o.length)typed45(x.a,choose)\n}',"if(!x.o.length)typed45(x.a,choose)\n setupAdventureHint($('panel').querySelector('.spell b'),x)\n}"),
      (' function classic45(value){',""" setupAdventureHint($('panel').querySelector('.spell b'),doc45(5,m45*17+f45*5+r45,true).x)
 function classic45(value){"""),
      ('   function check45(n){',"""   setupAdventureHint($('panel').querySelector('.spell b'),doc.x)
   function check45(n){"""),
      ("const clean=s=>s.trim().toLowerCase()", """const clean=s=>s.trim().toLowerCase().replace(/[;；]/g,' ').replace(/[.,!?，。！？…]/g,'')"""),
      ("const spellingForm=s=>s.toLowerCase()", "const spellingForm=s=>s.toLowerCase().replace(/[;；]/g,' ').replace(/[,!?，。！？]/g,'')"),
    ]:g=replace(g,a,b)
    css="""<style>.guide46{line-height:1.55;overflow-wrap:anywhere}.guide46 button{font-size:15px;margin:4px 8px;padding:6px 12px}
    .guide46 b{color:#694108}#panel .guide46{background:#fff3c3;color:#52351a;border:2px solid #eab64d;border-radius:14px;font-size:clamp(15px,2vmin,18px);padding:7px}</style>"""
    d.update(study=s.replace('</style>','</style>'+css,1),game=g.replace('</style>','</style>'+css,1))
    return prefix+'const clients='+json.dumps(d,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')+hub
