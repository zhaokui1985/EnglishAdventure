const hintQuestions=new WeakMap()
function setupAdventureHint(root,x){
 if(!root||!x)return
 const state={x,misses:0,more:0}
 hintQuestions.set(root,state)
 show46(root,state)
}
function show46(root,state){
 const panel=$('panel')
 panel.querySelector('.guide46')?.remove()
 guide46(root,state.x,'island',state.misses,state.more,panel.querySelector('h2'),false,n=>{
  state.more=n
  root.dataset.lookup43='1'
 })
}
function firstMiss(root,input=null){
 if(!root)return false
 const state=hintQuestions.get(root)
 if(!state){
  if(root.dataset.retry)return false
  root.dataset.retry='1'
  return true
 }
 if(++state.misses>2)return false
 root.dataset.retry=String(state.misses)
 show46(root,state)
 if(!state.message){
  state.message=document.createElement('div')
  state.message.className='retryNotice'
  state.message.setAttribute('role','status')
  root.after(state.message)
 }
 state.message.textContent=`还没答对 · 第 ${state.misses} 次尝试`
 if(input){input.focus();input.select()}
 $('panel').scrollTop=0
 return true
}
