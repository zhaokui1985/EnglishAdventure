import json
from release45 import read,replace,between

def upgrade47(html):
    pre,t=html.split('const clients=',1)
    d,n=json.JSONDecoder().raw_decode(t)
    h=t[n:].replace('V46','V47')
    h=replace(h," fields(field('最早开始'", """ '<h3>冒险复活与技能升级</h3>'+
 fields(num('知识复活 · 连续答对题数','reviveCount47',p.reviveCount47??3,1,100)+
 num('技能每升一级 · 学习积分','skillCost47',p.skillCost47??50,1,999999)+
 num('每枚复活币 · 学习积分','coinCost47',p.coinCost47??100,1,999999))+
 '<small>复活币和技能升级共用每日商城积分限额。知识复活免费，答错重新计数。</small>'+
 fields(field('最早开始'""")
    h=replace(h,'  Object.assign(p,numbers(f,Object.keys(labels))',"""  const costs=numbers(f,['reviveCount47','skillCost47','coinCost47'])
  requireOk(Object.values(costs).every(v=>nonneg(v)&&v>0&&v<=999999)&&costs.reviveCount47<=100,'请检查复活题数与积分')
  Object.assign(p,costs,numbers(f,Object.keys(labels))""")
    h=replace(h,'policy=copy(s.policy)','policy={skillCost47:50,coinCost47:100,reviveCount47:3,...copy(s.policy)}')
    h=replace(h,'  supplies:clients.catalog',"""  flush47(){if(playing&&live())commit()},
  spend47(game,kind,id,previous,cost,label){
   const coin=kind==='coin'
   if(!live()||!playing||!nonneg(cost)||!cost||cost!==(coin?policy.coinCost47:policy.skillCost47)||
      cost>s.study.points||!hub.canSpend(cost))return false
   const next=copy(s.game)
   if(coin){
    if((next.coins47||0)!==previous)return false
    next.coins47=previous+1
   }else{
    if(kind!=='skill'||next.fallen47||!nonneg(id)||id>=8||previous>=10||
       (next.skillRanks?.[next.job]?.[id]||1)!==previous)return false
    next.skillRanks??=[]
    next.skillRanks[next.job]??=Array(8).fill(1)
    next.skillRanks[next.job][id]=previous+1
   }
   s.game=next
   today(s).spent+=cost
   s.study.points-=cost
   commit(`${label} · ${cost} 学习积分`)
   const key=coin?'coins47':'skillRanks'
   game[key]=copy(next[key])
   hub.game=copy(next)
   hub.study=copy(s.study)
   return true
  },
  supplies:clients.catalog""")
    g=d['game']
    g=between(g,'function rankCost(id)','function skillGear(',read('revive47.js')+'\n')
    g=between(g,' if(life<=0){','  return false\n }\n save()', ' if(life<=0){\n  down47()\n')
    g=between(g,'   if(!life){','   battle(i,round,\'敌人反击！', '   if(!life)return down47()\n')
    g=between(g," if(!life){\n  modal('回营地恢复",'\n}\n\nconst plum=', ' if(!life)down47()')
    g=between(g,' if(!life){\n  life=maxHP()\n  b.streak',' return feedback\n}', ' if(!life)down47()\n')
    for a,b in [
      ('function answer45(ok){','function answer45(ok){\n if(saved.fallen47)return false\n track47(ok)'),
      ('function setupAdventureHint(root,x){','function setupAdventureHint(root,x){\n if(root&&x?.id)root.dataset.doc47=x.id'),
      ('function modal(title,body,actions,choiceCount=0){','function modal(title,body,actions,choiceCount=0,recovery=false){\n if(saved.fallen47&&!recovery)return'),
      ('function closePanel(){','function closePanel(){\n if(saved.fallen47)return'),
      ('<br>金币 ${saved.gold} ${locked?', '<br>学习积分 ${hub.study.points} ${locked?'),
      ('${rankCost(selected)} 金币','${rankCost(selected)} 学习积分'),
      ('${tabs44(0)}<div>${group}',"""${tabs44(0)}<div>复活币 × ${coinCount47()} <button id="exchange47">兑换一枚 · ${hub.policy.coinCost47} 分</button></div><div>${group}"""),
      ("if(!saved.look)dress();else if(saved.sailing)","if(!saved.look&&!saved.fallen47)dress();else if(saved.sailing)"),
      ('requestAnimationFrame(animate)\n\n</script>',"if(saved.fallen47){life=0;reviveMenu47()}\nrequestAnimationFrame(animate)\n\n</script>"),
    ]:g=replace(g,a,b)
    i=g.index('\n}',g.index("modal('商城',`${tabs44(0)}"))
    g=g[:i]+"\n $('exchange47').onclick=()=>exchange47(back)"+g[i:]
    d['game']=g.replace('金币升级','积分升级')
    return pre+'const clients='+json.dumps(d,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')+h
