const forms50=['星愿蛋','薄荷幼龙','星翼青龙','烈焰飞龙','神圣龙王']
const steps50=[0,10,25,60,120]
const rewards50=[
 [1,'新手宝箱 · 20 金币、1 水晶和星愿蛋'],
 [5,'稀有 · 云朵冠'],
 [10,'幼龙见面礼 · 2 水晶'],
 [20,'当前职业专属 · 史诗武器'],
 [30,'星夜斗篷 · 外观'],
 [50,'史诗 · 星光战衣'],
 [100,'月牙飞毯 · 坐骑'],
 [100,'传说 · 当前职业武器','master']
]
function seed50(game,study){
 if(game.buddy50)return game.buddy50
 const solved={},master={}
 for(const [id,l] of Object.entries(study.log||{})){
  if(l.master)solved[id]=master[id]=1
 }
 for(const [id,v] of Object.entries(game.results49||{}))if(v===1)solved[id]=1
 return game.buddy50={solved,master,review:{},miss:{},paid:[],count:Object.keys(solved).length,
  mastered:Object.keys(master).length,energy:Object.keys(solved).length}
}
function stage50(b){return steps50.filter(n=>n<=b.energy).length-1}
function learn50(b,id,ok,solo,review){
 if(!id)return ''
 if(!ok){b.miss[id]=1;return '不急，我陪你再试一次。'}
 const prev=stage50(b),before=b.energy
 if(!b.solved[id]){b.solved[id]=1;b.count++;b.energy++}
 if(solo&&!b.master[id]){b.master[id]=1;b.mastered++}
 if((review||b.miss[id])&&!b.review[id]){
  b.review[id]=1;b.energy++
 }
 delete b.miss[id]
 const stage=stage50(b)
 if(stage>prev)return '进化啦！'+forms50[stage]
 return b.energy>before?`答对啦！成长能量 +${b.energy-before}`:'又答对了，记得很牢！'
}
function brief50(b){
 const n=stage50(b),next=steps50[n+1]
 return `${['🥚','🐲','🐉','🔥','👑'][n]} ${forms50[n]} · ${next?`成长 ${b.energy}/${next}`:'已完成进化'} · 已答对 ${b.count} 道不同题`
}
