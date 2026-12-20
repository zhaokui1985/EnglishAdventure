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
  embark(0)
  islandFrame(.016)
  for(const el of $('skyTools').children){
   const rect=el.getBoundingClientRect()
   check(el.contains(document.elementFromPoint(rect.left+rect.width/2,rect.top+rect.height/2)),el.id+' city reachable')
  }
  check(!$('skyNova').offsetWidth&&!$('skyStrike').offsetWidth,'city hides battle buttons')
  $('skyBag').click();check($('packGrid'),'city bag');closePanel()
  $('skyGear').click();check($('paperDoll'),'city gear');closePanel()
  embark(5,dock(11,5))
  islandFrame(.016)
  for(const id of ['visit','skyStrike','skySkill','skySkill0','skySkill2','skySkill3','jump','skyNova','skyRadar'])clear(id)
  for(const id of ['skyNova','skyRadar']){
   const rect=$(id).getBoundingClientRect()
   check($(id).contains(document.elementFromPoint(rect.left+rect.width/2,rect.top+rect.height/2)),id+' snow reachable')
  }
  embark(6)
  islandFrame(.016)
  for(const id of ['visit','skyStrike','skySkill','skySkill0','skySkill2','skySkill3','jump','skyNova','skyRadar'])clear(id)
  for(const id of ['skyNova','skyRadar']){
   const rect=$(id).getBoundingClientRect()
   check($(id).contains(document.elementFromPoint(rect.left+rect.width/2,rect.top+rect.height/2)),id+' reachable')
  }
  pad.setPointerCapture=()=>{}
  for(const [x,y] of [[0,-1],[1,0],[0,1],[-1,0]]){
   const point={pointerId:7,pointerType:'touch',clientX:r.left+r.width*(.5+x*.39),clientY:r.top+r.height*(.5+y*.39)}
   check(document.elementFromPoint(point.clientX,point.clientY)===pad,'arrow hit area')
   pad.dispatchEvent(new PointerEvent('pointerdown',point))
   check(Math.abs(dx-x)<.01&&Math.abs(dy-y)<.01,'direction')
   pad.dispatchEvent(new PointerEvent('pointercancel',point))
   check(dx===0&&dy===0,'cancel')
  }
  const tools=$('skyTools').getBoundingClientRect(),vitals=$('skyVitals').getBoundingClientRect()
  check(tools.right<=innerWidth&&tools.left>=0&&(tools.left>=vitals.right||tools.top>=vitals.bottom),'toolbar bounds')
  for(const btn of $('skyTools').children){
   const rect=btn.getBoundingClientRect()
   check(rect.width>=36&&rect.height>=40&&btn.contains(document.elementFromPoint(rect.left+rect.width/2,rect.top+rect.height/2)),'shortcut '+btn.id)
  }
  $('skyGear').click()
  check($('paperDoll').querySelectorAll('button').length===23,'all equipped slots')
  check($('panel').scrollWidth<=$('panel').clientWidth+1,'equipped width')
  saved.bag[0]=0
  $('paperDoll').querySelector('[data-slot="0"]').click()
  $('wornActions').firstChild.click()
  $('packGrid').querySelector('[data-index="0"]').click()
  check($('panel').scrollWidth<=$('panel').clientWidth+1,'picker width')
  check(saved.worn[0]==null&&$('itemDetail').textContent.includes('芽叶冠'),'mobile preview')
  $('panel').querySelector('.primary').click()
  check(saved.worn[0]===0&&$('wornDetail').textContent.includes('芽叶冠'),'mobile equip')
  closePanel()
  const heroX=(voyage.x-fieldCamera(voyage,W/scale))*scale,heroY=(480-voyage.y)*scale
  document.elementFromPoint(heroX,heroY).dispatchEvent(new MouseEvent('click',{clientX:heroX,clientY:heroY,bubbles:true}))
  check(!$('shade').hidden&&$('paperDoll'),'tap hero')
  closePanel()
  $('skyLearn').click()
  check($('panel').querySelectorAll('[data-unit]').length===8,'unit menu')
  check($('panel').scrollWidth<=$('panel').clientWidth+1,'camp width')
  presentStudy('s0:0','拼写',()=>{},closePanel)
  check($('studyInput').getBoundingClientRect().width>100,'input width')
  studyReport()
  check($('panel').scrollWidth<=$('panel').clientWidth+1,'report width')
  parent.postMessage({mobileTest:true,checks},'*')
 }catch(e){parent.postMessage({mobileTest:true,error:e.message},'*')}
}
