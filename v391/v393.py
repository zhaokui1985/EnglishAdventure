"""Share input handling and early hints with the standalone adventure."""
import json
from bank43 import compile_cards

def upgrade_clients(bundle,root):
    def source(name):return (root/'src'/name).read_text(encoding='utf8')
    def edit(text,old,new):
        assert text.count(old)==1,old
        return text.replace(old,new)
    def section(text,a,b):
        start=text.index(a)
        return text[start:text.index(b,start)]
    prefix='const clients='
    data,end=json.JSONDecoder().raw_decode(bundle,len(prefix))
    g=data['game'].replace('\r\n','\n')
    s=data['study'].replace('\r\n','\n')
    clues=source('clues.js')
    for module,a,b in [('camp.js','function campPage(','function campCard('),
                       ('islands.js',' if(enemy.hunt&&!enemy.elite&&holder.id==null',' if(g===6&&holder.id==null')]:
        src=source(module)
        g=edit(g,section(g,a,b),section(src,'function choiceRows(' if module=='camp.js' else a,b))
    g=edit(g,'function gearShop(',(root/'v391/supplies.js').read_text(encoding='utf8')+'\nfunction gearShop(')
    g=edit(g,"[['布置庭院',()=>garden39(),true]", "[['学习积分商店',()=>suppliesShop()],['造型与动作',()=>fitting40()],['布置庭院',()=>garden39(),true]")
    g=edit(g,"const suit39=!preview&&item39","const suit39=(!preview||j===saved.job)&&item39")
    g=edit(g,"\n classTail(j,hair,cloth,step,t)","\n classTail(hair40(j),hair,cloth,step,t)")
    g=edit(g,"\n  classBangs(j,hair)","\n  classBangs(hair40(j),hair)")
    g=edit(g,"else kitEye(x,j,ink)","else eye40(x,j,ink)")
    g=edit(g,"const motion=classMotion[j]", "const motion=classMotion[j]\n combatPose40(j,wind,hit,light)")
    g=edit(g,"drawHero(job,1,false,false,null,true)", "drawHero(job,1,false,false,null,true);if(job===saved.job&&item39(saved.studio?.wear.crown))layer39(c,item39(saved.studio.wear.crown),1)")
    g=edit(g,"function gearShop(",(root/'v391/fitting.js').read_text(encoding='utf8')+'\nfunction gearShop(')
    g=edit(g,"if(selected==null)for(const p","button('gearTabs','⭐ 学习积分商店 · '+hub.study.points+' 分',()=>suppliesShop())\n if(selected==null)for(const p")
    g=edit(g,"['补给店',equipment]","['补给店',equipment],['⭐ 学习积分商店',()=>suppliesShop()]")
    g=edit(g,"['旧版奖励码',academyRedeem]","['学习积分商店',()=>suppliesShop()],['旧版奖励码',academyRedeem]")
    g=edit(g,"['装备店',()=>gearShop()],['星光衣橱'", "['装备店',()=>gearShop()],['⭐ 学习积分商店',()=>suppliesShop()],['星光衣橱'")
    start='function paintClues(root)' if 'function paintClues(root)' in g else 'function firstMiss(root'
    g=edit(g,section(g,start,'</script>'),clues+'\n')
    pad=("const pad=$('stick')","addEventListener('blur',stop)")
    g=edit(g,section(g,*pad),section(source('game.js'),*pad))
    g=edit(g,'function tickFaces(t){','function tickFaces(t){\n if(tickFaces.next>t)return\n tickFaces.next=t+1/15')
    g=edit(g,'\n drawRadar(a)\n','\n if(!b.nextRadar||b.time>=b.nextRadar){drawRadar(a);b.nextRadar=b.time+1/15}\n')
    for module,a,b in [
        ('snow-lab.js','function labRun(','const pipStamps='),
        ('study.js','function presentStudy(','const grammarNotes='),
        ('islands.js','function lesson(g,',"$('visit').onclick"),
        ('world.js','function worldAction(','function worldBackdrop(')]:
        g=edit(g,section(g,a,b),section(source(module),a,b))
    anchor='const baseQuiz=guardianQuiz'
    bestiary=source('bestiary.js')
    g=edit(g,section(g,anchor,'// Same layer geometry'),bestiary[bestiary.index(anchor):]+'\n')
    anchor='()=>campPage(g)]],options.length)'
    g=edit(g,anchor,anchor+"\n setupAdventureHint($('panel').querySelector('.spell b'),g,x.p?'r':'')")
    for sig in ('function enableDictionary(){','function showMeaning(word){'):
        g=edit(g,sig,sig+'\n if(hub.policy.adventureLookup===false)return')
    s=edit(s,'function quiz(){',section(clues,'function gradeSixHint','const hintQuestions=')+'function quiz(){')
    s=edit(s,' let cue=x.context',""" const earlySix=hub.policy.hints&&/^六/.test(x.g)
 let cue=x.context""")
    s=edit(s,' ${x.o.length?r.opts.map',""" ${earlySix&&!r.done&&!r.n&&!r.hint?`<div class="hint">提示 · ${gradeSixHint(x.q,x.p?'r':!x.o.length&&!sort?'s':'',a)}</div>`:''}
 ${x.o.length?r.opts.map""")
    s=edit(s,' if(r.n||r.hint){',' if(earlySix||r.n||r.hint){')
    for before,after in [
        ('syncSkySkills(a.battle)\n startHunt(a)',"""if(a.i===11&&!a.vault){
  const m=a.battle.foes[0],p=islandLog(a.g).guards[11]?.phase41
  if(Number.isInteger(p)&&p>0&&p<m.phases){m.phase=p;m.hp=(m.phases-p)*m.segment}
 }
 syncSkySkills(a.battle)
 startHunt(a)"""),
        ('delete state.id\n m.phase++;','delete state.id\n if(m.i===11)state.phase41=(m.phase+1)%m.phases\n m.phase++;'),
        ('let picked=0,gold=0,gear=0,gems=0','let picked=0,gold=0,gear=0,gems=0,material=""'),
        ('picked++;gold+=d.gold;','if(d.material41)material=d.material41+" "+forgeLog41().stock[d.material41]+"/10"\n  picked++;gold+=d.gold;'),
        ("${pet?'宠物拾取':'拾取'} · 金币","${material} · ${pet?'宠物拾取':'拾取'} · 金币"),
        ('const p=(b.time-e.at)/.75,y=545-e.y','const p=(b.time-e.at)/.75,y=545-e.y\n  if(p>=1)continue'),
        ('function drawHero(j,t,walk,air,action,preview=false){','function baseHero41(j,t,walk,air,action,preview=false){'),
        ('combatPose40(j,wind,hit,light)\n c.translate','combatPose40(j,wind,hit,light)\n if(action)pose41(j)\n c.translate'),
        ('const force=(mod?mod.damage:j===1?stats.magic:stats.attack)','const force=(def?1:chain41(a))*(mod?mod.damage:j===1?stats.magic:stats.attack)'),
        ('drawHuntEffects(a)\n if(b.burst)','drawHuntEffects(a);effects41(a)\n if(b.burst)'),
        ('const chase=same&&Math.abs(a.x-m.home)<172','tactic41(a,m)\n  const chase=same&&Math.abs(a.x-m.home)<(m.type.mode==="dash"?235:172)'),
        ('if(dist<72&&same)skyHurt(m)','if(same&&(m.target41!=null?Math.abs(a.x-m.target41)<42:dist<72))skyHurt(m);delete m.target41'),
        ("if(m.wind>0)text('!',x,y-s-14,23,'#ff343f')","if(m.wind>0){oval(m.target41??x,539-m.base,m.target41!=null?42:72,7,'#ff494991');text('!',x,y-s-14,23,'#ff343f')}"),
        ("'暴风蝠','冰霜巨龙'","'暴风蝠','冰雪女王'"),
        ("{name:'天空巨龙',lv:20","{name:'天空龙皇',lv:20"),
        ('const home=guardianX(m.i),delta=',"if(!m.vault&&m.i===11){boss41(a,m);if(!$('shade').hidden)return}\n  const home=guardianX(m.i),delta="),
        ('const boss=mode===\'dragon\'\n  oval','const boss=mode===\'dragon\'\n  if(!m.vault&&m.i===11)royal41(a,m,x,y)\n  oval'),
        ('spriteFit(m.type.sprite,0,0,h)','if(a.g!==5||m.i!==11||m.vault)spriteFit(m.type.sprite,0,0,h)'),
        ('if(!m.hunt&&m.i>=10)drop.sigil','loot41(m,drop)\n if(!m.hunt&&m.i>=10)drop.sigil'),
        ('function bankHuntDrop(drop){','function bankHuntDrop(drop){\n if(drop.material41){const stock=forgeLog41().stock,k=drop.material41;stock[k]=(stock[k]||0)+drop.qty41}'),
        ('bankHuntDrop(d);log.drops.splice(i,1)',"""const b=a.battle
  b.pick41=(b.pick41||[]).filter(f=>b.time-f.at<.32)
  b.pick41.push({at:b.time,x:d.x,y:d.y,icon:d.gear!=null?'⚔️':'💎'})
  bankHuntDrop(d);log.drops.splice(i,1)"""),
        ('const y=519-d.y+5*Math.sin(b.time*5+d.x)','const y=drop41(d,b.time)'),
        ("['造型与动作',()=>fitting40()]","['造型与动作',()=>fitting40()],['定向锻造',workshop41],['装备幻化',skins41]"),
        ('kitCrown(j,t,equipped,cloth);kitPin(j)','kitCrown(j,t,equipped,cloth);kitPin(j);if(equipped)motif41(0,0,-30)'),
        ('kitChest(t,armor);','kitChest(t,armor);motif41(1,0,-34);'),
        ('if(g>=4)sparkle(0,-14,.6)','if(!basic){weapon41(j,item);motif41(2,0,-42)}\n  if(g>=4)sparkle(0,-14,.6)'),
        ('line(gold,2,x-5,y-3,x+4,y-3)','line(gold,2,x-5,y-3,x+4,y-3);if(boot)at(x,y-5,.45,()=>motif41(4,0,0))'),
        ('line(gold,2,-25,34,-16,30,-11,35,2,30)','line(gold,2,-25,34,-16,30,-11,35,2,30);if(equipped)at(-12,21,.72,()=>motif41(8,0,0))'),
        ("if(equipped&&academyStyle('blade'))kitBlade","if(equipped&&saved.skins41?.[2]===saved.worn[2]&&rank(2))forgedWeapon(j)\n  else if(equipped&&academyStyle('blade'))kitBlade"),
    ]:
        g=edit(g,before,after)
    g=g.replace('天空巨龙','天空龙皇')
    modules='\n'.join((root/'v391'/f).read_text(encoding='utf8') for f in ['battle41.js','forge41.js'])
    g=edit(g,'function gearShop(',modules+'\nfunction gearShop(')
    maps=(root/'v391/maps43.js').read_text(encoding='utf8').replace('__BANK43__',compile_cards())
    g=edit(g,'function gearShop(',maps+'\nfunction gearShop(')
    g=edit(g,section(g,' if(enemy.hunt&&!enemy.elite&&holder.id==null','\n}\nfunction embark(g,'),"""
 if(holder.slot43!=null)return mapBattle43(g,i,enemy,holder)
 if(holder.id!=null)return lesson(g,holder.id,false,enemy)
 if(g===6&&enemy.hunt&&(holder.word||studyLog().unit!=null&&!holder.campId)){
  holder.word??=nextWord(studyLog().unit)
  save()
  return wordBattle(holder.word,enemy)
 }
 if(enemy.hunt&&!enemy.elite&&(holder.campId||log.campNext)){
  const x=choiceRows(g).find(row=>row.id===holder.campId)||pickCamp(g,'choice')
  if(x){holder.campId=x.id;save();return campQuiz(g,x,enemy)}
  delete holder.campId
 }
 if(g===6&&enemy.hunt&&!enemy.elite){
  const bridge=drawBridge(log,i,[log.mixes?.[i]?.dock])
  if(bridge!=null){holder.id=bridge;save();return lesson(g,bridge,false,enemy)}
 }
 return mapBattle43(g,i,enemy,holder,enemy.hunt?guard:log.hunt.pending[i])""")
    g=edit(g,'delete state.id\n if(m.i===11)','delete state.id;delete state.slot43\n if(m.i===11)')
    g=edit(g,'if(ok)chargeNova(chargeKey,enemy)',"""legacyRecord43(g,id,ok,$('panel').querySelector('.spell b'))
   if(ok)chargeNova(chargeKey,enemy)""")
    g=edit(g,'function studyTopic(k){',"""function studyTopic(k){
 if(k.startsWith('map6:'))return skyTopics[Number(k.split(':')[1])]""")
    g=edit(g,"recordStudy(k,ok,started);save()", """if(k[0]==='q')legacyRecord43(6,Number(k.slice(1)),ok,$('panel').querySelector('.spell b'))
   recordStudy(k,ok,started);save()""")
    g=edit(g,"const card=studyCard(k),spell=k[0]==='s',listen=", """const card=studyCard(k)
 if(enemy&&k[0]==='s')card.others=shuffledStudy([...new Set(unitWords[Number(k[1])].map(row=>row[0]))].filter(word=>word!==card.answer)).slice(0,2)
 const spell=k[0]==='s'&&!enemy,listen=""")
    g=edit(g,'function showMeaning(word){\n if(hub.policy.adventureLookup===false)return',"""function showMeaning(word){
 if(hub.policy.adventureLookup===false)return
 const mapPrompt=$('panel').querySelector('.spell b')
 if(mapPrompt)mapPrompt.dataset.lookup43='1'""")
    g=edit(g,'const schoolWords=new Map(Object.entries(schoolGlossary))',"""const schoolWords=new Map(Object.entries(schoolGlossary))
 for(const list of extra43[6])for(const [kind,q,a] of list)if(kind==='词义'){
  const word=q.split('：')[1].toLowerCase()
  if(!schoolWords.has(word))schoolWords.set(word,a)
 }""")
    g=edit(g,"...(g>=5?[['训练营同步题", """...(g>=5?[['地图进度与练习',()=>mapDetails43(g,voyage?.g===g?voyage.i:0),true],['训练营同步题""")
    g=edit(g,"${snowTopics[i]} ${log.mastered.filter(id=>id%12===i).length}/${snowSets[i].length}","${snowTopics[i]} ${mapStats43(5,i).passed}/100")
    g=edit(g,'const count=log.mastered.filter(id=>id<bridgeStart&&id%12===i).length','const count=mapStats43(6,i).passed')
    g=edit(g,'${skyTopics[i]} ${count}/${skySets[i].length}','${skyTopics[i]} ${count}/100')
    g=edit(g,'六上专项 ${log.mastered.filter(id=>id<bridgeStart).length}/${bridgeStart}', '地图答对 ${skyTopics.reduce((n,_,i)=>n+mapStats43(6,i).passed,0)}/1200')
    g=edit(g,'冰雪猎场 · 已答对 ${log.mastered.length}/${snowSets.flat().length}', '冰雪猎场 · 地图答对 ${snowTopics.reduce((n,_,i)=>n+mapStats43(5,i).passed,0)}/1200')
    g=g.replace('每 10 题穿插 1 题','猎场专项中穿插').replace('本站下一题（','经典题下一题（')
    from interface44 import upgrade
    data.update(game=upgrade(g,edit,section,root),study=s)
    return prefix+json.dumps(data,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')+bundle[end:]
