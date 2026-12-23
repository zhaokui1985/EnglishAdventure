function progress48(){
 const lv=level()
 return lv===100?'已满级':`${saved.xp-totals48[lv]} / ${costs48[lv]}`
}
function stage48(){return stages48[Math.floor((level()-1)/10)]}
function baseHP48(){return 100+(level()-1)*[12,6,8,7,15,10][saved.job]}
function baseAtk48(){return 10+(level()-1)*[3,5,4,5,2,4][saved.job]}
// Enhancement improves the quality bonus without rerolling existing items.
function rate48(it){
 const grade=it.grade||0
 const lo=[1,3,6,10,15,22,30][grade],hi=[3,6,10,15,22,30,36][grade]
 return lo+Math.round((hi-lo)*Math.min(10,it.plus||0)/10)
}
function offensive48(it){return it.positions.includes(2)||['attack','magic','strength','mind','crit','impact','speed','agility','luck','range','boss'].includes(it.stat)}
function quality48(it){return ` · 基础${offensive48(it)?'双攻':'生命'} +${rate48(it)}%`}
function applyQuality48(p,worn){
 let atk=0,hp=0
 for(const id of new Set(worn)){
  const it=items[id]
  if(!it)continue
  if(offensive48(it))atk+=rate48(it)
  else hp+=rate48(it)
 }
 p.atk48=Math.min(60,atk)
 p.hp48=Math.min(80,hp)
 const bonus=Math.round(baseAtk48()*p.atk48/100)
 p.attack+=bonus;p.magic+=bonus
 p.hp+=Math.round(baseHP48()*p.hp48/100)
}
function growthInfo48(){
 const lv=level(),p=gearProfile()
 const rows=stages48.map((name,i)=>{
  const start=i*10+1,end=Math.min(99,start+9)
  return `<tr style="${lv>=start&&lv<start+10?'background:#ffe49d;color:#402912':''}"><td>${name} ${start}–${start+9}</td><td>${totals48[start]}</td><td>${costs48[start]}–${costs48[end]}</td></tr>`
 }).join('')
 modal('成长路线 · '+stage48(),`<p>Lv.${lv} · ${progress48()} · 累计 ${saved.xp} 经验</p>
 <table style="width:100%;font-size:14px"><tr><th>等级</th><th>起始累计经验</th><th>每级所需</th></tr>${rows}</table>
 <p>100 级封顶，共 ${totals48[100]} 经验。升级回满生命，获得 1 点强化点。${saved.extra48?'保留旧版额外强化点 '+saved.extra48+' 点。':''}</p>
 <p>猎场基础经验：普通怪 1 · 精英 8 · 守卫 6 · 最终首领 30。当前等级奖励 ×${huntScale48()}，经验设置 ${hub.rules.xp}%。</p>
 <p>基础生命 ${baseHP48()} · 基础双攻 ${baseAtk48()}<br>装备品质：生命 +${p.hp48}%（上限 80%），双攻 +${p.atk48}%（上限 60%）。同类相加，按基础值计算。</p>
 <p>强化提升品质加成，+10 达到该档上限。每 10 级技能效果再加 2%，100 级累计 20%。技能等级用学习积分提升。</p>`,
 [['角色档案',characterSheet,true],['返回游戏',closePanel]])
}
function huntScale48(){return 1+Math.floor((level()-1)/5)}
function enemyScale48(){return 1+(level()-1)*.32}
function scoutHP48(i,type,mult){
 return Math.max(1,Math.round((14+i+type.armor*2)*mult*enemyScale48()*hub.rules.hp/100))
}
