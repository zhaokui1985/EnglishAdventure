from pathlib import Path
import json,zipfile,hashlib
base=Path(__file__).parent
with zipfile.ZipFile(base.parent/'EnglishAdventure-V49-Mobile.zip') as z:
    m=json.loads(z.read('offline.json'))
    assert m['version']=='V49' and z.testzip() is None
    assert z.read('index.html')==(base.parent/'Adventure-V49.html').read_bytes()
    assert all(hashlib.sha256(z.read(x['name'])).hexdigest()==x['hash'] for x in m['files'])
setup=(base/'test45.py').read_text('utf8').split("    f=launch('📚")[0].replace('Adventure-V45','Adventure-V49')
setup=setup.replace("    page.locator('nav').wait_for()", """    click('时间与权限')
    assert page.input_value('[name=skillCost47]')=='25'
    for name,price in [('基础巩固',50),('能力提升',75),('考前冲刺',100),('V48 原难度',50),('兴趣培养',25)]:
        click(name)
        assert page.input_value('[name=skillCost47]')==str(price)
    click('保存权限')
    page.wait_for_function("JSON.parse(localStorage['english.family.v30']).users[2].policy.plan49===0")""")
exec(setup+"""
    f=launch('📚 进入训练营','typeof search45==="function"')
    f.evaluate('''()=>{
     d.g='五下';warmup49()
     if(r.ids.length!==3||r.ids.some(id=>!byId(id).o.length))throw Error('warmup')
     answer(question().a)
     if(d.recent49.length!==1)throw Error('camp history')
     d.run=null;d.g='六上';start(current())
     if(!question().o.length)throw Error('start '+question().q)
     answer('wrong')
     if(!document.querySelector('#question').innerText.includes('慢慢读'))throw Error('feedback')
    }''')
    page.locator('#back').click()
    f=launch('⚔ 进入冒险','typeof v30save==="function"')
    print(f.evaluate('''()=>{
     closePanel();saved.job=0;embark(6);closePanel()
     const p=hub.policy
     if(pace49()!==0||rule49('revive')!==1||rule49('loss45')!==2||rule49('heal45')!==5)throw Error(JSON.stringify([p,pace49(),rule49('revive'),rule49('loss45'),rule49('heal45')]))
     if(!mapDoc45(5,0,pick43(5,0)).x.o.length)throw Error('grade 5')
     const j=pick43(6,0),x=mapDoc45(6,0,j).x
     if(!x.o.length)throw Error('easy '+j)
     mapQuiz43(6,0,j)
     const opts=Array.from($('panel').querySelectorAll('[data-answer]'))
     const miss=opts.find(b=>b.textContent!==x.a)
     life=maxHP()
     miss.click()
     const left=life
     miss.click()
     if(left!==life||Math.abs(left/maxHP()-.98)>.001||saved.recent49.length!==1)throw Error('retry '+life+'/'+maxHP())
     opts.find(b=>b.textContent===x.a).click()
     if(life!==maxHP()||saved.recent49.length!==1)throw Error('correct')
     const test=hub.bank.slice(0,60).map((x,i)=>({x,known:i<20,weak:i>=20&&i<40}))
     const sample=mix49(test,10,{})
     if(sample.filter(x=>x.known).length!==7||sample.filter(x=>x.weak).length!==2)throw Error('mix')
     for(let i=0;i<29;i++){mapQuiz43(6,0,i);answer45(true)}
     if(pace49()!==4||saved.recent49.length!==20)throw Error('auto '+pace49())
     p.mode49='1'
     if(pace49()!==1)throw Error('fixed')
     Object.assign(p,{loss49:10,heal49:2,reviveCount47:3})
     for(const [lv,loss,count] of [[1,2,1],[11,5,2],[21,10,3]]){
      saved.xp=totals48[lv]
      if(rule49('loss45')!==loss||rule49('revive')!==count)throw Error('band')
     }
     adaptiveReport()
     return $('panel').innerText
    }'''))
    assert not errors,errors
    b.close()
""")
