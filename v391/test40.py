from pathlib import Path
import sys
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
    b=p.webkit.launch() if '--webkit' in sys.argv else p.chromium.launch(executable_path=r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe')
    page=b.new_page(viewport={'width':1024,'height':768})
    page.set_default_timeout(5500)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('dialog',lambda d:d.accept())
    def click(name):page.get_by_role('button',name=name,exact=True).first.click()
    def login(user,pw):
        page.locator('#login [name=name]').fill(user)
        page.locator('#login [name=pw]').fill(pw)
        click('登录')
        page.locator('nav').wait_for()
    def frame():
        page.locator('iframe').wait_for()
        return page.frames[1]
    def back():page.locator('#back').click()
    page.goto((root/'Adventure-V44.2.html').as_uri())
    for k,v in [('devpw','dev-pass1'),('parentpw','parent-pw2'),('studentpw','2345')]:
        page.locator(f'[name="{k}"]').fill(v)
    click('创建家庭并登录家长端')
    click('账户与备份')
    def take_snapshot():
        page.evaluate("document.querySelector('#notice').hidden=true")
        click('立即保存快照')
        page.locator('#notice:text-is("快照已保存")').wait_for()
    for _ in range(6):take_snapshot()
    click('本机快照 · 最近五份')
    page.get_by_text('恢复此档').first.wait_for()
    assert page.get_by_text('恢复此档').count()==5
    page.evaluate("""()=>{
     const key='english.family.v30',db=JSON.parse(localStorage[key]),s=db.users[2]
     s.study.points=500000
     s.study.wish=43
     Object.assign(s.policy,{spend:500000,timed:false,from:'00:00',to:'23:59'})
     db.prices[0]=37
     localStorage[key]=JSON.stringify(db)
    }""")
    page.reload()
    login('学生','2345')
    click('⚔ 进入冒险')
    f=frame()
    f.wait_for_function('typeof v30save==="function"')
    f.evaluate((root/'v391/test43.js').read_text(encoding='utf8'))
    print('PASS 24 x 100 map cards, old progress, no premature repeats, choice-only battle, boss phases, review and mastery')
    ids=f.evaluate("""()=>{
     const seen=new Set()
     for(let n=0;n<19;n++){
      suppliesShop('','全部',n)
      document.querySelectorAll('[data-good]').forEach(el=>seen.add(+el.dataset.good))
     }
     return [...seen]
    }""")
    assert sorted(ids)==list(range(220))
    f.evaluate("suppliesShop('','心愿')")
    f.locator('[data-good="43"]').click()
    f.locator('#try40').wait_for()
    f.get_by_role('button',name='确认购买',exact=True).click()
    f.evaluate("""()=>{
     const buy=i=>hub.buySupply(saved,i,hub.prices[i])
     if(buy(43)||hub.study.wish!==null||hub.buySupply(saved,0,1))throw Error('invalid purchase')
     for(let i=0;i<hub.supplies.length;i++)if(i!==43&&!buy(i))throw Error('item '+i)
     if(buy(42)||buy(17)||!buy(0)||buy(0))throw Error('quota')
     if(hub.study.points!==500000-hub.prices.reduce((a,b)=>a+b)-37)throw Error('wrong balance')
     if(saved.studio.owned.length!==177||saved.sigils[1]!==1||saved.novaTickets!==4)throw Error('missing item')
     fitting40()
    }""")
    f.locator('#eyes40').click()
    f.locator('#hair40').click()
    f.get_by_text('攻击',exact=True).click()
    f.get_by_text('保存造型',exact=True).click()
    f.evaluate("""()=>{
     const check=(x,msg)=>{if(!x)throw Error(msg)}
     closePanel();embark(6);closePanel()
     const a=voyage,b=a.battle,m=b.pack[0],job=saved.job
     a.x=m.x-10;m.hp=100000;b.pack=[m]
     for(let j=0;j<6;j++){
      saved.job=j
      for(let n=0;n<5;n++){
       b.delay=0;b.time+=.5;m.x=a.x+10
       skyAttack(false)
       check(b.action?.step41===n,'chain '+j+':'+n)
       b.time+=.08;drawSkyAttack(a);drawHero(j,1,false,false,{start:performance.now()-90})
      }
     }
     saved.job=job
     const dash={...m,type:skyTypes[8],flash:.1,x:a.x+20}
     tactic41(a,dash);check(dash.x<a.x&&dash.evade41>b.time,'sidestep')
     const bolt={...m,type:skyTypes[3],rest:0,wind:0,flash:0}
     tactic41(a,bolt);check(bolt.wind===1&&bolt.target41===a.x,'warning')
     const v=forgeLog41()
     for(let i=0;i<21;i++){
      const drop={}
      loot41(m,drop);check((drop.gear!=null)===(i===20),'pity')
     }
     for(let i=0;i<6;i++){
      const d={gear:makeRelic(0,2,2)}
      loot41({...m,elite:true},d);check(items[d.gear].grade===(i===5?3:2),'elite pity')
     }
     for(const g of [5,6]){
      embark(g,320+11*5400);closePanel()
      const a=voyage,b=a.battle,m=b.foes[0]
      check(m.i===11&&m.type.name===(g===5?'冰雪女王':'天空龙皇'),'boss')
      a.x=m.x
      for(const phase of [0,2,4]){
       m.phase=phase;boss41(a,m);b.time+=1.1;boss41(a,m)
       check(m.zone41.xs.length===phase/2+1,'zones')
       drawSkyEnemies(a,a.x-320,640)
      }
      for(let i=0;i<5;i++)scatterHuntLoot(m,10,true)
      drawHunt(a,a.x-320,640);collectHuntLoot(a);effects41(a)
      m.phase=1;skyAnswer(m,1,true,'ok',false)
      embark(g,320+11*5400);closePanel()
      check(voyage.battle.foes[0].phase===2,'resume')
     }
     check(v.stock['冰雪之心']===10&&v.stock['龙皇鳞片']===10,'materials')
     workshop41();recipe41('冰雪之心')
     $('panel').querySelector('button').click()
     check(v.stock['冰雪之心']===0,'forge')
     const before=JSON.stringify(gearProfile())
     skins41();$('panel').querySelector('[data-skin41]').click()
     const weapon=makeRelic(3,2,4);put(weapon);saved.skins41[2]=weapon
     drawHero(job,1,false,false,null)
     check(JSON.stringify(gearProfile())===before,'skin stats')
     closePanel();save()
    }""")
    print('PASS six combos, two pity counters, both three-stage bosses, pickups, crafting and cosmetic stats')
    back()
    click('⭐ 学习商城')
    f=frame()
    f.wait_for_function('typeof shop==="function"')
    assert f.evaluate("hub.game.studio.owned.length===177&&hub.game.face40!=null&&hub.limit(42)!==''&&hub.game.novaTickets===4")
    f.evaluate("""()=>{
     home()
     const x=current().find(x=>x.o.length&&current().filter(y=>skill40(x)===skill40(y)).length>2)
     start([x]);answer('wrong');answer(x.a)
     if(log(x).due!==calendar40()+1||!log(x).wrong)throw Error('review')
    }""")
    f.get_by_text('举一反三 · 加练一道').click()
    assert f.evaluate("r.i===1&&r.ids[1]!==r.ids[0]")
    f.evaluate("review();print40()")
    f.locator('.keys40').wait_for()
    f.evaluate("""()=>{
     const x=byId(r.ids[0])
     tower41();$('#fight41').click()
     answer(question().a.split(' / ')[0])
     if(d.tower41[d.g]!==1||log(x).tower41)throw Error('tower')
     const l=log(x)
     for(let i=0;i<2;i++){l.day41--;record41(x,l,true)}
     if(level41(l)!==4)throw Error('multi-day')
     const y=current().find(y=>skill40(y)===skill40(x)&&y.q!==x.q)
     record41(y,{},true)
     if(level41(l)!==5)throw Error('variant')
     l.day41-=30;record41(x,l,true)
     if(level41(l)!==6)throw Error('long-term')
     mastery41()
    }""")
    assert page.evaluate("Object.values(JSON.parse(localStorage['english.family.v30']).users[2].game.pets41).reduce((a,b)=>a+b,0)===1")
    back()
    click('退出登录')
    login('家长','parent-pw2')
    click('学习报告')
    page.get_by_text('上周 ·',exact=False).first.wait_for()
    click('账户与备份')
    take_snapshot()
    click('本机快照 · 最近五份')
    page.get_by_text('恢复此档').first.click()
    page.get_by_text('导入到当前学生',exact=True).wait_for()
    assert not errors,errors
    print('PASS 220 IDs and deliveries, prices, limits, outfit, review, print, 5 snapshots and restore')
    b.close()
