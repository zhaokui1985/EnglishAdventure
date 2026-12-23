function trait40(j,k){
 const n=saved.face40?.[k]
 return Number.isInteger(n)&&n>=0&&n<6?n:j
}
function hair40(j){return trait40(j,'hair')}
function face40(j){return trait40(j,'eyes')}
function eye40(x,j,ink){
 const n=face40(j)
 c.save();c.translate(x,9)
 c.rotate((x<0?1:-1)*[.12,0,-.14,.22,-.08,0][n])
 c.scale([1,1.12,.91,1.1,1,.88][n],[1,1.08,1,.75,.92,1.12][n])
 c.translate(-x,-9);kitEye(x,n,ink);c.restore()
}
function fitting40(){
 const draft={hair:hair40(saved.job),eyes:face40(saved.job),action:'走路'}
 modal('造型与动作',`<canvas id="pose40" width="540" height="446" style="position:static;display:block;width:min(270px,95%);height:auto;margin:auto;background:#183453;border-radius:20px"></canvas>
 <small>发型与眼型各有六种。切换造型不会改变装备属性。</small>
 <div><button id="hair40"></button><button id="eyes40"></button></div>
 <div>${['待机','走路','攻击'].map(v=>`<button data-pose="${v}">${v}</button>`).join('')}</div>`,
 [['保存造型',()=>{saved.face40={hair:draft.hair,eyes:draft.eyes};save();studio39()},true],
 ['恢复职业默认',()=>{delete saved.face40;save();studio39()}],['取消',()=>studio39()]])
 for(const key of ['hair','eyes']){
  const btn=$(key+'40')
  const label=()=>btn.textContent=(key==='hair'?'发型':'眼型')+' '+(draft[key]+1)+' / 6 ↻'
  btn.onclick=()=>{draft[key]=(draft[key]+1)%6;label()};label()
 }
 for(const b of $('panel').querySelectorAll('[data-pose]'))b.onclick=()=>draft.action=b.dataset.pose
 previewOutfit40($('pose40'),null,draft)
}
function combatPose40(j,wind,hit,light){
 if(wind+hit<.01)return
 c.save()
 c.globalAlpha*=Math.min(1,wind+hit)
 if(j===0){
  c.rotate(-wind*.14+hit*.18)
  line(light,4,12,-8,36+hit*24,-8,68+hit*20,-19)
 }else if(j===1){
  egg(40,-88,9+hit*8,9+hit*8,'#ba9bff88',light,2)
  sparkle(40,-88,wind+hit)
 }else if(j===2){
  line('#fff3ab',2,46,-77,8-wind*19,-41,46,-7)
  line('#cdfff3',3,8-wind*19,-41,53+hit*49,-41)
 }else if(j===3){
  for(const s of [-1,1])line('#dbbaff',3,-32,-36+s*22,69*hit,-36-s*22)
 }else if(j===4){
  egg(-17,-39,17,23,'#ffbf4088','#ffdf80',2)
  line('#fff9bf',4,-17,-53,-17,-25);line('#fff9bf',4,-25,-42,-9,-42)
 }else{
  c.translate(-8*hit,0)
  line('#9dfaff',3,38,-54,56,-66,61,-55,80+hit*22,-71)
 }
 c.restore()
}
