from pathlib import Path
import json,zipfile,hashlib
base=Path(__file__).parent
with zipfile.ZipFile(base.parent/'EnglishAdventure-V51-Mobile.zip') as z:
    assert z.read('index.html')==(base.parent/'Adventure-V51.html').read_bytes()
    m=json.loads(z.read('offline.json'))
    assert m['version']=='V51' and z.testzip() is None
    assert all(hashlib.sha256(z.read(x['name'])).hexdigest()==x['hash'] for x in m['files'])
setup=(base/'test45.py').read_text('utf8').split("    f=launch('📚")[0].replace('Adventure-V45','Adventure-V51')
exec(setup+"""
    f=launch('⚔ 进入冒险','typeof v30save==="function"')
    def tap(label):f.get_by_text(label,exact=True).first.click()
    planned=f.evaluate('''()=>{
     closePanel();saved.job=0;saved.look=[0,0,0,0];saved.xp=totals48[15]
     saved.bag.fill(null);saved.worn.fill(null)
     saved.worn[2]=makeGear(2,0)
     const epic=makeGear(2,3),rare=makeGear(0,2)
     for(const id of [epic,rare,makeGear(0,0),makeGear(0,0),makeGear(0,1,1),makeGear(15,2)])put(id)
     if(!gearLocked(epic)||gearLocked(rare)||saved.auto51)throw Error('lock')
     backpack(0)
     const plan=plan51()
     if(!plan.plan.length||plan.worn[2]!==epic)throw Error('weapon')
     return gearScore(gearProfile(plan.worn))
    }''')
    assert f.locator('.compare51 tbody tr').count()==11
    tap('推荐换装')
    f.get_by_text('确认换装 · ',exact=False).first.click()
    assert f.evaluate('gearScore()')==planned
    tap('装备管理')
    tap('一键保护稀有及以上')
    assert f.evaluate('gearLocked(saved.worn[0])')
    tap('查看分解清单')
    tap('分解并获得 6 星尘')
    assert f.evaluate('saved.dust===6&&saved.salvage51[0].ids.length===3')
    tap('撤销上次分解')
    assert f.evaluate('saved.dust===0&&!saved.salvage51.length')
    tap('开启自动分解')
    f.evaluate('''()=>{
     const drop={gear:makeGear(0,0),gold:1}
     bankHuntDrop(drop)
     if(drop.dust51!==2||saved.dust!==2)throw Error('auto')
     for(const id of [makeGear(0,0,1),makeGear(0,2),makeGear(11,0)]){
      if(auto51(id))throw Error('protected')
     }
     for(let i=0;i<7;i++)aura51(1,i)
     backpack()
    }''')
    tap('造型工坊')
    tap('极光羽翼')
    tap('换发型')
    tap('取消')
    assert not f.evaluate('saved.glow51')
    tap('造型工坊')
    tap('彩虹星环')
    tap('保存造型')
    assert f.evaluate('saved.glow51===5&&gearScore()')==planned
    page.locator('#back').click()
    f=launch('⚔ 进入冒险','typeof v30save==="function"')
    assert f.evaluate('saved.glow51===5&&saved.auto51&&saved.salvage51.length===1&&gearScore()')==planned
    assert not errors,errors
    print('V51 PASS',planned)
    b.close()
""")
