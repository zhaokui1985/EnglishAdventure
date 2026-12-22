// Gear score for a single item and the set collection gallery.
function gearScoreOf(id){
 const it=items[id]
 if(!it)return 0
 const weights={strength:1,agility:1,mind:1,luck:2,attack:5,magic:4,crit:2,impact:1,boss:1,hp:3,guard:7,speed:.25,range:.2,heal:5}
 let score=(weights[it.stat]||1)*(it.value||0)
 if(it.setId!=null&&it.potential)score+=(weights[it.potential[0]]||1)*(it.potential[1]||0)
 return Math.round(score)
}
function relicBook(){
 const owned=saved.gearRecords.map((r,i)=>Object.assign({id:gearStart+i},r))
 let have=0
 const rows=relicSets.map((set,si)=>{
  const parts=relicParts.map((p,pi)=>{
   const best=owned.filter(o=>o.setId===si&&o.part===p[0]).sort((a,b)=>b.grade-a.grade||b.plus-a.plus)[0]
   if(best)have++
   const label=p[0]===2?'🗡️':p[1]
   const title=best?relicName(si,pi,best.profession??0)+' · '+grades[best.grade]+(best.plus?' +'+best.plus:''):relicName(si,pi,saved.job)+' · 未获得'
   return `<span title="${title}" style="display:inline-block;margin:2px;padding:3px 8px;border-radius:9px;background:${best?set.color:'#39424a'};color:${best?'#20313a':'#8b96a0'};font-size:14px">${label}</span>`
  }).join('')
  const tiers=set.tiers.map((t,i)=>`${2*i+2}件 ${relicLine(t)}`).join(' / ')
  return `<div class="setRow" style="border-left:6px solid ${set.color};background:#263a46;padding:9px 12px;border-radius:10px;margin:8px 0"><b style="color:${set.color}">${set.name}</b><span style="color:#c8d4de">　Lv.${set.level} · 来源 ${set.source}</span><br>${parts}<br><small style="color:#9fb3c1">${tiers}</small></div>`
 }).join('')
 modal('装备图鉴',`<div class="atelier"><strong>✦ 已收集 ${have}/${relicSets.length*relicParts.length} 件</strong><small style="color:#9fb3c1">六部位集齐点亮一套。职业武器任意职业均计一件。套装加成按穿戴的不同部位累计，分解与重铸在背包和星铸工坊。</small>${rows}</div>`,[['继续冒险',closePanel,true]])
}
