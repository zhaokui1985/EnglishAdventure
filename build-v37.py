"""Build from the released V36 bundles; no edits to previous releases."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import hashlib, json, re

def change(s,a,b):
    assert s.count(a)==1,a
    return s.replace(a,b)

def upgrade(html):
    start=html.index('const clients=')+len('const clients=')
    data,n=json.JSONDecoder().raw_decode(html[start:])
    g=data['game'].replace('\r\n','\n')
    g=change(g,'let d=Math.min(devicePixelRatio,2)',"""const tablet=navigator.maxTouchPoints>1 && /iPad|Macintosh/.test(navigator.userAgent)
 let d=Math.min(devicePixelRatio,tablet?1.25:2)""")
    g=change(g,'\n const p=new Path2D(d)',"""
 const paths=path.cache??=new Map()
 let p=paths.get(d)
 if(!p){
  p=new Path2D(d)
  if(paths.size<512)paths.set(d,p)
 }""")
    g=change(g,'function animate(ms){if(!hub.live())return',"""function animate(ms){if(!hub.live())return
 hub.frameTime(ms)""")
    g=change(g,"$('act').textContent=near","if($('act').textContent!==near)$('act').textContent=near")
    data['game']=g
    tail=html[start+n:].replace('\r\n','\n')
    tail=change(tail,"function persist(event='',target=''){","""function queueWrite(r){
 if(r.pending)return
 r.pending=setTimeout(()=>{
  if(session===r && r.pending)persist()
 },350)
}
function persist(event='',target=''){
 const began=performance.now()
 if(session){
  clearTimeout(session.pending)
  session.pending=0
  session.flush=0
 }""")
    tail=change(tail,'localStorage.setItem(store,JSON.stringify(db))',"""localStorage.setItem(store,JSON.stringify(db))
 if(session)session.maxWrite=Math.max(session.maxWrite,performance.now()-began)""")
    tail=change(tail,'s.game=copy(data);commit()','s.game=data;if(!preview)queueWrite(state)')
    tail=change(tail,'if(r.flush>=5&&!r.preview){persist();r.flush=0}',"if(r.flush>=5&&!r.preview)queueWrite(r)")
    tail=change(tail,'const state=session={s,frame,',"""const state=session={gaps:[],maxWrite:0,s,frame,""")
    tail=change(tail,'title:title(s),live,',"""title:title(s),live,
  frameTime(ms){
   const delta=ms-state.lastFrame
   if(state.visible && delta>100){
    if(state.gaps.length===50)state.gaps.shift()
    state.gaps.push(new Date().toLocaleTimeString()+' · '+Math.round(delta)+' ms')
   }
   state.lastFrame=state.visible?ms:undefined
  },""")
    tail=change(tail,"$('back').onclick=()=>closeClient()", """$('back').onclick=()=>closeClient()
$('clock').onclick=()=>{
 const r=session
 if(!r||!r.playing)return
 alert('V37 · 本次冒险\\n最长档案写入：'+Math.round(r.maxWrite)+' ms\\n超过 100 ms 的帧间隔（最近 50 次）：\\n'+(r.gaps.slice().reverse().join('\\n')||'暂无'))
 r.lastFrame=undefined
}""")
    tail=change(tail,"document.addEventListener('visibilitychange',()=>{","""document.addEventListener('visibilitychange',()=>{
 if(session)session.lastFrame=undefined""")
    head=html[:start].replace('V36','V37').replace('<b id="clock">','<b id="clock" title="冒险中轻点查看卡顿记录" style="cursor:pointer">')
    return head+json.dumps(data,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')+tail.replace('V36','V37').replace('V30 / V37','V30 / V36 / V37')

for kind in ('Family','Mobile'):
    with ZipFile(f'EnglishAdventure-V36-{kind}.zip') as src, ZipFile(f'EnglishAdventure-V37-{kind}.zip','w',ZIP_DEFLATED) as dst:
        main='index.html' if kind=='Mobile' else 'Adventure-V36.html'
        page=upgrade(src.read(main).decode()).encode()
        if kind=='Family':Path('Adventure-V37.html').write_bytes(page)
        for key in src.namelist():
            raw=src.read(key)
            if key==main:raw=page
            if key=='app.webmanifest':raw=raw.replace(b'V36',b'V37')
            if key=='sw.js':
                raw=re.sub(b'family30-[a-f0-9]+',b'family30-'+hashlib.sha256(page).hexdigest()[:12].encode(),raw,count=1)
            dst.writestr(key.replace('V36','V37'),raw)
