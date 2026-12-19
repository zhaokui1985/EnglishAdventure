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
