"""Exercise both embedded clients with touch input and inspect the painted line."""
from pathlib import Path
import sys
from PIL import Image
from io import BytesIO

root=Path(__file__).resolve().parents[1]
setup=(root/'v30/test.py').read_text(encoding='utf8').split('    f.evaluate("""()=>{for(let i=0;i<2;i++)')[0]
setup=setup.replace('V30.html','V36.html').replace("height':790}","height':820},is_mobile=True,has_touch=True").replace('4500','12000')
if '--webkit' in sys.argv:
    setup=setup.replace(next(s for s in setup.splitlines() if 'browser=p.chromium' in s),'    browser=p.webkit.launch()')
exec(setup+'''
    def painted(locator):
        locator=locator.first
        locator.wait_for()
        assert locator.evaluate("e=>getComputedStyle(e).borderBottomWidth==='3px'")
        im=Image.open(BytesIO(locator.screenshot())).convert('RGB')
        colors=im.getcolors(im.width*im.height)
        assert sum(n for n,(r,g,b) in colors if r>200 and g<70 and b<100)>10
    f.evaluate("()=>{const x=bank.find(x=>x.g==='五上'&&x.o.length>1);d.run={ids:[x.id],i:0,n:0,first:0,pts:0};quiz()}")
    f.locator('.option').nth(f.evaluate('r.opts.findIndex(o=>o!==question().a)')).tap()
    painted(f.locator('#question .redClue'))
    for term in ['五上','五下','六上','六下']:
        assert f.evaluate("""term=>{
          const x=bank.find(x=>x.g===term)
          d.run={ids:[x.id],i:0,n:0,first:0,pts:0};quiz()
          answer('wrong-answer-123');answer('wrong-answer-123')
          return r.n===2&&!!document.querySelector('#question .redClue')
        }""",term),term
        painted(f.locator('#question .redClue'))
    back()
    click('退出登录');login('家长','parent-pw2')
    click('时间与权限')
    page.locator('[name=gate]').uncheck()
    click('保存权限');click('退出登录');login('学生','2345')
    click('⚔ 进入冒险')
    f=frame();f.wait_for_function("typeof v30save==='function'")
    wrong=f.evaluate("()=>{embark(6,320);lesson(6,12,true);return skyRow(12)[2]}")
    f.locator('#panel button[data-answer]').filter(has_text=wrong).first.tap()
    painted(f.locator('#panel .redClue'))
    f.evaluate("()=>guardianQuiz({elite:true,i:0,type:skyTypes[15]})")
    f.locator('#panel button').filter(has_text='brigde').first.tap()
    painted(f.locator('#panel .redClue'))
    assert not errors,errors
    print('PASS touch wrong answers: all four terms and adventure review; red pixels verified')
    browser.close()
''')
