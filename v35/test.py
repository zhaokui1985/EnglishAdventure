from pathlib import Path
base=Path(__file__).resolve().parents[1]/'v30'
checks=r"""
    f.evaluate('''()=>{
      function check(ok,label){if(!ok)throw Error(voyage.g+':'+voyage.i+' '+label)}
      for(const g of [5,6])for(let i=0;i<12;i++){
        embark(g,dock(i,g))
        const a=voyage,r=region(a)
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
    }''')
    print('PASS 24 maps, walking, ladders, lifts, caves, 240 discoveries')
"""
test=(base/'test.py').read_text(encoding='utf8').replace('V30.html','V35.html')
exec(test.replace("    f.evaluate('saved.gold=9999",checks+"    f.evaluate('saved.gold=9999"))
