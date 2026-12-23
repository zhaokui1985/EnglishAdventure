from pathlib import Path
base=Path(__file__).parent
setup=(base/'test45.py').read_text('utf8').split("    f=launch('📚")[0].replace('Adventure-V45','Adventure-V50')
exec(setup+"""
    f=launch('📚 进入训练营','typeof search45==="function"')
    f.evaluate('''()=>{
     d.g='六上'
     for(const x of current().filter(x=>x.o.length).slice(0,10)){
      d.run=null;start([x])
      if(!d.recent49)answer('wrong')
      answer(x.a)
     }
     if(!hub.buddyText.includes('10 道'))throw Error(hub.buddyText)
    }''')
    page.locator('#back').click()
    f=launch('⚔ 进入冒险','typeof v30save==="function"')
    print(f.evaluate('''()=>{
     saved.look=[0,0,0,0];saved.job=0;closePanel()
     const start=saved.gearRecords.length
     grant50();grant50()
     if(buddy50.count!==10||buddy50.energy!==11||buddy50.mastered!==9||buddy50.paid.length!==3)throw Error(brief50(buddy50))
     for(let i=0;i<120;i++){
      const x=hub.bank[i]
      modal('test','<div class="spell"><b></b></div>',[])
      setupAdventureHint($('panel').querySelector('b'),x)
      if(i===10)saved.bag.fill(0)
      answer45(true)
     }
     if(saved.gearRecords.length!==start+4||buddy50.paid.length!==8||stage50(buddy50)!==4||saved.reserve.length<2)throw Error('rewards '+buddy50.paid)
     for(let i=0;i<=4;i++)at(10,10,1,()=>baby50(2,i))
     saved.worn[2]=saved.reserve.at(-1)
     layers50(1,17)
     characterSheet()
     return [saved.gold,saved.gems,saved.reserve.length,buddy50.energy]
    }'''))
    f.get_by_text('🐲 小龙与奖励',exact=True).first.click()
    f.wait_for_function("document.querySelector('#baby50').getContext('2d').getImageData(150,132,1,1).data[3]>0")
    assert f.locator('.gift50').count()==8
    f.get_by_text('摸摸小龙',exact=True).click()
    f.get_by_text('收起月牙飞毯',exact=True).click()
    assert f.evaluate('!buddy50.ride')
    page.locator('#back').click()
    f=launch('⚔ 进入冒险','typeof v30save==="function"')
    assert f.evaluate('buddy50.paid.length===8&&!buddy50.ride&&grant50().length===0')
    page.locator('#back').click()
    f=launch('📚 进入训练营','typeof search45==="function"')
    assert '神圣龙王' in f.evaluate('hub.buddyText')
    assert not errors,errors
    print('PASS')
    b.close()
""")
