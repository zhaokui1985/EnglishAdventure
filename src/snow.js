// 五年级：每站保留原题，后续题号为站号 + 12 × 题序。已有题不要重排。
// 选自百词竞赛，搭配人称代词、日期、专题06词汇和09情景练习改编题。
const snowTopics=['人称代词','正在进行','计划安排','日常习惯','日期星期','比较大小','房间摆设','问路出行','身体健康','动物朋友','家务劳动','阅读理解']
const snowWords=[
 'nephew neighbour kid buyer scientist inventor helper everyone',
 'act practise cry jog sweep plant repair throw',
 'plan dream wish gift meeting activity project travel',
 'forget remember finish study bring join say win',
 'Thursday yesterday ago fifty half age past last',
 'different same important difficult famous clever best smart',
 'light tap bottle box candle photo poster screen',
 'gate place centre office shop truck ground top',
 'healthy excited afraid ready cool windy cloudy dirty',
 'snail wolf pet bamboo vegetable silk fire skin',
 'chore rubbish paper glass plastic hat trousers button',
 'email e-book smartphone cash machine technology electricity life'
]
const snowGrammar=[
`Lucy is my friend. I sit next to ___.|her|she|hers
Ben is hungry. Give ___ a sandwich.|him|he|his
My brother and I are twins. ___ are ten.|We|Us|Our
The children are here. Can you see ___?|them|they|their
This is my scarf. That one is ___.|yours|your|you`,
`Listen! A bird ___ in the tree.|is singing|sing|are singing
Look! The boys are ___ a snowman.|making|make|makes
I ___ reading a story now.|am|is|are
What is Dad doing? —He ___ soup.|is cooking|cook|are cooking
The baby is ___ now.|sleeping|sleep|sleeps`,
`We are going to ___ a picnic.|have|has|having
Will you come tomorrow? —Yes, I ___.|will|am|do
She ___ going to visit her aunt.|is|are|am
Let's ___ a birthday card for Mum.|make|makes|making
What will they do on Sunday? —They will ___.|go fishing|went fishing|going fishing`,
`My sister usually ___ to school.|walks|walk|walking
Does Jack ___ football after school?|play|plays|playing
We often ___ breakfast at seven.|have|has|having
Helen likes ___ stories.|reading|read|reads
My father ___ TV every evening.|watches|watch|watching`,
`Today is Monday. Tomorrow is ___.|Tuesday|Sunday|Friday
Which month comes after April?|May|March|June
Christmas Day is on the ___ of December.|twenty-fifth|twenty-five|twenty-fiveth
March is the ___ month of the year.|third|three|thirteen
My birthday is ___ July.|in|on|at`,
`Sam is 12. Ben is 10. Sam is ___ than Ben.|older|younger|oldest
This bag is ___ than mine. (heavy)|heavier|heavyer|heaviest
A mouse is ___ than an elephant.|smaller|smallest|small
My ruler is 30 cm long. Yours is 20 cm. Mine is ___.|longer|shorter|the same length
Today is 2°C. Yesterday was 8°C. Today is ___.|colder|warmer|just as warm`,
`There ___ a desk in my room.|is|are|am
Are there ___ chairs in the kitchen?|any|a|much
How many ___ are there on the bed?|toys|toy|water
The lamp is between the bed ___ the desk.|and|or|to
There is some ___ in the glass.|milk|apples|books`,
`How do you get to school? —___ bus.|By|In|At
Turn left ___ the traffic lights.|at|in|to
Excuse me, ___ is the library? —Next to the bank.|where|when|who
The bus stops here. Let's get ___ it.|on|up|to
Go straight and turn ___ at the corner. (向右)|right|left|back`,
`My tooth hurts. I should see a ___.|dentist|driver|farmer
You should ___ some warm water.|drink|drinks|drinking
What's wrong with you? —I have a ___.|headache|healthy|tired
I am thirsty. Can I have some ___?|water|rice|bread
You shouldn't ___ too many sweets.|eat|eats|eating`,
`My rabbit ___ two long ears.|has|have|having
Can a fish swim? —Yes, it ___.|can|does|is
A bird has two ___ to fly with.|wings|tails|noses
One wolf, two ___.|wolves|wolfs|wolf
The dog can ___ fast.|run|runs|running`,
`Mum is washing the ___ after dinner.|dishes|dishs|dishies
Can you help me? —___.|Of course.|It's Tuesday.|At six.
The floor is dirty. Let's ___ it.|sweep|read|drink
Please turn ___ the tap after washing your hands.|off|out|away
Dad is busy. I want to help ___.|him|he|his`,
`Amy gets up at six and leaves at seven. When does she leave?|At seven.|At six.|At eight.
Tom has five apples. He gives two to Sue. How many does he have left?|Three.|Two.|Seven.
It is raining, so Jack takes an umbrella. Why does he take it?|It is raining.|It is sunny.|He is hungry.
Mia walks to school with her sister. How does Mia go to school?|On foot.|By car.|By bike.
Leo puts a book in his bag and a pen on the desk. Where is the pen?|On the desk.|In the bag.|Under the desk.`
]
const snowDictionary=new Map(unitWords.flat())
// 参考五上 https://zy.21cnjy.com/27076983 和五下 https://www.51jiaoxi.com/doc-18079565.html
// 每站两组，组内提供同类干扰项。题序用于存档。
const snowPractice=[
`classmate|同班同学|Ella and I are in Class Five together. She is my ___.
grandfather|祖父|My father's father is my ___.
mother|母亲|I am her son. She is my ___.
brother|兄弟|My parents have one son and one daughter. I am the daughter. He is my ___.
aunt|姑姑或姨妈|My mother's sister is my ___.
our|我们的|We have a new teacher. She is ___ teacher.
their|他们的|The twins own this boat. It is ___ boat.
my|我的|I own this bike. It is ___ bike.
your|你的|You own this kite. It is ___ kite.
her|她的|This bag belongs to Lily. It is ___ bag.`,
`dancing|跳舞|The girls are moving to the music on stage. They are ___.
swimming|游泳|The boys are doing laps in the pool. They are ___.
painting|用颜料画画|Sue is using a brush and watercolours. She is ___ a flower.
skipping|跳绳|Tim is jumping over a rope again and again. He is ___.
singing|唱歌|Listen to the song! The children are ___ it together.
writing|书写|I am ___ my name with a pen.
reading|阅读|She is ___ a story aloud from a book.
running|跑步|The runners are ___ a race on the track.
climbing|攀爬|The monkey is ___ up a tall tree.
sleeping|睡觉|The baby is quiet in bed with his eyes closed. He is ___.`,
`picnic|野餐|We will eat lunch on a blanket in the park. We are going to have a ___.
party|派对|I will invite my friends to my birthday ___.
race|比赛（竞速）|Who will finish first in the boat ___?
club|社团|We love books and want to join the reading ___.
trip|旅行|Our class will take a two-day ___ to Beijing.
try on|试穿|Can I ___ these shoes to see if they fit?
take off|脱下|Your coat is wet. Please ___ your coat before you sit down.
put on|穿上|It is cold outside. Please ___ your warm gloves before going out.
pay for|付款购买|I will use my pocket money to ___ this toy.
look for|寻找|My keys are lost. Can you help me ___ them?`,
`always|总是|Every single day, without fail, I brush my teeth. I ___ brush my teeth.
never|从不|I do not drink cola at all. I ___ drink cola.
usually|通常|On most days, but not every day, I walk to school. I ___ walk there.
twice|两次|I practise at noon and at night, so I practise ___ a day.
once|一次|I have only one piano lesson each week. I have a lesson ___ a week.
tidy|整齐的|All the books are in order. My desk looks ___.
late|迟到的|Class starts at eight. I arrive at nine. I am ___.
early|早到的|The show starts at six. We arrive at five. We are an hour ___.
carefully|仔细地|Check every answer ___ before handing in your paper.
together|一起|We walk side by side. We go to school ___.`,
`January|一月|The first month of the year is ___.
February|二月|The month with only 28 or 29 days is ___.
June|六月|Children's Day in China is on the first of ___.
September|九月|Teachers' Day in China is on the tenth of ___.
December|十二月|The last month of the year is ___.
Spring Festival|春节|Chinese New Year is also called the ___.
Dragon Boat Festival|端午节|We eat zongzi and watch boat races at the ___.
Mid-Autumn Festival|中秋节|Our family eats mooncakes and enjoys the full moon at the ___.
Double Ninth Festival|重阳节|The ninth day of the ninth lunar month is the ___.
Lantern Festival|元宵节|The fifteenth day of the first lunar month is the ___.`,
`heavier|更重的|The red bag weighs 5 kg and the blue one weighs 2 kg. The red one is ___.
lighter|更轻的|A feather weighs less than a stone. It is ___.
taller|更高的|Ben is 150 cm tall. Jim is 140 cm tall. Ben is ___.
faster|更快的|A train moves at 200 km an hour and a bus at 60. The train is ___.
cheaper|更便宜的|The cap costs ten yuan and the hat costs twenty. The cap is ___.
twenty|二十|Ten plus ten is ___.
thirty|三十|Three pens cost ten yuan each. Together they cost ___ yuan.
forty|四十|I have fifty yuan and spend ten. I have ___ yuan left.
sixty|六十|An hour has ___ minutes.
eighty|八十|Four boxes hold twenty balls each. There are ___ balls in all.`,
`kitchen|厨房|We cook our meals in the ___.
bedroom|卧室|The room where I sleep every night is my ___.
bathroom|浴室|The room with a shower and a bath is the ___.
garden|花园|We grow roses outside in our ___.
balcony|阳台|I step out of my upstairs room onto a small platform with a railing. It is a ___.
between|在两者之间|A is on my left and B is on my right. I am ___ A and B.
behind|在后面|I stand in front of Tom. Tom stands ___ me.
under|在下方|My shoes are on the floor directly below my bed. They are ___ the bed.
inside|在里面|I open the empty box and put a toy in it. The toy is now ___ the box.
above|在上方|A clock hangs higher than the door, just over it. It hangs ___ the door.`,
`by train|乘火车|Our train leaves at ten. We are going to Shanghai ___.
on foot|步行|We walk all the way to school. We go there ___.
by taxi|乘出租车|We call a taxi and ride in it to the museum. We go ___.
by bike|骑自行车|I ride my bicycle to the park. I go there ___.
by ship|乘轮船|We sail across the sea on a large ship. We travel ___.
library|图书馆|We borrow books from the ___.
cinema|电影院|We buy tickets to watch a film at the ___.
station|车站|The train stops at the railway ___.
crossing|人行横道或路口|Use the zebra ___ to cross the road.
traffic lights|交通信号灯|Red, yellow and green are the colours of the ___.`,
`toothache|牙痛|One of my teeth hurts. I have a ___.
headache|头痛|My head hurts. I have a ___.
fever|发烧|My temperature is 39°C. I have a ___.
cough|咳嗽|I keep coughing. I have a bad ___.
cold|感冒|I keep sneezing and my nose is running. I think I have a ___.
worried|担心的|I cannot find my little sister. I feel ___ about her.
thirsty|口渴的|My mouth is dry. I need water. I am ___.
hungry|饥饿的|I need something to eat. I am ___.
tired|疲倦的|After the long walk I need to rest. I feel ___.
proud|自豪的|I won my first medal. I feel ___ of myself.`,
`tail|尾巴|The dog wags its ___ when I come home.
wings|翅膀|The bird spreads its two ___ and flies away.
ears|耳朵|Rabbits use their long ___ to hear sounds.
eyes|眼睛|The owl uses its big ___ to see at night.
teeth|牙齿|Beavers use their sharp front ___ to cut wood.
rabbit|兔子|I have long ears, a short fluffy tail and I hop. I am a ___.
fish|鱼|I have fins and live under water. I am a ___.
parrot|鹦鹉|I am a colourful bird that can copy your words. I am a ___.
panda|熊猫|I am a black and white bear that loves bamboo. I am a ___.
elephant|大象|I am a huge animal with a long trunk. I am an ___.`,
`chopsticks|筷子|I use two thin sticks to pick up noodles. They are ___.
spoon|勺子|I use a ___ to scoop soup into my mouth.
fork|餐叉|I use a ___ with four points to pick up food.
knife|餐刀|I use a ___ to cut my steak.
plate|盘子|I serve the pizza on a large flat round ___.
water|浇水|The soil is dry. Please ___ the flowers.
wash|清洗|Use soap and water to ___ your hands.
cut|切开|Please ___ the apple into four pieces.
fold|折叠|The towels are dry. Please ___ each one in half.
wipe|擦拭|Use a dry cloth to ___ the wet table.`,
`red packet|红包|Grandma puts lucky money in a little red envelope. I get a ___.
mooncake|月饼|At the Mid-Autumn Festival, Dad cuts a round cake filled with lotus seed paste. It is a ___.
lantern|灯笼|We make a paper light and hang it outside the door. It is a ___.
stocking|圣诞袜|On Christmas Eve, I hang a long sock by my bed. It is a Christmas ___.
dragon boat|龙舟|Our team rows a long boat with a dragon's head. It is a ___.
shopping list|购物清单|Before going to the shop, I write down everything we need to buy. This is my ___.
pocket money|零花钱|Dad gives me ten yuan each week to spend as I like. This is my ___.
sweater|毛衣|It is cold. I wear a warm knitted top with long sleeves. It is a ___.
scarf|围巾|I wrap a long piece of woollen cloth around my neck. It is a ___.
schoolbag|书包|I put all my textbooks in a bag and carry it to school. It is my ___.`
].map(text=>text.split('\n').map(line=>line.split('|')))
// Each scene has two speakers and four comprehension checks.
const snowScenes=[
`🧤|谁的手套|Is this your red glove, Pip?|No, mine is blue. The red one is my sister's.
What did Mia find?|A glove|A cap|A sock
What colour is Pip's glove?|Blue|Red|Green
Who owns the red glove?|Pip's sister|Pip|Mia
What does “mine” mean here?|My glove|My sister|My hand`,
`⛄|雪人缺了什么|I'm making a snowman. Can you bring me a carrot?|Sure! I'm getting one for its nose now.
What is Mia making?|A snowman|A cake|A kite
What does Mia need?|A carrot|An apple|A banana
Who is getting the carrot?|Pip|Mia|A farmer
Where will the carrot go?|On the snowman's face|In a soup pot|Under a hat box`,
`🏕️|周末营地|Let's camp by the lake on Saturday.|Good idea! I'll bring a tent. You can bring some food.
When will they camp?|On Saturday|On Monday|On Sunday
Where will they camp?|By the lake|At school|On a farm
What will Pip bring?|A tent|A bike|A boat
What should Mia pack?|Some food|A desk|A piano`,
`⏰|早晨的钟声|I get up at seven and read for twenty minutes.|I get up at six. I run before breakfast.
When does Mia get up?|At seven|At six|At eight
How long does Mia read?|Twenty minutes|Ten minutes|An hour
Who gets up earlier?|Pip|Mia|They get up together
What does Pip do before breakfast?|He runs.|He sleeps until eight.|He cooks lunch.`,
`🎂|生日邀请|Today is Friday, May 9. My party is tomorrow.|I'll be there at three in the afternoon with a cake!
What day is the party?|Saturday|Friday|Sunday
What is the date of the party?|May 10|May 9|May 11
When will Pip arrive?|3 p.m.|3 a.m.|9 a.m.
What will Pip take to the party?|A cake|A clock|A map`,
`🐟|冰湖钓鱼|My fish is thirty centimetres long.|Mine is ten centimetres longer. Let's put them both back in the lake.
How long is Mia's fish?|30 cm|10 cm|40 cm
Whose fish is longer?|Pip's|Mia's|They are the same length.
How long is Pip's fish?|40 cm|20 cm|10 cm
Where will the fish go next?|Back into the lake|Into a bag|To a shop`,
`🔑|小屋的钥匙|Where is the key? I can see a book on the desk.|Look under the book. The key is there, next to a coin.
What is on the desk?|A book|A ball|A boat
Where is the key hidden?|Under the book|Inside a shoe|Behind the door
What is beside the key?|A coin|A cup|A pencil
How can Mia see the key?|Lift the book.|Open the window.|Move the chair.`,
`🚏|去图书馆|How can I get to the library from here?|Take Bus 8. Get off at the park and turn left. The library is next to the bank.
Where does Mia want to go?|The library|The hospital|The cinema
Which bus should Mia take?|Bus 8|Bus 6|Bus 18
Where should Mia get off?|At the park|At the zoo|At school
Which way should Mia turn?|Left|Right|Back`,
`🦷|糖果店门口|My tooth hurts. I can't eat this sweet.|Let's tell your mum and see a dentist. Put the sweet away for now.
What hurts?|Mia's tooth|Mia's foot|Pip's nose
What can't Mia eat?|A sweet|A sandwich|A pear
Who can check Mia's teeth?|A dentist|A driver|A farmer
What should Mia do with the sweet now?|Put it away.|Eat it quickly.|Buy another one.`,
`🐇|雪地脚印|I see two long ears and a short tail in the snow.|It's a white rabbit! Look, it's jumping towards that tree.
Which animal is in the snow?|A rabbit|A duck|A fish
What colour is the animal?|White|Black|Brown
Which part is short?|Its tail|Its ears|Its name
Where is the rabbit going?|Towards a tree|Into a boat|Towards a shop`,
`🍽️|晚饭后|I'll wash the dishes after dinner. Can you dry them?|Yes. Then we can play cards together.
When will they do the dishes?|After dinner|Before breakfast|At noon
Who will wash the dishes?|Mia|Pip|Their teacher
What will Pip do with the dishes?|Dry them.|Buy them.|Hide them.
What will they do after the chores?|Play cards|Go shopping|Play football`,
`🏮|灯笼里的信|The note says, “Meet me at the north gate at eight tonight.”|It's from Grandpa! Let's take the red lantern so he can see us.
Who wrote the note?|Grandpa|Mia|Pip
Which gate does the note mention?|The north gate|The west gate|The south gate
When should they meet Grandpa?|At 8 p.m.|At 8 a.m.|At noon
Why take a lantern?|To help Grandpa see them.|To cook dinner.|To catch fish.`
].map(s=>s.split('\n').map(line=>line.split('|')))
const snowClues=['mine 代替 my glove，指小皮自己的手套。','am getting 表示正在去拿，for its nose 说的是胡萝卜的用途。','I’ll 是 I will 的缩写，说话人小皮负责带帐篷。','before breakfast 是早饭前，注意区分两个人的起床时间。','明天是星期五的后一天，日期也要加一天。','ten centimetres longer 表示长十厘米，用 30 加 10。','under 表示在下方，next to 表示在旁边。','先 get off 下车，再 turn left 向左转。','tooth 是一颗牙，teeth 是多颗牙，dentist 是牙医。','towards 表示朝着某个方向。','them 指前面提过的 dishes，then 表示接下来。','so he can see us 说明带灯笼的目的：让爷爷看见我们。']
function snowSpelling([word,zh]){
 const letters=[...word].map((ch,i)=>/[a-z]/i.test(ch)?i:-1).filter(i=>i>=0)
 const pos=letters[Math.floor(letters.length/2)],key=word[pos]
 const pool='aeiou'.includes(key)?'aeiou':'bcdghklmnprst'
 const choices=[...pool].filter(ch=>ch!==key)
 return [`补字母 · ${zh}：${word.slice(0,pos)}＿${word.slice(pos+1)}`,key,choices[pos%choices.length],choices[(pos+2)%choices.length]]
}
const snowSets=snowWords.map((list,i)=>{
 const words=list.split(' '),grammar=snowGrammar[i].split('\n').map(s=>s.split('|'))
 const rows=[lessons[5][i]]
 for(const [j,en] of words.entries()){
  if(grammar[j])rows.push(grammar[j])
  const choices=[en,words[(j+1)%8],words[(j+4)%8]]
  rows.push([en,...choices.map(w=>snowDictionary.get(w))])
 }
 for(const j of [3,6,1,4,7,2,5,0]){
  rows.push([snowDictionary.get(words[j]),words[j],words[(j+2)%8],words[(j+5)%8]])
 }
 const extra=snowPractice[i]
 for(const mode of [2,0,1]){
  for(let j=0;j<10;j++){
   const choices=[0,1,3].map(n=>extra[j-j%5+(j+n)%5][mode===0?1:0])
   rows.push([extra[j][mode],...choices])
  }
 }
  rows.push(...snowScenes[i].slice(1))
  rows.push(...[...extra,...words.map(w=>[w,snowDictionary.get(w)])].map(snowSpelling))
  rows.push(...snowDialogs[i].map(row=>row.slice(0,4)))
  return rows
})
function snowQuestion(i){
 const log=islandLog(5),size=snowSets[i].length
 const start=log.snowNext[i]??0
 for(let n=0;n<size;n++){
  const id=i+12*((start+n)%size)
  if(!log.mastered.includes(id))return id
 }
 return i+12*start
}
function snowTheatre(){
 const log=islandLog(5)
 modal('冰雪剧场',`<p>听米娅和小皮说英语，找出对话中的线索。每集 4 题。</p><div class="route"></div>`,[['返回路线',()=>routePage(5)]])
 snowScenes.forEach((scene,i)=>{
  const b=document.createElement('button'),[icon,name]=scene[0]
  const ids=[52,53,54,55].map(n=>i+12*n)
  const pending=ids.filter(q=>!log.mastered.includes(q)||log.review.includes(q))
  b.disabled=stageLocked(5,i)
  b.textContent=`${b.disabled?'🔒':icon} ${name} ${4-pending.length}/4`
  b.onclick=()=>{embark(5,dock(i,5));lesson(5,pending[0]??ids[0],false,null,true)}
  $('panel').querySelector('.route').append(b)
 })
}
function snowHint(id){
 const i=id%12,n=Math.floor(id/12)
 const tip=n>=74?snowDialogs[i][n-74]?.[4]:n>=56?snowSets[i][n][0].split('：').at(-1).replace('＿',snowSets[i][n][1]):n>=52?snowClues[i]:n>=22?snowPractice[i][(n-22)%10].slice(0,2).join(' · '):''
 return tip?`<div class="studyNote">${tip}</div>`:''
}
function startSnowPractice(dialogue=false){
 const log=islandLog(5)
 const from=dialogue===true?74:22
 const ids=snowSets.flatMap((rows,i)=>stageLocked(5,i)?[]:rows.slice(from).map((_,j)=>i+12*(from+j)))
 if(!ids.length)return embark(5)
 const mastered=new Set(log.mastered),wrong=new Set(log.review)
 const priority=id=>wrong.has(id)?0:mastered.has(id)?2:1
 const batch=shuffledStudy(ids).sort((a,b)=>priority(a)-priority(b)).slice(0,5)
 const title=dialogue===true?'生活英语':'专项练习'
 let score=0,n=0
 function next(){
  if(n===batch.length)return modal('本轮完成',`<p>${title} · 答对 ${score}/${n} 题</p><small>未答对的题已加入冰雪岛错题本。</small>`,
   [['再练五题',()=>startSnowPractice(dialogue),true],['返回路线',()=>routePage(5)]])
  const id=batch[n++]
  if(stageLocked(5,id%12))return routePage(5)
  lesson(5,id,false,null,false,{
   title:`${title} · ${n}/${batch.length}`,
   finish(ok,answer,prompt){
    if(ok)score++
    modal(ok?'回答正确！':'已记入错题本',`<p>${prompt}<br>正确答案：${answer}</p>${snowHint(id)}`,
     [[n===batch.length?'本轮结果':'继续练习',next,true],['返回路线',()=>routePage(5)]])
   }
  })
 }
 next()
}
