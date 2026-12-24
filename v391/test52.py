from pathlib import Path
from playwright.sync_api import sync_playwright
import json,sys,zipfile,hashlib
root=Path(__file__).resolve().parents[1]
with zipfile.ZipFile(root/'EnglishAdventure-V52-Mobile.zip') as z:
    assert z.read('index.html')==(root/'Adventure-V52.html').read_bytes()
    m=json.loads(z.read('offline.json'))
    assert m['version']=='V52' and z.testzip() is None
    assert all(hashlib.sha256(z.read(x['name'])).hexdigest()==x['hash'] for x in m['files'])
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='msedge')
    p=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
    p.set_default_timeout(4500)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)) or print(str(e)))
    p.on('dialog',lambda dlg:dlg.accept())
    p.goto(sys.argv[1] if len(sys.argv)>1 else (root/'Adventure-V52.html').as_uri())
    def click(name):p.get_by_role('button',name=name,exact=True).first.click()
    def data():return p.evaluate("JSON.parse(localStorage['english.family.v30'])")
    def login(name,pw):
        p.fill('#login [name=name]',name)
        p.fill('#login [name=pw]',pw)
        click('登录')
        p.locator('nav').wait_for()
    def stage():
        p.locator('iframe').wait_for()
        frame=p.frames[1]
        frame.wait_for_function('typeof hub==="object"')
        return frame
    for k,v in [('devpw','dev-pass1'),('parentpw','parent-pw2'),('studentpw','2345')]:
        p.locator(f'[name="{k}"]').fill(v)
    click('创建家庭并登录家长端')
    click('＋ 添加学生')
    parent=data()['users'][1]['name']
    for name in ['小明','小花']:
        p.fill('#newStudent52 [name=name]',name)
        p.fill('#newStudent52 [name=pw]','4321')
        click('创建学生')
        p.wait_for_function("v=>JSON.parse(localStorage['english.family.v30']).users.at(-1).name===v",arg=name)
    click('小明')
    click('题库')
    click('新增题目')
    for k,v in [('t','专属练习'),('q','A family ___.'),('a','test')]:
        p.fill('#editor [name='+k+']',v)
    click('保存并同步')
    assert len(data()['users'][1]['edits52'])==1 and not data()['edits']
    p.fill('[name=search]','六上')
    click('搜索')
    p.locator('[data-pick52]').first.check()
    click('下一页')
    p.locator('[data-pick52]').first.check()
    click('开始训练 · 已选')
    f=stage()
    assert f.evaluate('r.ids.length===2&&question().g==="六上"')
    f.evaluate('answer(question().a);next()')
    p.locator('#back').click()
    assert not p.get_by_role('button',name='题库').count()
    click('继续家长选题 · 2/2')
    f=stage()
    f.evaluate('answer(question().a);next()')
    f.get_by_text('返回学生首页',exact=True).click()
    users=data()['users']
    assert len(users[3]['history'])==2 and not users[4]['history']
    assert not users[3]['study'].get('focus52')
    for i in range(2,11):
        p.fill('#createRole52 [name=name]',f'勇士{i}')
        click('创建角色')
    assert not p.locator('#createRole52').count()
    click('退出登录')
    login(parent,'parent-pw2')
    click('小明')
    click('时间与权限')
    p.locator('[name=timed]').uncheck()
    p.fill('[name=from]','00:00')
    p.fill('[name=to]','23:59')
    click('保存权限')
    click('题库')
    p.fill('[name=search]','六上 百词')
    click('搜索')
    click('开始训练 · 全部结果')
    f=stage()
    assert f.evaluate('r.ids.length===317')
    p.locator('#back').click()
    for role in [10,2]:
        if role==2:p.get_by_text('勇士2 · 待选职业',exact=True).click()
        click('⚔ 进入冒险')
        f=stage()
        f.wait_for_function('typeof v30save==="function"')
        assert f.evaluate('saved.gold===0')
        f.evaluate('i=>{saved.gold=i;saved.job=0;saved.look=[0,0,0,0];save()}',role)
        p.locator('#back').click()
    p.get_by_text('勇士10 · Lv.1',exact=True).click()
    assert data()['users'][3]['game']['gold']==10
    assert data()['users'][3]['roster52']['games'][1]['gold']==2
    p.reload()
    login('小明','4321')
    assert '我的角色 · 10/10' in p.locator('body').inner_text()
    assert not errors,errors
    print('PASS: family accounts, 10 roles, bank editing, cross-page selection, resume, 317 results, role saves')
    b.close()
