from pathlib import Path
import json,sys,re,csv,hashlib
base=Path(__file__).parent
def source():
    s=(base.parent/'Adventure-V45.html').read_text('utf8')
    return json.JSONDecoder().raw_decode(s.split('const clients=')[1])[0]['bank']
def rows():
    table=[]
    for line in ((base/'clues46.txt').read_text('utf8').splitlines()+(base/'words46.txt').read_text('utf8').splitlines()):
        if line.startswith('#'):
            assert len(table)+1==int(line[1:]),(line,len(table))
        else:table.append(line.split('|'))
    return table

fixes={511:'come',516:'join',518:'write',525:'meeting'}
review={
  205:'缺少人物背景，只有首字母，不能唯一确定。',
  211:'原题 recitemany 缺空格，已补。',
  251:'资源名称不唯一，按原卷参考答案。',
  259:'材料名称不唯一，需结合词库。',
  260:'容器不唯一，需结合词库。',
  301:'没有原词库时无法确定肯定或否定。',
  362:'缺少结婚时间的具体线索。',
  363:'缺少改变出行方式后的具体交通工具。',
  364:'付款方式不唯一。',
  405:'原参考答案用分号分隔，改为空格，兼容分号输入。',
  419:'按小学教材常见缩写给分，非绝对语法规则。',
  453:'原画线丢失，按参考答案还原时间线索。',
  454:'原画线丢失，按参考答案还原方式线索。',
  605:'单句缺上文，建议结合原对话复核。',
  611:'按传统传说理解，非发明史考证。',
  659:'中文为表演，原答案为练习；保留原答案，另接受表演。',
  688:'原答案把两种表达用等号连写，改为任选一种。',
  716:'中文为打算，参考句为尝试；保留原答案，另接受 planned。',
}
for n in fixes:review[n]='根据原卷专题03第6–7页订正参考答案。'

def annotate(bank,report):
    # Lock annotations to the reviewed bank, including its order and distractors.
    assert hashlib.sha256(json.dumps(bank,ensure_ascii=False,sort_keys=True).encode()).hexdigest()=='e80b1842be9889da0b338933a350f4d3281ae245f362efafa5fee5e11c1b97dc'
    table=rows()
    assert len(bank)==len(table)==1049
    with report.open('w',encoding='utf-8-sig',newline='') as out:
        writer=csv.writer(out)
        writer.writerow('题号 学期 专项 题目 情境 选项 红线原文 二级考点 三级解题步骤 V45答案 V46参考答案 核查备注 来源 题库ID'.split())
        for n,(x,r) in enumerate(zip(bank,table),1):
            old=x['a']
            if n in fixes:x['a']=fixes[n]
            if n==511:x['q']+="00."
            if n==211:x['q']=x['q'].replace('recitemany','recite many')
            if n==405:x['a']=old.replace(';',' ')
            if n==659:x['a']+=' / ask her family to watch her perform / ask her family to watch her act'
            if n==688:x['a']=old.replace('=',' / ')
            if n==716:x['a']+=' / Then he planned to put the book in his schoolbag. / Then he planned to put it in his schoolbag.'
            if 133<=n<=166:
                noun='不可数名词' if n in (135,136,140,142,149,154,157,161,162,165) else '复数名词' if x['a'] in ('are',"aren't") else '单数名词'
                r+=['There be 就近一致',f'先看空后最近的名词或数量单位，本题按{noun}处理。'+('本句表示没有，注意否定形式。' if 'any ' in r[0] and r[0].startswith('any ') else '')]
            if n>732:
                count=len(x['a'].split(' / ')[0].split())
                r.insert(1,'单词拼写' if count==1 else '短语拼写')
                if n in (897,925):r[1]+='（单词）' if n==897 else '（两个词）'
            focus,topic,step=r
            if n in (205,251,259,260,301,362,363,364,605):
                focus=''
            spans=[]
            for w in filter(None,focus.split('~')):
                pattern=re.compile((r'(?<![A-Za-z])' if w[0].isascii() else '')+re.escape(w)+(r'(?![A-Za-z])' if w[-1].isascii() else ''))
                matches=list(pattern.finditer(x['q'],x['q'].index('：')+1 if n>=640 else 0))
                assert matches,(n,w,x['q'])
                spans.append(matches[-1 if (n,w) in [(524,'and'),(571,'different')] else 0].span())
            spans.sort()
            assert all(a[1]<=b[0] for a,b in zip(spans,spans[1:])),n
            x['guide46']=[n,spans,topic,step]
            x['h']=step
            marked=' ｜ '.join(x['q'][a:b] for a,b in spans)
            writer.writerow([n,x['g'],x['t'],x['q'],x.get('context',''),' / '.join(x['o']),marked,topic,step,old,x['a'],review.get(n,''),x['s'],x['id']])
    print('Checked',len(table),'with lines',sum(bool(x['guide46'][1]) for x in bank))
if __name__=='__main__':
    bank=source()
    for i,r in enumerate(rows()):
        x=bank[i]
        if not all(w in x['q'] for w in r[0].split('~')):print('check',i+1,r[0],x['q'])
    print('Reviewed:',len(rows()))
    annotate(bank,base.parent.parent/'V46-1049题逐题核查表.csv')
    if len(sys.argv)>1:
        a,b=map(int,sys.argv[1:3])
        for i in range(a-1,b):
            x=bank[i]
            print(i+1,x['q'].replace('写单词或短语：','').replace('写单词：','').replace('翻译：',''),x.get('context',''),x['a'])
