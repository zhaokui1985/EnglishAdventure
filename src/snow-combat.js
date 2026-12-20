// Grade five shares the sky hunt/guardian combat engine; this file keeps only
// the snow theming (names, landscape, landmark) and the clear-quest record.
const snowNames=['雪团怪','冰湖企鹅','极光蝠','雪人国王','温泉团子','水晶蝠','冬青企鹅','霜甲熊王','寒晶怪','白熊卫兵','暴风蝠','冰霜巨龙']
function snowBook(){
 const log=islandLog(5)
 modal('冰雪讨伐 · '+log.cleared.length+'/12',`<p>与天空岛相同的猎场玩法：每站有 8 只雪怪和一名守卫。按住 J 群攻，1-4 释放技能。击败守卫可拾取金币、水晶和装备。</p>
 <p>连对 1 题回血，3 题攻击提升，5 题双倍经验，8 题掉率翻倍。守卫需答对破盾，45 秒后换题重生。</p>
 ${snowNames.map((name,i)=>`${log.cleared.includes(i)?'🏆':'◇'} ${districts[5][i]} · ${name}`).join('<br>')}`,
 [['选择站点',()=>routePage(5),true],['继续冒险',closePanel]])
}
function snowLandscape(w,cam,t){ box(0,465,w,80,0,'#9cdafa')
 for(let i=0;i<9;i++){
  const x=i*260-(cam*.16%260)
  at(x,470,.75+i%3*.18,()=>{
   path('M-210 0L0 -260L195 0Z','#83afdf')
   path('M-85 -155L0 -260L79 -155L21 -184L-6 -149L-35 -180Z','#e9fbff')
  })
 }
 for(let j=0;j<86;j++){
  const x=((j*137+Math.sin(t+j)*18-cam*.4)%w+w)%w
  oval(x,(j*83+t*(22+j%5*7))%545,2+j%3,2+j%3,'#ffffffbc')
 }
}
function snowLandmark(x,i){
 at(x,545,1,()=>{
  if(i%4===3){
   for(const j of [-1,1,0])at(j*66,0,j? .78:1,()=>{
    box(-38,-195,76,195,4,'#7697ce')
    path('M-52 -195L0 -281L52 -195Z','#d8ffff','#6699c8')
    box(-10,-165,20,48,10,'#fff1ad')
   })
  }else for(const j of [-1,1])at(j*43,0,j<0?.8:1,()=>{
   for(let k=0;k<3;k++)at(0,-k*56,1-k*.16,()=>{
    path('M-80 0L0 -149L80 0Z','#358395')
    path('M-60 -36L0 -149L60 -36L10 -52L-24 -32Z','#eaffff')
   })
  })
 })
}
