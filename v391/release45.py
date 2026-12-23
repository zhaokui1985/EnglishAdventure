"""Upgrade the two bundled clients together, retaining V30 family storage."""
from pathlib import Path
import json,base64,re,hashlib
here=Path(__file__).parent
def read(name):return (here/name).read_text('utf8')
def replace(text,before,after):
    assert before in text,before
    return text.replace(before,after)
def between(text,start,end,body):
    a=text.index(start)
    return text[:a]+body+text[text.index(end,a):]
def release(html):
    prefix,tail=html.split('const clients=',1)
    d,n=json.JSONDecoder().raw_decode(tail)
    hub=tail[n:]
    d['bank']=[x for x in d['bank'] if not x['s'].startswith('原创') and '符合记录' not in x['q']]
    assert len(d['bank'])==732
    words=d['game'].split('const unitWords=',1)[1].split('].map(',1)[0]
    units=re.findall('`([^`]+)`',words)
    assert len(units)==8
    for u,unit in enumerate(units,1):
        for line in unit.splitlines():
            word,cn=line.split('|')
            source=f'六上百词竞赛 U{(u-1)//2*2+1}–U{(u-1)//2*2+2}'
            uid=hashlib.sha256((source+line).encode()).hexdigest()[:14]
            d['bank'].append(dict(id=uid,g='六上',t=f'U{u} 百词竞赛',q='写单词或短语：'+cn,a=word.replace('/',' / '),o=[],p='',s=source,h='按竞赛答案填写单词或短语。'))
    assert len(set(x['id'] for x in d['bank']))==len(d['bank'])
    print('Document bank:',len(d['bank']))
    d['art45']={x[0]:'data:image/webp;base64,'+base64.b64encode((here/'icons45'/f'{ord(x[0][0])}.webp').read_bytes()).decode() for x in d['catalog']}
    for a,b in [
      ('defaults={score:', 'defaults={loss45:10,heal45:2,score:'),
      ('nonneg(data.rules?.[k])', "nonneg(data.rules?.[k]??(['loss45','heal45'].includes(k)?defaults[k]:undefined))"),
      ("names={score:", "names={loss45:'冒险岛答错扣血 %（0–100）',heal45:'冒险岛答对回血 %（0–100）',score:"),
      ("k,db.rules[k],k==='daily'","k,db.rules[k]??defaults[k],k.endsWith('45')?0:k==='daily'"),
      (":10,k==='daily'?50000",":10,k.endsWith('45')?100:k==='daily'?50000"),
      ("rules:copy(db.rules)","art45:clients.art45,rules:{...defaults,...db.rules}"),
      ("(x.g+x.t+x.q+x.a).toLowerCase().includes(searchText.toLowerCase())","searchText.toLowerCase().split(/\\s+/).every(w=>[x.g,x.t,x.q,x.p,x.context,...x.o,x.a,x.h,x.note,x.s].join(' ').toLowerCase().includes(w))"),
      ("card('查找题目',","card(`查找题目 · ${filtered.length} / ${rows.length} 题`,"),
      ('filtered.length/20','filtered.length/50'),('(page+1)*20<filtered','(page+1)*50<filtered'),('page*20,page*20+20','page*50,page*50+50'),
      ('${esc(x.t)}　错误','${esc(x.t)} · ${esc(x.s||"自录")}　错误'),
      ("const bankRows=enabled(),policy=copy(s.policy)", ""),
      ("const s=preview?copy(source):source", """const s=preview?copy(source):source
 const bankRows=enabled(),policy=copy(s.policy)
 policy.terms=policy.terms.filter(t=>bankRows.some(x=>x.g===t))
 if(!policy.terms.length)return toast('授权学期暂无文档题，请在学习权限中添加有题目的学期。')"""),
    ]:hub=replace(hub,a,b)
    shared=read('health45.js')
    for key in ['game','study']:
        text=d[key]
        art=shared if key=='game' else shared[shared.index('function art45'):]
        text=replace(text,'function layer39(ctx',art+'\nfunction layer39(ctx')
        text=replace(text,"ctx.font=`${size}px system-ui`","if(draw45(ctx,glyph,x,y,size))return;ctx.font=`${size}px system-ui`")
        text=replace(text,'stamp(0,0,30+stage*5)','stamp(0,0,40+stage*5)')
        d[key]=text.replace(" if(mode==='r')return '先读问题，再在短文里找红线词对应的人、时间和地点。'","")
    s=d['study']
    for a,b in [
      ('function home(){',read('study45.js')+'\nfunction home(){'),
      ('${rewardProgress()}\n  ${d.g',"""<button class="on" onclick="search45()">查找题目 · 全部授权学期</button>
  ${rewardProgress()}
  ${d.g"""),
      ('<span>${icon}</span>${name}<small>', '${art45(catalog[i])}${name}<small>'),
      ('}else layer39(ctx,item,t,stage)',"}else if(!draw45(ctx,icon,0,-75,124))layer39(ctx,item,t,stage)"),
    ]:s=replace(s,a,b)
    g=levels(upgrade_game(d['game']))
    d.update(study=s,game=g)
    assert '符合记录' not in g+s
    return prefix+'const clients='+json.dumps(d,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')+hub.replace('V44.2','V45')+'\n<!-- Microsoft Fluent Emoji\n'+read('Fluent-LICENSE.txt')+' -->'

def levels(g):
    style="""<style>
    #notice45{position:fixed;top:12%;left:50%;transform:translateX(-50%);width:max-content;max-width:95%;padding:9px 18px;border-radius:22px;background:linear-gradient(110deg,#2c1953f5,#4a2b86f5,#292459f5);border:2px solid #ffe892;box-shadow:0 4px 19px #ffba4580;text-align:center;font:bold clamp(12px,2.6vmin,17px)/1.55 system-ui;color:white;pointer-events:none;z-index:1000;animation:up45 3.1s both}
    #notice45 strong{color:#ffed89;font-size:1.35em;text-shadow:0 2px #8a4104}
    @keyframes up45{0%,100%{opacity:0}8%,85%{opacity:1}}
    #controls button.plus45,#skySkills button.plus45,#panel button.plus45{display:inline-grid;place-items:center;position:absolute;transform:translate(-50%,-50%);padding:0;margin:0;width:clamp(26px,5vmin,34px);height:clamp(26px,5vmin,34px);border:2px solid #fffbdb;border-radius:50%;font:bold 21px/1 system-ui;color:#60360a;background:linear-gradient(#fff491,#ffb226);box-shadow:0 2px 0 #a3501d,0 0 10px #ffdc65;pointer-events:auto;touch-action:manipulation;z-index:2}
    #panel button.plus45{position:static;transform:none;vertical-align:middle}
    #controls .plus45[hidden],#skySkills .plus45[hidden]{display:none!important}
    #panel #skillList button[aria-pressed=true] small{color:#fff2b2}
    #pointInfo45{padding:8px;border-radius:12px;background:#fff1be;color:#66390b}
    </style>"""
    g=g.replace('</style>', '</style>'+style,1)
    for a,b in [
      ('function skillRank(id)',read('level45.js')+'\nfunction skillRank(id)'),
      ('const spare=()=>level()-1-', 'const spare=()=>level()-1-spent45()-'),
      ('if(before!==after)life=maxHP()', 'if(after>before){life=maxHP();ascend45(before,after)}'),
      ("' · 升级！获得 1 技能点'+unlocked", "` · 升级！获得 ${after-before} 技能点`+unlocked"),
      ('const lift39=drawStudio39(t)','const lift39=drawStudio39(t)\n aura45(px,545-py-lift39)'),
      ('function mastery(id,p=gearProfile(),field=false,lv=skillRank(id)){','function mastery(id,p=gearProfile(),field=false,lv=skillRank(id),points=talent45(id)){\n const bonus45=1+points*.1'),
      ('const scale=1+pct/100','const scale=(1+pct/100)*bonus45'),
      ('Math.round(base*(1+Math.min(.8,pct/150+boost*.35))*10)','Math.round(base*bonus45*(1+Math.min(.8,pct/150+boost*.35))*10)'),
      ('const heal=n=>n?Math.max(n,Math.round((n+p.heal*.5+p.guard*.2+p.magic*.025)*scale)):0','const heal=n=>n?Math.max(n+points,Math.round((n+p.heal*.5+p.guard*.2+p.magic*.025)*scale)):0'),
      ('const damage=Math.round(raw)+follow','const damage=Math.round(raw)+follow'),
      ('button.disabled=left>0||locked','button.disabled=left>0||locked\n  plus45(button,id)'),
      ('btn.disabled=left>0||locked','btn.disabled=left>0||locked\n  plus45(btn,slots[s])'),
      ('<div id="skillList"></div>',"""<div id="pointInfo45">可用技能点 ${spare()} · 每升一级 +1 点<br>
       ${chosen[0]} · 强化 ${talent45(selected)}/9
       ${locked?'尚未解锁':talent45(selected)>=9?'已满':`<br>${pointLabel45(selected)} ${canTrain45(selected)?'<button id="spend45" class="plus45" aria-label="强化选中技能">＋</button>':'升级后可加点'}`}
       </div><div id="skillList"></div>"""),
      ('const note=signatureNote(saved.job,selected)',"if($('spend45'))$('spend45').onclick=()=>addPoint45(selected,true)\n const note=signatureNote(saved.job,selected)"),
      ('<small>${skillRank(i)}/10</small>','<small>等级 ${skillRank(i)} · 强化 +${talent45(i)}</small>'),
      ('技能升级与重置加点互相独立。','每点强化增加 10% 基础伤害或辅助时长，治疗每点至少比未强化基础值多 1。金币升级与技能点强化独立。'),
      ("['自动装配',autoLoad],", """['自动装配',autoLoad],...(spent45()?[['重置技能强化',()=>{
        if(!confirm(`退回所有职业的 ${spent45()} 个技能强化点？金币升级不变。`))return
        saved.talents45={};save();training(selected)
       }]]:[]),"""),
    ]:g=replace(g,a,b)
    return g

def upgrade_game(g):
    g=between(g,'const extra43=', 'const topics43=', 'const extra43={6:[]}\n')
    g=between(g,'const cards43=', 'function book43',"""const cards43=(g,i)=>Array.from({length:100},(_,j)=>{
 const {x,row}=mapDoc45(g,i,j)
 return [x.o.length?'文档选择':'文档填空',...row]
})
""")
    g=between(g,'function snowHint(id){','function startSnowPractice',"""function snowHint(id){return `<p>${escape41(mapDoc45(5,id%12,Math.floor(id/12)).hint)}</p>`}
""")
    g=between(g,'function studyHint(id){','</script>',"""function studyHint(id){
 const n=Number(String(id).replace(/^q/,''))
 return Number.isInteger(n)?`<p>${escape41(mapDoc45(6,n%12,Math.floor(n/12)).hint)}</p>`:''
}
""")
    g=between(g,'function campCard(x){','function campQuiz',"""function campCard(x){
 return {prompt:escape41(x.q),answer:x.a,options:x.o.length?[...x.o]:[x.a]}
}
""")
    g=between(g,'  const row=g===6?skyRow(id)', ' const started=studyClock()',"""  const doc=mapDoc45(g,i,Math.floor(id/12))
  const [raw,answer,...others]=doc.row,prompt=escape41(raw)
  const part=Math.floor(id/12)-52,scene=null,comic=''
""")
    g=between(g,' const scene=g===5&&j>=52',' modal(title+', ' const prompt=q\n')
    g=between(g,'function studyCard(k){','const spellingForm=',"""function studyCard(k){
 const mode=k[0],id=Number(k.slice(1))
 const [u,i]=k.slice(1).split(':').map(Number)
 const doc=mode==='q'?mapDoc45(6,id%12,Math.floor(id/12)):doc45(6,u*57+i,mode==='r')
 if(mode==='q'||mode==='r'||!hub.terms.includes('六上')){
  const [prompt,answer,...others]=doc.row
  return {prompt:escape41(prompt),answer,others,audio:prompt,hint:doc.hint,document45:true}
 }
 const [en,zh]=unitWords[u][i],audio=en.split('/')[0]
 const others=shuffledStudy(unitWords[u].filter(([e,z])=>e!==en&&z!==zh)).slice(0,2).map(x=>x[1])
 const hint=`${en}：${zh}。`
 if(mode==='s')return {prompt:zh,answer:en.replaceAll('/',' / '),hint,audio}
 return {prompt:mode==='l'?'听英语，选择对应的中文意思。':en,answer:zh,others,audio,hint}
}
""")
    g=between(g," if(enemy&&k[0]==='s')card.others="," const first=!studyLog()", """ const spell=!card.others?.length,listen=!card.document45&&k[0]==='l',started=studyClock()
""")
    g=between(g,'  const key=queue[n],[kind,x,y]=key.split', ' step()\n}',"""  const key=queue[n],[kind,station,slot]=key.split(':'),i=Number(station),j=Number(slot)
  if(stageLocked(5,i))return snowLab()
  const {x,prompt,hint}=doc45(5,i*11+j+(kind==='order'?13:kind==='spell'?34:0))
  let done=false,helped=false
  function choose(v){
   if(done)return
   const ok=v===x.a
   if(!answer45(ok))return
   if(!ok&&firstMiss($('panel').querySelector('.spell b'))){
    helped=true;labNote(key,false,true);return
   }
   done=true;labNote(key,ok,helped)
   if(mission!==null&&ok&&!pipStamps().includes(key)){
    pipStamps().push(key)
    if(pipKeys(i).every(k=>pipStamps().includes(k)))saved.gems++
    save()
   }
   if(ok&&!helped)score++
   n++
   modal(ok?'挑战成功':'一起订正',`<p>${escape41(prompt)}</p><b>${escape41(x.a)}</b><p>${escape41(hint)}</p>`,[['继续',step,true],['返回英语营',snowLab]])
  }
  modal(`${x.g} · ${x.t} · ${n+1}/${queue.length}`,`<div class="spell"><b>${escape41(prompt)}</b></div>`,
   [...shuffledStudy([...x.o]).map(o=>[o,()=>choose(o)]),['朗读',()=>speak(prompt)],['返回英语营',snowLab]],x.o.length)
  if(!x.o.length)typed45(x.a,choose)
  setupAdventureHint($('panel').querySelector('.spell b'),5)
 }
""")
    for a,b in [
      ('const hub=parent.v30','const hub=parent.v30\n'+read('game45.js')),
      ('let base=9+Math.min(8,level())','let base=10+(level()-1)*[3,5,4,5,2,4][saved.job]'),
      ("const maxHP=()=>6+stat('hp')","const maxHP=()=>100+(level()-1)*[12,6,8,7,15,10][saved.job]+stat('hp')"),
      ('let life=maxHP(),danger','let life=Math.round(maxHP()*(saved.hp45??1)*100)/100,danger'),
      ('Object.assign(saved,{step})',"Object.assign(saved,{step});if(window.ready45)saved.hp45=Math.min(1,life/maxHP())"),
      ('attacker=-1,flash=0,dropAge=0','attacker=-1,flash=0,dropAge=0\nwindow.ready45=true'),
      ('life++;r.heal','life=Math.min(maxHP(),life+1);r.heal'),
      ('function hit(i){','function hit(i,lv){'),
      ("const base=balance[+(i===2)][2]-stat('guard')","const base=monster45(i,lv)-stat('guard')"),
      ('${balance[+(i===2)][2]}','${monster45(i)}'),
      ("const feedback=hit(enemy.type.mode==='dragon'?2:0)","if(wrong)return `生命 ${life}/${maxHP()}`\n const feedback=hit(enemy.type.mode==='dragon'?2:0,enemy.type.lv)"),
      ('${type.name} · Lv.${type.lv}</b>',"${type.name} · Lv.${type.lv} · 攻击 ${monster45(type.mode==='dragon'?2:0,type.lv)}</b>"),
      ('${job()[0]} · ${combatRoles[saved.job][0]}','${job()[0]} · 每级生命 +${[12,6,8,7,15,10][saved.job]} / 攻击 +${[3,5,4,5,2,4][saved.job]} · ${combatRoles[saved.job][0]}'),
      ('${list[i][0]} ${list[i][1]}','${art45(list[i])}${list[i][1]}'),
      ('`<b>${icon} ${name}</b><br>${i>=43', '`<b>${art45(list[i])}${name}</b><br>${i>=43'),
      ("$('panel').scrollTop=0\n const sky=", """if(choiceCount||body.includes('class="spell"')){
   const el=document.createElement('small');el.id='health45';el.textContent=`HP ${life} / ${maxHP()}`
   $('panel').querySelector('h2').after(el)
 }
 $('panel').scrollTop=0
 const sky="""),
      ('const [prompt,...options]=list[round],start=Math.floor(Math.random()*3)',"""const [m45,f45,r45]=deck?deck[round]:[area,i,round]
 const [raw,...options]=doc45(5,m45*17+f45*5+r45,true).row,prompt=escape41(raw),start=Math.floor(Math.random()*options.length)"""),
      ("boss&&kind==='首领综合'","boss&&kind==='文档选择'"),
      ("kind==='拼写'?'s':kind==='语序'?'order':['阅读','首领综合'].includes(kind)?'r':''","''"),
      ('遇袭或答错时自动抵挡','遇袭时自动抵挡'),
      ('练习不扣生命','按配置增减生命'),
      ('const [prompt,...choices]=quizzes[map][i][r]',"const doc=doc45(5,map*17+i*5+r,true),[q,...choices]=doc.row,prompt=escape41(q)"),
      ('const note=reviewNotes[map][i*2+r]',"const note=escape41(doc.hint)"),
      ('</p><b>${prompt}</b>`,\n   [...choices.map((_,j)=>{','</p><div class="spell"><b>${prompt}</b></div>`,\n   [...(choices.length>1?choices.map((_,j)=>{'),
      ('return [choices[n],()=>{\n     if(n){',"""return [choices[n],()=>check45(n),true]
   }):[]),['稍后再练',characterSheet]])
   if(choices.length===1)typed45(choices[0],v=>check45(Number(v!==choices[0])))
   function check45(n){
     if(!answer45(!n))return
     if(n){"""),
      ("    },true]\n   }),['稍后再练',characterSheet]])","   }"),
      ('recordAnswer(...source,!n);','recordAnswer(...source,!n);if(!answer45(!n))return;'),
      ("const feedback=hit(i)","const feedback=`生命 ${life}/${maxHP()}`"),
      ('log.tries++\n  adaptiveFirst(key,ok)','log.tries++\n  if(!answer45(ok))return\n  adaptiveFirst(key,ok)'),
      ('if(ok)chargeNova(k,enemy)','if(!answer45(ok))return\n  if(ok)chargeNova(k,enemy)'),
      ('if(ok)chargeNova(chargeKey,enemy)','if(!answer45(ok))return\n   if(ok)chargeNova(chargeKey,enemy)'),
      ('log.campLast=x.id','log.campLast=x.id\n  if(!answer45(ok))return'),
      ('...options.map(o=>[o,()=>choose(o)])','...(options.length>1?options.map(o=>[o,()=>choose(o)]):[])'),
      ('back]],options.length)\n const root=', 'back]],options.length>1?options.length:0)\n if(options.length===1)typed45(a,choose)\n const root='),
      ('...options.map(v=>[v,()=>choose(v)])','...(options.length>1?options.map(v=>[v,()=>choose(v)]):[])'),
      ('()=>campPage(g)]],options.length)','()=>campPage(g)]],options.length>1?options.length:0)\n if(options.length===1)typed45(card.answer,choose)'),
      ('const campBank=hub.bank','const campBank=hub.bank.filter(x=>hub.terms.includes(x.g))'),
      ('...options.map(o=>[o,()=>{\n    const ok=o===answer','...(options.length>1?options.map(o=>[o,()=>pick45(o)]):[]),...end45()],options.length>1?options.length:0)\n if(options.length===1)typed45(answer,pick45)\n function pick45(o){\n    const ok=o===answer'),
      ('}]),...(scene?',"}\n function end45(){return [...(scene?"),
      ('closePanel]],options.length)\n setupAdventureHint','closePanel]]}\n setupAdventureHint'),
      ('<small>${snowClues[i]}</small>','<small>${escape41(doc.hint)}</small>'),
    ]:g=replace(g,a,b)
    g=between(g,'  ...options.map((_,j)=>{','recordAnswer(...source,!n);',"""  ...(options.length>1?options.map((_,j)=>{
   const n=(start+j)%options.length
   return [options[n],()=>classic45(options[n]),true]
  }).filter(([label])=>!cut||label!==options[2]):[]),
  ...skillUsed?[]:[['✦ '+job()[3],()=>useBattleSkill(i,round)]],['撤退',closePanel]],options.length===1?0:options.length-(cut&&options.length>2?1:0))
 if(options.length===1)typed45(options[0],classic45)
 function classic45(value){
   const n=Number(value!==options[0]),source=deck?deck[round]:[area,i,round]
   """)
    g=between(g,'  },true]\n }).filter(([label])=>!cut','\n}', ' }')
    g=between(g,'function puzzle(words=[]){', "$('sound').onclick=()=>step", """function puzzle(){
 quest45('过河挑战',5,1+saved.job,()=>{
  saved.crossing=saved.job
  closePanel();build=clock;step=2;save();guide();say('道路已打通！去对岸开宝箱')
 })
}
""")
    g=between(g,'function spell(review=false){','function interact(){',"""function spell(review=false){
 const key=review?'picture':'chest'
 quest45(review?'隔日复习':'水晶宝箱',5,37,errors=>{
  const result=errors?'重试后答对':'独立答对'
  if(review){saved.review=true;saved.date=day();saved.result=result}
  else{saved.opened=true;saved.spelling=result}
  const prize=reward(key,20,1)
  delete saved[key];save();guide();coinSound()
  modal('挑战完成',`<p>${result} · ${prize}</p>`,[['继续',closePanel,true]])
 })
}
function market(){
 quest45('水果摊 · 文档练习',5,Math.floor(Math.random()*docPool45(5).length),()=>{
  const prize=reward('market',10);save();coinSound()
  modal('Thank you!',`<p>${prize}</p>`,[['再接一单',market],['离开',closePanel,true]])
 })
}
""")
    g=between(g," if(near==='修桥')modal("," if(near==='宝箱')"," if(near==='修桥')return puzzle()\n")
    g=between(g,'function unlockSummit(){','  if(saved.treasures[area])return closePanel()',"""function unlockSummit(){
 quest45(places[area]+' · 高处宝箱',5,38+area,()=>{
""")
    g=between(g," },true],['提示',()=>{$('msg').textContent=word.split",'\n}'," })")
    g=between(g,"  body='最后帮我核对一下颜色吧！","   if(q.done)return","  return quest45(who+' · 委托',5,20+area,()=>{\n")
    g=replace(g,"  }])\n }else body=`收集","  })\n }else body=`收集")
    g=between(g,' const [,,sentence,answer,...wrong]=fields[area].cache','   if(!atCache())return'," quest45('天空星匣',6,area+30,()=>{\n")
    g=replace(g,"  }]),['稍后再来',closePanel]])","  })")
    g=between(g,"  const rows=[['What does '+en+' mean?","  setupAdventureHint($('panel').querySelector('p'),a.g)", """  quest45(p.name,a.g,r.n*7+String(id).length,()=>{
   window.v30?.adventureAnswer?.();done();if(id==='door')go('return')
  })
""")
    g=g.replace("  setupAdventureHint($('panel').querySelector('p'),a.g)",'').replace('明天再来看图拼写','明天再来复习')
    return g.replace("listen:'听指令',order:'连词成句',spell:'拼写'","listen:'文档练习 A',order:'文档练习 B',spell:'文档练习 C'").replace('听指令、连词成句、拼写各完成一次','三组文档练习各完成一次').replace("r:'阅读'","r:'文档专项'").replace('听米娅和小皮说英语，找出对话中的线索。','复习文档题目。').replace('普通猎场轮流出现原题和同年级选择题，错题怪和首领保留原题。','猎场与首领使用授权文档题。').replace('${topics43(g)[i]} · 第 ${j+1}/100 题','${escape41(mapDoc45(g,i,j).x.t)} · 第 ${j+1}/100 轮')
