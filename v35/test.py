from pathlib import Path
base=Path(__file__).resolve().parents[1]/'v30'
checks=r"""
    f.evaluate('''()=>{
      function check(ok,label){if(!ok)throw Error(voyage.g+':'+voyage.i+' '+label)}
      for(const g of [5,6])for(let i=0;i<12;i++){
        embark(g,dock(i,g))
        const a=voyage,r=region(a)
        const random=Math.random
        try{Math.random=()=>.01;startHunt(a)}finally{Math.random=random}
        const rare=a.battle.pack[24],id=17+(g-5)*12+i
        check(rare.rare&&rare.type.bookId===id&&rare.shield===2,'station rare')
        check(creatureImage(rare.type).width===300&&creaturePortrait(rare.type).startsWith('data:image/png'),'HD art')
        monsterBook()
        check($('panel').querySelectorAll('[data-monster]').length===46,'collection')
        const btn=$('panel').querySelector(`[data-monster="${200+id}"]`)
        check(+btn.dataset.grade===g&&+btn.dataset.site===i,'travel')
        closePanel()
        check(r.decks.length===31&&r.ropes.length===10,'geometry')
        function run(n){for(let j=0;j<n;j++)worldStep(a,1/60)}
        const moveFrame=eval('('+islandFrame.toString().split('const shake=')[0]+'})')
        function walk(x){
          const dir=Math.sign(x-a.x)
          keys[dir>0?'ArrowRight':'ArrowLeft']=true
          for(let k=0;k<1300&&(x-a.x)*dir>4;k++)moveFrame(1/60)
          stop()
          islandFrame(0)
          check(Math.abs(a.x-x)<10,'walk '+x+' got '+a.x)
        }
        function click35(label){
          const b=[...$('panel').querySelectorAll('button')].find(b=>b.textContent===label)
          check(b,'button '+label+' '+$('panel').innerText);b.click()
        }
        walk(r.o+155);visitPort();click35('接受委托')
        walk(r.o+1260);visitPort();click35('Please fix the bridge.')
        const ladder=r.ropes[0]
        a.x=ladder.x;a.y=a.speed=0
        keys.ArrowUp=true;run(50);stop()
        check(a.y===ladder.hi,'first climb')
        const lift=r.lifts[0];a.x=lift[0];a.y=lift[1];a.speed=0
        run(40);check(a.y===lift[1],'ride')
        a.x=r.o+2100;a.y=a.speed=0
        visitPort();click35('向下爬');check(a.below,'door')
        islandFrame(.016);walk(r.o+2930);visitPort();click35('桥下')
        walk(r.o+2100);visitPort();check(!a.below,'return')
        const cargo=r.nodes.find(p=>p.id==='cargo')
        const rope=r.ropes.find(l=>Math.abs(l.x-cargo.x)<55)
        walk(rope.x);keys.ArrowUp=true;run(Math.round(cargo.y/3.5));stop()
        visitPort();click35(r.theme[3]);check(r.flags.cargo,'cargo')
        a.climb=null;a.y=a.speed=0
        walk(r.ropes[8].x);keys.ArrowUp=true;run(130);stop()
        visitPort();click35('You’re welcome!')
        visitPort();click35('传送');check(a.x===r.o+1260,'portal')
        check(worldPercent(a)===60,'quest')
        for(const [n,answer] of [r.theme[4],r.theme[3],'is','向下爬'].entries()){
          const p=r.nodes.find(p=>p.id==='box'+n)
          a.x=p.x;a.y=p.y;a.speed=0;islandFrame(.016)
          visitPort();click35(answer)
        }
        check(worldPercent(a)===100,'completion')
        embark(g,dock(i,g));check(worldPercent(voyage)===100,'reload')
      }
      const book=expeditionLog()
      book.counts=[1,2,3,4,5,6,7]
      check(expeditionLog().counts.length===41&&book.counts[6]===7,'legacy counts')
      const b=voyage.battle,m=rareSpawn(11)
      life=maxHP();saved.shield=false;b.grace=0
      m.affixes=['stone','vamp'];m.hp=5
      skyHurt(m)
      check(m.hp===5&&!voyage.slowUntil&&life===maxHP(),'sandbox immunity')
      m.affixes=['thorn'];m.hp=m.max
      hitPack(voyage,[m],2)
      check(life===maxHP()&&m.hp<m.max,'sandbox thorn immunity')
      life=maxHP()
      for(const [mask,label] of [[12,'拼写'],[13,'听力'],[5,'词义']]){
        guardianQuiz({...m,type:{...m.type,mask}})
        check($('panel').textContent.includes(label),'learning challenge')
        closePanel()
      }
      m.affixes=['split'];m.shield=0
      defeatScout(m)
      check(huntLog().drops.at(-1).gear!=null&&b.pack.length===27,'rare gear and split')
      const child=b.pack.at(-1),drops=huntLog().drops.length
      defeatScout(child)
      b.time+=9;tickHunt(voyage,0)
      check(b.pack.length===25&&huntLog().drops.length<=drops&&book.counts[40]===1,'split expiry')
      const reward=[saved.gold,saved.gems,saved.dust]
      book.patrol.fill(1);book.boss.fill(1);book.counts.fill(1)
      bestiaryCheck();bestiaryCheck()
      check(saved.gold===reward[0]+300&&saved.gems===reward[1]+5&&saved.dust===reward[2]+10&&book.title==='图鉴大师','one-time rewards')
      for(let i=0;i<6;i++)makeRelic(0,i,2)
      relicBook()
      check($('panel').querySelectorAll('.setRow')[0].querySelectorAll('span[title]:not([title*="未获得"])').length===6,'gear parts')
      closePanel()
    }''')
    print('PASS 24 maps, walking, ladders, lifts, caves, 240 discoveries')
"""
test=(base/'test.py').read_text(encoding='utf8').replace('V30.html','V36.html')
exec(test.replace("    f.evaluate('saved.gold=9999",checks+"    f.evaluate('saved.gold=9999"))
