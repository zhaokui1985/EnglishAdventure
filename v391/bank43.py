"""Append-only map cards. The legacy 84/11 slots remain in the game client."""
from pathlib import Path
import json

def groups(name):
    result=[]
    for line in Path(__file__).with_name(name+'43.txt').read_text(encoding='utf8').splitlines():
        if line.startswith('#'):
            if name!='reading':result.append([])
            continue
        if name=='reading' and (not result or len(result[-1])==5):result.append([])
        result[-1].append(line.split('|'))
    assert len(result)==12
    return result

def others(rows,i,column):
    return [rows[(i+n)%len(rows)][column] for n in (1,4)]

def spelling(word):
    result=[]
    for i in range(len(word)-2,0,-1):
        alt=word[:i]+word[i+1]+word[i]+word[i+2:]
        if alt!=word and alt not in result:result.append(alt)
    return (result+[word[:-1]+word[-1]*2,word[0]+word])[:2]

def compile_cards():
    banks={5:[],6:[]}
    for rows in groups('snow'):
        cards=[]
        for i,(q,a,b,c,zh) in enumerate(rows):
            cards.append(['语境选择',q,a,b,c])
            cards.append(['英译中',q.replace('___',a),zh,*others(rows,i,4)])
        assert len(cards)==16
        banks[5].append(cards)
    for words,lines,stories in zip(groups('words'),groups('sentences'),groups('reading')):
        cards=[]
        for i,(word,zh,q) in enumerate(words):
            cards.extend([
                ['词义','选择词义：'+word,zh,*others(words,i,1)],
                ['拼写','选出正确拼写：'+zh,word,*spelling(word)],
                ['语境填空',q+'（'+zh+'）',word,*others(words,i,0)]
            ])
        for i,(subject,verb,obj,zh,*wrong) in enumerate(lines):
            end='!' if zh.endswith('！') else '.'
            sentence=f'{subject} {verb} {obj}{end}'
            if i<9:cards.append(['语法',f'{subject} ___ {obj}{end}',verb,*wrong])
            parts=[subject,verb,obj]
            order=[(2,0,1),(1,2,0),(0,2,1),(1,0,2),(2,1,0)][i%5]
            cards.append(['语序','选出自然语序：'+' / '.join(parts[n] for n in order),sentence,
                          f'{subject} {obj} {verb}{end}',f'{subject} {verb} {obj.split()[-1]} {" ".join(obj.split()[:-1])}{end}'
                          if len(obj.split())>1 and obj.split()[0] in ('a','the','an','my','our','us','some','your')
                          else f'{verb} {subject} {obj}{end}'])
            cards.append(['英译中',sentence,zh,*others(lines,i,3)])
        for i,(intro,q1,q2,*data) in enumerate(stories):
            rows=[s.split(',') for s in data]
            passage=intro+'\n'+'\n'.join(' · '.join(row) for row in rows)
            for k,q in enumerate([q1,q2]):
                j=(i+k)%3
                cards.append(['阅读',passage+'\n'+q.format(rows[j][0]),rows[j][k+1],*[
                    rows[(j+n)%3][k+1] for n in (1,2)]])
            j=(i+2)%3
            cards.append(['首领综合',passage+'\n哪一组信息完全符合记录？',*[
                ' · '.join([rows[(j+n)%3][0],rows[(j+n)%3][1],rows[(j-n)%3][2]]) for n in range(3)]])
        assert len(cards)==89,len(cards)
        banks[6].append(cards)
    for grade in banks:
        assert len({row[1] for station in banks[grade] for row in station})==sum(map(len,banks[grade]))
        for station in banks[grade]:
            assert len({row[1] for row in station})==len(station)
            for row in station:
                assert len(row)==5 and all(row) and len(set(row[2:]))==3,row
    return json.dumps(banks,ensure_ascii=False,separators=(',',':'))
