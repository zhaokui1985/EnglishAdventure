const plans49=[
 ['兴趣培养',2,5,200,200,60,40,1,25,3,10,20],
 ['基础巩固',5,4,150,150,80,60,2,50,3,20,20],
 ['能力提升',10,2,100,100,100,100,3,75,2,30,30],
 ['考前冲刺',10,2,100,100,100,100,3,100,1,20,60],
 ['V48 原难度',10,2,0,0,0,0,3,50,3,0,0]
]
function plan49(i){
 const [,loss49,heal49,xp48,loot48,hp48,hurt48,reviveCount47,skillCost47,limit,new49,review49]=plans49[i]
 return {plan49:i,loss49,heal49,xp48,loot48,hp48,hurt48,reviveCount47,skillCost47,
  campLevel46:limit,islandLevel46:limit,new49,review49,mode49:i===4?'legacy':'auto',protect49:i<2}
}
function defaults49(p){
 // Pre-V49 profiles keep explicit limits, timing and resource settings.
 return {...plan49(0),...p}
}
function settings49(p){
 function apply(btn,i){
  const form=btn.closest('form')
  for(const [key,value] of Object.entries(plan49(i))){
   const el=form.elements.namedItem(key)
   if(el.type==='checkbox')el.checked=value
   else el.value=value
  }
  form.querySelector('#chosen49').textContent=plans49[i][0]+' · 请点下方保存权限'
 }
 return `<fieldset style="border:1px solid #91cbbb;border-radius:16px;padding:14px;margin:15px 0;min-width:0">
 <legend><b>学习节奏 · V49</b></legend>
 <p id="chosen49">${plans49[p.plan49][0]} · 可逐项调整</p>
 ${row(plans49.map(([name],i)=>button(name,b=>apply(b,i))).join(''))}
 <input type="hidden" name="plan49" value="${p.plan49}">
 <p><small>选择预设会填写本页的难度、出题比例、提示上限、复活题数、升级积分和战斗倍率。保留原提示开关、时机和时间限制，保存后生效。</small></p>
 ${fields(select('出题与战斗难度','mode49',[['auto','自动 · 最近20题'],['0','固定 · 萌芽'],['1','固定 · 成长'],['2','固定 · 探索'],['3','固定 · 挑战'],['4','固定 · 大师'],['legacy','V48 原规则']],p.mode49)+
 num('新题目标 %','new49',p.new49,0,100)+num('巩固题目标 %','review49',p.review49,0,100)+
 num('冒险答错扣血 %','loss49',p.loss49,0,100)+num('冒险答对回血 %','heal49',p.heal49,0,100))}
 ${box('启用前 20 级保护（取对孩子更有利的数值）','protect49',p.protect49)}
 <p><small>剩余比例为熟悉题。题目不足时优先简单选择题；自动模式随表现微调比例。新规则下同题重试不重复扣血。固定难度可长期使用。</small></p>
 <details><summary>保护数值与 V48 说明</summary>
 1–10 / 11–20 级：扣血最多 2 / 5%，回血至少 5 / 4%，怪物生命最多 60 / 80%，伤害最多 40 / 60%，经验和掉率至少 200 / 150%，复活最多 1 / 2 题。关闭保护可完全按自定义数值执行。V48 原规则使用全局答题扣血、回血及旧选题逻辑，不应用上述保护。</details></fieldset>`
}
