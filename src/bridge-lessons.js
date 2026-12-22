// 译林五下主题衔接练习。每组对应一个天空岛站点，保留六年级原题号 0–131。
const bridgeSets=[
`We eat rice dumplings at the ___ Festival.|Dragon Boat|Mid-Autumn|Double Ninth|端午节吃粽子，rice dumplings 是粽子。
What do families usually eat at the Mid-Autumn Festival?|Mooncakes.|Birthday candles.|Christmas trees.|中秋节吃月饼，mooncake 是月饼。
The Spring Festival usually comes in January or ___.|February|June|September|春节通常在一月或二月。
Which festival is on the ninth day of the ninth lunar month?|The Double Ninth Festival.|The Spring Festival.|The Dragon Boat Festival.|农历九月初九是重阳节。`,
`Dad is cutting up two ___ for the soup.|potatoes|potato|potatos|potato 的复数是 potatoes。
There is some ___ in the fridge. Let's make sandwiches.|bread|eggs|tomatoes|is some 后在这里要用不可数名词 bread。
How many ___ does the cook need? —Six.|tomatoes|tomato|meat|how many 后接可数名词复数。
The children are brushing their ___ before bed.|teeth|tooth|tooths|tooth 的复数是 teeth。`,
`Why can't Ella go to the party? —___ she has no nice shoes.|Because|But|So|用 Why 问原因，用 Because 回答。
These shoes are lovely. Can I try ___ on?|them|they|their|shoes 是复数，try them on 表示试穿它们。
Why does the girl put on her coat? —Because it is ___.|cold|hot|sunny and warm|put on her coat 是穿上外套，联系天气判断。
Whose shoe is this? —It's ___. It fits her well.|Helen's|Helen|she|Whose 问归属，名字后加 's 表示某人的。`,
`What is Mum doing now? —She ___ the floor.|is sweeping|sweeps|sweep|now 提示现在进行时，she 后用 is sweeping。
Look! The twins ___ the car together.|are washing|is washing|wash|twins 是复数，正在洗车用 are washing。
Is Tim sleeping on the sofa? —No, he ___ a book.|is reading|reads|read|问的是此刻正在做的事，用 is reading。
Listen! Who is ___ in the music room?|singing|sings|sing|Listen 提示动作正在发生，is 后用 singing。`,
`Mum is busy in the kitchen. I want to help ___ cook.|her|she|hers|help 后用宾格 her。
Ben is ___ the bed in his room now.|making|doing|taking|make the bed 表示整理床铺。
What are you doing? —We are cleaning the ___. It is full of dirty plates.|table|pencil case|schoolbag|dirty plates 是脏盘子，结合家务场景选餐桌。
My parents are working. I am helping ___ at home.|them|they|their|parents 是复数，help 后用宾格 them。`,
`Where does your uncle live? —He lives ___ Moon Street.|on|to|by bus|住在某条街上用 on 加街名。
My home is near school, so I go there ___ foot.|on|by|with|on foot 是步行。
How does Jack go to school? —He goes ___ metro.|by|on|at|by 后直接加交通工具，by metro 是乘地铁。
Does Anna live far from school? —Yes, she ___.|does|is|do|Does 开头的一般疑问句，用 does 简答。`,
`How can I get to the bookshop? —Turn right ___ the second crossing.|at|to|from|在路口转弯用 at the crossing。
We are at the museum now. Let's get ___ the bus here.|off|into|up|get off the bus 表示下公交车。
Walk ___ this street. The cinema is on your left.|along|under|between|walk along 表示沿着走。
Excuse me, ___ is the nearest hospital? —Next to the station.|where|why|whose|询问地点用 where。`,
`I have a toothache. I shouldn't eat too many ___.|sweets|carrots|vegetables|toothache 表示牙痛，注意 shouldn't 表示不应该。
What's wrong with Mike? —He ___ a fever.|has|have|having|主语 he 用 has，have a fever 是发烧。
You should ___ a rest and drink some water.|have|has|having|should 后接动词原形，have a rest 表示休息。
My ears hurt. I can't ___ well.|hear|see|smell|耳朵疼会影响听力，hear 是听见。`,
`Is Dad cooking meat with potatoes? —Yes, he ___.|is|does|can|Is 开头的现在进行时问句用 is 简答。
What is she looking for? —She is looking ___ some juice.|for|after|at|look for 是寻找，look at 是看。
This tomato soup ___ nice. May I have some more?|tastes|taste|tasting|soup 在这里是不可数名词，作主语用 tastes。
Are there ___ eggs in the kitchen? —No, there aren't.|any|a|much|一般疑问句中询问有没有鸡蛋，用 any eggs。`,
`When is your birthday? —It's on the ___ of May. (12)|twelfth|twelve|twelfeth|日期用序数词，twelve 变为 twelfth。
My sister is nine today. It is her ___ birthday.|ninth|nine|nineth|nine 变序数词时去 e 再加 th。
Today is the first of June. Tomorrow is the ___ of June.|second|two|twice|一号之后是二号，用 second。
We play games ___ my birthday party.|at|to|from|在聚会上用 at the party。`,
`The fairy helps the girl ___ the ball. (去参加舞会)|go to|goes to|going to|help somebody do something，帮助某人做某事。
The dress is too small. Please take it ___.|off|up|in|take it off 表示把它脱掉。
The prince visits every house to ___ the girl.|find|finds|finding|to 表示目的，后面接动词原形。
Why is the girl in a hurry? —She must ___ home before twelve.|go|goes|going|must 后用动词原形，go home 不加 to。`,
`What do people watch at the Dragon Boat Festival? —Dragon boat ___.|races|cakes|shoes|dragon boat races 指龙舟比赛。
Grandpa's birthday is ___ the third of March.|on|in|at|具体某一天前用 on。
The kitchen smells wonderful. Is Dad ___ dinner?|cooking|cooks|cook|is 加动词的 ing 形式，表示正在做饭。
My bike is broken. Can you help ___ fix it?|me|my|I|动词 help 后用人称代词宾格 me。`
].map(block=>block.split('\n').map(line=>{
 const row=line.split('|')
 row.hint=row.pop()
 return row
}))
const bridgeStart=132
function skyRow(id){
 return id<bridgeStart?skySets[id%12][Math.floor(id/12)]:bridgeSets[id%12][Math.floor((id-bridgeStart)/12)]
}
// Reserve one random slot per ten draws, independently for each map.
function drawBridge(log,i,exclude=[]){
 const mixes=log.mixes??={}
 const state=mixes[i]??={count:0,bag:[]}
 if(!state.count)state.slot=state.slot==null?1+Math.floor(Math.random()*9):Math.floor(Math.random()*10)
 const take=state.count===state.slot
 state.count=(state.count+1)%10
 if(!take)return null
 const pool=i==='vault'?bridgeSets.flatMap((set,s)=>set.map((_,n)=>bridgeStart+s+12*n)):bridgeSets[i].map((_,n)=>bridgeStart+i+12*n)
 if(!state.bag.length)state.bag=shuffledStudy(pool)
 let pos=state.bag.findIndex(id=>id!==state.last&&!exclude.includes(id))
 if(pos<0)pos=state.bag.findIndex(id=>!exclude.includes(id))
 if(pos<0){
  const next=pool.find(id=>!exclude.includes(id))
  if(next!=null)return state.last=next
 }
 return state.last=state.bag.splice(Math.max(0,pos),1)[0]
}
