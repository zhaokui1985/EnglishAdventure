function pace49(){
 const p=hub.policy
 if(p.mode49==='legacy')return -1
 if(p.mode49!=='auto')return Number(p.mode49)
 const game=typeof saved==='undefined'?hub.study:saved
 return game.tier49??0
}
function note49(record,independent){
 const recent=record.recent49??=[]
 recent.push(Number(independent))
 if(recent.length>20)recent.shift()
 const rate=recent.reduce((a,b)=>a+b,0)/recent.length
 const target=[.5,.65,.8,.9].filter(v=>rate>=v).length
 record.tier49??=0
 record.count49=(record.count49||0)+1
 if(record.count49%5===0)record.tier49+=Math.sign(target-record.tier49)
}
function mix49(list,count,game,randomize=true){
 const p=hub.policy,tier=pace49()
 const delta=p.mode49==='auto'?[0,5,10,15,20][tier]:0
 const fresh=Math.min(100-p.review49,p.new49+delta)
 const groups=[[],[],[]]
 const score=x=>x.o?.length>=2?Math.min(99,x.q.length)+(x.context||x.p?100:0):300+Math.min(200,x.q.length)
 for(const entry of list){
  const x=entry.x,l=hub.study.log?.[x.id],last=game.results49?.[x.id]
  const group=entry.weak||last===0||l?.wrong||game.wrong47?.includes(x.id)?1:
   entry.known||last===1||l?.master?2:0
  const easy=tier<=1
  const weight=easy?score(x):tier===2?score(x)*.08:tier===3?0:-score(x)*.05
  groups[group].push({entry,key:weight+Math.random()*55})
 }
 for(const rows of groups)rows.sort((a,b)=>b.key-a.key)
 const out=[],offset=randomize?Math.floor(Math.random()*100):0
 for(let j=0;j<count;j++){
  const roll=(offset+j*30+Math.floor(j/10))%100
  const target=roll<fresh?0:roll<fresh+p.review49?1:2
  const row=groups[target].pop()||groups[2].pop()||groups[0].pop()||groups[1].pop()
  if(!row)break
  out.push(row.entry)
 }
 return out
}
