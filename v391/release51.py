import json
from release45 import read,replace,between

def upgrade51(html):
    pre,tail=html.split('const clients=',1)
    d,n=json.JSONDecoder().raw_decode(tail)
    h=tail[n:].replace('V50','V51')
    g=d['game']
    g=between(g,'  if(!b.quiet){\n   const grade=', '  if(!b.hide&&b.count)', '  if(!b.quiet)aura51(t,saved.glow51||0)\n')
    for a,b in [
      ('function layers50(t,lift){',read('look51.js')+'\nfunction layers50(t,lift){'),
      ('   const action=draft?.action',"""   if(draft?.glow!=null)aura51(t,draft.glow)
   const action=draft?.action"""),
      ('const gearLocked=id=>!!saved.lockedGear[id]',"""const gearLocked=id=>saved.lockedGear[id]??(items[id]?.grade>=3)
"""+read('gear51.js')),
      ('if(gearLocked(id))delete saved.lockedGear[id]','if(gearLocked(id))saved.lockedGear[id]=false'),
      ("  const preview=skillComparison(now,after)", """  lines.push(`<b>${slots[s]} · 穿戴对比</b>`+table51(now,after))
  const preview=skillComparison(now,after)"""),
      ("[['整理',sortBag],['快速穿戴',quickGear]", """[['整理',sortBag],['推荐换装',smart51,true],['装备管理',manage51],['造型工坊',style51],['快速穿戴',quickGear]"""),
      ("[['背包',()=>backpack()],['快速穿戴',()=>quickGear(true)]", """[['背包',()=>backpack()],['推荐换装',smart51,true],['造型工坊',style51],['装备管理',manage51],['快速穿戴',()=>quickGear(true)]"""),
      ("  label=itemName(id)+(put(id)?", """  const dust=auto51(id)
  label=dust?'重复装备已分解 · 星尘 +'+dust:itemName(id)+(put(id)?"""),
      (' if(drop.gear!=null)put(drop.gear)',""" if(drop.gear!=null){
  const dust=auto51(drop.gear)
  if(dust){drop.dust51=dust;delete drop.gear}
  else put(drop.gear)
 }"""),
      (' let picked=0,gold=0,gear=0,gems=0,material=', ' let dust51=0,picked=0,gold=0,gear=0,gems=0,material='),
      ('  bankHuntDrop(d);log.drops.splice(i,1)','  bankHuntDrop(d);dust51+=d.dust51||0;log.drops.splice(i,1)'),
      ("${material} · ${pet?'宠物拾取'", "${material}${dust51?' · 自动分解 +'+dust51+' 星尘':''} · ${pet?'宠物拾取'"),
      ('#panel .nest50{','''.compare51{border-collapse:collapse;margin:9px auto;width:100%;font-size:clamp(12px,2vmin,16px);color:#253956;background:white;border-radius:10px;overflow:hidden}
 .compare51 td,.compare51 th{text-align:right;padding:5px 6px;font-variant-numeric:tabular-nums}
 .compare51 td:first-child,.compare51 th:first-child{text-align:left}
 .compare51 th{background:#304266;color:white}
 .compare51 tr:nth-child(even){background:#eef4fa}
 .compare51 td:last-child{font-weight:800}
 #panel #themes51 button[aria-pressed=true]{background:#184f62;color:white;outline:2px solid #54d5bb}
 .safe51{padding:10px;background:#e5faf3;color:#194d49;border-radius:12px;text-align:left}
 #panel .nest50{'''),
    ]:g=replace(g,a,b)
    d['game']=g
    return pre+'const clients='+json.dumps(d,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')+h
