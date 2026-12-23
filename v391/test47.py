from pathlib import Path
base=Path(__file__).parent
setup=(base/'test45.py').read_text('utf8').split("    f=launch('📚")[0].replace('Adventure-V45','Adventure-V47')
setup=setup.replace("    page.locator('nav').wait_for()", """    click('时间与权限')
    for k,v in [('skillCost47','17'),('coinCost47','31'),('reviveCount47','2'),('spend','48')]:
        page.locator('[name='+k+']').fill(v)
    click('保存权限')
    page.wait_for_function("JSON.parse(localStorage['english.family.v30']).users[2].policy.skillCost47===17")""").replace('s.game.hp45=.75','s.game.hp45=.75;s.study.points=500')
exec(setup+"""
    def enter():return launch('⚔ 进入冒险','typeof v30save==="function"')
    f=enter()
    f.evaluate('''()=>{
      closePanel();saved.look=true;saved.job=0;gain(60);saved.gold=0
      training(1);$('rankUp').click()
      if(skillRank(1)!==2||hub.study.points!==483||saved.gold!==0)throw Error('rank')
      suppliesShop();$('exchange47').click()
      if(coinCount47()!==1||hub.study.points!==452)throw Error('coin')
      raiseSkill(1)
      if(skillRank(1)!==2||hub.study.points!==452)throw Error('limit')
      life=1;answer45(false);closePanel()
      if(!$('revive47')||life||$('shade').hidden)throw Error('death')
    }''')
    page.locator('#back').click()
    f=enter()
    f.get_by_text('消耗 1 枚复活币 · 原地满血',exact=True).click()
    assert f.evaluate('life===maxHP()&&!coinCount47()&&skillRank(1)===2&&hub.study.points===452')
    f.evaluate('life=1;saved.shield=false;takeFieldHit(0)')
    f.get_by_text('知识复活 · 连对 2 题',exact=True).click()
    def answer(ok):
        f.evaluate('''ok=>{
         const x=hub.bank.find(x=>x.id===saved.fallen47.pending)
         if(x.o.length)Array.from($('panel').querySelectorAll('[data-answer]')).find(b=>(b.textContent===x.a)===ok).click()
         else{const field=$('panel').querySelector('input');field.value=ok?x.a.split(' / ')[0]:'xxx';field.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter'}))}
        }''',ok)
    answer(True)
    assert f.evaluate('saved.fallen47.streak===1')
    answer(False)
    assert f.evaluate('saved.fallen47.streak===0')
    f.get_by_text('继续答题',exact=True).click()
    answer(True)
    answer(True)
    assert f.evaluate('!saved.fallen47&&life===maxHP()&&hub.study.points===452')
    f.evaluate('embark(6);closePanel();life=1;voyage.battle.grace=0;skyHurt({type:{mode:"normal",lv:1}})')
    assert f.evaluate('!!saved.fallen47&&life===0')
    f.get_by_text('兑换 1 枚复活币 · 31 积分',exact=True).click()
    assert f.evaluate('!coinCount47()&&hub.study.points===452')
    page.locator('#back').click()
    page.evaluate('''()=>{
     const k='english.family.v30',db=JSON.parse(localStorage[k])
     db.users[2].policy.spend=100
     localStorage[k]=JSON.stringify(db)
    }''')
    page.reload()
    page.locator('#login [name=name]').fill('学生')
    page.locator('#login [name=pw]').fill('2345')
    click('登录')
    f=enter()
    f.get_by_text('兑换 1 枚复活币 · 31 积分',exact=True).click()
    f.get_by_text('消耗 1 枚复活币 · 原地满血',exact=True).click()
    assert f.evaluate('life===maxHP()&&!coinCount47()&&hub.study.points===421')
    assert not errors,errors
    print('PASS')
    b.close()
""")
