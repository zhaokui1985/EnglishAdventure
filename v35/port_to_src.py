"""One-way port of the V35 exploration world into the open-source dev page.
Mirrors the string patches that v35/build.py applies to the bundled game, but
edits the src/*.js files directly so index.html plays V35 without a build."""
from pathlib import Path

def edit(s,old,new):
    assert old in s,old
    return s.replace(old,new,1)
def cut(s,start,end,new):
    a=s.index(start)
    return s[:a]+new+s[s.index(end,a):]

here=Path(__file__).resolve().parent
root=here.parent/'EnglishAdventure-OpenSource'
src=root/'src'
v35=here/'world.js'

world=v35.read_text(encoding='utf8').replace('hub.adventureAnswer()','window.v30?.adventureAnswer?.()')
v35.write_text(world,encoding='utf8')
(src/'world.js').write_text(world,encoding='utf8')

p=src/'expedition.js';s=p.read_text(encoding='utf8')
s=edit(s,'function fieldDecks(i){','function originalDecks(i){')
s=edit(s,'function skyInteraction(a,activate){','function skyInteraction(a,activate){if(!a.vault){const hit=worldAction(a,activate);if(hit)return hit}')
p.write_text(s,encoding='utf8')

p=src/'sky-hunt.js';s=p.read_text(encoding='utf8')
s=cut(s,'function skyClimbs(i){','function climbSky(a,dt)','')
s=cut(s,'function drawHuntDecks(i,t){','const patrolBase=','')
s=edit(s,'const [offset,layer]=patrolSlots[k]',"const [offset,layer]=scoutPlace(i,k)")
s=s.replace('每站右侧有 8 只小怪','每站有多层巡逻怪与高空精英')
p.write_text(s,encoding='utf8')

p=src/'islands.js';s=p.read_text(encoding='utf8')
s=edit(s,'function trailStep(a,dt){','function trailStep(a,dt){if(a.g>=5&&!a.vault)return worldStep(a,dt)')
s=edit(s,'  box(0,465,w,295',"""  const rise=g>=5&&!a.vault?a.rise||0:0
 c.save();c.translate(0,rise)
  box(0,465,w,295""")
s=edit(s,'  if(g>=5)drawHuntDecks(i,t)\n','')
s=edit(s,'  if(g>=5)drawFieldDecor(a,cam,w,t)','  if(g>=5){}')
s=edit(s,'if(g>=5){drawFieldGates(a,t);','if(g>=5){if(!a.vault)drawWorld(a,cam,w,t);drawFieldGates(a,t);')
s=edit(s,'drawPlayerHits(a.x-cam,545-a.y','c.restore();drawPlayerHits(a.x-cam,545+rise-a.y')
if 'y=545-a.y\n   if(Math.abs(e.clientX' in s:
    s=edit(s,'y=545-a.y\n   if(Math.abs(e.clientX','y=545-a.y+(a.vault?0:a.rise||0)\n   if(Math.abs(e.clientX')
else:
    s=edit(s,'y=545-a.y\n  if(Math.abs(e.clientX','y=545-a.y+(a.vault?0:a.rise||0)\n  if(Math.abs(e.clientX')
s=edit(s,"const entries=[['角色 C'","const entries=[...(voyage.g>=5&&!voyage.vault?[['探索手册',worldBook]]:[]),['角色 C'")
p.write_text(s,encoding='utf8')

p=src/'sky-combat.js';s=p.read_text(encoding='utf8')
s=edit(s,'const dy=y=>111-y*.29','const dy=y=>99-y*.137')
s=edit(s,'r.fillRect(10,113,380,6)','r.fillRect(10,100,380,4)')
s=edit(s,'(l.hi-l.lo)*.29','(l.hi-l.lo)*.137')
s=edit(s,'${districts[g][a.i]} · ★ ${log.stars.length}/11','${districts[g][a.i]} · ${worldPercent(a)}%')
p.write_text(s,encoding='utf8')

p=root/'index.html';s=p.read_text(encoding='utf8')
s=s.replace('<title>英语创世大陆 V25 · 学习奖励</title>','<title>英语创世大陆 V35 · 探索世界</title>')
s=s.replace('<script src="src/expedition.js"></script>','<script src="src/expedition.js"></script>\n<script src="src/world.js"></script>')
p.write_text(s,encoding='utf8')

p=root/'tests/check.js';s=p.read_text(encoding='utf8')
old="""  keys.ArrowUp=false;keys.ArrowDown=true
  for(let j=0;j<36;j++)trailStep(voyage,.02)
  check(voyage.y===135,'descend')"""
new="""  const midRope=skyClimbs(0).find(r=>r.lo>0)
  voyage.x=midRope.x;voyage.y=midRope.hi;keys.ArrowDown=true
  for(let j=0;j<36;j++)trailStep(voyage,.02)
  check(voyage.y===midRope.lo,'descend')"""
assert old in s,'descend block not found'
s=s.replace(old,new,1)
p.write_text(s,encoding='utf8')
print('src ported to V35 world')
