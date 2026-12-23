function search45(){
 const rows=bank.filter(x=>hub.terms.includes(x.g))
 show(`<section><div class="row"><h2 class="fill">查找文档题</h2><button onclick="home()">返回训练</button></div>
 <input type="search" id="query45" placeholder="题目、选项、答案、解析、来源" style="width:100%">
 <select id="term45"><option value="">全部学期</option>${[...new Set(rows.map(x=>x.g))].map(g=>`<option>${g}</option>`).join('')}</select>
 <select id="kind45"><option value="">全部题型</option><option>选择</option><option>填空与书写</option></select>
 <p id="count45"></p><div id="results45"></div><button id="more45">再显示 50 题</button></section>`)
 let matches=[],offset=0
 function append(){
  for(const x of matches.slice(offset,offset+50)){
   const el=document.createElement('article')
   el.style='border-top:1px solid #cadcd6;padding:12px 0;overflow-wrap:anywhere'
   el.innerHTML=`<small>${safe40([x.g,x.t,x.s].join(' · '))}</small><div>${safe40([x.p,x.context,x.q].filter(Boolean).join(' '))}</div>
    <div>${safe40(x.o.join(' / '))}</div><details><summary>答案与解析</summary>${safe40([x.a,x.h,x.note].filter(Boolean).join(' · '))}</details><button>练这一题</button>`
   el.querySelector('button').onclick=()=>{d.g=x.g;start([x])}
   $('#results45').append(el)
  }
  offset+=50
  $('#more45').hidden=offset>=matches.length
 }
 function update(){
  const words=$('#query45').value.trim().toLowerCase().split(/\s+/)
  const term=$('#term45').value,kind=$('#kind45').value
  matches=rows.filter(x=>{
   if(term&&term!==x.g||kind&&!!x.o.length!==(kind==='选择'))return false
   const text=[x.g,x.t,x.q,x.p,x.context,...x.o,x.a,x.h,x.note,x.s].join(' ').toLowerCase()
   return words.every(w=>text.includes(w))
  })
  $('#count45').textContent=`匹配 ${matches.length} / ${rows.length} 题`
  $('#results45').replaceChildren();offset=0;append()
 }
 for(const id of ['query45','term45','kind45'])$('#'+id).oninput=update
 $('#more45').onclick=append;update()
}
