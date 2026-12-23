function monster45(i,lv=1+area*3+i){
 return balance[+(i===2)][2]*5+Math.max(0,lv-1)
}
function answer45(ok){
 const hp=maxHP(),before=life
 life=Math.round(change45(life/hp,ok)*hp*100)/100
 const amount=Math.round((life-before)*100)/100
 const label=document.getElementById('health45')
 if(label)label.textContent=`HP ${life} / ${hp}　${amount>0?'+':''}${amount}`
 if(amount) say(`HP ${amount>0?'+':''}${amount} · ${life}/${hp}`)
 if(life<=0){
  life=hp
  if(voyage?.battle)voyage.battle.streak=0
  save()
  modal('体力耗尽','<p>已在营地恢复生命，本次挑战结束。</p>',[['返回',closePanel,true]])
  return false
 }
 save()
 return true
}
function docPool45(g){
 const cache=docPool45.cache??={}
 if(cache[g])return cache[g]
 const available=hub.bank.filter(x=>hub.terms.includes(x.g))
 const grade=available.filter(x=>x.g.startsWith(g===5?'五':'六'))
 return cache[g]=grade.length?grade:available
}
function doc45(g,n,choice=false){
 let pool=docPool45(g)
 if(choice){
  const options=pool.filter(x=>x.o.length>1)
  if(options.length)pool=options
 }
 const x=pool[n%pool.length]
 const prompt=[x.p,x.context,x.q].filter(Boolean).join('\n')
 return {x,prompt,row:[prompt,x.a,...x.o.filter(o=>o!==x.a)],hint:x.note||x.h||x.s}
}
function mapDoc45(g,i,j){
 // Adjacent stations start at different points; a review reuses the same document.
 return doc45(g,i*57+j)
}
function typed45(answer,choose){
 const field=document.createElement('input')
 field.autocomplete='off';field.autocapitalize='off';field.spellcheck=false
 field.placeholder='输入答案';field.setAttribute('aria-label','输入答案')
 field.style='width:88%;padding:10px;font-size:18px;border-radius:12px;user-select:text;touch-action:auto'
 const btn=document.createElement('button')
 btn.textContent='提交答案';btn.className='primary'
 const clean=s=>s.trim().toLowerCase().replace(/[’]/g,"'").replace(/\s+/g,' ')
 btn.onclick=()=>{
  if(!field.isConnected||!field.value.trim())return field.focus()
  const ok=answer.split(' / ').some(a=>clean(a)===clean(field.value))
  choose(ok?answer:null)
  if(field.isConnected)field.select()
 }
 field.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();btn.click()}}
 $('panel').querySelector('.spell').after(field,btn)
}
function quest45(title,g,n,finish){
 const {x,prompt,hint}=doc45(g,n)
 let done=false,errors=0
 function choose(value){
  if(done)return
  const ok=value===x.a
  if(!answer45(ok))return
  if(!ok){
   errors++
   $('questFeedback45').textContent=errors>1?'参考答案：'+x.a:hint||'请再试一次'
   return
  }
  done=true
  finish(errors)
 }
 modal(title,`<small>${escape41(x.s||x.t)}</small><div class="spell"><b>${escape41(prompt)}</b></div><p id="questFeedback45" role="status"></p>`,
  [...shuffledStudy([...x.o]).map(o=>[o,()=>choose(o)]),['离开',closePanel]],x.o.length)
 if(!x.o.length)typed45(x.a,choose)
}
