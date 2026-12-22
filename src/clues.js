// Only inspect the visible question. Never copy an answer or a solution into a hint.
function firstMiss(root,input=null){
 if(!root||root.dataset.retry)return false
 root.dataset.retry='1'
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
 const note=document.createElement('div')
 note.className='retryNotice';note.setAttribute('role','status')
 note.textContent='再想一想，注意红线标出的线索。'
 root.after(note)
 if(input){input.focus();input.select()}
 else note.scrollIntoView({block:'nearest'})
 return true
}
