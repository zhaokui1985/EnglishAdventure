from pathlib import Path
from playwright.sync_api import sync_playwright
import json,sys

root=Path(__file__).resolve().parents[1]
url=(root/'Adventure-V44.2.html').as_uri()
key='english.family.v30'
with sync_playwright() as p:
    browser=p.webkit.launch() if '--webkit' in sys.argv else p.chromium.launch(executable_path=r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe')
    errors=[]
    def device():
        page=browser.new_page(viewport={'width':390,'height':844},has_touch=True)
        page.set_default_timeout(6500)
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.on('dialog',lambda d:d.accept())
        page.goto(url)
        return page
    def click(text):page.get_by_role('button',name=text,exact=True).first.click()
    def fill(form,**fields):
        for name,value in fields.items():page.locator(f'{form} [name="{name}"]').fill(value)
    def state():return page.evaluate('key=>JSON.parse(localStorage.getItem(key))',key)
    def login(name,pw):
        fill('#login',name=name,pw=pw)
        click('登录')
        page.locator('nav').wait_for()
    page=device()
    fill('#setup',devpw='admin-test',parentpw='parent-test',studentpw='4567')
    click('创建家庭并登录家长端')
    click('去备份')
    fill('#export42',owner42='wrong-dev',secret42='file-secret',again42='file-secret')
    click('生成加密备份')
    page.get_by_text('开发者密码不正确',exact=True).wait_for()
    page.evaluate("""key=>{
      const data=JSON.parse(localStorage[key])
      Object.assign(data.users[2].policy,{timed:false,from:'00:00',to:'23:59'})
      data.users[2].study.points=918
      data.prices[3]=77
      localStorage[key]=JSON.stringify(data)
    }""",key)
    page.reload()
    login('学生','4567')
    click('⚔ 进入冒险')
    page.locator('iframe').wait_for()
    game=page.frames[1]
    game.wait_for_function('typeof v30save==="function"')
    game.evaluate('saved.gold=456;save();v30save()')
    page.locator('#back').click()
    click('退出登录')
    login('家长','parent-test')
    click('账户与备份')
    original=state()
    fill('#export42',owner42='admin-test',secret42='file-secret',again42='file-secret')
    click('生成加密备份')
    with page.expect_download() as download:click('下载加密文件')
    raw=download.value.path().read_bytes()
    assert b'file-secret' not in raw and original['users'][0]['pass']['hash'].encode() not in raw
    click('已确认文件保存成功')
    click('首页')
    assert page.get_by_text('去备份').count()==0
    page=device()
    def load(payload,secret):
        page.locator('[name=file42]').set_input_files({'name':'family.json','mimeType':'application/json','buffer':payload})
        fill('#import42',unlock42=secret)
        click('解密并预览')
    load(raw,'wrong-secret')
    page.get_by_text('备份密码错误',exact=False).wait_for()
    assert state() is None
    page.reload()
    tampered=json.loads(raw)
    tampered['cipher']=('A' if tampered['cipher'][0]!='A' else 'B')+tampered['cipher'][1:]
    load(json.dumps(tampered).encode(),'file-secret')
    page.get_by_text('备份密码错误',exact=False).wait_for()
    assert state() is None
    load(raw,'file-secret')
    page.locator('#login').wait_for()
    restored=state()
    for field in ('users','prices','rules','edits','log'):assert restored[field]==original[field],field
    assert restored['users'][2]['game']['gold']==456
    login('开发者','admin-test')
    click('退出登录')
    login('学生','4567')
    click('退出登录')
    login('家长','parent-test')
    click('账户与备份')
    fill('#import42',owner42='admin-test')
    with page.expect_navigation():load(raw,'file-secret')
    page.evaluate('key=>localStorage.removeItem(key)',key)
    page.reload()
    click('检查本机家庭快照')
    page.locator('[name=index42]').wait_for()
    assert '完整恢复前' in page.locator('[name=index42]').inner_text()
    fill('form',old42='admin-test')
    click('验证并预览')
    login('学生','4567')
    assert state()['users'][2]['game']['gold']==456
    assert not errors,errors
    print('PASS encrypted file, authorization, wrong password, tampering, fresh device, original logins, pre-restore snapshot and local recovery')
    browser.close()
