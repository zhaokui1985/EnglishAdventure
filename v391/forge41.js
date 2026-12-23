function forgeLog41(){
 return saved.forge41??={stock:{},sets:{},dry:0,elite:0}
}
function loot41(m,d){
 const a=voyage,v=forgeLog41(),boss=!m.hunt&&m.i>=10
 const set=m.type.idx??skyTypes.indexOf(m.type)
 const name=m.i===11&&!m.hunt?(a.g===5?'冰雪之心':'龙皇鳞片'):m.type.name+'晶核'
 v.sets[name]=set
 d.material41=name;d.qty41=boss?2:1
 d.born41=a.battle.time
 if(m.hunt&&!m.elite){
  if(d.gear==null&&++v.dry>=21)d.gear=rollRelic(m)
  if(d.gear!=null)v.dry=0
 }
 if(m.elite&&d.gear!=null){
  if(items[d.gear].grade>=3)v.elite=0
  else if(++v.elite>=6){
   const i=d.gear-gearStart
   saved.gearRecords[i].grade=3;refreshGear(i);v.elite=0
  }
 }
}
function drop41(d,t){
 const p=t-d.born41,dy=p>=0&&p<.6?Math.abs(Math.sin(p*10.47))*(1-p/.6)*56:0
 const y=519-d.y+5*Math.sin(t*5+d.x)-dy
 if(d.gear!=null){
  const g=items[d.gear]?.grade||0,color=['#eee','#6af698','#54beff','#ca77ff','#ffb62d','#ff4468',`hsl(${t*150%360},90%,65%)`][g]
  c.save();c.globalAlpha=.45
  line(color,9+g,d.x,y,d.x,y-38-g*13)
  c.restore();oval(d.x,y+5,18,4,color)
  if(g>=3)sparkle(d.x,y-43-g*13,.8+.2*Math.sin(t*8))
 }
 return y
}
function workshop41(){
 const v=forgeLog41(),keys=Object.keys(v.stock).filter(k=>relicSets[v.sets[k]])
 modal('定向锻造',`普通怪连续未掉装备 ${v.dry}/20，满后下一只必掉。精英连续低于史诗 ${v.elite}/5，满后下次至少史诗。
 <p>拾取同名材料 10 份，自选对应套装部位。最终首领每次掉 2 份，其他怪物 1 份。背包满转入暂存。</p>
 ${keys.map((k,i)=>`<button data-mat41="${i}">${escape41(k)} ${v.stock[k]}/10 → ${relicSets[v.sets[k]].name}</button>`).join('')||'先去五、六年级猎场拾取晶核吧！'}`,
 [['返回衣橱',()=>studio39()]])
 for(const b of $('panel').querySelectorAll('[data-mat41]'))b.onclick=()=>recipe41(keys[+b.dataset.mat41])
}
function escape41(s){return String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')}
function recipe41(k){
 const v=forgeLog41(),set=v.sets[k],grade=set>=5?4:3
 modal('选择部位',`${escape41(k)} · ${v.stock[k]}/10 · ${grades[grade]} · 每次消耗 10 份`,
 [...relicParts.map((part,i)=>[relicName(set,i,saved.job),()=>{
  if(v.stock[k]<10)return workshop41()
  const id=makeRelic(set,i,grade)
  v.stock[k]-=10;put(id);save()
  modal('锻造完成',itemName(id),[['继续锻造',workshop41],['装备幻化',skins41]])
 }]),['返回',workshop41]])
}
function owned41(){
 return [...new Set([...saved.worn,...saved.bag,...saved.reserve])].filter(i=>Number.isInteger(i)&&items[i])
}
function skins41(){
 const ids=owned41().filter(i=>[0,1,2,4,8].includes(items[i].positions[0])&&(items[i].profession==null||items[i].profession===saved.job))
 modal('装备幻化',`从已拥有的装备中选择外观，仅改变绘制。原装备属性保留。<p>
 ${ids.map(i=>`<button data-skin41="${i}">${saved.skins41?.[items[i].positions[0]]===i?'✓ ':''}${escape41(itemName(i))}</button>`).join('')||'暂时没有可用外观'}</p>`,
 [['清除幻化',()=>{delete saved.skins41;save();skins41()}],['查看造型',fitting40],['返回',()=>studio39()]])
 for(const b of $('panel').querySelectorAll('[data-skin41]'))b.onclick=()=>{
  const i=+b.dataset.skin41
  ;(saved.skins41??={})[items[i].positions[0]]=i
  save();skins41()
 }
}
function drawHero(j,t,walk,air,action,preview=false){
 const old=saved.worn
 if(!saved.skins41||j!==saved.job)return baseHero41(j,t,walk,air,action,preview)
 const worn=old.slice()
 for(const key of [0,1,2,4,8]){
  const id=saved.skins41[key],it=items[id]
  if(it?.positions[0]===key&&(it.profession==null||it.profession===j)&&
    (old.includes(id)||saved.bag.includes(id)||saved.reserve.includes(id)))worn[key]=id
 }
 try{saved.worn=worn;return baseHero41(j,t,walk,air,action,preview)}
 finally{saved.worn=old}
}
function motif41(slot,x,y){
 const it=items[saved.worn[slot]]
 if(!it)return
 const n=it.setId??((it.base??saved.worn[slot])%7),color=relicSets[n].color
 at(x,y,1,()=>{
  const outline=['M-14 1Q-18 -10 -6 -7Q0 -19 7 -7Q19 -8 14 1Z','M0 2L-21 -14 -14 2 0 6 14 2 21 -14Z','M0 -18L5 -6 18 -5 7 2 10 14 0 7 -10 14 -7 2 -18 -5 -5 -6Z','M-2 -18L-13 3 -2 2 -6 17 14 -6 3 -5 9 -18Z','M-14 -7L0 -14 14 -7 10 7 0 13 -10 7Z','M12 -14Q-8 -6 11 11Q-20 9 -12 -8Z','M-19 -18L-5 -6 0 -14 5 -6 19 -18 11 4 0 13 -11 4Z']
  path(outline[n],color,plum,2);oval(0,-2,3,3,milk)
 })
}
function weapon41(j,it){
 const n=it.setId??((it.base??saved.worn[2])%7),color=relicSets[n].color
 for(const side of [-1,1])at(0,0,1,()=>{
  c.scale(side,1)
  const fin=['M1 -29Q28 -52 8 -61Q10 -44 1 -40Z','M2 -31L27 -58 22 -39 10 -28Z','M3 -22L11 -40 25 -43 12 -48 9 -66 2 -53Z','M0 -39L26 -70 18 -47 25 -50 3 -26Z','M2 -33L24 -37 23 -57 9 -67 3 -61Z','M4 -31Q34 -47 11 -71Q18 -48 2 -42Z','M1 -23L20 -35 13 -37 27 -60 14 -55 10 -79 2 -52Z']
  c.scale([.83,1,.65,.64,1.12,.87][j],.9+n*.025)
  path(fin[n],color,plum,2)
  line(milk,1.5,6,-39,10,-48)
 })
}
