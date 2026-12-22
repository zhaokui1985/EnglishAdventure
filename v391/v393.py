"""Share input handling and early hints with the standalone adventure."""
import json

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
    g=edit(g,"if(selected==null)for(const p","button('gearTabs','⭐ 学习积分商店 · '+hub.study.points+' 分',()=>suppliesShop())\n if(selected==null)for(const p")
    g=edit(g,"['补给店',equipment]","['补给店',equipment],['⭐ 学习积分商店',()=>suppliesShop()]")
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
    data.update(game=g,study=s)
    return prefix+json.dumps(data,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')+bundle[end:]
