()=>{
 const check=(ok,label)=>{if(!ok)throw Error(label)}
 const buttons=()=>[...$('panel').querySelectorAll('[data-answer]')]
 const choose=word=>{
  const button=buttons().find(b=>b.firstChild.textContent.trim()===word)
  check(button,`missing ${word} in ${buttons().map(b=>b.textContent)}`)
  button.click()
 }
 closePanel()
 for(const g of [5,6]){
  embark(g);closePanel()
  const log=islandLog(g)
  log.mastered.push(0,12)
  log.review.push(24)
  check(mapStats43(g,0).passed===2&&mapStats43(g,0).wrong===1,'migration')
  routePage(g)
  check($('panel').innerText.includes('2/100'),'route')
  for(let i=0;i<12;i++){
   const cards=cards43(g,i)
   check(cards.length===100,'map size')
   for(const [j,card] of cards.entries()){
    check(card.length>=4&&card.every(Boolean)&&new Set(card.slice(2)).size===card.length-2,`choices ${g}:${i}:${j}`)
   }
  }
  mapDetails43(g,0)
  check($('mapPicker43').children.length===12,'map selection')
  const seen=new Set()
  for(let k=0;k<100;k++){
   const j=pick43(g,1)
   check(!seen.has(j),'premature repeat')
   seen.add(j);mapRecord43(g,1,j,true,false)
  }
  check(mapStats43(g,1).solo===100,'solo')
  delete log.maps43[1]
 }
 embark(5);closePanel();mapQuiz43(5,0,52)
 check($('panel').innerText.includes('Pip:'),'missing scene')
 embark(6);closePanel()
 const log=islandLog(6)
 mapQuiz43(6,2,12)
 check(buttons().length===3&&!$('panel').querySelector('input'),'choice spelling')
 const [,q,correct,wrong]=cards43(6,2)[12]
 choose(wrong);choose(correct)
 check(mapStats43(6,2).wrong===1&&!mapStats43(6,2).solo,'assisted')
 for(let j=20;j<23;j++)mapRecord43(6,2,j,true,false)
 check(pick43(6,2,true)===12,'due error')
 const row=book43(6,2).rows[12]
 for(let k=0;k<3;k++){row.last=dayKey(-1);mapRecord43(6,2,12,true,false)}
 check(row.fluent&&!row.long&&!row.wrong,'fluent')
 row.last=dayKey(-30);mapRecord43(6,2,12,true,false)
 check(row.long,'long')
 const hunt=huntChallenge(0)
 log.hunt.pending[0]={slot43:11}
 guardianQuiz(hunt);choose(cards43(6,0)[11][2])
 check(!log.hunt.pending[0]&&mapStats43(6,0).passed===3,'hunt')
 log.hunt.pending[0]={word:'s0:0'}
 guardianQuiz(hunt)
 check(buttons().length===3&&!$('studyInput'),'unit hunt')
 delete log.hunt.pending[0]
 embark(6,320+11*5400);closePanel()
 const boss=voyage.battle.foes[0]
 for(let k=0;k<5;k++){
  guardianQuiz(boss)
  const j=log.guards[11].slot43,card=cards43(6,11)[j]
  check(card[0]==='首领综合'&&buttons().length===3,'boss challenge')
  choose(card[2])
  check(boss.phase===k+1&&log.guards[11].slot43==null,'boss advance')
  closePanel()
 }
 check(mapStats43(6,11).solo===5,'different boss cards')
 // Keep the other suites independent of the synthetic battle.
 delete saved.isles[5];delete saved.isles[6]
 embark(6);closePanel();save()
}
