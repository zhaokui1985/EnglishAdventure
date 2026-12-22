// V36: keep original guardian indices and equipment sets stable.
skyTypes.push(
 {name:'冰霜雪人',lv:2,mode:'hop',speed:62,armor:2},
 {name:'雪岭灵狐',lv:4,mode:'dash',speed:118,armor:0},
 {name:'冰晶蝙蝠',lv:6,mode:'fly',speed:132,armor:1},
 {name:'高原风鹰',lv:9,mode:'fly',speed:150,armor:1},
 {name:'云海幼鲸',lv:11,mode:'stone',speed:52,armor:4},
 {name:'星尘蛾',lv:13,mode:'bolt',speed:96,armor:1},
 {name:'影蝠',lv:14,mode:'dash',speed:140,armor:2},
 {name:'熔岩蜗牛',lv:16,mode:'hop',speed:58,armor:6},
 {name:'拼写书灵',lv:7,mode:'hop',speed:90,armor:1},
 {name:'听音风铃',lv:8,mode:'fly',speed:112,armor:1}
)
const rareMonsters=[
 ['冰湖锦鲤','#ffb26b','spark'],['雪松灵鹿','#bfffd6','horns'],['冰川雪鸮','#f4f8ff',''],
 ['冰晶灵狐','#cfeaff','spark'],['雪地幼鲸','#dcecff',''],['瀑布冰鲤','#9fe0ff','spark'],
 ['极光雪狐','#aef5d9',''],['峡谷冰蝠','#c9f0ff','spark'],['驯鹿灵鹿','#ffd9a6','horns'],
 ['遗迹雪鸮','#e8e4ff','spark'],['雪巅冰凤','#dff3ff','icicle'],['城堡雪人王','#e8f6ff','crown'],
 ['云港飞鹰','#ffe9b0','spark'],['彩虹星蛾','#ffc9ec','spark'],['树冠影蝠','#3a2b55',''],
 ['风车云鲸','#cfe4ff','spark'],['神殿金凤','#ffd45a','flame'],['雷谷雷鹰','#2f3f6e','spark'],
 ['工厂齿轮蜗牛','#7a8b9a','spark'],['星林萤鹿','#d6ffe0','horns'],['火山熔岩蜗牛','#7a2f1a','flame'],
 ['古城书灵','#ffe9c9','spark'],['时隙幻蛾','#cdd8ff','spark'],['龙城火凤','#ffb4a8','horns']
]
const rareMasks=[8,9,10,1,4,8,1,2,9,10,11,0,3,5,6,4,11,3,7,9,7,12,5,11]
rareMonsters.forEach(([name,tint],i)=>skyTypes.push({
 name,tint,mask:rareMasks[i],lv:4+Math.floor(i/2),mode:i%2?'fly':'hop',speed:88+i%7*8,armor:2
}))
skyTypes.forEach((t,id)=>{
 if(id<7)t.idx=id
 if(id>=7&&id<17)t.mask=[0,1,2,3,4,5,6,7,12,13][id-7]
 if(id>=7){t.bookId=id;t.idx=(id-7)%5}
})
const patrolPools={5:[0,1,2,7,8,9,15,16],6:[0,1,2,3,4,10,11,12,13,14,15,16]}
const patrolType=(i,k)=>skyTypes[patrolPools[voyage?.g||6][(i+k)%patrolPools[voyage?.g||6].length]]
const affixMeta={shield:['🛡','护盾'],haste:['⚡','疾速'],vamp:['🩸','吸血'],split:['👥','分裂'],stone:['🗿','石化'],thorn:['🌵','荆棘']}
function rollAffixes(m){
 const pool=Object.keys(affixMeta),picks=[]
 const n=Math.random()<.45?2:1
 for(let j=0;j<n;j++)picks.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0])
 m.affixes=picks
 if(picks.includes('shield'))m.shield=2
 if(picks.includes('haste'))m.type={...m.type,speed:Math.round(m.type.speed*1.6)}
}
function spawnScout(i,k,elite=false){
 const g=voyage?.g||6
 const [offset,layer]=scoutPlace(i,k)
 const type=patrolType(i,k),max=(14+i+type.armor*2)*(elite?3:1)
 const m={i,k,base:layer,x:dock(i,g)+offset,home:dock(i,g)+offset,y:layer,type,elite,rare:false,lessonDone:false,affixes:[],shield:0,splitSpawned:false,hunt:true,max,hp:max,dir:k%2?-1:1,dead:0,wind:0,rest:1.4,flash:0}
 if(elite)rollAffixes(m)
 return m
}
function rareSpawn(i){
 const g=voyage?.g||6
 const type=skyTypes[17+(g-5)*12+i]
 const [offset,layer]=scoutPlace(i,24)
 const max=(14+i+type.armor*2)*4
 const m={i,k:24,base:layer,x:dock(i,g)+offset,home:dock(i,g)+offset,y:layer,type,elite:true,rare:true,hunt:true,max,hp:max,dir:-1,dead:0,wind:0,rest:1.4,flash:0}
 rollAffixes(m)
 return m
}
function startHunt(a){
 const b=a.battle,log=huntLog()
 b.streak=log.chain;b.effects=[]
 b.pack=patrolSlots.map((_,k)=>spawnScout(a.i,k))
 if(Math.random()<.18)b.pack[24]=rareSpawn(a.i)
 b.hint='右侧猎场 · J 群攻 · ↑↓ 攀爬'
}
const defeatScoutOriginal=defeatScout
defeatScout=function(m,bonus=false){
 if(m.dead)return
 if(m.noCount){m.dead=Infinity;huntPoof(m);return}
 if(voyage?.g===5&&!m.noCount)recordMonster(m)
 defeatScoutOriginal(m,bonus)
 if(m.affixes?.includes('split')&&!m.splitSpawned){
  m.splitSpawned=true
  const b=voyage.battle
  for(let j=0;j<2;j++){
   b.pack.push({...m,k:m.k+j+25,expires:b.time+8,hp:Math.max(2,Math.round(m.max/5)),max:Math.max(2,Math.round(m.max/5)),elite:false,rare:false,lessonDone:false,affixes:[],shield:0,noCount:true,splitSpawned:true,dead:0,x:m.x+44*(j?1:-1),home:m.home,dir:j?-1:1,wind:0,rest:.4})
  }
 }
}
const hitPackOriginal=hitPack
hitPack=function(a,targets,force,stats=gearProfile(),poison=false){
 const blocked=targets.filter(f=>f.affixes?.includes('shield')&&f.shield>0)
 const rest=blocked.length?targets.filter(f=>!(f.affixes?.includes('shield')&&f.shield>0)):targets
 const before=new Map(rest.map(f=>[f,f.hp]))
 for(const f of blocked){f.shield--;f.flash=.2;huntNumber(f.x,f.y+66,0,true);if(!f.shield)skyHint(`护盾击碎 · ${f.type.name}`)}
 hitPackOriginal(a,rest,force,stats,poison)
 for(const [f,hp] of before)if(f.affixes?.includes('thorn')&&f.hp<hp){
  if(typeof hub!=='undefined'&&hub.sandbox)continue
  life=Math.max(1,life-1);huntNumber(a.x,a.y+86,'荆棘',true)
 }
}
const skyHurtOriginal=skyHurt
skyHurt=function(enemy,wrong=false,answer=''){
 const prior=life
 const result=skyHurtOriginal(enemy,wrong,answer)
 if(result&&life<prior&&enemy?.affixes){
  if(enemy.affixes.includes('vamp')){enemy.hp=Math.min(enemy.max,enemy.hp+Math.round(enemy.max*.12));text('🩸',enemy.x,enemy.y+66,15,'#ff7a7a')}
  if(enemy.affixes.includes('stone')){voyage.slowUntil=Date.now()+2200;skyHint('石化 · 减速 2.2 秒')}
 }
 return result
}

const tickPatrol=tickHunt
tickHunt=function(a,dt){
 const b=a.battle
 if(b.pack.some(m=>m.noCount))b.pack=b.pack.filter(m=>!m.noCount||(!m.dead&&m.expires>b.time))
 tickPatrol(a,dt)
}
const patrolIds=[0,1,2,3,4,7,8,9,10,11,12,13,14,15,16]
const rareIds=rareMonsters.map((_,i)=>17+i)
const bossIds=[0,1,2,3,4,5,6]
const legacyLog=expeditionLog
expeditionLog=function(){
 const book=legacyLog()
 while(book.counts.length<41)book.counts.push(0)
 book.patrol??=Array(17).fill(0)
 book.boss??=bossIds.map(k=>skyTopics.reduce((n,_,i)=>n+(skyTypeIndex(i)===k?islandLog(6).guards[i]?.kills||0:0),0))
 return book
}
recordMonster=function(m){
 const book=expeditionLog(),id=m.type.bookId??m.type.idx??skyTypes.indexOf(m.type)
 if(id<0||m.noCount)return
 book.counts[id]++
 if(m.hunt&&id<17)book.patrol[id]++
 if(!m.hunt&&id<7)book.boss[id]++
 if(m.elite)book.elites++
 if(voyage?.g===6)expeditionDay().kills++
 bestiaryCheck()
}
function bestiaryCheck(){
 const book=expeditionLog(),b=book.rewards??={}
 if(!b.patrol&&patrolIds.every(i=>book.patrol[i])){b.patrol=true;saved.gold+=300}
 if(!b.rare&&rareIds.every(i=>book.counts[i])){b.rare=true;saved.gems+=5}
 if(!b.boss&&bossIds.every(i=>book.boss[i])){b.boss=true;saved.dust+=10}
 if(!b.master&&b.patrol&&b.rare&&b.boss){b.master=true;book.title='图鉴大师'}
}
function monsterBook(){
 bestiaryCheck();save()
 const book=expeditionLog()
 function section(title,ids,counts,offset,key){
  const done=ids.filter(i=>counts[i]).length
  return `<h3>${title} · ${done}/${ids.length} ${book.rewards[key]?'✅ 已领取':''}</h3>`+ids.map(id=>{
   const t=skyTypes[id],g=offset===200?(id<29?5:6):offset===100&&!patrolPools[6].includes(id)?5:6
   const i=offset===200?(id-17)%12:offset===100?0:skyTypeIndexForBook(id)
   const pic=t.mask!=null?creaturePortrait(t):art[t.sprite].src
   return `<button data-monster="${offset+id}" data-grade="${g}" data-site="${i}"><img style="display:block;height:48px;margin:auto;image-rendering:auto" src="${pic}"> <b>${counts[id]?'★':'◇'} ${t.name}</b><br>${g}年级 · ${districts[g][i]} · ${counts[id]} 次<br>${relicSets[t.idx??id].name}套装</button>`
  }).join('')
 }
 const body=section('巡逻怪 +300 金币',patrolIds,book.patrol,100,'patrol')+section('稀有怪 +5 水晶',rareIds,book.counts,200,'rare')+section('天空守卫 +10 星尘',bossIds,book.boss,0,'boss')
 modal('怪物图鉴 · '+(book.rewards.master?'图鉴大师':'点击前往猎场'),`<small>每次进站有 18% 概率出现本站稀有怪，答对破盾必掉装备。集齐三组解锁图鉴大师。旧版混合击败数保留在累计记录中。</small><div class="bestiary">${body}</div>`,[['每日委托',expeditionBoard],['返回航海图',seaChart],['关闭',closePanel]])
 for(const btn of $('panel').querySelectorAll('[data-monster]')){
  const g=+btn.dataset.grade
  btn.onclick=()=>embark(g,dock(+btn.dataset.site,g))
 }
}
function skyTypeIndexForBook(id){return skyTopics.findIndex((_,i)=>skyTypeIndex(i)===id)}
const baseQuiz=guardianQuiz
guardianQuiz=function(m){
 if(!m.elite||m.lessonDone||![12,13,5].includes(m.type.mask))return baseQuiz(m)
 const [word,zh,wrong]=[['bridge','桥','brigde'],['yellow','黄色','yelow'],['cloud','云','cluod'],['forest','森林','forrest']][m.i%4]
 const listen=m.type.mask===13,spell=m.type.mask===12
 const answer=spell||listen?word:zh
 const distractor=spell?wrong:listen?(word==='cloud'?'forest':'cloud'):(zh==='桥'?'云':'桥')
 const choices=[answer,distractor].map(v=>[v,()=>{
  if(v===answer){m.lessonDone=true;return baseQuiz(m)}
   if(firstMiss($('panel').querySelector('p')))return
   modal('再试一次',`<p>${word} · ${zh}</p>`,[['重试',()=>guardianQuiz(m)]])
 }])
 if(m.i%2)choices.reverse()
 if(listen)choices.push(['🔊 播放',()=>speak(word)])
 modal(m.type.name+' · '+(listen?'听力':spell?'拼写':'词义'),`<p>${listen?'播放后选单词，静音提示：'+zh:spell?'选择正确拼写：'+zh:word}</p>`,choices)
 setupAdventureHint($('panel').querySelector('p'),voyage?.g,listen?'l':spell?'s':'',word)
}
