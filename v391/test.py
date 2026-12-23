from http.server import ThreadingHTTPServer,BaseHTTPRequestHandler
from threading import Thread
from urllib.parse import unquote,urlsplit
from zipfile import ZipFile
from pathlib import Path
from playwright.sync_api import sync_playwright
import mimetypes,json,hashlib,sys

root=Path(__file__).resolve().parents[1]
def read(ver):
    with ZipFile(root/f'EnglishAdventure-V{ver}-Mobile.zip') as z:
        return {k:z.read(k) for k in z.namelist()}
old,new=read('39'),read('44.2')
assert b'apple-touch-icon' in new['index.html']
for icon,size in [('hero-180.png',180),('hero-192.png',192),('icon.png',512)]:
    assert new[icon][16:24]==size.to_bytes(4,'big')*2
assert not any(k.lower().endswith('.pdf') for k in new)
requests=[]
broken=set()
class Handler(BaseHTTPRequestHandler):
    def log_message(self,*args):pass
    def do_GET(self):
        k=unquote(urlsplit(self.path).path).removeprefix('/mobile/') or 'index.html'
        requests.append(k)
        if k in broken:return self.send_error(503)
        if k not in assets:return self.send_error(404)
        self.send_response(200)
        self.send_header('Content-Type','application/javascript' if k.endswith('.js') else mimetypes.guess_type(k)[0] or 'application/octet-stream')
        self.send_header('Content-Length',str(len(assets[k])))
        self.end_headers()
        self.wfile.write(assets[k])

class LocalServer(ThreadingHTTPServer):
    # The old service worker fetches the entire asset list concurrently.
    request_queue_size=32

with LocalServer(('127.0.0.1',0),Handler) as server,sync_playwright() as p:
    Thread(target=server.serve_forever,daemon=True).start()
    base=f'http://127.0.0.1:{server.server_port}/mobile/'
    browser=p.webkit.launch() if '--webkit' in sys.argv else p.chromium.launch(executable_path=r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe')
    errors=[]
    def open_app():
        page=browser.new_page(viewport={'width':1080,'height':810},has_touch=True)
        page.set_default_timeout(18000)
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.on('dialog',lambda d:d.accept())
        page.goto(base)
        return page
    def wait(text):
        try:page.wait_for_function("s=>document.querySelector('#localOpen')?.textContent.includes(s)",arg=text,timeout=10000)
        except Exception:
            print(page.title(),errors,requests,page.evaluate("async()=>[document.querySelector('#localStatus')?.innerText,await caches.keys(),location.href]"),flush=True)
            server.shutdown()
            raise
    if '--from41' in sys.argv or '--from42' in sys.argv:
        assets=read('42' if '--from42' in sys.argv else '41')
        page=open_app()
        wait('可离线使用')
        for k,v in [('devpw','dev-pass1'),('parentpw','parent-pw2'),('studentpw','2345')]:
            page.locator(f'[name="{k}"]').fill(v)
        page.get_by_role('button',name='创建家庭并登录家长端').click()
        page.locator('nav').wait_for()
        before=page.evaluate("localStorage['english.family.v30']")
        assets=new
        page.locator('#localOpen').click()
        page.locator('#localCheck').click()
        page.locator('#localApply').click()
        wait('更新完成')
        page.context.set_offline(True)
        page.goto(base+'index.html')
        page.locator('#login').wait_for()
        assert 'V44.2' in page.title() and before==page.evaluate("localStorage['english.family.v30']")
        page.locator('#login [name=name]').fill('家长')
        page.locator('#login [name=pw]').fill('parent-pw2')
        page.get_by_role('button',name='登录',exact=True).click()
        page.get_by_role('button',name='去备份').click()
        page.locator('#export42').wait_for()
        assert not errors,errors
        print('PASS V44.2 offline restart with unchanged family and original password')
        browser.close()
        server.shutdown()
        sys.exit(0)
    assets=old
    page=open_app()
    page.wait_for_function('!!navigator.serviceWorker.controller')
    requests.clear()
    assets=new
    page.evaluate("""async()=>{
     const sw=navigator.serviceWorker
     const updated=new Promise(resolve=>sw.addEventListener('controllerchange',()=>resolve(true),{once:true}))
     await (await sw.getRegistration()).update()
     return updated
    }""")
    page.wait_for_function("caches.keys().then(keys=>keys.some(k=>k.startsWith('adventure-local:')))")
    page.wait_for_function("async()=>{const r=await navigator.serviceWorker.getRegistration();return !r.installing&&!r.waiting&&r.active.state==='activated'}")
    page.reload()
    wait('可离线使用')
    assert not any(k.endswith(('.pdf','.wav')) for k in requests),requests
    print('PASS upgrade: no PDFs, reused audio')
    page.close()
    broken.add('left.wav')
    page=open_app()
    wait('需修复')
    page.locator('#localOpen').click()
    assert page.locator('#localCheck').is_hidden()
    requests.clear()
    broken.clear()
    page.locator('#localRepair').click()
    wait('可离线使用')
    assert [k for k in requests if k in new and k!='sw.js']==['left.wav'],requests
    print('PASS interrupted install and single-file repair')
    page.locator('#localClose').click()
    for k,v in [('devpw','dev-pass1'),('parentpw','parent-pw2'),('studentpw','2345')]:page.locator(f'[name="{k}"]').fill(v)
    page.get_by_role('button',name='创建家庭并登录家长端').click()
    page.locator('nav').wait_for()
    page.get_by_role('button',name='时间与权限',exact=True).click()
    assert page.locator('[name=hint5]').input_value()=='1'
    assert page.locator('[name=hint6]').input_value()=='0'
    page.locator('[name=hint5]').select_option('2')
    page.locator('[name=adventureLookup]').uncheck()
    page.locator('[name=from]').fill('00:00')
    page.locator('[name=to]').fill('23:59')
    page.get_by_role('button',name='保存权限',exact=True).click()
    page.locator('#localOpen').click()
    page.locator('#localCheck').click()
    page.get_by_text('当前已是最新版本。').wait_for()
    changed='职业与换装图鉴.html'
    assets=dict(new)
    assets[changed]+=b'<!-- update -->'
    m=json.loads(assets['offline.json'])
    m['version']='V44.3'
    next(x for x in m['files'] if x['name']==changed).update(size=len(assets[changed]),hash=hashlib.sha256(assets[changed]).hexdigest())
    assets['offline.json']=json.dumps(m).encode()
    requests.clear()
    page.locator('#localCheck').click()
    page.locator('#localApply').wait_for()
    assert changed not in requests
    broken.add(changed)
    page.locator('#localApply').click()
    wait('需修复')
    assert page.evaluate("fetch('职业与换装图鉴.html').then(r=>r.arrayBuffer()).then(b=>b.byteLength)") == len(new[changed])
    broken.clear()
    requests.clear()
    page.locator('#localApply').click()
    wait('更新完成')
    assert [k for k in requests if k not in ['sw.js','offline.json']]==[changed],requests
    print('PASS parent update, rollback on failure, one changed file')
    requests.clear()
    page.context.set_offline(True)
    page.goto(base+'index.html?offline=1')
    wait('可离线使用')
    assert page.locator('#login').count()==1
    assert page.evaluate("fetch('left.wav').then(r=>r.arrayBuffer()).then(b=>b.byteLength)")==len(new['left.wav'])
    assert page.evaluate("fetch('find.wav',{headers:{Range:'bytes=2-17'}}).then(async r=>[r.status,(await r.arrayBuffer()).byteLength])")==[206,16]
    assert page.evaluate("fetch('职业与换装图鉴.html').then(r=>r.arrayBuffer()).then(b=>b.byteLength)")==len(assets[changed])
    page.locator('[name=name]').first.fill('学生')
    page.locator('[name=pw]').first.fill('2345')
    page.get_by_role('button',name='登录',exact=True).click()
    page.get_by_role('button',name='⭐ 学习商城',exact=True).click()
    page.frame_locator('iframe').locator('.goods39').first.wait_for()
    assert page.frames[1].evaluate("""()=>{
      for(const grade of ['五上','六上','六下']){
       const x=bank.find(x=>x.g===grade&&x.o.length)
       d.run={ids:[x.id],i:0,n:0,first:0,pts:0};quiz()
       if(!!$('#question .redClue')!==(grade[0]==='六')||r.help||r.n)return false
       if(grade[0]==='六'&&!$('#question .hint'))return false
      }
      const before=d.points
      answer(question().a)
      return d.points-before>=hub.rules.score
    }""")
    page.locator('#back').click()
    page.get_by_role('button',name='⚔ 进入冒险',exact=True).click()
    page.locator('iframe').wait_for()
    page.frames[1].wait_for_function("typeof v30save==='function'")
    f=page.frames[1]
    assert f.evaluate("choiceRows(5).length===74&&choiceRows(6).length===326")
    f.evaluate("closePanel();gearShop()")
    f.locator('#gearTabs button').filter(has_text='学习积分商店').tap()
    f.locator('#panel button').filter(has_text='小药水').first.tap()
    f.get_by_role('button',name='确认购买',exact=True).tap()
    assert f.evaluate("saved.collection[8]===1&&hub.study.points===5&&!hub.buySupply(saved,8,20)")
    print('PASS 400 choices, direct supply purchase and insufficient balance')
    f.evaluate("closePanel();embark(6,320);closePanel();hub.policy.hints=false;lesson(6,12,true)")
    f.locator('.adventureHint').wait_for()
    assert f.locator('.adventureHint').bounding_box()['y']<400
    assert f.locator('.redClue').count() and not f.locator('.dictTerm,.dictOption').count()
    assert f.evaluate("hub.policy.hint5===2&&hub.policy.hint6===0&&!hub.policy.adventureLookup")
    for grade in (5,6):
        for mode in (0,1,2,-1):
            f.evaluate("""([grade,mode])=>{
              hub.policy['hint'+grade]=mode
              closePanel();embark(grade,320);closePanel();lesson(grade,0,true)
            }""",[grade,mode])
            for miss in range(max(1,mode)+1):
                if miss:
                    wrong=f.evaluate("voyage.g===6?skyRow(0)[2]:snowSets[0][0][2]")
                    f.locator('#panel button[data-answer]').filter(has_text=wrong).first.tap()
                visible=mode>=0 and miss>=mode
                assert f.locator('.adventureHint').count()==int(visible),(grade,mode,miss)
                assert bool(f.locator('.redClue').count())==visible,(grade,mode,miss)
    assert f.evaluate("""()=>{
       Object.assign(hub.policy,{hint6:0,hintLine:false,hintText:true,adventureLookup:true})
       lesson(6,12,true)
       if(!document.querySelector('.adventureHint')||document.querySelector('.redClue')||!document.querySelector('.dictTerm'))return false
       Object.assign(hub.policy,{hintLine:true,hintText:false})
       presentStudy('s0:0','拼写',()=>{},closePanel)
       if(document.querySelector('.adventureHint')||!document.querySelector('.redClue'))return false
       hub.policy.hintText=true
       campQuiz(6,campRows(6)[0])
       if(!document.querySelector('.adventureHint'))return false
       guardianQuiz({elite:true,i:0,type:skyTypes[15]})
       return !!document.querySelector('.adventureHint')
    }""")
    print('PASS parent settings survive restart, grade 5/6 timings, underline, Chinese tips and lookup')
    assert page.frames[1].evaluate("""()=>{
     closePanel();embark(6,320);closePanel()
     lesson(6,12,true)
     const prompt=$('panel').querySelector('.spell b')
     if(!prompt.querySelector('.redClue')||prompt.dataset.retry||!firstMiss(prompt)||firstMiss(prompt))return false
     closePanel()
     const bounds=pad.getBoundingClientRect.bind(pad),rect=bounds()
     let reads=0
     pad.getBoundingClientRect=()=>{reads++;return bounds()}
     stickId=7;padBounds=null
     for(let i=0;i<120;i++){
      drag({pointerId:7,clientX:rect.left+rect.width*.85,clientY:rect.top+rect.height*(.5+.12*Math.sin(i))})
      if(dx<.9||dy!==0)return false
     }
     stop();delete pad.getBoundingClientRect
     if(reads!==1||dx||dy)return false
     const a=voyage,b=a.battle
     for(const job of [1,2]){
      saved.job=job;saved.starReady=true;saved.starEnergy=100
      const target={...b.pack[0],hunt:true,elite:true,dead:false,x:a.x+110,y:a.y,hp:90}
      b.pack=[target];b.foes=[];b.shots=[];b.time=0;b.delay=0
      if(!castStarfall(a))return false
      const wind=b.starfall.wind
      if(wind){
       b.time=wind/2;drawStarfall(a)
       if(target.hp!==90)return false
       tickSkyCombat(a,wind/2+.001)
      }
      for(const dt of [.03,.25,.54,.9]){b.time=wind+dt;drawStarfall(a)}
      if(target.hp!==1||saved.starReady||!b.starfall)return false
      b.time=wind+2;drawStarfall(a)
      if(b.starfall)return false
     }
     return campBank.length===876
    }"""
    )
    page.locator('#back').click()
    page.get_by_role('button',name='⚔ 进入冒险',exact=True).click()
    page.frames[1].wait_for_function("typeof v30save==='function'")
    assert page.frames[1].evaluate("saved.collection[8]===1&&hub.study.points===5")
    page.locator('#back').click()
    assert not [k for k in requests if k in new and k!='sw.js'],requests
    assert not errors,errors
    print('PASS offline launch, login, automatic hints, scoring, joystick, combat and audio')
    browser.close()
    server.shutdown()
