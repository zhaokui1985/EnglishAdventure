from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
import json,hashlib,re
from catalog import expand
here=Path(__file__).resolve().parent
root=here.parent
def read(name):return (here/name).read_text(encoding='utf8')
def edit(s,a,b):
    assert s.count(a)==1,(a,s.count(a))
    return s.replace(a,b)

def upgrade(page):
    start=page.index('const clients=')+len('const clients=')
    data,n=json.JSONDecoder().raw_decode(page[start:])
    expand(data['catalog'])
    head=page[:start].replace('V37','V39')
    tail=page[start+n:].replace('\r\n','\n').replace('V37','V39').replace('V36 / V39','V36 / V37 / V39')
    tail=edit(tail,'const user=id=>',"""if(db)db.prices=clients.catalog.map((x,i)=>db.prices[i]??x[2])
const user=id=>""")
    tail=edit(tail,'  bank:copy(bankRows)',"""  extras:copy(clients.catalog.slice(43)),
  mastered:Math.max(s.study.best39||0,Object.values(s.study.log).filter(v=>v.master).length),
  bank:copy(bankRows)""")
    tail=edit(tail,' g.collection??={}',""" if(i>=43){
  const room=g.studio??={owned:[],wear:{},tiles:{}}
  if(room.owned.includes(i))return false
  room.owned.push(i)
  if(kind!=='decor')room.wear[kind]=i
  else for(let k=0;k<30;k++)if(room.tiles[k]==null){room.tiles[k]=i;break}
  return true
 }
 g.collection??={}""")
    tail=edit(tail,'  buy(data,i,badge,price){',"""  buy(data,i,badge,price){
    if(i>=43)requireOk(badge==null&&Number.isInteger(i))""")
    tail=edit(tail,' if(x.schoolGifts)',""" if(x.studio){
  const {owned,wear,tiles}=x.studio
  requireOk(Array.isArray(owned)&&owned.every(i=>nonneg(i)&&i>=43&&clients.catalog[i])&&wear&&tiles,'收藏数据错误')
  for(const [k,i] of Object.entries(wear))requireOk(owned.includes(i)&&clients.catalog[i][4]===k&&k!=='decor')
  for(const [k,i] of Object.entries(tiles))requireOk(nonneg(+k)&&+k<30&&owned.includes(i)&&clients.catalog[i][4]==='decor')
 }
 if(x.schoolGifts)""")
    s=data['study'].replace('\r\n','\n')
    s=edit(s,'function shop(category=tab){','function classicShop(category=tab){')
    s=edit(s,'hub.completed(d,','d.best39=Math.max(hub.mastered,d.best39||0,Object.values(d.log).filter(v=>v.master).length);hub.completed(d,')
    s=edit(s,"const tags=['推荐','全部',...new Set(catalog.map(x=>x[3])),'心愿','成就','奖励码']","const tags=['推荐','心愿','已收藏','成就','奖励码']")
    s=edit(s,'hub.prices.forEach',read('paint.js')+'\n'+read('shop.js')+'\nhub.prices.forEach')
    s=edit(s,'${rewardProgress()}`)}','${wish()}${rewardProgress()}`)}')
    s=edit(s,'<section id="question">','<section id="question">${goalLine39()}')
    s=edit(s,'if(d.wish===i)d.wish=null;shop(\'奖励码\')','afterBuy39(i)')
    s=edit(s,"'还差 '+(price-d.points)+' 分'","'还差 '+(price-d.points)+' 分 · 约 '+Math.ceil((price-d.points)/hub.rules.score)+' 道独立答对题'")
    data['study']=s
    g=data['game'].replace('\r\n','\n').replace('V36 · 家庭版','V39 · 家庭版')
    g=edit(g,'resetScouts();if(saved.area',read('paint.js')+'\n'+read('studio.js')+'\nresetScouts();if(saved.area')
    g=edit(g,'function courier(t){','function courier(t){\n const lift39=drawStudio39(t)')
    g=edit(g,'function friend(t){','function friend(t){if(saved.studio?.wear.pal)return;')
    g=edit(g,'if(pet)text(pet[0],px','if(pet&&!saved.studio?.wear.pal)text(pet[0],px')
    g=edit(g,'const cloth=dyeColor(1)||',"""const suit39=!preview&&item39(saved.studio?.wear.crown)
 const cloth=(suit39&&fabric39(suit39))||dyeColor(1)||""")
    g=edit(g,'const armor=equipped?kitTint(1,','const armor=suit39?fabric39(suit39,70):equipped?kitTint(1,')
    g=edit(g,'   if(p<1&&saved.job<2)heroEffects(a,p)',"""   if(p<1&&saved.job<2)heroEffects(a,p)
   const top39=item39(saved.studio?.wear.crown)
   if(top39)layer39(c,top39,t)""")
    g=edit(g,'at(px,545-py,1,()=>{','at(px,545-py-lift39,1,()=>{')
    g=edit(g,'shiftPlayer(dir*dt*','shiftPlayer(dir*dt*pace39()*')
    g=edit(g,'a.x+dir*dt*(345','a.x+dir*dt*pace39()*(345')
    g=edit(g,'const log=huntLog(),pet=petStage()>=2','const log=huntLog(),pal=!!saved.studio?.wear.pal,pet=pal||petStage()>=2')
    g=edit(g,'280+saved.growth.bond*15','280+(saved.growth?.bond||0)*15+(pal?stage41()*25:0)')
    g=g.replace("['学习收藏',academyCloset]","['星光衣橱',()=>studio39()],['学习收藏',academyCloset]")
    g=edit(g,"[['角色成长',growthMenu],['宠物培养',petMenu]","[['布置庭院',()=>garden39()],['角色成长',growthMenu],['宠物培养',petMenu]")
    g=edit(g,"const actions=[['试衣间 · V4'","const actions=[['星光衣橱与庭院',()=>studio39()],['试衣间 · V4'")
    data['game']=g
    return (head+json.dumps(data,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')+tail).encode()

for kind in ['Mobile','Family']:
    with ZipFile(root/f'EnglishAdventure-V37-{kind}.zip') as src, ZipFile(root/f'EnglishAdventure-V39-{kind}.zip','w',ZIP_DEFLATED) as dst:
        main='index.html' if kind=='Mobile' else 'Adventure-V37.html'
        page=upgrade(src.read(main).decode())
        if kind=='Family':(root/'Adventure-V39.html').write_bytes(page)
        for key in src.namelist():
            raw=src.read(key)
            if key==main:raw=page
            if key=='app.webmanifest':raw=raw.replace(b'V37',b'V39')
            if key=='sw.js':raw=re.sub(b'family30-[a-f0-9]+',b'family30-'+hashlib.sha256(page).hexdigest()[:12].encode(),raw,count=1)
            dst.writestr(key.replace('V37','V39'),raw)
