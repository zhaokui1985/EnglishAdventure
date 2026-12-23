from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe')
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
    page.goto((root/'Adventure-V40.html').as_uri())
    for k,v in [('devpw','dev-pass1'),('parentpw','parent-pw2'),('studentpw','2345')]:
        page.locator(f'[name="{k}"]').fill(v)
    click('创建家庭并登录家长端')
    click('账户与备份')
    for _ in range(6):click('立即保存快照')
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
    back()
    click('退出登录')
    login('家长','parent-pw2')
    click('账户与备份')
    click('立即保存快照')
    click('本机快照 · 最近五份')
    page.get_by_text('恢复此档').first.click()
    page.get_by_text('导入到当前学生',exact=True).wait_for()
    assert not errors,errors
    print('PASS 220 IDs and deliveries, prices, limits, outfit, review, print, 5 snapshots and restore')
    b.close()
