window.onload=()=>{
 let checks=0
 const check=(ok,message)=>{if(!ok)throw Error(`${innerWidth}×${innerHeight} ${message}`);checks++}
 try{
  closePanel()
  const r=pad.getBoundingClientRect()
  const min=Math.min(innerWidth,innerHeight)
  check(Math.abs(r.width-Math.max(116,Math.min(168,min*.34)))<1,'pad size '+r.width)
  check(r.width===r.height&&r.bottom<=innerHeight&&r.left>0,'round pad inside viewport')
  const clear=id=>{
   const other=$(id).getBoundingClientRect()
   check(other.right<=r.left||other.left>=r.right||other.bottom<=r.top||other.top>=r.bottom,'overlap '+id)
  }
  for(const id of ['atlas','openSkills','packButton','jump','attack'])clear(id)
  embark(6)
  islandFrame(.016)
  for(const id of ['visit','skyStrike','skySkill','jump'])clear(id)
  pad.setPointerCapture=()=>{}
  for(const [x,y] of [[0,-1],[1,0],[0,1],[-1,0]]){
   const point={pointerId:7,pointerType:'touch',clientX:r.left+r.width*(.5+x*.39),clientY:r.top+r.height*(.5+y*.39)}
   check(document.elementFromPoint(point.clientX,point.clientY)===pad,'arrow hit area')
   pad.dispatchEvent(new PointerEvent('pointerdown',point))
   check(Math.abs(dx-x)<.01&&Math.abs(dy-y)<.01,'direction')
   pad.dispatchEvent(new PointerEvent('pointercancel',point))
   check(dx===0&&dy===0,'cancel')
  }
  parent.postMessage({mobileTest:true,checks},'*')
 }catch(e){parent.postMessage({mobileTest:true,error:e.message},'*')}
}
