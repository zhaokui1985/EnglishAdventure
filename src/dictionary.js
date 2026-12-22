// Course vocabulary takes precedence over general dictionary senses.
const schoolWords=new Map(Object.entries(schoolGlossary))
for(const [en,zh] of [...unitWords.flat(),...snowPractice.flat()])schoolWords.set(en.toLowerCase(),zh)
for(const entry of `a 一个
an 一个
the 这、那（特指）
i 我
am 是（与 I 连用）
is 是；在
are 是；在
was 是；在（过去式）
were 是；在（过去式）
do 做；也用来帮助提问
does 做（第三人称单数）
did 做（过去式）
has 有（第三人称单数）
have 有；吃、喝
had 有；吃、喝（过去式）
can 能；会；可以
will 将要
would 愿意；将会
to 到；向；也用于动词原形前
on 在……上面
in 在……里面
at 在（某地或某时）
for 为了；给
of ……的
and 和；并且
what 什么
which 哪一个
where 哪里
when 什么时候
why 为什么
how 怎样；如何
who 谁
your 你的；你们的
you 你；你们
we 我们
my 我的
his 他的
her 她；她的
it 它
they 他们；她们；它们
this 这个
that 那个；那
these 这些
those 那些
hello 你好
hi 你好
apple 苹果
school 学校
blue 蓝色；蓝色的
red 红色；红色的
green 绿色；绿色的
sky 天空
sunny 晴朗的
chair 椅子
find 找到；发现
something 某事；某物
go 去；走
went 去（go 的过去式）
likes 喜欢（第三人称单数）
like 喜欢；像
play 玩；扮演；戏剧
read 读；阅读
children 孩子们
flowers 花（复数）
internet 互联网
online 在网上
buying 正在买
recycling 回收利用
sorting 分类
skipping 跳绳；跳过
raining 正在下雨
sneezing 打喷嚏
mooncakes 月饼
good 好的；不错的
fine 很好；晴朗的
well 好；健康的；井
many 许多（修饰可数名词）
much 许多（修饰不可数名词）
right 正确的；右边
left 左边；离开（leave 的过去式）
saw 看见（see 的过去式）；锯子
played 玩过；扮演过
watch 观看；手表
watched 观看了
fly 飞；放飞；苍蝇
last 上一个；最后的
old 年老的；旧的；……岁的
open 打开；开着的
about 关于；大约
kind 友善的；种类
very 很；非常
miss 想念；错过；小姐
want 想要
look 看；看起来
live 居住；生活
clean 打扫；干净的
orange 橙子；橙色
light 光；灯；轻的
goes 去（第三人称单数）
know 知道；认识
too 也；太
hard 努力地；困难的；坚硬的
faster 更快
higher 更高
slower 更慢
beijing 北京
ms 女士
sam 萨姆（人名）
bobby 博比（人名）
fairies 仙女们
i'm 我是
it's 它是
let's 让我们
don't 不（do not）
can't 不能；不会
what's 是什么
how's 怎么样
you're 你是；你们是
they're 他们是
we're 我们是`.split('\n')){
 const space=entry.indexOf(' ')
 schoolWords.set(entry.slice(0,space),entry.slice(space+1))
}
for(const m of snowMissions)m.words.forEach((w,i)=>{
 if(!schoolWords.has(w)&&!/\s/.test(w)&&!['six','seven','eight','ten','thirty','forty'].includes(w))schoolWords.set(w,m.zh[i])
})
for(const pair of `mia 米娅
pip 小皮
mine 我的（东西）
glove 手套
i'll 我将会
centimetres 厘米
centimetre 厘米
grandpa 爷爷；外公
tomorrow 明天
tonight 今晚
let's 让我们
o'clock ……点钟
lake 湖
camp 露营
tent 帐篷
dentist 牙医
sweet 糖果；甜的
towards 朝着
hurts 疼
dry 擦干；干的
dishes 餐具；菜肴
gloves 手套
socks 袜子
spoon 勺子
together 一起
snowman 雪人
carrot 胡萝卜
beside 在……旁边
straight 笔直地
ahead 向前
north 北方
note 便条
tail 尾巴
crossing 路口
coin 硬币
bank 银行
longer 更长的
short 短的；矮的
lantern 灯笼`.split('\n')){
 const [key,value]=pair.split(' ')
 schoolWords.set(key,value)
}
function schoolMeaning(word){
 const key=word.toLowerCase().replaceAll('’',"'")
 if(schoolWords.has(key))return schoolWords.get(key)
 if(key.endsWith("'s")&&schoolWords.has(key.slice(0,-2)))return schoolWords.get(key.slice(0,-2))+'的'
 return '小学词库暂未收录'
}
const wordCard=document.createElement('dialog')
wordCard.id='wordCard'
wordCard.setAttribute('aria-label','小学英语查词')
document.body.append(wordCard)
wordCard.onclick=e=>{if(e.target===wordCard)wordCard.close()}
wordCard.onkeydown=e=>e.stopPropagation()
function showMeaning(word){
 if(typeof hub!=='undefined'&&hub.policy?.adventureLookup===false)return
 wordCard.replaceChildren()
 const content=document.createElement('section')
 const title=document.createElement('strong'),meaning=document.createElement('p')
 title.textContent=word
 const words=word.match(/[A-Za-z]+(?:['’][A-Za-z]+)*/g)||[]
 meaning.textContent=schoolWords.has(word.toLowerCase())||words.length<2?schoolMeaning(word):
  words.map(w=>w+' · '+schoolMeaning(w)).join('\n')
 content.append(title,meaning)
 for(const [label,fn] of [['🔊 朗读',()=>speak(word)],['关闭',()=>wordCard.close()]]){
  const b=document.createElement('button')
  b.textContent=label;b.onclick=fn;content.append(b)
 }
 wordCard.append(content)
 wordCard.showModal()
}
function enableDictionary(){
 wordCard.close()
 if(typeof hub!=='undefined'&&hub.policy?.adventureLookup===false)return
 const panel=$('panel')
 const pattern=/[A-Za-z]+(?:['’][A-Za-z]+)*/g
 const roots=panel.querySelectorAll('.spell b,.studyNote,p,button[data-answer]')
 for(const root of roots){
   if(root.matches('p')&&!root.closest('.snowComic')&&!root.textContent.includes('正确答案'))continue
  if(root.closest('.dictTerm')||root.querySelector('.dictTerm,.dictOption'))continue
  if(root.matches('button')){
   const label=root.textContent.trim()
   if(!/[a-z]{2}/i.test(label))continue
   const icon=document.createElement('span')
   icon.className='dictOption'
   icon.title='查词：'+label
   icon.setAttribute('aria-label',icon.title)
   icon.onclick=e=>{e.preventDefault();e.stopPropagation();showMeaning(label)}
   root.append(icon)
   continue
  }
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT)
  const nodes=[]
  while(walker.nextNode())nodes.push(walker.currentNode)
  for(const node of nodes){
   const text=node.data,parts=[]
   let pos=0
   for(const match of text.matchAll(pattern)){
    const word=match[0]
    if(word.length===1&&!/^[ai]$/i.test(word))continue
    const term=document.createElement('span')
    term.className='dictTerm'
    term.textContent=word
    term.title='查词：'+word
    term.tabIndex=0;term.setAttribute('role','button')
    term.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();showMeaning(word)}}
    term.onclick=e=>{
     e.preventDefault();e.stopPropagation();showMeaning(word)
    }
    parts.push(text.slice(pos,match.index),term)
    pos=match.index+word.length
   }
   if(parts.length)node.replaceWith(...parts,text.slice(pos))
  }
 }
}
