from pathlib import Path
import json,zipfile,hashlib
base=Path(__file__).parent
with zipfile.ZipFile(base.parent/'EnglishAdventure-V48-Mobile.zip') as z:
    m=json.loads(z.read('offline.json'))
    assert m['version']=='V48' and z.testzip() is None
    assert z.read('index.html')==(base.parent/'Adventure-V48.html').read_bytes()
    assert all(hashlib.sha256(z.read(x['name'])).hexdigest()==x['hash'] for x in m['files'])
setup=(base/'test45.py').read_text('utf8').split("    f=launch('📚")[0].replace('Adventure-V45','Adventure-V48')
setup=setup.replace("    page.locator('nav').wait_for()", """    click('时间与权限')
    for k,v in [('xp48','200'),('loot48','120'),('hp48','150'),('hurt48','75')]:
        page.locator('[name='+k+']').fill(v)
    click('保存权限')
    page.wait_for_function("JSON.parse(localStorage['english.family.v30']).users[2].policy.xp48===200")""").replace('s.game.hp45=.75',"""s.game.hp45=.75;s.game.xp=315
      s.tasks.push({id:'t48',term:'六上',name:'奖励测试',repeat:'once',count:1,accuracy:100,reward:{},records:{}})""")
exec(setup+"""
    f=launch('📚 进入训练营','typeof search45==="function"')
    f.evaluate('''()=>{
     d.g='六上'
     for(const x of bank.filter(x=>x.g==='六上'&&x.o.length).slice(0,2)){
      d.run=null;start([x]);answer(x.a)
     }
    }''')
    page.locator('#back').click()
    assert page.evaluate("JSON.parse(localStorage['english.family.v30']).users[2].game.schoolGifts.length===1")
    f=launch('⚔ 进入冒险','typeof v30save==="function"')
    print(f.evaluate('''()=>{
     if(level()!==11||progress48()!=='40 / 80'||hub.rules.xp!==200||hub.rules.loot!==120||hub.rules.hp!==150||hub.rules.hurt!==75)throw Error('migration '+progress48())
     saved.look=true;closePanel();saved.job=0
     const size=saved.gearRecords.length
     schoolGear();schoolGear()
     if(saved.gearRecords.length!==size+1)throw Error('task')
     gain(20)
     if(level()!==12||life!==maxHP())throw Error('gain')
     for(let lv=1;lv<=100;lv++){
      const old={xp:30*(lv-1)}
      migrate48(old);migrate48(old)
      if(lv48(old.xp)!==lv||lv>1&&lv48(old.xp-1)!==lv-1)throw Error('threshold '+lv)
      saved.xp=old.xp
      for(let j=0;j<6;j++){
       saved.job=j
       const p=gearProfile()
       if(!Number.isFinite(p.attack+maxHP()+mastery(1,p,true).damage))throw Error('invalid '+lv)
      }
     }
     const legacy={xp:4500}
     migrate48(legacy)
     if(legacy.extra48!==51)throw Error('legacy points')
     gain(10000)
     if(level()!==100||saved.xp!==totals48[100])throw Error('cap')
     for(let i=0;i<7;i++){
      const id=makeRelic(0,2,i,10)
      if(rate48(items[id])!==[3,6,10,15,22,30,36][i])throw Error('quality')
     }
     const weapons=Array.from({length:6},()=>makeRelic(0,2,6,10))
     if(gearProfile(weapons).atk48!==60)throw Error('attack cap')
     const gear=Array.from({length:6},()=>({positions:[1],stat:'hp',grade:6,plus:10}))
     const start=items.length
     items.push(...gear)
     const p={attack:0,magic:0,hp:0}
     applyQuality48(p,gear.map((_,i)=>start+i))
     items.length=start
     if(p.hp48!==80)throw Error('hp cap')
     for(const grade of [5,6]){
      embark(grade)
      for(const m of [spawnScout(0,0),spawnScout(0,1,true),rareSpawn(0)]){
       if(m.hp!==scoutHP48(0,m.type,m.rare?4:m.elite?3:1)||m.hp<500)throw Error('monster scaling')
      }
     }
     characterSheet()
     $('panel').querySelector('button[onclick*="growthInfo48"]').click()
     if($('panel').querySelectorAll('tr').length!==11)throw Error('table')
     return totals48.filter((_,i)=>i%10===1||i===100)
    }'''))
    assert not errors,errors
    b.close()
""")
