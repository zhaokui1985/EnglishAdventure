// Only inspect the visible question. Never copy an answer or a solution into a hint.
function paintClues(root){
 if(root.querySelector('.redClue')||root.classList.contains('redClue'))return
 const comic=$('panel').querySelector('.snowComic')
 const tokens=[]
 for(const container of comic?[comic,root]:[root]){
  const walker=document.createTreeWalker(container,NodeFilter.SHOW_TEXT)
  while(walker.nextNode()){
   const node=walker.currentNode
   if(node.parentElement.closest('button,small,strong'))continue
   for(const m of node.data.matchAll(/[A-Za-z]+(?:['’][A-Za-z]+)*|\d+(?::\d+)?|[\u4e00-\u9fff]+|_{2,}/g)){
    tokens.push({node,word:m[0],start:m.index,score:0})
   }
  }
 }
 const gap=tokens.findIndex(t=>t.word.startsWith('_'))
 const cues=/^(yesterday|tomorrow|today|now|usually|often|always|never|every|last|next|ago|already|soon|listen|look|than|before|after|between|under|behind|during|because|without|must|should|can|cannot|can't|will|going|does|did|is|am|are|was|were|whose|when|where|why|how|who|which|not|don't|doesn't|many|much|more|less|only|both|each|twice|once)$/i
 tokens.forEach((t,i)=>{
  if(t.word.startsWith('_'))return
  t.score=cues.test(t.word)||/^\d/.test(t.word)?7:/^(a|the|an|to|of|and|in|on|at|it|this|that|what)$/i.test(t.word)?1:Math.min(t.word.length,5)
  if(gap>=0&&Math.abs(i-gap)===1&&t.score>1)t.score+=6
  if(i===gap-2&&/^(he|she|they|we|i|you)$/i.test(t.word))t.score+=8
  if(/^(old people|sunny day|last (week|year|month|night)|next (week|year|month)|every (day|morning|night)|how (many|much|often|long)|going to|right now|at present|look at|years ago|yesterday morning|in front|turn left|turn right|next to|after dinner|before breakfast|this morning|usually goes)$/i.test(t.word+' '+tokens[i+1]?.word)){
   t.score=20;tokens[i+1].phrase=true
  }
  if(t.phrase)t.score=20
 })
 // Sentences about people and time often need both a subject and a tense marker.
 for(let i=0;i<tokens.length;i++){
  const t=tokens[i]
  if(i===gap-1&&/^(i|he|she|we|they|you|it)$/i.test(t.word))t.score=16
  if(/^(yesterday|tomorrow|now|ago|every|never|always|than|usually|listen)$/i.test(t.word))t.score=Math.max(17,t.score)
  if(i===gap+1&&/^(he|she|they|we|you|i)$/i.test(t.word))t.score=14
 }
 const picks=tokens.filter(t=>t.score).sort((a,b)=>b.score-a.score).slice(0,tokens.length>12?4:2)
 for(const t of picks.sort((a,b)=>b.start-a.start)){
  const mark=document.createElement('span')
  mark.className='redClue'
  const part=t.node.splitText(t.start)
  part.splitText(t.word.length)
  part.replaceWith(mark);mark.append(part)
 }
 if(!picks.length)root.classList.add('redClue')
}
function gradeSixHint(prompt,mode='',spelling=''){
 if(mode==='order')return '先确定谁做动作，再找动词，最后补充时间和地点。'
 if(mode==='s')return '注意拼写，首字母是 '+spelling.trim().slice(0,1).toUpperCase()+'，再检查词尾。'
 if(mode==='l')return '先听开头和结尾的发音，再对照选项。'
 if(mode==='r')return '先读问题，再在短文里找红线词对应的人、时间和地点。'
 if(/\b(yesterday|ago|last|did|was|were)\b/i.test(prompt))return '找过去的时间标志，注意 did 后用动词原形。'
 if(/\b(tomorrow|next|will)\b/i.test(prompt))return '注意将来时间，will 后接动词原形。'
 if(/\b(now|listen|look)\b/i.test(prompt))return '看看动作是否正在进行，检查 be 动词和 -ing。'
 if(/\b(often|usually|every|always)\b/i.test(prompt))return '习惯性动作多用一般现在时，留意主语是单数还是复数。'
 if(/\b(can|should|must|could)\b/i.test(prompt))return '情态动词后面接动词原形。'
 if(/\bthan\b/i.test(prompt))return '注意比较的对象和比较级。'
 if(/拼写|□/.test(prompt))return '按发音分段，留意字母顺序和缺少的位置。'
 return '先看红线标出的关键词，再结合上下文排除不合适的选项。'
}
const hintQuestions=new WeakMap()
function setupAdventureHint(root,grade,mode='',spelling=''){
 if(!root||![5,6].includes(grade))return
 const policy=typeof hub==='undefined'?{}:hub.policy||{}
 const at=policy['hint'+grade]??(grade===6?0:1)
 const line=policy.hintLine!==false,text=policy.hintText!==false
 const state={at:line||text?at:-1,line,text,mode,spelling,misses:0}
 hintQuestions.set(root,state)
 if(state.at===0)showAdventureHint(root,state)
}
function showAdventureHint(root,state){
 if(root.dataset.hinted)return
 const {line,text,mode,spelling}=state
 root.dataset.hinted='1'
 if(line)paintClues(root)
 if(!text)return
 const note=document.createElement('div')
 note.className='retryNotice adventureHint'
 note.setAttribute('role','note')
 note.style.cssText='display:block;font-weight:700;font-size:clamp(15px,2.2vmin,19px);line-height:1.4;color:#703508;background:#fff2bb;border:2px solid #e99d32;border-radius:12px;padding:8px 12px;margin:6px 0 10px;text-align:left'
 const words=Array.from(root.querySelectorAll('.redClue'),el=>el.textContent).join(' ')
 const focus=words&&words.length<36&&!['s','l'].includes(mode)?`看「${words}」 · `:''
 const hint=gradeSixHint(root.textContent,mode,spelling)
 note.textContent='💡 答题提示：'+focus+(line?hint:hint.replace('红线标出的','').replace('红线词','关键词'))
 // Keep hints above passages, audio controls and choices, even on short screens.
 $('panel').querySelector('h2').after(note)
 $('panel').scrollTop=0
}
function firstMiss(root,input=null){
 if(!root)return false
 const state=hintQuestions.get(root)
 if(state){
  state.misses++
  if(state.misses>Math.max(1,state.at))return false
  root.dataset.retry=String(state.misses)
  if(state.misses===state.at)showAdventureHint(root,state)
  if(!state.message){
   const msg=state.message=document.createElement('div')
   msg.className='retryNotice';msg.setAttribute('role','status')
   root.after(msg)
  }
  state.message.textContent=state.misses===2?'再试一次。':'还没答对，再想一想。'
  if(input){input.focus();input.select()}
  else if(state.misses===state.at)$('panel').scrollTop=0
  return true
 }
 if(root.dataset.retry)return false
 root.dataset.retry='1'
 paintClues(root)
 const note=document.createElement('div')
 note.className='retryNotice';note.setAttribute('role','status')
 note.textContent='再想一想，注意红线标出的线索。'
 root.after(note)
 if(input){input.focus();input.select()}
 else note.scrollIntoView({block:'nearest'})
 return true
}
