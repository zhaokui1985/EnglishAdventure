// Ten short exchanges per station. Last column is shown after answering.
const snowDialogs=[
`Whose mittens are these? —They belong to May. They are ___.|hers|her|she|后面没有名词，用 hers 表示她的手套。
Is that your little brother? —Yes. ___ is five.|He|Him|His|句首缺主语，用 he。
Who will go with you? —Dad will take ___ there.|me|I|my|take 是动词，后面用宾格 me。
Are those your bags? —Yes, they are ___.|ours|our|us|ours 相当于 our bags。
Can I use your pencils? —Sure. Here ___ are.|they|them|their|Here they are. 给你，指多件物品。
Where is Ben? —I can't find ___ anywhere.|him|his|he|find 后用宾格 him。
Does Mia have a pet? —Yes, ___ cat is white.|her|hers|she|cat 前用形容词性物主代词 her。
Do you like the new song? —Yes, I love ___.|it|its|they|一首歌用单数 it 代替。
Can you help my sister and me? —Sure. I'll help both of ___.|you|your|yours|从回答者角度，两位请求者是“你们”。
Who made the cake? —My cousins did. ___ names are Jo and Sam.|Their|They|Them|names 前需要表示“他们的”的词。`,
`Where is Max? —He is ___ a bike outside.|riding|rideing|rides|ride 去掉末尾 e 再加 ing。
Why is the floor wet? —I ___ cleaning it now.|am|is|are|I 与 am 搭配。
What are the twins doing? —They ___ a kite now.|are flying|is flying|flies|twins 表示两个人，用 are。
Is Dad working now? —No, he ___. He is asleep.|isn't|doesn't|aren't|用 Is 提问，用 is 或 isn't 回答。
Look at the pool! —A duck is ___ across it.|swimming|swiming|swims|swim 双写 m 再加 ing。
Can Kim answer the phone? —No, she is ___ a shower.|taking|take|takes|take a shower 表示淋浴。
What is that noise? —Someone ___ knocking on the door.|is|are|am|someone 表示某个人，按单数处理。
Are you and Ben listening? —Yes, we ___.|are|do|can|Are you ...? 用 Yes, we are. 回答。
Where are the children? —They are ___ in the snow.|running|runing|runs|run 双写 n 再加 ing。
Is your sister drawing? —No. She is ___ a letter.|writing|writeing|writes|write 去 e 加 ing。`,
`What shall we do after lunch? —How about ___ a walk?|taking|take|takes|How about 后接动词的 ing 形式。
Will it snow tonight? —No, it ___.|won't|isn't|doesn't|won't 是 will not 的缩写。
What are you going to do? —I'm going to ___ my grandparents.|visit|visited|visits|be going to 后接动词原形。
When shall we meet? —___ nine tomorrow morning.|At|In|On|具体时刻前用 at。
Shall we make a tent? —___|Good idea!|It's a tent.|I am ten.|Good idea! 表示赞同建议。
Who will pack the food? —I ___ do it.|will|am|going|will 后直接接 do。
Where will you stay? —___ a small hotel.|In|On|To|住在酒店里可以用 in a hotel。
Are they going to skate? —Yes, they ___.|are|will|do|提问开头是 Are，回答也用 are。
What do we need for the picnic? —Let's bring ___ bread.|some|a|many|bread 在这里不可数，用 some。
It's cold outside. —I'll put ___ my coat.|on|off|away|put on 是穿上，take off 是脱下。`,
`How often do you swim? —___ a week, on Monday and Friday.|Twice|Once|Three times|周一和周五一共两次。
Does Lily walk to school? —No. She ___ a bus.|takes|take|taking|主语是 she，日常习惯用 takes。
When do you brush your teeth? —Every morning ___ night.|and|but|because|早上和晚上并列，用 and。
Do your friends play chess? —Yes, they ___.|do|does|are|Do 提问，肯定简答用 do。
What time does school start? —It ___ at eight.|starts|start|starting|it 是第三人称单数。
Does your dad cook? —He ___ cooks. He makes every meal.|always|never|rarely|每顿都做，选 always。
What do you do before bed? —I ___ my schoolbag.|pack|packs|packing|I 后用动词原形。
Who feeds the cat every day? —My brother ___.|does|do|is|用 does 代替 feeds the cat。
How does Sue spend Sundays? —She ___ stories for children.|writes|write|writing|she 后用 writes。
Do you eat at school? —No, I ___ have lunch there.|never|always|often|先回答 No，后面表示从不在那儿吃。`,
`What day comes before Sunday? —___.|Saturday|Monday|Friday|星期日的前一天是星期六。
Which month starts the year? —___.|January|June|December|一年从一月开始。
When is Children's Day in China? —___ June 1.|On|In|At|具体日期前用 on。
When is your holiday? —___ July.|In|On|At|单独说月份用 in。
Today is Wednesday. What day was yesterday?|Tuesday|Thursday|Saturday|昨天要往前数一天。
The race is on April 2. How do you read 2 here?|the second|the two|the twice|日期中的几号用序数词。
It's the last day of April. What is tomorrow?|May 1|April 31|June 1|四月只有三十天。
Which month is between August and October?|September|November|July|八月和十月之间是九月。
Today is Friday. What day is it in two days?|Sunday|Saturday|Monday|从周五往后数两天。
When is Teachers' Day in China? —September ___.|10th|1st|30th|中国教师节是九月十日。`,
`The blue box is 3 kg. The red one is 6 kg. Which is lighter?|The blue one.|The red one.|They weigh the same.|lighter 表示更轻。
Who is taller? —Jo is 145 cm. May is 150 cm.|May|Jo|They are equally tall.|150 比 145 大。
Which costs less, a 6-yuan pen or an 8-yuan pencil?|The pen.|The pencil.|They cost the same.|costs less 表示花钱更少。
Is the train faster than the bike? —Yes, the bike is ___.|slower|faster|as fast|把比较的两方换过来，快变成慢。
How old are the twins? —They are both ten. They are the ___ age.|same|older|younger|the same age 表示年龄相同。
My rope is 2 m long. Yours is 3 m. How much longer is yours?|1 m|2 m|5 m|问相差多少，用减法。
Which number is smaller than fifty but bigger than thirty?|Forty|Sixty|Twenty|找大于三十、小于五十的数。
Which is warmer, water at 25°C or water at 15°C?|Water at 25°C.|Water at 15°C.|Both are equally warm.|warmer 表示温度更高。
Your bag is big. Mine is even ___.|bigger|biger|biggest|big 双写 g 再加 er。
Which road is shorter? —Road A is 1 km. Road B is 900 m.|Road B|Road A|They are the same length.|1 km 等于 1000 m，比 900 m 长。`,
`Is there a sofa in the hall? —Yes, there ___.|is|are|does|Is there 提问，用 there is 回答。
How many windows are there? —There ___ two.|are|is|am|two 表示复数。
Where is your coat? —It is hanging ___ the wall.|on|between|into|挂在墙上用 on the wall。
Can you see the ball? —No. It is ___ the closed box.|inside|above|next to|关着的盒子里面看不见。
What's in the kitchen? —There is ___ fridge.|a|an|two|fridge 以辅音音素开头。
Are there any books on the shelf? —No, there ___.|aren't|isn't|don't|Are there 的否定简答用 aren't。
Where can I wash my hands? —Use the sink in the ___.|bathroom|bookshelf|wardrobe|bathroom 是浴室或卫生间。
Where is the toy? —The chair is over it. It's ___ the chair.|under|on|above|椅子在玩具上方，所以玩具在下面。
What can you see through the window? —Two ___ in the garden.|trees|tree|grass|two 后接可数名词复数。
There is an apple on each of three desks. How many apples are there?|Three.|One.|Six.|each 表示每一张桌子。`,
`Excuse me, how can I get to the zoo? —___ Bus 5.|Take|Takes|Walk|祈使句以动词原形开头，Take Bus 5 表示乘五路公交车。
The light is red. What should we do?|Stop and wait.|Run across now.|Play on the road.|红灯时停下等待。
Is the park far away? —No. It is only five minutes ___ foot.|on|by|with|步行用 on foot。
Where do we catch the bus? —At the bus ___.|stop|river|plane|bus stop 是公交车站。
We're at our stop. —Let's get ___ the bus.|off|up|in|到站下公交车用 get off。
How does your uncle travel by air? —By ___.|plane|train|ship|by air 是乘飞机。
May I ask the way? —___ me, where's the museum?|Excuse|Thank|Welcome|向陌生人问路先说 Excuse me。
I turn right twice. Which way am I facing now?|The opposite way.|The same way.|Only a quarter turn from the start.|每次直角右转，两次后方向相反。
Where can I borrow a book? —At the ___.|library|cinema|bakery|borrow 是借入。
The bakery is next to the bank. Are they far apart?|No, they aren't.|Yes, they are.|Yes, it is.|next to 表示紧挨着。`,
`I feel cold and my head hurts. —Please tell ___ adult.|an|a|two|adult 以元音音素开头。
Does your foot hurt? —Yes, it ___.|does|is|can|Does 开头的问题用 does 简答。
What should I do before lunch? —___ your hands.|Wash|Washes|Washing|祈使句用动词原形开头。
I feel sleepy. —You should get some ___.|rest|noise|homework|get some rest 表示休息一下。
How many feet do you have? —I have two ___.|feet|foots|foot|foot 的复数是 feet。
Is Tim well today? —No, he is at home because he is ___.|ill|fine|healthy|ill 表示生病的。
Where does it hurt? —My ___ hurts. I ate too much.|stomach|hair|shoe|stomach 是胃或肚子。
Why do you carry a water bottle? —I get ___ after running.|thirsty|round|square|跑步后容易口渴。
Who helps sick people at the hospital? —A ___.|nurse|pilot|postman|nurse 是护士。
How are you feeling now? —Much ___, thank you.|better|gooder|best|Much better 表示好多了。`,
`What can a parrot do? —It can ___ some words.|say|says|saying|can 后接动词原形。
Does a panda eat bamboo? —Yes, it ___.|does|has|can|Does 提问，用 does 回答。
Which animal has a very long trunk?|An elephant.|A rabbit.|A frog.|trunk 在这里表示象鼻。
My pet lives in water and has fins. What is it?|A fish.|A cat.|A horse.|fins 是鱼鳍。
How many legs does a spider have?|Eight.|Six.|Four.|蜘蛛有八条腿。
What are baby cats called?|Kittens.|Puppies.|Chicks.|kitten 是小猫。
Can penguins fly? —No, but they can ___.|swim|drive|read|企鹅不会飞，但会游泳。
Do rabbits have long ears? —Yes, ___ do.|they|it|we|rabbits 是复数，用 they。
What does a bee make?|Honey.|Milk.|Silk.|蜜蜂酿蜜，honey 是蜂蜜。
Whose tail is this? —It belongs to the fox. It's the ___ tail.|fox's|foxes|foxs|一只狐狸的尾巴，在 fox 后加 's。`,
`The bin is full. —Please take out the ___.|rubbish|sunshine|sky|take out the rubbish 是倒垃圾。
What is Dad doing with the broom? —He is ___ the floor.|sweeping|cooking|reading|broom 是扫帚，sweep 是扫地。
Can I help with dinner? —Yes, please ___ the table.|set|sets|setting|set the table 是摆餐具。
Who is washing the cups? —My sisters ___.|are|is|does|sisters 是复数，进行时用 are。
The flowers need water. —Let's ___ them.|water|waters|watering|water 也可以作动词，表示浇水。
How can I dry this plate? —Use a clean ___.|towel|fork|coin|towel 是毛巾。
Where do these clean socks go? —Put ___ in the drawer.|them|it|they|socks 是复数，put 后用 them。
Is it my turn to cook? —Yes. It's ___ turn.|your|yours|you|turn 前用 your。
What should we do with the clean clothes? —Fold ___ neatly.|them|they|their|fold them neatly 表示把它们叠整齐。
Thanks for helping me clean the room! —___|You're welcome.|Good night.|I'm eleven.|回应感谢可以说 You're welcome。`,
`A sign says “Closed on Mondays”. Can we visit on Monday?|No, we can't.|Yes, we can.|Only on Monday.|closed 表示不开放。
The bus leaves at 8:10. We arrive at 8:05. Are we late?|No, we are early.|Yes, by five minutes.|We arrive at the same time.|我们早到了五分钟。
Sam has two red balls and one blue ball. How many balls are red?|Two.|One.|Three.|只数红色的球。
The note says “Bring a coat. It may snow.” What should you bring?|A coat.|A fan.|A swimsuit.|bring 后面就是要带的物品。
Dad buys four pears. Each costs two yuan. How much does he pay?|Eight yuan.|Six yuan.|Two yuan.|each 表示每一个，四个梨共八元。
Mia reads from 7:00 to 7:30. How long does she read?|Half an hour.|One hour.|Ten minutes.|half an hour 是半小时。
Tom is in front of Jim. Who is behind Tom?|Jim.|Tom.|Nobody.|in front of 和 behind 表示相反的位置关系。
The library opens at nine and closes at five in the afternoon. Is it open at noon?|Yes, it is.|No, it isn't.|It opens at noon.|noon 是中午十二点。
Sara walks to school but takes a bus home. How does she go home?|By bus.|On foot.|By train.|but 后面说的是回家的交通方式。
The blue bag is empty. The green bag has a map. Which bag should a lost hiker open?|The green bag.|The blue bag.|Neither bag.|迷路时需要地图，empty 表示空的。`
].map(block=>block.split('\n').map(row=>row.split('|')))
