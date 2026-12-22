"""Exercise upgrade from a real V37 household in an isolated browser context."""
from pathlib import Path
import sys
root=Path(__file__).resolve().parents[1]
setup=(root/'v30/test.py').read_text(encoding='utf8').split("    click('⭐ 学习商城')")[0]
setup=setup.replace('Adventure-V30','Adventure-V37').replace("viewport={'width':1180,'height':790}","viewport={'width':1080,'height':810},has_touch=True")
if '--webkit' in sys.argv:
    setup=setup[:setup.index('browser=p.chromium')]+'browser=p.webkit.launch()\n    '+setup[setup.index('page=browser.new_page'):]
exec(setup+"""
    data=db()
    assert len(data['prices'])==43
    data['prices'][0]=29
    data['users'][2]['study']['points']=4500
    page.goto((root/'Adventure-V39.html').as_uri())
    page.evaluate("(x)=>localStorage.setItem('english.family.v30',JSON.stringify(x))",data)
    page.reload()
    login('学生','2345')
    click('⭐ 学习商城')
    f=frame()
    f.locator('.goods39').first.wait_for()
    assert f.evaluate('catalog.length===220&&catalog[0][2]===29')
    f.get_by_role('button',name='萌宠',exact=True).click()
    assert f.locator('.goods39').count()==26
    f.locator('.try39').first.click()
    f.locator('#grow39').click()
    f.locator('#want39').click()
    f.evaluate('heart39(69)')
    back()
    assert kid()['study']['wish']==69 and kid()['study']['favs39']==[69,43]
    click('⭐ 学习商城')
    f=frame()
    f.evaluate('shop("心愿")')
    f.locator('.try39').first.click()
    f.locator('#get39').click()
    f.evaluate('buy(43);buy(43);buy(184);buy(185);buy(113);buy(128);buy(148);buy(168);buy(89);buy(214)')
    purchases=[69,43,184,185,113,128,148,168,89,214]
    assert kid()['game']['studio']['owned']==purchases,kid()['game']
    assert kid()['study']['points']==4500-sum(db()['prices'][i] for i in purchases)
    f.evaluate('buy(68)')
    assert 68 not in kid()['game']['studio']['owned']
    f.evaluate('shop("全部")')
    assert f.locator('.goods39').count()==220
    page.set_viewport_size({'width':390,'height':844})
    assert f.evaluate('document.documentElement.scrollWidth<=innerWidth')
    page.set_viewport_size({'width':1080,'height':810})
    back()
    click('⚔ 进入冒险')
    f=frame()
    f.wait_for_function("typeof v30save==='function'")
    assert f.evaluate('pace39()===1.12')
    assert f.evaluate('[0,29,30,100,300,500].map(evolution39).join()')=='0,0,1,2,3,4'
    f.evaluate('hub.extras.forEach(item=>layer39(c,item,2,4))')
    f.evaluate('closePanel();draw(2);embark(6,320);islandFrame(.01);studio39()')
    f.locator('[data-wear="69"]').click()
    assert f.evaluate('pace39()===1')
    f.get_by_role('button',name='布置庭院').click()
    f.locator('[data-cell="0"]').click()
    f.locator('[data-cell="1"]').click()
    f.locator('[data-cell="1"]').click()
    f.get_by_role('button',name='收回仓库').click()
    f.locator('[data-place="184"]').click()
    f.locator('[data-cell="27"]').click()
    back()
    room=kid()['game']['studio']
    assert room['tiles']=={'0':185,'27':184} and 'ride' not in room['wear'],room
    click('退出登录');login('家长','parent-pw2')
    click('账户与备份')
    with page.expect_download() as dl:click('导出学生备份')
    page.locator('#import input[type=file]').set_input_files(dl.value.path())
    with page.expect_download():click('导入到当前学生')
    assert kid()['game']['studio']==room and not errors,errors
    print('PASS V37 migration, shop, preview, wishes, spending limit, render, equip, garden and backup')
    browser.close()
""")
