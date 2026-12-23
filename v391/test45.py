from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe')
    page=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
    page.set_default_timeout(5000)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)) or print('JS',e.stack[:380]))
    page.on('dialog',lambda d:d.accept())
    def click(name):page.get_by_role('button',name=name,exact=True).first.click()
    page.goto((root/'Adventure-V45.html').as_uri())
    for k,v in [('devpw','dev-pass1'),('parentpw','parent-pw2'),('studentpw','2345')]:
        page.locator(f'[name="{k}"]').fill(v)
    click('创建家庭并登录家长端')
    page.locator('nav').wait_for()
    page.evaluate("""()=>{
      const key='english.family.v30',db=JSON.parse(localStorage[key]),s=db.users[2]
      s.game.hp45=.75
      Object.assign(s.policy,{timed:false,from:'00:00',to:'23:59'})
      delete db.rules.heal45;delete db.rules.loss45
      localStorage[key]=JSON.stringify(db)
    }""")
    page.reload()
    page.locator('#login [name=name]').fill('学生')
    page.locator('#login [name=pw]').fill('2345')
    click('登录')
    def launch(name,ready):
        click(name)
        page.locator('iframe').wait_for()
        f=page.frames[1]
        f.wait_for_function(ready)
        return f
    f=launch('📚 进入训练营','typeof search45==="function"')
    f.evaluate('search45()')
    print(f.locator('#count45').inner_text())
    assert '1049' in f.locator('#count45').inner_text()
    f.locator('#query45').fill('六上 过去式2')
    print(f.locator('#count45').inner_text())
    f.evaluate("d.g='六上';start([bank.find(x=>x.g==='六上'&&x.o.length)]);answer('wrong45')")
    assert f.evaluate('hub.game.hp45')==.75
    assert '生命' not in f.locator('#question').inner_text()
    f.evaluate("answer(question().a)")
    assert f.evaluate('hub.game.hp45')==.75
    f.evaluate("shop('萌宠')")
    f.wait_for_function("document.querySelector('.try39 img')?.naturalWidth>0")
    page.locator('#back').click()
    f=launch('⚔ 进入冒险','typeof v30save==="function"')
    print(f.evaluate('[life,maxHP(),saved.hp45]'))
    assert f.evaluate('life/maxHP()')==.75
    f.evaluate("""()=>{
     closePanel()
     saved.job=0
     gain(60)
     skillTick(0)
     if(level()!==3||spare()!==2||!$('notice45')||!ascend45.fx)throw Error('level')
     const before=mastery(1).damage,coins=saved.gold
     training(1)
     $('spend45').click()
     if(talent45(1)!==1||spare()!==1||mastery(1).damage<=before||saved.gold!==coins)throw Error('talent')
     closePanel();skillTick(0)
     const button=$('slot1').point45
     if(!button||button.hidden)throw Error('missing plus')
     button.click();skillTick(0)
     if(spare()||!button.hidden)throw Error('point overspend')
     saved.talents45={}
     for(let j=0;j<6;j++){
      saved.job=j
      for(let i=0;i<8;i++){
       const skill=mastery(i),next=mastery(i,gearProfile(),true,skillRank(i),1)
       if(skill.attack&&next.damage<=skill.damage)throw Error(`damage ${j} ${i}`)
      }
     }
    }""")
    f.evaluate("""()=>{
      for(let j=0;j<6;j++){
       saved.job=j;saved.xp=0
       const a=power(),h=maxHP()
       saved.xp=330
       if(power()<=a||maxHP()<=h)throw Error('growth')
      }
      if(monster45(0,20)<=monster45(0,1))throw Error('level')
      life=maxHP();answer45(false)
      if(life!==maxHP()*.9)throw Error('damage')
      answer45(true)
      if(Math.abs(life-maxHP()*.92)>.001)throw Error('heal')
      hub.rules.loss45=0;hub.rules.heal45=8;answer45(false);answer45(true)
      if(life!==maxHP())throw Error('config')
      hub.rules.loss45=10;hub.rules.heal45=2
      for(const g of [5,6])for(let i=0;i<12;i++){
       const cards=cards43(g,i)
       if(cards.some(c=>!hub.bank.some(x=>c[1].endsWith(x.q)&&c[2]===x.a)))throw Error('source')
      }
      closePanel();embark(6);closePanel();mapQuiz43(6,0,96)
    }""")
    print(f.locator('#panel').inner_text()[:160])
    f.evaluate("embark(5);closePanel();lesson(5,0)")
    print(f.locator('#panel').inner_text()[:130])
    f.evaluate("""()=>{
      const correct=mapDoc45(5,0,0).x.a
      const btns=[...document.querySelectorAll('#panel [data-answer]')]
      btns.find(b=>b.firstChild.textContent.trim()!==correct).click()
      if(life!==189)throw Error('wrong option '+life)
      btns.find(b=>b.firstChild.textContent.trim()===correct).click()
      if(life!==193.2)throw Error('correct option '+life)
      const j=cards43(5,0).findIndex(c=>c.length===3)
      mapQuiz43(5,0,j)
      const input=document.querySelector('[aria-label="输入答案"]')
      input.value=mapDoc45(5,0,j).x.a
      input.nextElementSibling.click()
      if(life!==197.4)throw Error('typed '+life)
      labRun('listen')
      if(!document.querySelector('.spell b'))throw Error('lab')
      embark(6);closePanel()
      presentStudy('r0:0','文档',()=>{},closePanel)
      if(!document.querySelector('.spell b'))throw Error('unit')
      answer45(false);hub.rules.loss45=100;answer45(false)
      if(life!==maxHP()||!$('panel').innerText.includes('体力耗尽'))throw Error('death')
    }""")
    f.evaluate("suppliesShop('','萌宠')")
    f.wait_for_function("document.querySelector('[data-good] img')?.naturalWidth>0")
    f.evaluate("closePanel();embark(6);closePanel();gain(30);save()")
    f.locator('#skySkills .plus45').first.wait_for(state='visible')
    f.locator('#skySkills .plus45').first.click()
    assert f.evaluate('spent45()')==1
    page.locator('#back').click()
    page.reload()
    page.locator('#login [name=name]').fill('开发者')
    page.locator('#login [name=pw]').fill('dev-pass1')
    click('登录')
    click('游戏配置')
    for k,v in [('loss45','0'),('heal45','7')]:
        page.locator(f'[name="{k}"]').fill(v)
    click('保存全局设置')
    page.wait_for_function("JSON.parse(localStorage['english.family.v30']).rules.heal45===7")
    assert page.evaluate("JSON.parse(localStorage['english.family.v30']).rules.loss45") == 0
    click('题库')
    page.locator('[name=search]').fill('百词竞赛')
    click('搜索')
    page.get_by_text('查找题目 · 317 / 1049 题').first.wait_for()
    assert not errors,errors
    b.close()
