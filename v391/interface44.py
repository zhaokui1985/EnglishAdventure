def upgrade(g,edit,section,root):
    def change(old,new):
        nonlocal g
        g=edit(g,old,new)
    change('<button id="menu"', '''<button id="mall44" style="position:absolute;right:calc(2% + 3.6em);top:3%;background:#ffe093">🛍 商城</button><button id="menu"''')
    change('<button id="skyMore">','<button id="skyMall44">🛍<span>商城</span></button><button id="skyMore">')
    change('#menu{position:absolute;', '''main:is(.sailing,.skyBattle) #mall44{display:none}
@media(max-height:500px){main #tracker{top:54px;right:2%}}
#skyTools #skyMall44{background:#ffdc84;color:#472c32}
#panel .mallTabs44 button[aria-pressed=true]{background:#274862;color:#fff2ae}
#menu{position:absolute;''')
    change("$('menu').onclick=", (root/'v391/interface44.js').read_text(encoding='utf8')+"\n$('menu').onclick=")
    change("['继续',closePanel,true],['学习记录',learningReport]", "['继续',closePanel,true],['头顶显示',labels44],['学习记录',learningReport]")
    change("entries.push(['学习难度'", "entries.push(['头顶显示',labels44],['学习难度'")
    change("const lift39=drawStudio39(t)","const lift39=drawStudio39(t)\n drawLabel44(px,380-py-lift39)")
    change("text(hub.title,px,386-py,15,'#5c3187')",'')
    change("if(hub.level>=5)text(hub.title,a.x,385-a.y,15,'#5c3187')",'')
    change(section(g,' if(saved.nickname){',' c.restore();c.restore()'),'')
    change(section(g,' if(g===6&&islandLog(6).expedition?.title){',' if(g===6)drawDragon(t)'),'')
    change("modal('学习积分商店',`<div>⭐ ${points} 分　", "modal('商城',`${tabs44(0)}<div>")
    change("modal(`装备店${selected==null?'':' · '+slots[selected]} · 🪙 ${saved.gold}`,\n `<nav", "modal(`商城${selected==null?'':' · '+slots[selected]}`,\n `${tabs44(1)}<nav")
    change(" button('gearTabs','⭐ 学习积分商店 · '+hub.study.points+' 分',()=>suppliesShop())",'')
    change("modal('旅行补给店 · 🪙 '+saved.gold,`<p>守护护盾", "modal('商城',`${tabs44(2)}<p>守护护盾")
    change('b.disabled=!!hint||saved.gold<it.cost||used()===capacity',"""const reason=hint||(saved.gold<it.cost?'金币不足':used()===capacity?'背包已满':'')
  if(reason)b.onclick=()=>modal(it.name,`${stats44(id)}<p>🪙 ${it.cost} · ${reason}</p>`,[['返回商城',()=>gearShop(page,selected)]])""")
    change('`<p>${it.name} · ${effect(id)}<br>花费','`${stats44(id)}<p>花费')
    change("  detail+=compareRelic(id,slot)", """  detail+=compareRelic(id,slot)
  actions.push(['属性详情',()=>modal(it.name,stats44(id),[['返回背包',()=>backpack(index,slot,filter)]])])""")
    change(" const pending=saved.reserve.length\n const actions=[]",""" const pending=saved.reserve.length
 const actions=[]
 if(pending)actions.push(['查看暂存 · '+pending,()=>reserve44(()=>backpack(index,slot,filter))])""")
    change("add('强化',()=>forgeSlot(s,true))","add('属性详情',()=>modal(item.name,stats44(id),[['返回装备',()=>equippedView(s)]]))\n    add('强化',()=>forgeSlot(s,true))")
    change('let have=0\n const rows=relicSets.map','const details=[]\n let have=0\n const rows=relicSets.map')
    change('return `<span title="${title}" style="display:inline-block;margin:2px;',"""details.push(()=>modal(title,(best?stats44(best.id):`未获得 · ${slots[p[0]]} · Lv.${set.level}<p>品质和潜能在获得时随机生成。</p>${tiers44(set)}`)+`<p>来源：${set.source}</p>`,[['返回装备图鉴',relicBook]]))
   return `<button data-relic44="${details.length-1}" title="${title}" aria-label="${title}" style="display:inline-block;margin:2px;""")
    change('font-size:14px">${label}</span>`','font-size:14px">${label}</button>`')
    line=next(l for l in g.splitlines() if "modal('装备图鉴'," in l)
    change(line,line+"\n for(const b of $('panel').querySelectorAll('[data-relic44]'))b.onclick=details[+b.dataset.relic44]")
    return g
