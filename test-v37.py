from pathlib import Path
root=Path(__file__).resolve().parent
suite=(root/'v30/test.py').read_text(encoding='utf8')
setup=suite.split("    if f.evaluate(\"typeof relicBook")[0]
setup=setup.replace('Adventure-V30','Adventure-V37').replace('Path(__file__).resolve().parents[1]','Path.cwd()')
setup=setup.replace("viewport={'width':1180,'height':790}", """viewport={'width':1080,'height':810},has_touch=True,device_scale_factor=2,user_agent='Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15) AppleWebKit/605.1.15 Safari/605.1.15'""")
setup=setup.replace('    page.goto(','''    page.add_init_script("Object.defineProperty(navigator,'maxTouchPoints',{value:5})")
    page.goto(''')
exec(setup+"""
    assert f.evaluate("document.getElementById('world').width===Math.floor(innerWidth*1.25)")
    page.wait_for_function("JSON.parse(localStorage['english.family.v30']).users[2].game.gold===50")
    before=db()['rev']
    f.evaluate('for(let i=0;i<10;i++){saved.gold++;save()}')
    page.wait_for_function("JSON.parse(localStorage['english.family.v30']).users[2].game.gold===60")
    assert db()['rev']==before+1 and kid()['game']['gold']==60
    messages=[]
    page.on('dialog',lambda d:messages.append(d.message))
    page.evaluate("v30.frameTime(0);v30.frameTime(1030);document.getElementById('clock').click()")
    assert '1030 ms' in messages[-1]
    f.evaluate('saved.gold++;save()')
    page.evaluate("window.dispatchEvent(new Event('pagehide'))")
    assert kid()['game']['gold']==61 and not errors,errors
    print('PASS tablet resolution, batched writes, frame gaps and pagehide')
    browser.close()
""")
