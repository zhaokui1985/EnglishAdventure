const picked52=new Set()
function reset52(){
 picked52.clear();editId='';page=0;searchText=''
}
function manager52(){return isDev()||me?.role==='parent'}
function edits52(){
 requireOk(manager52())
 return isDev()?db.edits:(me.edits52??={})
}
function choose52(s,rows,ids){
 requireOk(canManage(s)&&!s.disabled&&!session,'请先选择已启用的学生')
 const selectedRows=rows.filter(x=>!x.disabled&&s.policy.terms.includes(x.g)&&(!ids||ids.has(x.id)))
 requireOk(selectedRows.length,'没有可练习的题目，请检查学期授权和题目状态')
 start52(s,selectedRows.map(x=>x.id))
}
function start52(s,ids){
 requireOk(!session&&(canManage(s)||me===s)&&!s.disabled)
 const available=new Set(enabled(s).filter(x=>s.policy.terms.includes(x.g)).map(x=>x.id))
 const old=s.study.focus52
 const run=ids?{assignment:'pick52',ids,i:0,n:0,first:0,pts:0}:old
 requireOk(run&&Array.isArray(run.ids),'没有训练记录')
 const pos=run.ids.slice(0,run.i).filter(id=>available.has(id)).length
 const live=run.ids.filter(id=>available.has(id))
 requireOk(live.length>pos,'该组剩余题目已停用或不在授权学期内')
 if(ids&&old&&!confirm('替换这个学生未完成的选题训练？已记录的成绩和普通训练进度会保留。'))return
 const focus=available.has(run.ids[run.i])?{...run,ids:live,i:pos}:
  {assignment:'pick52',ids:live,i:pos,n:0,first:run.first,pts:run.pts}
 s.study.focus52=focus
 persist(`开始选题训练 · ${live.length} 题`,s.id)
 // A child leaving this training must never return to an unlocked manager screen.
 if(me!==s){reset52();me=s;selected='';tab='首页';render()}
 launch('study',s,null,focus)
}
function pickTools52(s,filtered){
 if(!s)return '<p>请先添加学生。</p>'
 const rows=filtered.filter(x=>!x.disabled&&s.policy.terms.includes(x.g))
 const update=()=>{
  const label=$('picked52')
  if(label)label.textContent=`已选 ${rows.filter(x=>picked52.has(x.id)).length} 题`
  for(const el of document.querySelectorAll('[data-pick52]'))el.checked=picked52.has(el.dataset.pick52)
 }
 return `<div class="pick52"><b>给 ${esc(s.name)} 选题 · 可练 ${rows.length} 题</b>
 <p>只练已启用、已授权的题目。勾选可跨页，重新搜索将清空选择。开始后切换为学生，成绩计入本人，返回家长端需重新登录。</p>`+
 row(button('开始训练 · 全部结果',()=>choose52(s,rows),'on')+
 button('全选筛选结果',()=>{rows.forEach(x=>picked52.add(x.id));update()})+
 button('清空选择',()=>{picked52.clear();update()})+
 `<b id="picked52">已选 ${rows.filter(x=>picked52.has(x.id)).length} 题</b>`+
 button('开始训练 · 已选',()=>choose52(s,rows,picked52),'gold'))+'</div>'
}
function pickRow52(s,x){
 if(!s||x.disabled||!s.policy.terms.includes(x.g))return `<small>${x.disabled?'已停用':'未授权'}</small> `
 return `<label style="display:inline-flex;align-items:center"><input type="checkbox" data-pick52="${esc(x.id)}" ${picked52.has(x.id)?'checked':''}>选题</label> `+
 button('练这一题',()=>choose52(s,[x]))
}
document.addEventListener('change',e=>{
 const id=e.target.dataset?.pick52
 if(!id||!manager52())return
 if(e.target.checked)picked52.add(id);else picked52.delete(id)
 $('picked52').textContent=`已选 ${picked52.size} 题`
})
function validateSlots52(s){
 const r=s.roster52
 if(!r)return
 requireOk(Array.isArray(r.names)&&r.names.length>=1&&r.names.length<=10&&r.names.every(validName)&&
  nonneg(r.index)&&r.index<r.names.length&&Array.isArray(r.games)&&r.games.length===r.names.length&&
  r.games[r.index]===null,'角色列表损坏')
 r.games.forEach((game,i)=>{if(i!==r.index)validateGame(game)})
}
function roster52(s){
 return s.roster52||{index:0,names:['角色1'],games:[null]}
}
function switch52(s,i,name){
 requireOk(!session&&me===s&&s.role==='student')
 const r=roster52(s)
 if(name!=null){
  name=name.trim()
  requireOk(validName(name)&&!r.names.includes(name),'角色名重复或格式错误，请用 1–20 个汉字、字母、数字、短横线或下划线')
  requireOk(r.names.length<10,'已创建 10 个角色')
  i=r.names.length;r.names.push(name);r.games.push({})
 }
 requireOk(nonneg(i)&&i<r.names.length&&i!==r.index)
 r.games[r.index]=s.game
 s.game=r.games[i];r.games[i]=null;r.index=i;s.roster52=r
 rerender((name?'创建并切换角色：':'切换角色：')+r.names[i],s)
}
function roleCard52(s){
 const r=roster52(s)
 const buttons=r.names.map((name,i)=>{
  const g=i===r.index?s.game:r.games[i]
  const label=`${i===r.index?'✓ ':''}${name} · ${g.look?'Lv.'+lv48(xp48(g)):'待选职业'}${g.fallen47?' · 待复活':''}`
  return i===r.index?`<button disabled class="on">${esc(label)}</button>`:button(label,()=>switch52(s,i))
 }).join('')
 return card(`我的角色 · ${r.names.length}/10`,row(buttons)+
 `<p>等级、装备、生命与地图单独保存。学习记录、积分、每日限额和时间共用。兑换、任务与学习奖励发给当前角色。</p>`+
 (r.names.length<10?form(field('新角色名','name','','text','required maxlength="20"'),'创建角色',f=>switch52(s,null,f.name),'createRole52'):'')+
 detail('修改当前角色名',form(field('角色名','name',r.names[r.index],'text','required maxlength="20"'),'保存角色名',f=>{
  const name=f.name.trim()
  requireOk(me===s&&validName(name)&&!r.names.some((v,i)=>v===name&&i!==r.index),'请检查角色名称')
  r.names[r.index]=name;s.roster52=r;rerender('修改角色名',s)
 })))
}
