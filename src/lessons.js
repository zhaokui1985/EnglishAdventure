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
We arrived after Lily. Who came first?|Lily|We did.|At the same time.`,
`The ship leaves at nine. It is ten to nine. Minutes left?|10|9|50
Leo lent Mia a map. Who borrowed it?|Mia|Leo|Both
The bridge is closed until Friday. Can we cross on Thursday?|No.|Yes.|Only at noon.
The sun rose before we woke up. What happened first?|Sunrise|We woke up.|They happened together.
The village has no shops. Where can we buy food?|In another town.|In a village shop.|Nowhere on Earth.
Unless it rains, we will fly. It is sunny. What will we do?|Fly|Stay home|Swim
The engine needs repair. It is ___.|broken|perfect|newly fixed
The well was empty. We could not get ___.|water|sunlight|air
Thunder followed lightning. What came first?|Lightning|Thunder|Neither
We have lived here ___ 2020.|since|for|at
Which is a polite request?|Could you help me, please?|Go away!|I helped you.
Only pilots may enter. Jo is a pilot. May Jo enter?|Yes.|No.|Only at night.`
].map(s=>s&&s.split('\n').map(row=>row.split('|')))

// Stable IDs: first 12 are the original stations. Append rows within each topic.
const skyTopics=['时间与行程','物主与代词','问路与交通','一般过去时','比较与数量','将来计划','职业与爱好','生活与健康','天气与因果','时间介词','情景交际','阅读推理']
const skySets=[
`It is 7:45. It is a quarter ___ eight.|to|past|at
The ferry leaves at 6:30. Read the time.|half past six|half past seven|six thirteen
Boarding starts at 8:10 and ends at 8:30. How long is it?|20 minutes|30 minutes|40 minutes
Our flight takes two hours. We leave at noon and stay in the same time zone. When do we land?|2 p.m.|2 a.m.|10 a.m.
The next boat comes in fifteen minutes. It is 9:50 now.|10:05|9:65|10:15
___ does the trip take? About an hour.|How long|How often|How many
The first bus leaves at 06:15. Which passenger is early?|Sam at 06:05|Jo at 06:20|Kim at 06:25
Today is Tuesday. We sail the day after tomorrow. When?|Thursday|Wednesday|Monday
The train runs every ten minutes from 8:00. Which is a departure time?|8:20|8:15|8:25
Our flight is delayed by an hour. It was due at five. When is it due now?|Six|Four|Five`,
`This ticket belongs to me. It is ___.|mine|my|me
Is this ___ compass, Lucy?|your|yours|you
The twins have a map. ___ map is blue.|Their|Theirs|They
I cannot find my keys. Have you seen ___?|them|they|their
This bag is not yours. It is ___. (她的)|hers|her|she
Tom and I made the model. ___ made it together.|We|Us|Our
Please give ___ the star chart. (给他)|him|he|his
The robot lost ___ left arm.|its|it's|it
Those seats belong to us. They are ___.|ours|our|us
___ telescope is this? It is Ben’s.|Whose|Who|Where`,
`Turn left ___ the traffic lights.|at|of|to
We usually go to school ___ foot.|on|by|in
The museum is between the bank ___ the park.|and|or|but
How do you get to the island? ___ boat.|By|On a foot|With a walk
The light is red. What must we do?|Stop and wait.|Run across.|Drive faster.
Face north and turn right. Which way are you facing?|East|West|South
Walk straight for two blocks. Do you need to turn?|No.|Yes, twice.|Yes, once.
The library is next ___ the post office.|to|at|from
We must wear helmets when we ride our ___.|bikes|desks|shoes
___ is the station? Opposite the cinema.|Where|When|Whose`,
`We ___ a kite yesterday.|flew|fly|flying
Did you ___ the sunrise this morning?|see|saw|seeing
I ___ at home last Sunday.|was|am|were
They ___ not at school yesterday.|were|was|are
She ___ a letter last night.|wrote|writes|write
He did not ___ his camera.|bring|brought|brings
What ___ you do last weekend?|did|do|are
We ___ lots of photos on our trip last year.|took|take|taking
Mum ___ me a story before bed last night.|told|tell|tells
I hurt my knee when I ___ off my bike yesterday.|fell|fall|fallen`,
`The tower is ___ than the tree.|taller|tall|tallest
One bag weighs 5 kg and the other weighs 3 kg. How much heavier is the first?|2 kg|8 kg|3 kg
Which is ___, a mouse or an elephant?|bigger|biggest|big
How ___ milk is left?|much|many|few
There are ___ apples today than yesterday. (更少)|fewer|less|few
Of the three hills, this one is the ___. (最高)|highest|higher|high
Sam is 12. Li is 11. Li is ___ than Sam.|younger|older|taller in age
My rope is 2 m long. Yours is 150 cm. Which is longer?|Mine|Yours|They are equal.
This puzzle is ___ difficult than that one.|more|most|many
Two tickets cost ten coins in total. Each costs the same. How much is one?|Five coins|Ten coins|Twenty coins`,
`We are going to ___ a new kite tomorrow.|make|made|making
What ___ she going to do tonight?|is|are|am
They ___ going to visit the museum next week.|are|is|am
I will ___ you after lunch.|call|called|calling
Will it rain tomorrow? Yes, it ___.|will|does|is
If it rains tomorrow, we ___ stay inside. (将会)|will|did|were
I am going to the cinema. What will I probably do there?|Watch a film.|Catch a train.|Buy a plane.
Let’s ___ our picnic for Sunday.|plan|plans|planning
We will not fly today. Choose the short form of will not.|won’t|wasn’t|don’t
Where are you going this afternoon?|To the park.|At three.|With my sister.`,
`My uncle flies planes. He is a ___.|pilot|cook|farmer
She likes ___ model planes.|making|make|makes
What does your father do? He ___ sick people in a hospital.|helps|help|helping
A person who studies science is a ___.|scientist|singer|driver
My brother wants to ___ an engineer.|be|is|being
Does she ___ stamps?|collect|collects|collected
He works on a fishing boat and catches fish. He is a ___.|fisherman|postman|teacher
I enjoy ___ stories in English.|reading|read|reads
Who repairs broken engines?|A mechanic|A dancer|A waiter
What is your hobby?|Playing chess.|At the airport.|Every day.`,
`I have a toothache. I should see a ___.|dentist|pilot|painter
You should ___ your hands before eating.|wash|washed|washing
I am thirsty. May I have some ___?|water|rice|bread
There ___ some juice in the bottle.|is|are|were
How often do you exercise?|Twice a week.|For two hours.|At the gym.
It is cold outside. Put ___ your coat.|on|up|away from
I feel tired because I slept for only three hours. What do I need?|More rest|Less sleep|More homework
We have no clean water. Is the water safe to drink?|No.|Yes.|Only on Sundays.
My friend feels sad. I want to cheer ___ up. (她)|her|she|hers
You must ___ both ways before crossing the road.|look|looks|looking`,
`The path is wet ___ it rained last night.|because|but|or
It was very windy, ___ we could not fly safely.|so|because|if
We cannot see far in thick ___.|fog|sunshine|heat
It is snowing. Which should I take to keep my hands warm?|Gloves|Sunglasses|Sandals
The sun is shining. It is a ___ day.|sunny|sun|suns
What is the weather like today?|It is cloudy.|It is Monday.|It is noon.
The wind blew my hat away. Why did I lose my hat?|It was windy.|It was dry.|It was dark.
Water turns into ice when it ___.|freezes|boils|melts
It is raining hard. Take an umbrella to stay ___.|dry|wet|hungry
First it rained. Then the sun came out. What happened last?|The sun appeared.|Rain began.|It snowed.`,
`The bell rings ___ seven o’clock.|at|in|on
Our class meets ___ Monday mornings.|on|at|in
My birthday is ___ July.|in|at|on
We waited ___ two hours.|for|since|at
The gate opens ___ midnight.|at|in|on
We travelled there ___ 2025.|in|on|at
They arrived ___ the morning of May 1st.|on|in|at
The shop is open from nine ___ five.|to|on|for
Finish the task ___ Friday at the latest.|by|since|from
I usually read ___ the evening.|in|on|at`,
`Thank you for your help!|You’re welcome.|I’m twelve.|It’s blue.
I’m sorry I broke your pencil. Which reply accepts the apology?|That’s all right.|Good morning.|Here is the time.
May I borrow your ruler? Which reply gives permission?|Of course.|No, you can’t.|I don’t know the time.
How much is this ticket?|Ten yuan.|Ten minutes.|Ten metres.
Would you like some tea? Which reply politely refuses?|No, thank you.|Yes, please.|I love tea, please pour some.
Nice to meet you.|Nice to meet you, too.|It’s near the bank.|I go by bus.
You didn’t hear the question. What can you say?|Could you say that again?|How old are you?|See you tomorrow.
Your friend is ill. What can you say?|Get well soon!|Happy New Year!|Good luck in the race!
Can I help you? You want to buy a postcard.|I’d like a postcard, please.|I’m fine at school.|The bus is late.
Let’s go skating. Which reply shows agreement?|Great idea!|Sorry, I can’t.|Maybe another day.`,
`Amy arrived before Ben. Ben arrived before Jo. Who arrived last?|Jo|Ben|Amy
The king has two sons. Each son has one sister. How many children does he have?|Three|Four|Two
Only the blue key opens the gate. Sam has a red key. Can he open it with his key?|No.|Yes.|Only at night.
All the stars in this box are gold. I take one star from it. What colour is it?|Gold|Blue|Red
The shop closes on Mondays. Today is Monday. Can we shop there today?|No.|Yes.|Only at noon.
Lily gave two of her five coins to Tim. How many does Lily have left?|Three|Seven|Two
Kim is taller than May but shorter than Bo. Who is tallest?|Bo|Kim|May
The sign says: No food or drinks. Which item is allowed by this rule?|A book|A sandwich|Juice
The last boat left at six. We reached the dock at 6:10. Did we miss it?|Yes.|No.|We were early.
There are only red and blue flags. This flag is not red. What colour is it?|Blue|Green|Red`
].map((s,i)=>[lessons[6][i],...s.split('\n').map(row=>row.split('|'))])
