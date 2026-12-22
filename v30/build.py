"""Bundle the two tested V25 clients with the local V30 family dashboard."""
from pathlib import Path
import json, re, zipfile

base=Path(__file__).resolve().parent
root=base.parent
camp=root/'英语训练营'
for cand in (root.parent/'英语训练营',root/'EnglishAcademy',root.parent/'EnglishAcademy'):
    if not camp.exists() and cand.exists(): camp=cand
read=lambda p:p.read_text(encoding='utf-8')
def js(x):
    return json.dumps(x,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')
def edit(s,old,new):
    assert old in s,old
    return s.replace(old,new,1)
def cut(s,start,end,new):
    a=s.index(start)
    return s[:a]+new+s[s.index(end,a):]

study=read(camp/'开始训练.html')
game=read(camp/'冒险联动版.html')
bank=json.JSONDecoder().raw_decode(study.split('const bank=',1)[1])[0]
catalog_path=root/'academy/catalog.json'
for cand in (root.parent/'academy/catalog.json',root/'EnglishAcademy/academy/catalog.json',root.parent/'EnglishAcademy/academy/catalog.json'):
    if not catalog_path.exists() and cand.exists(): catalog_path=cand
catalog=json.loads(read(catalog_path))
study=cut(study,'const bank=',',words=','const bank=hub.bank')
study=edit(study,"JSON.parse(localStorage.academy1||'null')","hub.study")
study=edit(study,"localStorage.academy1=JSON.stringify(d)","hub.saveStudy(d)")
study=edit(study,"location.reload();throw Error('storage')","throw Error('storage')")
study=edit(study,"const dailyLimit=1500","const dailyLimit=hub.rules.daily")
study=edit(study,'first?25:r.n===2?10:15','first?hub.rules.score:r.n===2?Math.round(hub.rules.score*.4):Math.round(hub.rules.score*.6)')
study=edit(study,'独立首答每题 25 分，答对 4 题可换 1 次天罚。','独立首答每题 ${hub.rules.score} 分。')
study=edit(study,'独立答对 25 分，查词、提示或错一次后答对 15 分，错两次后答对 10 分','独立答对 ${hub.rules.score} 分，查词、提示或错一次后答对 ${Math.round(hub.rules.score*.6)} 分，错两次后答对 ${Math.round(hub.rules.score*.4)} 分')
study=study.replace('每日上限 1500 分','每日上限 ${dailyLimit} 分').replace('100 分起','${catalog[40][2]} 分起').replace('每日礼包 · 150 分','每日礼包 · ${catalog[42][2]} 分')
study=study.replace("d.points>=100?'可去商城查看天罚券':'距天罚券还差 '+(100-d.points)","d.points>=catalog[40][2]?'可去商城查看天罚券':'距天罚券还差 '+(catalog[40][2]-d.points)")
study=edit(study,"let x=question(),l=d.log[x.id]??={}","let x=question(),l=d.log[x.id]??={}\n if(!r.n){r.initial=v;r.reviewing=!!l.wrong}")
study=edit(study,'r.pts+=r.gain;quiz()',"""r.pts+=r.gain;hub.completed(d,{id:x.id,first,ok:r.right,help:!!r.help,reviewing:!!r.reviewing,wrong:r.n,value:(r.initial||v).slice(0,180)});quiz()""")
study=edit(study,'<button onclick="r.hint=true;r.help=true;quiz()">提示</button>',"""${hub.policy.hints?'<button onclick="r.hint=true;r.help=true;quiz()">提示</button>':''}""")
study=edit(study,'function lookup(w){',"function lookup(w){if(!hub.policy.hints&&d.run&&!d.run.done&&$('#question'))return alert('答完后可以查词')")
study=edit(study,'${r.n||r.hint?', '${hub.policy.hints&&(r.n||r.hint)?')
study=edit(study,'function home(){',"""function home(){
 if(!hub.terms.includes(d.g))d.g=hub.terms[0]""")
study=edit(study,"['五上','五下','六上','六下'].map(g=>", "hub.terms.map(g=>")
study=edit(study,"let a=bank.filter(x=>log(x).wrong)","let a=bank.filter(x=>hub.terms.includes(x.g)&&log(x).wrong)")
study=study.replace('start(bank.filter(x=>log(x).wrong))','start(bank.filter(x=>hub.terms.includes(x.g)&&log(x).wrong))')
study=cut(study,'function backupReminder()', 'function checkStudy(', """function backupReminder(){return ''}
function archiveMenu(){alert('备份与恢复请由家长在家庭中心操作。')}
""")
study=cut(study,'function checkStudy(', 'const $=s=>','')
study=study.replace('<button onclick="archiveMenu()">学习档案</button>','')
study=cut(study,'<a class="coin" target="_blank" href="冒险联动版.html">',"""<button onclick="shop('奖励码')">""",'')
study=study.replace('进入游戏 → 更多 → 学习奖励。补给和外观在「学习收藏」使用。','购买后自动发到当前角色。补给和外观在冒险的「学习收藏」使用。')
study=study.replace('成就额外送码。周一重置周限额。生成后不可退分；领取状态仅记录在游戏角色中，请勿跨角色重用。','成就额外送奖励。周一重置周限额。')
study=edit(study,'const history=d.codes.slice().reverse().map(c=>`','const history=d.codes.slice().reverse().map(c=>c.direct?`<p>${catalog[c.i][1]} · 已到账 · ${new Date(c.time).toLocaleDateString()}</p>`:`')
study=study.replace('我的奖励码','兑换记录').replace('已出码','已领取')
study=cut(study,' const code=mix(tickets[i]', 'async function copyCode',""" if(!hub.canSpend(price))return alert('今日商城消费额度不足')
 if(!confirm(`${icon} ${name} · 使用 ${price} 积分兑换到本人的冒险角色？`))return
 if(hub.buy(d,i,badge,price)){if(d.wish===i)d.wish=null;shop('奖励码')}
}
""")
study=edit(study,'home()\n</script>',"""hub.prices.forEach((n,i)=>catalog[i][2]=n)
if(d.run&&d.run.ids.some(id=>!byId(id)||!hub.terms.includes(byId(id).g)))d.run=null
if(hub.assignment){
 const a=hub.assignment;d.g=a.term
 if(d.run&&d.run.assignment===a.id)quiz()
 else{
  const pool=mix(current().filter(x=>!a.topic||x.t===a.topic)).filter(x=>!a.solved.includes(x.id))
  if(pool.length){d.run={assignment:a.id,ids:pool.slice(0,Math.min(20,a.count)).map(x=>x.id),i:0,n:0,first:0,pts:0};quiz()}else home()
 }
}else home()
</script>""")
study=edit(study,'d.run={ids:r.ids,i:r.i+1','d.run={assignment:r.assignment,ids:r.ids,i:r.i+1')
study=edit(study,'<script>','<script>const hub=parent.v30;')
assert not re.search(r'(?<![A-Za-z])hub\s*=',study.split('parent.v30;',1)[1])

game=cut(game,'const campBank=', 'const novaCodes=', 'const campBank=hub.bank\n')
game=edit(game,'if(x.o)return {prompt:x.q','if(x.o?.length)return {prompt:x.q')
game=edit(game,'<script>',"""<script>
const hub=parent.v30
const vaultStorage={
 getItem(k){if(k==='grove.family.v1')return JSON.stringify({locks:hub.locks});return this[k]??null},
 setItem(k,v){this[k]=v},
 get groveV5(){return JSON.stringify(hub.game)},
 set groveV5(v){hub.saveGame(JSON.parse(v))}
}
""").replace('localStorage','vaultStorage')
game=edit(game,"const slotNumber=Number(new URLSearchParams(location.search).get('slot'))",'const slotNumber=1')
for name in ['profiles','backupMenu','portableMenu','parentGate','previewSave','balanceMenu']:
    if 'function '+name+'(' in game:
        game=re.sub(r'(function '+name+r'\([^\n]*?\)\{)',r"\1return alert('请在家庭中心由家长或开发者管理。');",game,count=1)
game=cut(game,"if(location.protocol.startsWith('http'))","function wornArt()", "")
game=edit(game,"$('nickname').value.trim()","$('nickname').value.replace(/[<>&]/g,'').trim()")
game=edit(game,'const raw=(magic?p.magic:p.attack)*mult*scale','const raw=(magic?p.magic:p.attack)*mult*scale*hub.rules.skill/100')
game=edit(game," it.value+=Math.floor(setId/3)", """ if(record.school){
  it.name='📚 '+record.school+' · '+it.name
  it.required=1
 }
 it.value+=Math.floor(setId/3)""")
game=edit(game,'const max=i===2?34+area*10:28+area*9+i*4','const max=Math.max(1,Math.round((i===2?34+area*10:28+area*9+i*4)*hub.rules.hp/100))')
game=edit(game,'max=(14+i+type.armor*2)*(elite?3:1)','max=Math.round((14+i+type.armor*2)*(elite?3:1)*hub.rules.hp/100)')
game=edit(game,'const segment=enemySegment(type.lv)','const segment=Math.max(25,Math.round(enemySegment(type.lv)*hub.rules.hp/100))')
game=edit(game,'function hit(i){','function hit(i){if(hub.sandbox)return "测试 · 无敌"')
game=edit(game,'base*adaptiveHurt()', 'base*adaptiveHurt()*hub.rules.hurt/100')
game=edit(game,'p.speed+=p.agility*2','p.attack=Math.round(p.attack*hub.rules.power/100);p.magic=Math.round(p.magic*hub.rules.power/100)\n p.speed+=p.agility*2')
game=edit(game,'cooldown:Math.round(cooldown*10)/10','cooldown:hub.sandbox?0:Math.round(cooldown*hub.rules.cooldown/10)/10')
game=edit(game,'return {radius:240+', 'return {radius:hub.rules.radius+')
game=edit(game,'function gain(amount){','function gain(amount){amount=Math.round(amount*hub.rules.xp/100)')
game=edit(game,'function scatterHuntLoot(m,gold,guaranteed=false){','function scatterHuntLoot(m,gold,guaranteed=false){gold=Math.round(gold*hub.rules.gold/100)')
game=edit(game,'(i===2?25:10):0','Math.round((i===2?25:10)*hub.rules.gold/100):0')
game=edit(game,'if(guaranteed||Math.random()<chance)','if(guaranteed||Math.random()<chance*hub.rules.loot/100)')
game=edit(game,'Math.random()*100<items?', 'Math.random()*100<items*hub.rules.loot/100?')
game=edit(game,'const useTicket=!saved.starReady','const useTicket=!saved.starReady&&!hub.sandbox\n if(!hub.novaAllowed())return false')
game=edit(game,'if(!saved.starReady&&!ticketCount())','if(!hub.novaAllowed())return skyHint("今天的大招次数已用完")\n if(!hub.sandbox&&!saved.starReady&&!ticketCount())')
game=edit(game,'if(useTicket)saved.novaTickets','hub.novaUsed()\n if(useTicket)saved.novaTickets')
game=edit(game,"if(saved.academyUsed?.includes(key))","if(hub.sandbox)return alert('测试模式不兑换')\n if(saved.academyUsed?.includes(key))")
game=edit(game,'function animate(ms){','function animate(ms){if(!hub.live())return')
game=edit(game,'resetScouts();if(saved.area',"""window.v30save=()=>save()
window.v30combat=()=>!!(voyage?.battle?.starfall?.strike||$('panel').querySelector('.spell')&&!$('shade').hidden||$('shade').hidden&&(voyage?.battle?.delay>0||swing>0||chainTime>0))
function schoolGear(){
 if(!saved.look)return
 saved.schoolClaims??=[]
 for(const [level,set,parts,grade,title] of [[5,0,[0],2,'晨读'],[10,1,[2],3,'词锋'],[50,5,[1],4,'学者'],[100,6,[0,1,2,3,4,5],5,'创世学者']]){
  if(hub.level<level||saved.schoolClaims.includes(level))continue
  for(const part of parts){
   const id=makeRelic(set,part,grade)
   saved.gearRecords[id-gearStart].school=title
   refreshGear(id-gearStart);put(id)
  }
  saved.schoolClaims.push(level)
 }
 for(const p of saved.schoolGifts||[])put(makeRelic(p.set,p.part,p.grade))
 saved.schoolGifts=[]
}
schoolGear()
if(hub.sandbox)window.v30tools=()=>modal('开发者测试 · 临时副本','<p>选择守卫或查看装备。此处的所有进度都会在离开后清除。</p>',[
 ...skyTypes.map((t,j)=>[t.name,()=>{const i=Array.from({length:12},(_,n)=>skyTypeIndex(n)).indexOf(j);embark(6,guardianX(i,6)-80)}]),
 ['试穿创世装备',()=>{for(let part=0;part<6;part++)put(makeRelic(6,part,6));backpack()}],
 ['切换职业',dress],['技能库',()=>training()],['关闭',closePanel]])
save()
resetScouts();if(saved.area""")
game=edit(game,"saved.look=look;save();guide()", "saved.look=look;schoolGear();save();guide()")
game=edit(game,'function courier(t){',"""function courier(t){
 if(hub.level>=5){
  const rank=hub.level
  text(hub.title,px,386-py,15,'#5c3187')
  if(rank>=10)egg(px,480-py,51,73,'#ffe06b22',rank>=50?'#e09aff':'#ffd540',3)
  if(rank>=20)text('🦄',px+facing*65,488-py+5*Math.sin(t*4),30,milk)
  if(rank>=30)for(const d of [-1,1])text('🪽',px+d*40,462-py,35,milk)
 }
""")
game=edit(game,'function drawSkyAttack(a){',"""function drawSkyAttack(a){
 if(hub.level>=5)text(hub.title,a.x,385-a.y,15,'#5c3187')
 if(hub.level>=20)text('🦄',a.x+60,490-a.y,30,milk)
""")
game=edit(game,'p.speed+=p.agility*2','p.hp+=hub.level>=100?5:hub.level>=50?3:0\n p.speed+=p.agility*2')
game=edit(game,'function chargeNova(key,enemy=null){','function chargeNova(key,enemy=null){hub.adventureAnswer()')
game=game.replace('学习奖励\',academyRedeem','旧版奖励码\',academyRedeem')
game=game.replace("['关卡管理',()=>parentGate()]","['查看学习任务',()=>hub.home()]")
game=game.replace('存档迁移\',portableMenu','返回家庭中心\',()=>hub.home()')
game=game.replace("['切换角色',profiles],","").replace('家长报告','个人报告').replace('V25 · 学习奖励','V30 · 家庭版')

html=read(base/'index.html')
data={'bank':bank,'catalog':catalog,'study':study,'game':game}
html=html.replace('/*DATA*/', 'const clients='+js(data)).replace('/*APP*/',read(base/'app.js'))
out=root/'Adventure-V30.html'
out.write_text(html,encoding='utf8')
with zipfile.ZipFile(root/'EnglishAdventure-V30-Family.zip','w',zipfile.ZIP_DEFLATED) as z:
    z.write(out,out.name)
    for sound in ['find','build','cross','left','thanks','bridge','blue','yellow']:
        z.write(root/f'phone/{sound}.wav',sound+'.wav')
    for name in ['五上.pdf','五下.pdf','六上3.pdf','六上7.pdf','职业与换装图鉴.html']:
        z.write(camp/name,name)
    z.write(base/'README.md','使用说明.md')
    for name in ['LICENSE','assets/Kenney-License.txt']:
        path=root/name
        if not path.exists(): path=root/'EnglishAdventure-OpenSource'/name
        z.write(path,Path(name).name)
with zipfile.ZipFile(root/'EnglishAdventure-V30-Family.zip') as src,zipfile.ZipFile(root/'EnglishAdventure-V30-Mobile.zip','w',zipfile.ZIP_DEFLATED) as z:
    mobile=html.replace('<title>', '<link rel="manifest" href="./app.webmanifest"><title>',1)
    mobile=edit(mobile,'})()\n</script></html>',"""})()
if(location.protocol!=='file:'&&isSecureContext&&'serviceWorker' in navigator)
 navigator.serviceWorker.register('./sw.js').catch(()=>console.warn('离线缓存未启用'))
</script></html>""")
    z.writestr('index.html',mobile.encode('utf8'))
    z.writestr('app.webmanifest',js({'name':'英语创世大陆 V30','short_name':'英语冒险','start_url':'./index.html','display':'standalone','background_color':'#f2f6f1','theme_color':'#123f39','icons':[{'src':'icon.png','sizes':'any','type':'image/png'}]}))
    z.write(root/'phone/icon.png','icon.png')
    for name in src.namelist():
        if name!=out.name:z.writestr(name,src.read(name))
    import hashlib
    version=hashlib.sha256(mobile.encode()).hexdigest()[:12]
    assets=[name for name in z.namelist() if name.endswith(('.html','.png','.webmanifest','.wav','.pdf'))]
    z.writestr('sw.js',f"const cache='family30-{version}',assets={js(assets)}\n"+read(base/'sw.js'))
with zipfile.ZipFile(root/'EnglishAdventure-V30-Source.zip','w',zipfile.ZIP_DEFLATED) as z:
    files=[base/name for name in ['build.py','app.js','index.html','test.py','test_mobile.py','sw.js','README.md']]
    files.extend(camp/name for name in ['开始训练.html','冒险联动版.html','职业与换装图鉴.html','五上.pdf','五下.pdf','六上3.pdf','六上7.pdf'])
    files.extend(root/'phone'/f'{name}.wav' for name in ['find','build','cross','left','thanks','bridge','blue','yellow'])
    files.extend([root/'phone/icon.png',catalog_path])
    license_file=root/'LICENSE'
    if not license_file.exists(): license_file=root/'EnglishAdventure-OpenSource/LICENSE'
    kenney=root/'assets/Kenney-License.txt'
    if not kenney.exists(): kenney=root/'EnglishAdventure-OpenSource/assets/Kenney-License.txt'
    files.extend([license_file,kenney])
    for path in files:
        try: arc=path.relative_to(root).as_posix()
        except ValueError: arc=Path(path).name
        if path==catalog_path: arc='academy/catalog.json'
        z.write(path,arc)
print(out.name,len(bank),out.stat().st_size)
