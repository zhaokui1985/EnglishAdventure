const localState={busy:true,worker:null,next:null}
function refreshOffline(){
 const adult=me?.role==='parent'||me?.role==='dev'
 $('localCheck').hidden=!adult
 $('localApply').hidden=!adult||!localState.next
 $('localParent').hidden=adult
 for(const id of ['localCheck','localApply','localRepair'])$(id).disabled=localState.busy||!localState.worker
}
$('localOpen').onclick=()=>{$('localBox').showModal();refreshOffline()}
$('localClose').onclick=()=>$('localBox').close()
function offlineState(data){
 const {phase,version,files,failed,next,name,action}=data
 localState.busy=phase==='working'
 let summary='可离线使用',message='安装完成，断网后可从原主屏幕图标启动。'
 if(files){
  const mb=n=>(n/1000000).toFixed(1)+' MB'
  const total=list=>list.reduce((n,x)=>n+x.size,0)
  const ready=files.filter(x=>x.ready),percent=Math.floor(total(ready)/total(files)*100)
  $('localProgress').value=percent
  $('localVersion').textContent=`${version} · 本地 ${mb(total(ready))} / ${mb(total(files))} · ${ready.length}/${files.length} 个文件`
  $('localFiles').replaceChildren()
  const groups=['游戏与题库','英语音频','图鉴及其他']
  groups.forEach((label,i)=>{
   const part=files.filter(f=>(f.name==='index.html'?0:f.name.endsWith('.wav')?1:2)===i)
   const row=document.createElement('div'),title=document.createElement('span'),flag=document.createElement('small')
   title.textContent=label+' · '+mb(total(part))
   flag.textContent=part.every(f=>f.ready)?'✓ 已安装':part.filter(f=>f.ready).length+'/'+part.length+' 已保存'
   row.append(title,flag);$('localFiles').append(row)
  })
  if(percent<100)summary=phase==='working'?`安装 ${percent}%`:'需修复'
  if(phase==='working'){
   if(action==='repair')summary='校验中'
   message=`${action==='repair'?'校验':'保存'} ${name} · 请保持应用打开`
  }
 }
 if(phase==='checked'){
  localState.next=next
  message=next?`发现 ${next}，确认后只下载变化的文件。`:'当前已是最新版本。'
 }
 if(phase==='updated'){
  localState.next=null;summary='更新完成';message='更新已保存，关闭应用后重新打开即可使用。'
 }
 if(phase==='failed'){
  summary='需修复';message=`未完成：${failed.join('、')}。请检查网络和剩余空间后重试。已保存的文件会保留。`
 }
 if(phase==='error'){
  summary='检查未完成';message='请检查网络和可用空间后重试，已保存的资源不受影响。'
 }
 if(phase==='unavailable'){
  summary='离线未启用';message='请联网后从主屏幕重新打开，或用 Safari 访问 HTTPS 游戏网址并添加到主屏幕。'
 }
 $('localOpen').textContent='本地资源 · '+summary
 $('localStatus').textContent=message
 refreshOffline()
}
function requestLocal(action){
 if(localState.busy||!localState.worker)return
 if(['check','update'].includes(action)&&!['parent','dev'].includes(me?.role))return
 localState.busy=true
 $('localStatus').textContent=action==='check'?'正在检查更新…':'正在准备本地资源…'
 refreshOffline()
 localState.worker.postMessage({action,version:localState.next})
}
$('localRepair').onclick=()=>requestLocal('repair')
$('localCheck').onclick=()=>requestLocal('check')
$('localApply').onclick=async()=>{
 if(!localState.next||!confirm('安装 '+localState.next+'？将先保存家庭和学生快照，请保持应用打开。'))return
 $('localApply').disabled=true
 try{await familyHistory42('升级前');await Promise.all(db.users.filter(u=>u.role==='student').map(s=>checkpoints(s,'升级前')))}
 catch{if(!confirm('快照保存失败，请先导出备份。仍要更新？'))return}
 finally{refreshOffline()}
 requestLocal('update')
}
async function startLocal(){
 if(!isSecureContext||!('serviceWorker' in navigator)||location.protocol==='file:')throw Error()
 const sw=navigator.serviceWorker
 sw.addEventListener('message',e=>{if(e.data?.phase)offlineState(e.data)})
 const connect=()=>{
  if(!sw.controller||localState.worker===sw.controller)return
  localState.worker=sw.controller
  localState.busy=false
  requestLocal('sync')
 }
 sw.addEventListener('controllerchange',connect)
 if(sw.controller)connect()
 const reg=await sw.register('./sw.js')
 const installing=reg.installing
 installing?.addEventListener('statechange',()=>{
  if(installing.state==='redundant'&&!sw.controller)offlineState({phase:'unavailable'})
 })
 await sw.ready
 connect()
}
startLocal().catch(()=>{if(!localState.worker)offlineState({phase:'unavailable'})})
