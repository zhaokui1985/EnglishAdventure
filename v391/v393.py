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
