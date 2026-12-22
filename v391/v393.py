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
    g=edit(g,section(g,'function firstMiss(root','</script>'),clues+'\n')
    pad=("const pad=$('stick')","addEventListener('blur',stop)")
    g=edit(g,section(g,*pad),section(source('game.js'),*pad))
    g=edit(g,'function tickFaces(t){','function tickFaces(t){\n if(tickFaces.next>t)return\n tickFaces.next=t+1/15')
    g=edit(g,'\n drawRadar(a)\n','\n if(!b.nextRadar||b.time>=b.nextRadar){drawRadar(a);b.nextRadar=b.time+1/15}\n')
    g=edit(g,' if(g===1)speak(prompt)'," if(g===6)showSixHint($('panel').querySelector('.spell b'))\n if(g===1)speak(prompt)")
    g=edit(g,' if(spell){', " showSixHint($('panel').querySelector('.spell b'),k[0],card.answer)\n if(spell){")
    for anchor,extra in [
        ('()=>campPage(g)]],options.length)',"if(g===6)showSixHint($('panel').querySelector('.spell b'),x.p?'r':'')"),
        ("'选择正确拼写：'+zh:word}</p>`,choices)","if(voyage?.g===6)showSixHint($('panel').querySelector('p'),listen?'l':spell?'s':'',word)")]:
        g=edit(g,anchor,anchor+'\n '+extra)
    if 'if(a.g===6)showSixHint' not in g:
        anchor="}]),['稍后',closePanel]],3)"
        g=edit(g,anchor,anchor+"\n  if(a.g===6)showSixHint($('panel').querySelector('p'))")
    s=edit(s,'function quiz(){',section(clues,'function gradeSixHint','function showSixHint')+'function quiz(){')
    s=edit(s,' let cue=x.context',""" const earlySix=hub.policy.hints&&/^六/.test(x.g)
 let cue=x.context""")
    s=edit(s,' ${x.o.length?r.opts.map',""" ${earlySix&&!r.done&&!r.n&&!r.hint?`<div class="hint">提示 · ${gradeSixHint(x.q,x.p?'r':!x.o.length&&!sort?'s':'',a)}</div>`:''}
 ${x.o.length?r.opts.map""")
    s=edit(s,' if(r.n||r.hint){',' if(earlySix||r.n||r.hint){')
    data.update(game=g,study=s)
    return prefix+json.dumps(data,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')+bundle[end:]
