import json
from release45 import read,replace

def upgrade48(html):
    pre,t=html.split('const clients=',1)
    d,n=json.JSONDecoder().raw_decode(t)
    h=t[n:].replace('V47','V48')
    curve=read('curve48.js')+'\n'
    for a,b in [
      ('const user=id=>',curve+'const user=id=>'),
      (" '<h3>冒险复活与技能升级</h3>'", """ '<h3>冒险成长 · 100 级</h3>'+
 fields([['xp','经验获取'],['loot','随机装备掉率'],['hp','怪物生命'],['hurt','怪物伤害']].map(([k,label])=>
 num(label+' %（0 跟随全局：'+(db.rules[k]??defaults[k])+'%）',k+'48',p[k+'48']??0,0,500)).join(''))+
 '<small>按学生单独设置。100 表示标准倍率，200 表示两倍。保底掉落和答题扣血不受这些倍率影响。</small>'+
 '<h3>冒险复活与技能升级</h3>'"""),
      ('  const costs=numbers(f,',"""  const rates=numbers(f,['xp48','loot48','hp48','hurt48'])
  requireOk(Object.values(rates).every(v=>nonneg(v)&&v<=500),'请设置 0 至 500 的整数倍率')
  Object.assign(p,rates)
  const costs=numbers(f,"""),
      ('  art45:clients.art45,rules:{...defaults,...db.rules}',"""  art45:clients.art45,rules:{...defaults,...db.rules,...Object.fromEntries(
   ['xp','loot','hp','hurt'].filter(k=>policy[k+'48']>0).map(k=>[k,policy[k+'48']]))}"""),
      ('   r.done=true;r.at=Date.now();grant(s,t.reward)',"""   r.done=true;r.at=Date.now();grant(s,t.reward)
   const lv=lv48(xp48(s.game))
   const gift={set:Math.min(6,Math.floor((lv-1)/10)),part:Math.floor(Math.random()*6),grade:Math.min(5,2+Math.floor((lv-1)/25))}
   ;(s.game.schoolGifts??=[]).push(gift)"""),
      ('！${prizeInfo(t.reward)}`','！${prizeInfo(t.reward)} · 获得装备，下次冒险领取`'),
      ('🎁 ${prizeInfo(t.reward)}</small>', '🎁 ${prizeInfo(t.reward)} · 完成另送稀有或以上装备 ×1</small>'),
      ("'经验（30 点一级）'][i],k,s.game[k]||0,0,1000000","'冒险累计经验（满级 '+totals48[100]+'）'][i],k,k==='xp'?xp48(s.game):s.game[k]||0,0,k==='xp'?totals48[100]:1000000"),
      ("  requireOk(+f.xp>=points*30,", """  const spent=points+Object.values(s.game.talents45||{}).flat().reduce((a,b)=>a+b,0)
  requireOk(lv48(+f.xp)-1+(s.game.extra48??Math.max(0,Math.floor((s.game.xp||0)/30)-99))>=spent,"""),
      ("{Object.assign(s.game,numbers(f,keys));","{migrate48(s.game);Object.assign(s.game,numbers(f,keys));"),
      ("s.game.xp=Math.max(300,s.game.xp||0)","migrate48(s.game);s.game.xp=Math.max(totals48[11],s.game.xp)"),
    ]:h=replace(h,a,b)
    g=d['game']
    for a,b in [
      ('function monster45(',curve+read('balance48.js')+'\nfunction monster45('),
      ('saved.xp??=0','migrate48(saved)'),
      ('const level=()=>1+Math.floor(saved.xp/30)','const level=()=>lv48(saved.xp)'),
      ('const spare=()=>level()-1-', 'const spare=()=>level()-1+(saved.extra48||0)-'),
      (' saved.xp+=amount',""" amount=Math.min(totals48[100]-saved.xp,Math.max(0,amount))
 saved.xp+=amount"""),
      ('return `经验 +${amount}`+', "return (before===100?'已满级':`经验 +${amount}`)+"),
      ('if(saved.xp%30)box(15,31,304*(saved.xp%30)/30', 'if(saved.xp)box(15,31,304*(level()===100?1:(saved.xp-totals48[level()])/costs48[level()])'),
      ('hp=maxHP(),xp=saved.xp%30','hp=maxHP(),xp=saved.xp-totals48[level()]'),
      ('`EXP  ${xp} / 30`','`EXP  ${progress48()}`'),
      ("100*xp/30+'%'", "(level()===100?100:100*xp/costs48[level()])+'%'"),
      ("const huntXP=n=>gain(n*", "const huntXP=n=>gain(n*huntScale48()*"),
      ('let base=10+(level()-1)*[3,5,4,5,2,4][saved.job]','let base=baseAtk48()'),
      ('const maxHP=()=>100+(level()-1)*[12,6,8,7,15,10][saved.job]', 'const maxHP=()=>baseHP48()'),
      (' applyGrowth(p)\n',' applyGrowth(p)\n applyQuality48(p,worn)\n'),
      ('+affixText(items[id])','+affixText(items[id])+quality48(items[id])'),
      (' return Math.round(score)\n}\nfunction relicBook',""" score+=rate48(it)*(offensive48(it)?baseAtk48()*9:baseHP48()*3)/100
 return Math.round(score)
}
function relicBook"""),
      ('const pct=(lv-1)*5+', 'const pct=Math.floor(level()/10)*2+(lv-1)*5+'),
      ('  ${profileLine()}\n  <p>经典地图',"""  ${profileLine()}
  <button onclick="growthInfo48()">${stage48()} · 查看成长路线与装备加成</button>
  <p>经典地图"""),
      ('return balance[+(i===2)][2]*5+Math.max(0,lv-1)', 'return balance[+(i===2)][2]*5+Math.max(0,lv-1)+Math.round((level()-1)*(i===2?1.25:.72))'),
      ('Math.round((48+lv)*scale)','Math.round((48+lv)*scale*enemyScale48())'),
      ('max=Math.round((14+i+type.armor*2)*(elite?3:1)*hub.rules.hp/100)', 'max=scoutHP48(i,type,elite?3:1)'),
      ('max=(14+i+type.armor*2)*(elite?3:1)', 'max=scoutHP48(i,type,elite?3:1)'),
      ('const max=(14+i+type.armor*2)*4','const max=scoutHP48(i,type,4)'),
      ('segment=enemySegment(boss.lv,scale)','segment=Math.max(1,Math.round(enemySegment(boss.lv,scale)*hub.rules.hp/100))'),
      ('Math.round((i===2?34+area*10:28+area*9+i*4)*','Math.round((i===2?34+area*10:28+area*9+i*4)*enemyScale48()*'),
    ]:g=replace(g,a,b)
    for key in ['prior','x','record.data','data']:
        expr='(data.xp||0)' if key=='data' else key+'.xp'
        g=replace(g,'1+Math.floor('+expr+'/30)',f'lv48(xp48({key}))')
    d['game']=g.replace('${saved.xp%30}/30','${progress48()}')
    return pre+'const clients='+json.dumps(d,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')+h
