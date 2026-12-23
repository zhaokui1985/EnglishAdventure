// Offsets refer to the unmodified question. Match the entire suffix before
// splitting text nodes so dictionary links and punctuation remain intact.
function mark46(root,x){
 if(!root||!x?.guide46||root.querySelector('.redClue'))return
 const text=root.textContent.replace(/\u00a0/g,' ')
 if(!text.endsWith(x.q))return
 const offset=text.length-x.q.length
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT)
 const fragments=[]
 let pos=0,node
 while((node=walker.nextNode())){
  for(const [a,b] of x.guide46[1]){
   const start=Math.max(0,offset+a-pos),end=Math.min(node.length,offset+b-pos)
   if(start<end&&node.data.slice(start,end).trim())fragments.push([node,start,end])
  }
  pos+=node.length
 }
 for(const [node,start,end] of fragments.reverse()){
  const part=node.splitText(start)
  part.splitText(end-start)
  const mark=document.createElement('span')
  mark.className='redClue'
  part.replaceWith(mark);mark.append(part)
 }
}
function guide46(root,x,mode,misses,more,after,manual,used){
 if(!root||!x?.guide46)return
 const p=hub.policy,camp=mode==='camp'
 const limit=Number(p[camp?'campLevel46':'islandLevel46']??3)
 const at=camp?(x.g.startsWith('六')?0:1):(p[x.g.startsWith('六')?'hint6':'hint5']??(x.g.startsWith('六')?0:1))
 if(!limit||camp&&!p.hints||at<0)return
 const [,spans,topic,steps]=x.guide46
 const line=spans.length&&(camp||p.hintLine!==false)
 const text=!camp&&p.hintText===false?false:limit>=2
 if(!line&&!text)return
 const stage=Math.min(limit,Math.max(0,1+misses-at,more||0))
 if(stage&&line)mark46(root,x)
 if(!stage&&!manual)return
 const shown=stage&&!line&&text?Math.max(2,stage):stage
 const canAdvance=text&&shown<limit||!shown&&line
 const note=document.createElement('div')
 note.className='guide46 '+(camp?'hint':'retryNotice adventureHint')
 note.setAttribute('role','note')
 if(shown>=2&&text){
  const b=document.createElement('b')
  b.textContent='考点 · '+topic
  note.append(b)
  if(shown>=3)note.append(document.createElement('br'),steps)
 }
 if(canAdvance){
  const btn=document.createElement('button')
  btn.type='button'
  btn.textContent=!shown?'提示':shown===1?'看考点':'看解题步骤'
  btn.onclick=()=>{
   const next=shown+1
   used(next)
   note.remove()
   guide46(root,x,mode,misses,next,after,manual,used)
  }
  note.append(btn)
 }
 if(note.childNodes.length)after.after(note)
}
