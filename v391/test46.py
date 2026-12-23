from pathlib import Path
from playwright.sync_api import sync_playwright
import csv,json

root=Path(__file__).resolve().parents[1]
with (root.parent/'V46-1049题逐题核查表.csv').open(encoding='utf-8-sig') as inp:
    checks=list(csv.DictReader(inp))
assert len(checks)==1049
assert [checks[n-1]['V46参考答案'] for n in [511,516,518,525]]==['come','join','write','meeting']
expected=[''.join(r['红线原文'].replace('｜','').split()) for r in checks]

with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe')
    page=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
    page.set_default_timeout(10000)
    errors=[]
    page.on('pageerror',lambda e:errors.append(e))
    page.on('dialog',lambda d:d.accept())
    def click(name):page.get_by_role('button',name=name,exact=True).first.click()
    page.goto((root/'Adventure-V46.html').as_uri())
    for k,v in [('devpw','dev-pass1'),('parentpw','parent-pw2'),('studentpw','2345')]:
        page.locator(f'[name="{k}"]').fill(v)
    click('创建家庭并登录家长端')
    click('时间与权限')
    page.select_option('[name=campLevel46]','2')
    page.select_option('[name=islandLevel46]','1')
    click('保存权限')
    page.wait_for_function("JSON.parse(localStorage['english.family.v30']).users[2].policy.islandLevel46===1")
    page.evaluate("""()=>{
     const key='english.family.v30',db=JSON.parse(localStorage[key])
     Object.assign(db.users[2].policy,{timed:false,from:'00:00',to:'23:59'})
     localStorage[key]=JSON.stringify(db)
    }""")
    page.reload()
    page.locator('#login [name=name]').fill('学生')
    page.locator('#login [name=pw]').fill('2345')
    click('登录')
    for camp in [True,False]:
        click('📚 进入训练营' if camp else '⚔ 进入冒险')
        page.locator('iframe').wait_for()
        f=page.frames[1]
        f.wait_for_function('typeof guide46==="function"')
        result=f.evaluate(r"""({camp,expected})=>{
         const bad=[]
         if(hub.policy.campLevel46!=2||hub.policy.islandLevel46!=1)throw Error('config')
         const read=root=>Array.from(root.querySelectorAll('.redClue'),m=>m.textContent).join('').replace(/\s+/g,'')
         const p=hub.policy
         p.hint5=p.hint6=0
         for(const x of hub.bank){
          const [n,,topic,steps]=x.guide46
          const root=document.createElement(camp?'h3':'b')
          if(camp)root.innerHTML=en(x.q)
          else{
           root.textContent=[x.context,x.q].filter(Boolean).join('\n')
           $('panel').innerHTML='<h2>test</h2><div class="spell"></div>'
           $('panel').querySelector('.spell').append(root)
           enableDictionary()
          }
          const outer=document.createElement('div')
          if(camp)outer.append(root)
          const box=camp?outer:$('panel')
          const original=root.textContent
          const mode=camp?'camp':'island'
          const key=camp?'campLevel46':'islandLevel46'
          p[key]=0
          guide46(root,x,mode,2,3,root,true,()=>{})
          if(read(root)||box.querySelector('.guide46'))throw Error('off '+n)
          p[key]=3
          if(camp)guide46(root,x,mode,1,0,root,true,()=>{})
          else setupAdventureHint(root,x)
          if(root.textContent!==original||read(root)!==expected[n-1])bad.push([n,read(root),expected[n-1]])
          for(let i=0;i<2;i++)box.querySelector('.guide46 button')?.click()
          if(!box.textContent.includes(steps)||!box.textContent.includes(topic))throw Error('missing steps '+n)
          if(box.querySelectorAll('.guide46').length!==1)throw Error('duplicates '+n)
          if(read(root)!==expected[n-1])throw Error('marks '+n+' '+read(root)+' expected '+expected[n-1])
         }
         return {total:hub.bank.length,bad:bad.slice(0,8)}
        }""",dict(camp=camp,expected=expected))
        print('study' if camp else 'game',result)
        assert not result['bad']
        if camp:
            f.evaluate("d.g='六上';start([hub.bank[11]])")
            assert f.locator('#question h3 .redClue').all_text_contents()==['One','of','friend']
            f.get_by_text('看考点',exact=True).click()
            f.get_by_text('看解题步骤',exact=True).click()
            assert '一群' in f.locator('.guide46').inner_text()
            f.evaluate("""()=>{
             for(const [n,a] of [[511,'come'],[516,'join'],[518,'write'],[525,'meeting'],[405,'on the twentieth June']]){
              d.run=null;start([bank[n-1]]);answer(a)
              if(!r.right)throw Error('grade '+n)
             }
            }""")
        else:
            f.evaluate("""()=>{
             closePanel();embark(6);closePanel();hub.policy.hint6=2
             hub.policy.islandLevel46=1
             mapQuiz43(6,0,11)
             const root=$('panel').querySelector('.spell b')
             if(root.querySelector('.redClue'))throw Error('too early')
             firstMiss(root)
             if(root.querySelector('.redClue'))throw Error('too early after one')
             firstMiss(root)
             if(!root.querySelector('.redClue')||$('panel').querySelector('.guide46'))throw Error('timing')
            }""")
        page.locator('#back').click()
    assert not errors,errors
    b.close()
