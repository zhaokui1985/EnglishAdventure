// Prompt, correct response, two distractors. Order is shuffled on display.
const lessons=[null,
`Hello!|你好|晚安|再见
A, B, ___|C|F|Z
Find something red.|🍎|🍋|🫐
Three apples|🍎🍎🍎|🍎🍎|🍎
Find the duck.|🦆|🐸|🐠
Touch your nose.|👃|👂|👄
Go left.|⬅️|➡️|⬆️
Mother|妈妈|爷爷|爸爸
Find the circle.|🔵|🟨|🔺
It is sunny.|☀️|🌧️|❄️
Two green apples|🍏🍏|🍎🍎|🍏
Goodbye!|再见|早安|谢谢`,
`🐇 What is it?|rabbit|cat|dog
🥕 Find the word.|carrot|potato|tomato
🥛 I drink ___.|milk|rice|cake
My father's mother is my ___.|grandma|sister|aunt
👒 What is it?|hat|dress|shoe
🍊 Orange ___|juice|watermelon|bread
🍄 Find the word.|mushroom|apple|lemon
A bird has two ___.|wings|arms|noses
Bees make ___.|honey|milk|soup
A frog can ___.|jump|read|cook
Thank you!|You're welcome.|Good night.|I'm seven.
How old are you?|I'm eight.|It's blue.|I'm fine.`,
`🐚 sh_ll|e|a|i
Which rhymes with cat?|hat|cut|hot
🐟 f_sh|i|a|o
🐬 dol___n|phi|fi|pha
Which starts like ship?|shoe|sun|cat
⭐ st_r|a|i|u
I ___ a blue boat.|have|has|am
The turtle ___ green.|is|are|am
We ___ sailors.|are|is|am
Two ___ swim by.|whales|whale|whaleses
Can you swim?|Yes, I can.|Yes, I am.|Yes, I do.
Choose a sentence.|I like the sea.|Like sea I the.|The I sea like.`,
`We sleep ___ night.|at|on|to
7:30 is ___.|half past seven|seven past six|half past eight
The oasis is north. Which way on a north-up map?|↑|↓|←
Turn right.|→|←|↑
How much is it?|Ten yuan.|Ten years old.|At ten.
Go ___ the bridge to the other side.|across|between|next
The key is under the stone. Where is the stone?|Above the key.|Below the key.|Behind the key.
We meet ___ Monday.|on|at|in
May I come in?|Yes, please.|I'm ten.|It's red.
Face north. Turn left.|west|east|south
Choose the question.|Where is the gate?|Where the gate is?|Is where gate the?
It is 3:00. Come back in two hours.|5:00|4:00|1:00`,
`She ___ here yesterday.|came|comes|come
Look! They ___ skating.|are|is|was
We will ___ tomorrow.|leave|left|leaves
He usually ___ snowmen.|makes|make|making
I ___ cold last night.|was|am|were
This ice is ___ than that ice.|thicker|thick|thickest
There ___ some trees.|are|is|was
Did you ___ the peak?|see|saw|seen
Tom lost his gloves. His hands are ___.|cold|full|tall
The bears slept because they were ___.|tired|square|blue
It snowed, ___ we stayed inside.|so|but|or
We arrived after Lily. Who came first?|Lily|We did.|At the same time.`
].map(s=>s&&s.split('\n').map(row=>row.split('|')))

// 六上译林版：专题编号-原题号 | 题干 | 正解 | 其他选项。每组首题用于码头。
const skyTopics=['节日与日期', '名词与词形', '日常交际', '一般过去时', '过去式练习', '将来与计划', '人物与文化', '动词搭配', '绿色生活', '感叹句', '生活与科技', '综合运用']
const skySets=[
`07-10|The ___ is a day for old people.|Double Ninth Festival|Mid-Autumn Festival|Spring Festival
07-25|—When is the Dragon Boat Festival? —It's on the ___ day of the ___ lunar month.|fifth; fifth|fifteenth; fifth|five; five
07-38|___ was my grandma's ___ birthday. I bought a nice bag for her.|Yesterday; eightieth|Tomorrow; eightieth|Yesterday; eighty
07-46|The poetic lines“千门万户曈曈日，总把新桃换旧符”are related to ___.|the Spring Festival|the Mid-Autumn Festival|the Lantern Festival
07-48|Today is 19th May. We can also say, "It's ___."|the nineteenth of May|May ninetieth|May nineteen
07-53|___ is on 5th June. We should love and protect the Earth.|World Environment Day|Earth Day|Tree Planting Day|Children's Day
07-63|The Mid-Autumn Festival is on the ___ day of the ___ lunar month.|fifteenth; eighth|fifteen; eight|fifteenth; eight|fifteen; eighth
07-99|This is the ___ time we have climbed mountains with grandparents at the Double Ninth Festival.|twelfth|twelve|twenty|twenty-two
03-15|My birthday is on the ___ (one) of October.|first|one|once
03-22|I think the ___ (two) story in the book is interesting.|second|two|twice
03-55|On the ___ (five) day of Chinese New Year, I watched a lion dance.|fifth|five|fifty`,
`03-21|One of my ___ (friend) visited me last week.|friends|friend|friendly
03-8|—Who is the ___ (buy) of your old car? —A young woman.|buyer|buy|buying
03-45|We all have different ___ (dream).|dreams|dream|dreaming
03-50|There are many ___ (kind) of books in the library.|kinds|kind|kindly
03-62|The two kids never brush their ___ (tooth) before bedtime.|teeth|tooth|tooths
03-64|Put your shoes and books in those big ___ (box), Cindy.|boxes|box|boxs
03-74|The farmer saw two ___ (wolf) near the sheep and shouted loudly.|wolves|wolf|wolfs
03-70|Let's try ___ (we) best to learn English well.|our|we|us
03-75|He repaired the chair ___ (careful) for his grandmother.|carefully|careful|care
03-83|Tai Chi can keep us ___ (health).|healthy|health|healthily
07-54|Too ___ plastic isn't good. We shouldn't use too ___ plastic bags.|much; many|much; much|many; much|many; many`,
`07-2|Don't be afraid. Just give it ___ try.|a|an|/
07-12|—Look! I made a bag ___ old clothes. —Well done.|with|in|on
07-14|—How does Yang Ling ___ now? —She ___ hungry.|feel; feels|feel; feel|feels; feels
07-29|—How ___ we go to the supermarket? —Let's go ___. It's a green way.|will; on foot|did; on foot|will; by car
07-39|—The new project is too ___ for me. —Don't be afraid. If you try ___ best, you can do it well.|difficult; your|easy; your|difficult; you
07-66|—Can you pick the apples for me? —Sorry, I can't ___ the tree.|climb up|pick up|grow up|eat up
07-67|—I can help you carry the heavy box, Tina. —___ Thank you.|It's very kind of you.|That's a good idea.|I'd love to.|You're welcome.
07-70|—My best friend has made his dream come true after years of hard work. —Great! ___|Where there is a will, there is a way.|One tree can't make a forest.|Many hands make light work.|A friend in need is a friend indeed.
07-84|—I find a Chinese Grouse（斑尾榛鸡）in my yard. What should I ___ it? —You should call the Forestry Bureau（林业局）.|do with|calm down|make for|get back
07-90|当你觉得朋友送你的礼物非常棒时，你可以说： ___|What a great gift!|I want that gift!|He likes his gift very much.|How much is the gift?
07-98|—___? —It was old and small. There were no art rooms.|How was your school before|How's your school now|Were there any new art rooms in your school|What was your life like in the past`,
`07-18|My brother ___ from his bike and hurt his leg yesterday.|fell|fall|falls
07-13|—What did you ___ for lunch? —I ___ some hamburgers.|eat; ate|ate; ate|eat; eat
07-15|My cousin ___ his cup. He was ___.|broke; sad|break; happy|breaks; sad
07-22|—My sister ___ afraid of dogs at an early age. —Me too.|was|is|were
07-26|He worked very hard, so he ___ the competition at last.|won|win|will win
07-31|When the wolf came, the boy ___ for help, but nobody ___.|cried; answered|shouted; watched|said; repaired
07-41|Long long ago, there ___ a house and three bears in the forest.|was|is|are
07-52|—___ you at the shopping centre just now? —No. I ___ to the bookshop.|Were; went|Are; go|Did; went|Were; was
07-64|Lucy's new pencil case is made with cloth. Her grandma ___ it for her.|made|make|making|makes
07-73|Long long ago, there ___ any rubbish in the river. The water ___ clean.|wasn't; was|was; was|weren't; was|were; wasn't
07-97|Mike took a bus to school yesterday, but his sister ___.|didn't|isn't|doesn't|can't`,
`03-1|Jimmy ___ (take) many photos three days ago.|took|take|takes
03-3|Nancy said, "Don't talk, Mike." Then he ___ (stop).|stopped|stops|stop
03-6|My father ___ (forget) my birthday last year.|forgot|forget|forgets
03-19|I ___ (get) a nice gift from my friend yesterday.|got|get|gets
03-23|My mother ___ (teach) me to cook last Sunday.|taught|teach|teaches
07-36|My hero is Li Bai. He ___ in 701 and ___ in 762.|was born; passed away|is born; passes away|passed away; was born
07-69|—You look nice in the red skirt, Miss Cook. —Oh, thank you. I ___ it ___ the internet.|bought; on|buy; from|bought; comes|buy; on
07-75|Simon ___ fruit skins on the ground just now. He should ___ them in the bin.|threw; put|throws; put|throws; putting|threw; puts
07-76|I ___ finish my homework last night, but I'll ___ it before lunch today.|didn't; finish|didn't; finished|don't; finish|don't; finished
07-86|Meng Xin was a poor man, ___ he never sold the sick ox to cheat people, ___ he got a good name.|but; so|so; but|and; but|or; so
07-92|—Dad, what ___ your life like ___? —I rode a bike to the factory. After work, I often watched a film with your mum.|was; in the past|is; now|was; now|is; in the past`,
`07-5|—___ you go plogging this weekend? —Yes, I will.|Will|Do|Are
07-1|Mr Green usually ___ his newspapers in the evening, but he ___ television tonight.|reads; will watch|reads; watch|read; watched
07-58|—I'd like to start exercising, but I'm afraid of getting hurt. —Mr White ___ a speech on sports safety this Friday. Why not go and listen to it?|will give|gives|gave|give
07-61|—We'll see a film ___. Would you like to come? —Sure, I'd like to.|tomorrow|yesterday|in the past|these days
07-77|He ___ busy this week. He ___ free next week.|is; will be|is; is|will; will be|will; is
07-80|—___ will Billy do to be strong? —He ___ more sport.|What; will do|How; does|What; does|When; does
03-7|I ___ (visit) Shanghai this weekend. Would you like to go with me?|will visit|visited|visits
03-12|They ___ (sell) many toys at the school fair tomorrow.|will sell|sold|sells
03-13|We ___ (see) an art show in the park next weekend.|will see|saw|sees
03-27|Tomorrow is sunny. We ___ (take) a walk in the park.|will take|took|takes
03-29|Will you still ___ (come) to Yunnan next spring? The weather is so fine here.|come|came|comes`,
`07-7|Confucius was a great ___. He taught many people.|teacher|scientist|doctor
07-4|Honesty is important. You should always ___.|tell the truth|tell lies|keep quiet
07-21|The boy wants to be a(n) ___ like Yuan Longping when he grows up.|scientist|inventor|singer
07-44|The girl is very ___. She always tells the ___.|honest; truth|clever; lie|poor; story
07-45|Yuan Longping is a great ___. He is known for developing ___ rice.|scientist; hybrid|farmer; silk|inventor; bamboo
07-47|Papermaking, gunpowder（火药）, printing（印刷术）and the ___ are the four great inventions of ancient China.|compass|telephone|train
07-93|1,000 years ago, Chinese people usually ___.|wrote characters（文字）with brushes|listened to the radio for news|paid on the smartphones|used electric（电的）lights at night
07-100|Cai Lun lived ___ the Han Dynasty and tried ___ cheap things to make paper.|in; to use|in; used|on; to use|on; using
03-9|Cai Lun was a great ___ (invent). He made cheap and good paper.|inventor|invent|invents
03-43|I want to be a great ___ (science) in the future.|scientist|science|scientific
07-3|We will ___ the play Mulan at the school hall.|act in|act on|act with`,
`07-8|I love to ___ my grandparents' home on weekends.|visit|visits|visiting
07-24|Great people never stop ___ to make life better for all.|trying|try|tried
07-28|We should try our best ___ English well.|to learn|learn|learning
07-62|Now people use AI apps ___ for help.|to ask|ask|asked|asking
07-65|Nancy wants to be a good pianist, so she practises ___ the piano every day.|playing|to play|played|play
07-71|I like ___ the new house, but my grandma ___.|living in; doesn't|live in; don't|living in; don't|living; doesn't
03-16|Anna practises ___ (sing) every morning.|singing|sing|sings
03-51|My brother is good at ___ (jog).|jogging|jog|jogs
03-67|My sister practises ___ (dance) every day.|dancing|dance|dances
03-79|Thanks for ___ (feed) the dog for me.|feeding|feed|feeds
03-49|We should ___ (recycle) bags to protect the Earth.|recycle|recycled|recycling`,
`07-9|Don't drop rubbish on the floor. You should put it ___ the bin.|in|on|behind
07-16|To go green, we should ___ the tap when we brush our teeth.|turn off|turn on|turn up
07-27|—What can we do ___ old plastic bottles? —We can send them to the ___ centre.|with; recycling|to; recycle|for; recycling
07-30|—You ___ eat up all the food on your plate. Don't ___ it. —OK, Miss Wang.|should; waste|shouldn't; waste|will; throw
07-33|He is ___ water. Let's stop him. We should reuse water ___ things.|wasting; to clean|wasted; clean|saving; to clean
07-35|___ can be recycled, so we should put them in the ___ bin.|Plastic bottles; blue|Banana skins; green|Old clothes; grey
07-40|Which of the following is NOT a good way to help the Earth?|We can use more plastic products, such as plastic straws and bags.|We can pick up rubbish and stop cutting down too many trees.|We can use clean energy like wind and solar power instead of coal and oil.
07-42|To keep our city clean and beautiful, I'll ___ rubbish and I won't ___ on the walls.|pick up; draw|throw; draw|pick up; clean
07-43|To live a green life, we should save ___ and ___.|water; electricity|paper; rubbish|taps; lights
07-55|We shouldn't ___ paper. We can use paper ___ things.|waste; to make|waste; make|save; to make|save; make
07-79|If you want to live a green life, you can ___. ①brush your teeth before bedtime ②use both sides of the paper ③ride a bike to school ④plant trees on Tree Planting Day|②③④|①③④|①②③|①②④`,
`07-11|___ nice the picture is!|How|What|Who
07-51|___ big the fish are! ___ great fun!|How; What|How; What a|What; What|How; How
07-68|Look at the shop window. ___ nice bread!|What|How a|What a|How
07-85|Today is Bobby's birthday. ___ nice cake!|What a|What|How a|How
07-87|Mary got good grades（成绩）at school. ___ excited she is!|How|What a|How a|What
07-88|What fine ___ it is! Let's enjoy the sunshine together.|weather|day|park|season
07-89|—Sarah, do you like my painting? —Yes. ___! I like it very much.|How beautiful|What beautiful painting|How a beautiful painting|What beautiful
03-34|How ___ (good) the girls are dancing! They look like fairies（小精灵）.|well|good|better
03-35|What ___ (a) exciting dragon boat race! I'm so excited!|an|a|the
03-36|—How ___ (slow) the snail walks! —Yes. But he has tried his best.|slowly|slow|slower
03-37|How wonderful the Great Wall ___ (be)! I want to visit it some day.|is|are|be`,
`07-19|Ten years ago, my mother went to the supermarket and paid ___ cash.|in|on|by
07-6|5G provides high-speed wireless（无线的）Internet and ___ the Internet of Things （物联网）possible.|makes|is|become
07-20|In the past, people read paper books. Now many people read ___.|e-books|storybooks|picture books
07-57|—Hi, Judy. You look pretty in this blue blouse. —Thank you. It's made ___ silk and it was made ___ Suzhou.|of; in|from; in|of; from|from; of
07-60|—Look! The lights in the AI lab are still on. —It must be Mr Li. He's ___ the new 5G smart campus project these days.|working on|looking on|turning on|putting on
07-91|Mary usually buys things ___ shops, but her sister likes doing shopping ___ the internet.|from; on|for; on|from; in|in; in
07-94|Mobile payment（移动支付）is very popular nowadays. You can even bring your ___ close to the payment terminal and“碰一碰” to make the payment.|smartphone|email|cash|e-book
07-95|Many years ago, Lily ___ to work. With the development of public transportation, she usually ___ the metro to work now.|walked; takes|walks; takes|walked; is taking|walk; take
07-96|Nancy ___ cook four years ago, but now she ___ cook for her parents.|couldn't; can|could; can|can't; can|couldn't; can't
03-11|The boy behind me ___ (write) a letter now.|is writing|write|wrote
03-53|They ___ (finish) studying Project 2 next week.|will finish|finished|finishes`,
`07-49|I drew a beautiful picture ___ my mother ___ her birthday.|for; on|to; in|for; at
07-32|Helen ___ early every day. But she ___ late this morning.|gets up; was|gets up; will be|got up; was
07-34|Mr Green ___ a bus to work, but now he ___ to work.|took; walks|takes; walks|took; walked
07-37|My mother and father ___ like playing ping-pong. And I like it ___.|both; too|don't; also|all; too
07-50|The candles are burning. Please ___.|blow them out|blow out them|blow it out
07-59|—Everyone should build the good habit of saving food. —I agree. So I always ___ the food I order.|eat up|blow out|pick up|look after
07-72|There are some newspapers under the tea table. We should ___.|pick them up|pick it up|pick up them|pick up it
07-74|Helen always ___ home with Mike. They talk happily all the way.|walks|walked|walks to|walked to
07-78|Don't ___ the broken radio as waste. Let's ___ it together.|sell; repair|selling; repair|sell; to repair|selling; to repair
07-82|___ old towels（毛巾）to make a doll. It's a good way to reuse ___ things.|Use; used|To use; use|Use; using|To use; reused
07-83|—What a beautiful bag! —Yes! It ___ my old T-shirts.|is made with|make of|made with|is make of`
].map(s=>s.split('\n').map(line=>{
 const [source,...row]=line.split('|')
 row.source=source
 return row
}))
lessons[6]=skySets.map(set=>set[0])
