// Index by current adventure level. Level 100 has no next threshold.
const stages48=['新手','见习','初级','中级','高级','精英','大师','宗师','传说','神话']
const costs48=[0],totals48=[0,0]
for(const [low,high] of [[30,75],[80,150],[160,300],[320,500],[550,800],[850,1200],[1300,1800],[2000,3000],[3200,5000],[5500,10000]]){
 const last=low===5500?8:9
 for(let i=0;i<=last;i++){
  const cost=Math.round(low+(high-low)*i/last)
  costs48.push(cost)
  totals48.push(totals48.at(-1)+cost)
 }
}
function lv48(xp){
 let a=1,b=100
 while(a<b){
  const mid=(a+b+1)>>1
  if(xp>=totals48[mid])a=mid
  else b=mid-1
 }
 return a
}
function xp48(game){
 const xp=game.xp||0
 if(game.curve48)return Math.min(xp,totals48[100])
 const lv=1+Math.floor(xp/30)
 return lv>=100?totals48[100]:totals48[lv]+Math.floor(costs48[lv]*(xp%30)/30)
}
function migrate48(game){
 if(!game.curve48){
  game.oldXP48=game.xp||0
  game.extra48=Math.max(0,Math.floor(game.oldXP48/30)-99)
  game.xp=xp48(game)
  game.curve48=true
 }
}
