import csv,json
from pathlib import Path
root=Path(__file__).resolve().parents[2]
name='V46-1049题逐题核查表'
with (root/(name+'.csv')).open(encoding='utf-8-sig') as inp:
    table=list(csv.reader(inp))[1:]
html=(root/'EnglishAdventure-OpenSource/Adventure-V46.html').read_text('utf8')
bank=json.JSONDecoder().raw_decode(html.split('const clients=')[1])[0]['bank']
assert len(table)==len(bank)==1049
for row,x in zip(table,bank):
    assert row[13]==x['id']
    row.append(x['guide46'][1])
page="""<!doctype html><html lang="zh"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>英语创世大陆 V46 · 逐题核查</title>
<style>
*{box-sizing:border-box}body{margin:0 auto;max-width:1060px;padding:18px;background:#f3f6f3;color:#173d35;font:16px/1.65 system-ui}
h1{font-size:clamp(22px,4vw,32px);margin:8px 0}small{color:#526760}header{position:sticky;top:0;background:#f3f6f3;padding:10px 0;display:flex;flex-wrap:wrap;gap:6px;border-bottom:1px solid #c8d7ce}
input,select,button{background:white;font:inherit;padding:6px;border:1px solid #aac4b9;border-radius:7px;min-width:0;max-width:100%}input{flex:auto}button{cursor:pointer;padding:6px 16px;background:#126754;color:white}
article{border:1px solid #d8e2db;border-radius:14px;background:white;padding:16px;margin:14px 0;overflow-wrap:anywhere}b{color:#066650}h2{font-size:19px;font-weight:530;margin:10px 0;color:#162a3a;white-space:pre-wrap}
mark{background:#fff2ee;color:inherit;border-bottom:3px solid #e23245}aside{margin:8px 0;padding:6px 12px;background:#fff1d5;color:#814809}footer{display:flex;justify-content:space-between}p{margin:6px 0}
</style>
<small>英语创世大陆　/　V46　/　家长与教师核查版</small>
<h1>1,049 条练习 · 红线与解题提示</h1>
<p>1,040 条有红线，9 条因题干线索不足留空。核查范围为当前内置题库的题干、提示与参考答案；部分题目另查原卷，未逐份校对所有原卷。</p>
<header><input type="search" id="query" placeholder="输入 #题号、关键词或来源"><select id="grade" aria-label="学期"><option value="">全部学期</option><option>五上</option><option>五下</option><option>六上</option></select>
<select id="status" aria-label="筛选"><option value="">全部题目</option><option>无红线</option><option>有核查备注</option><option>答案有调整</option></select><span id="count"></span></header>
<main></main><footer><button id="prev">上一页</button><span id="num"></span><button id="next">下一页</button></footer>
<script>
const rows=DATA46
const $=s=>document.querySelector(s),main=$('main')
let i=0,list
function render(){
 main.replaceChildren()
 $('#count').textContent='共 '+list.length+' 条'
 $('#num').textContent=`第 ${i+1} / ${Math.ceil(list.length/30)||1} 页`
 $('#prev').disabled=!i;$('#next').disabled=(i+1)*30>=list.length
 for(const [n,g,t,q,c,o,red,topic,steps,old,a,note,source,id,spans] of list.slice(i*30,i*30+30)){
  const box=document.createElement('article')
  const add=(tag,s)=>{const e=document.createElement(tag);e.textContent=s;box.append(e);return e}
  add('small',`#${n}　${g} · ${t}　｜　${source}`)
  if(c)add('p',c)
  const h=add('h2','')
  let end=0
  for(const [u,v] of spans){const m=document.createElement('mark');m.textContent=q.slice(u,v);h.append(q.slice(end,u),m);end=v}
  h.append(q.slice(end))
  if(o)add('small',o)
  add('p',`考点：${topic}　｜　${steps}`)
  add('b','参考答案：'+a)
  if(old!==a)add('p','旧版答案：'+old)
  if(note)add('aside',note)
  main.append(box)
 }
}
function filter(){
 i=0
 const key=$('#query').value.trim().toLowerCase(),g=$('#grade').value,s=$('#status').value
 list=rows.filter(r=>(!g||r[1]===g)&&(!s||(s==='无红线'?!r[6]:s==='有核查备注'?!!r[11]:r[9]!==r[10]))&&
 (key.startsWith('#')?r[0]===key.slice(1):r.slice(0,13).join(' ').toLowerCase().includes(key)))
 render()
}
for(const e of document.querySelectorAll('select,input'))e.oninput=filter
$('#prev').onclick=()=>{i--;render();scrollTo(0,0)}
$('#next').onclick=()=>{i++;render();scrollTo(0,0)}
filter()
</script></html>"""
(root/(name+'.html')).write_text(page.replace('DATA46',json.dumps(table,ensure_ascii=False).replace('<','\\u003c')),'utf8')
