// RWS 78 张牌的数据快照。来源、版本和修改记录见 DATA-LICENSE.md。
import type { TarotCard } from './types.js';

export const DECK_DATA: readonly TarotCard[] = [
  {
    "id": "the-fool",
    "name": "愚人",
    "nameEn": "The Fool",
    "arcana": "major",
    "suit": null,
    "number": 0,
    "rank": null,
    "aliases": [
      "愚者"
    ],
    "imagery": "青年携行囊走近崖边，白犬跟在脚下，远处是积雪的山峰。",
    "overview": "愚者常与开放、好奇以及踏入陌生领域的第一步相关。它并不保证每次尝试都会顺利，而是邀请你在面对可能性时，同时带上勇气与觉察。",
    "upright": "新阶段向你打开。带着好奇迈出第一步，同时为探索留出余地。",
    "reversed": "冲动前进和迟迟不敢开始都可能遮住选择。先检查风险与准备程度。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktar00.htm"
  },
  {
    "id": "the-magician",
    "name": "魔术师",
    "nameEn": "The Magician",
    "arcana": "major",
    "suit": null,
    "number": 1,
    "rank": null,
    "aliases": [
      "魔法师"
    ],
    "imagery": "桌上摆着四个花色的器物。魔术师一手举杖、一手指地。",
    "overview": "魔术师常与自主行动、技巧和有意识的专注联系在一起。它并不意味着只要有愿望就能左右结果，而是可以帮助你看见自己已掌握的能力、手边可用的资源，以及哪些投入可能带来切实进展。",
    "upright": "把已有技能和资源集中起来，让清晰的意图落实成一次行动。",
    "reversed": "分心、夸大能力或操控会妨碍行动。先找出手上的资源为什么没发挥作用。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktar01.htm"
  },
  {
    "id": "the-high-priestess",
    "name": "女祭司",
    "nameEn": "The High Priestess",
    "arcana": "major",
    "suit": null,
    "number": 2,
    "rank": null,
    "aliases": [
      "女教皇",
      "女教主"
    ],
    "imagery": "女祭司坐在黑白两柱之间，持卷，脚边有月牙，身后是石榴帷幕。",
    "overview": "女祭司常与静心、保留以及尚未明朗的事物相关。这张牌可以邀请你留意内心的感受，但不必把它当成事实。给自己一点时间，分辨当下的感受、已经掌握的信息，以及仍需沟通或查证的部分。",
    "upright": "容许信息暂时不完整。安静观察，分辨直觉和已经核实的线索。",
    "reversed": "焦虑或成见容易盖过直觉。先给已有猜测找证据，别急着认定隐情。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktar02.htm"
  },
  {
    "id": "the-empress",
    "name": "皇后",
    "nameEn": "The Empress",
    "arcana": "major",
    "suit": null,
    "number": 3,
    "rank": null,
    "aliases": [
      "女皇"
    ],
    "imagery": "皇后坐在麦穗与林木间，戴着星冠，身旁盾牌绘有金星符号。",
    "overview": "皇后常与关怀、创造力，以及让生活得到滋养的条件有关。这张牌并不是要你不断付出，而是邀请你留意什么能支撑自己的精力、什么带来真实的愉悦，以及接受帮助是否也和给予帮助一样重要。",
    "upright": "照料事物成长所需的条件，发挥创造力，也留出接受支持的空间。",
    "reversed": "察觉过度照顾、自我忽视或创意停滞，优先恢复自己的精力与边界。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktar03.htm"
  },
  {
    "id": "the-emperor",
    "name": "皇帝",
    "nameEn": "The Emperor",
    "arcana": "major",
    "suit": null,
    "number": 4,
    "rank": null,
    "aliases": [
      "帝王"
    ],
    "imagery": "皇帝身披铠甲和红袍，坐在饰有羊首的石座上，手执权杖和宝球。",
    "overview": "皇帝牌常与秩序、责任以及权威如何运用有关。它并不是要求你事事掌控，而是可以帮助你看清哪些界限有助于守住优先事项，以及哪些时候合作和调整会更有效。",
    "upright": "用稳定的结构和清楚的职责支持行动，将规则与界限变得可执行。",
    "reversed": "僵化和控制欲都可能妨碍协作。检查哪里需要放权、协商或重新分工。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktar04.htm"
  },
  {
    "id": "the-hierophant",
    "name": "教皇",
    "nameEn": "The Hierophant",
    "arcana": "major",
    "suit": null,
    "number": 5,
    "rank": null,
    "aliases": [
      "祭司长"
    ],
    "imagery": "教皇坐在双柱间举手祝祷，两名侍从跪在交叉的钥匙前。",
    "overview": "教皇常与通过共同习俗、老师和社群获得的学习有关。这张牌可以让你留意哪些关系与制度带来了联结，同时也给你空间判断它们是否仍然适合自己。你可以借此思考，哪些东西想继续传承，哪些又可以重新理解。",
    "upright": "通过师承、传统或团体规范获得指引，并理解共同规则为什么存在。",
    "reversed": "检视不再适用的习惯和权威，给独立判断以及不同做法留出空间。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktar05.htm"
  },
  {
    "id": "the-lovers",
    "name": "恋人",
    "nameEn": "The Lovers",
    "arcana": "major",
    "suit": null,
    "number": 6,
    "rank": null,
    "aliases": [
      "情侣"
    ],
    "imagery": "一对男女立在天使下方，背景是山、树和蛇。",
    "overview": "恋人牌与联结、共同价值观以及需要坦诚面对的选择有关。在感情问题中，它可以邀请你思考双方如何相处，但无法证实对方的心意，也不保证关系会走向某种结果。",
    "upright": "面对与关系、价值观有关的选择，把真实意愿带进承诺和沟通。",
    "reversed": "价值分歧或投入不对等浮出水面。先确认双方各自愿意承担什么。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktar06.htm"
  },
  {
    "id": "the-chariot",
    "name": "战车",
    "nameEn": "The Chariot",
    "arcana": "major",
    "suit": null,
    "number": 7,
    "rank": null,
    "aliases": [],
    "imagery": "战车上的人披甲持杖，车前是黑白两只斯芬克斯。",
    "overview": "战车常被解读为方向感与有目标的行动。当几件事同时牵扯你的精力时，它可以提醒你留意是什么在引导自己的步调。不要把持续前进当成必须继续的证明，不妨借这张牌看看，下一步是否契合你真正重视的事。",
    "upright": "目标明确后，协调彼此拉扯的力量，用纪律维持可控的推进。",
    "reversed": "方向分散或用力过猛让进展失控。把精力重新放到一个能够推进的目标。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktar07.htm"
  },
  {
    "id": "strength",
    "name": "力量",
    "nameEn": "Strength",
    "arcana": "major",
    "suit": null,
    "number": 8,
    "rank": null,
    "aliases": [],
    "imagery": "女子俯身接触狮子的嘴，头顶有无限符号。",
    "overview": "力量牌常被理解为一种沉稳回应的练习：面对强烈情绪或困难处境时，不让一时的急迫替你决定下一步。它并不是要你压抑愤怒或忍受伤害，而是邀请你留意什么需要照顾、哪里需要设下界限，以及怎样的回应符合自己的价值观。",
    "upright": "靠耐心、勇气与自制稳定局势。温和而持续的做法也能发挥力量。",
    "reversed": "压抑、恐惧或缺乏信心会使反应失衡。先处理疲惫，再回应压力。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktar08.htm"
  },
  {
    "id": "the-hermit",
    "name": "隐士",
    "nameEn": "The Hermit",
    "arcana": "major",
    "suit": null,
    "number": 9,
    "rank": null,
    "aliases": [
      "隐者"
    ],
    "imagery": "灰袍老人持灯和手杖站在山巅，灯里照着六芒星。",
    "overview": "隐者常与有意识的沉淀、学习以及暂时远离喧闹有关。它可以提醒你放慢脚步，听听自己的判断；同时也让你留意，安静独处是在帮助你理清思路，还是让你更难开口求助。",
    "upright": "给自己一段有目的的独处时间，从既有经验中辨认下一步。",
    "reversed": "长期退到孤立中可能失去参照。看看是否借独处回避联结或行动。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktar09.htm"
  },
  {
    "id": "wheel-of-fortune",
    "name": "命运之轮",
    "nameEn": "Wheel of Fortune",
    "arcana": "major",
    "suit": null,
    "number": 10,
    "rank": null,
    "aliases": [
      "命运轮"
    ],
    "imagery": "轮子顶端坐着斯芬克斯，四角各有持书的有翼形象。",
    "overview": "命运之轮常与周期、境况变化，以及计划改变时我们的应对方式有关。它不保证好运降临，也不能解释事情为何发生。作为反思提示，它可以帮助你分辨哪些部分仍在自己影响范围内，以及何时需要耐心或灵活调整。",
    "upright": "辨认正在转换的周期和出现的机会，把握能够回应的部分。",
    "reversed": "外部条件变化或旧循环反复。减少对固定结果的依赖，调整可控的一步。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktar10.htm"
  },
  {
    "id": "justice",
    "name": "正义",
    "nameEn": "Justice",
    "arcana": "major",
    "suit": null,
    "number": 11,
    "rank": null,
    "aliases": [],
    "imagery": "端坐的人一手持衡秤，一手举直剑，两侧有石柱。",
    "overview": "正义牌常让人留意自己如何评估一件事，以及采用的标准是否一致。它不是来自外界的裁决，而是一个反思提示：分清事实与推测，看看自己在其中承担什么责任，再选择符合个人价值的回应。",
    "upright": "把事实、责任和后果放在一起权衡，以一致的尺度作判断。",
    "reversed": "信息失衡、成见或逃避责任会影响判断。先校正事实与所用标准。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktar11.htm"
  },
  {
    "id": "the-hanged-man",
    "name": "倒吊人",
    "nameEn": "The Hanged Man",
    "arcana": "major",
    "suit": null,
    "number": 12,
    "rank": null,
    "aliases": [
      "吊人",
      "倒悬人",
      "倒吊者",
      "The Hanged One"
    ],
    "imagery": "一个人单脚倒悬，另一条腿弯曲，头后有光环。",
    "overview": "当熟悉的应对方式不再奏效时，倒吊人可以成为一个反思提示。与其把暂停理解成只能等待，不如借此看看自己可能忽略了什么、为了维持现状正在放弃什么，以及哪些小选择仍由自己决定。",
    "upright": "暂缓推进，从原来不易看见的角度重审问题。",
    "reversed": "等待可能变成拖延，牺牲也可能失去目的。决定该继续等待还是打破僵局。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktar12.htm"
  },
  {
    "id": "death",
    "name": "死神",
    "nameEn": "Death",
    "arcana": "major",
    "suit": null,
    "number": 13,
    "rank": null,
    "aliases": [
      "死亡"
    ],
    "imagery": "持旗的骷髅骑士经过倒下的人物，远处两塔间露出太阳。",
    "overview": "死神牌通常与结束、过渡或放下有关，为变化腾出空间。它并不预言现实中的死亡，也不自动代表分手；具体含义仍取决于你的问题和整组牌面。",
    "upright": "接纳某一阶段已经结束，为新的阶段腾出位置。",
    "reversed": "依恋旧状态使改变迟迟无法完成。明确哪一项需要告别。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktar13.htm"
  },
  {
    "id": "temperance",
    "name": "节制",
    "nameEn": "Temperance",
    "arcana": "major",
    "suit": null,
    "number": 14,
    "rank": null,
    "aliases": [
      "调和"
    ],
    "imagery": "天使在两只杯间倒水，一脚踏水、一脚站地。",
    "overview": "节制牌常邀请人们在不同需求、习惯或观点之间寻找可行的步调。它不要求你立刻让一切都协调起来，而是帮助你留意：哪些小调整、一些时间或更清晰的界限，能让眼前的处境更容易应对。",
    "upright": "调和差异，找到可持续的节奏，用小幅试验把资源搭配起来。",
    "reversed": "警惕急于求成或投入失衡。先把强度调回能够维持的范围。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktar14.htm"
  },
  {
    "id": "the-devil",
    "name": "恶魔",
    "nameEn": "The Devil",
    "arcana": "major",
    "suit": null,
    "number": 15,
    "rank": null,
    "aliases": [
      "魔鬼"
    ],
    "imagery": "恶魔立于台座上，下方两人脖上系着松动的链条。",
    "overview": "恶魔牌常与执着、诱惑，以及我们不太愿意面对的内在部分相关。它并不是在评判你好坏，也不表示你无能为力；它可以邀请你看看什么持续吸引着你、为此付出了什么，以及仍有哪些选择。",
    "upright": "看见欲望、习惯或依赖如何限制选择，辨认可以松动的一环。",
    "reversed": "束缚开始松开，旧习也可能反复。给新的选择建立具体支撑。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktar15.htm"
  },
  {
    "id": "the-tower",
    "name": "高塔",
    "nameEn": "The Tower",
    "arcana": "major",
    "suit": null,
    "number": 16,
    "rank": null,
    "aliases": [
      "塔"
    ],
    "imagery": "闪电击中高塔并掀落塔冠，两人从塔上坠落。",
    "overview": "高塔牌常与突变、视角改变或需要重新审视的结构有关。它并不能证明灾难即将发生。可以借它思考已经确认的事实、需要关注的地方，以及哪些回应仍在自己掌控之中。",
    "upright": "突变让脆弱的结构显现。理清受影响的基础和可以重建的部分。",
    "reversed": "恐惧变化会拖着旧结构不放。先处理已经出现的小裂缝。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktar16.htm"
  },
  {
    "id": "the-star",
    "name": "星星",
    "nameEn": "The Star",
    "arcana": "major",
    "suit": null,
    "number": 17,
    "rank": null,
    "aliases": [
      "星辰"
    ],
    "imagery": "女子向岸地和水中倒水，夜空有一颗大星和七颗小星。",
    "overview": "星星牌常与希望、更新，以及经历压力后重新找回意义感有关。它并不保证处境会自行好转，而是邀请你留意什么能让自己恢复安定、为休息留出空间，并通过微小而持续的行动滋养灵感。",
    "upright": "在波动后恢复信心，在日常行动中照料仍可延续的希望。",
    "reversed": "失望遮住希望。把愿望缩小成一件今天可以重新投入的事。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktar17.htm"
  },
  {
    "id": "the-moon",
    "name": "月亮",
    "nameEn": "The Moon",
    "arcana": "major",
    "suit": null,
    "number": 18,
    "rank": null,
    "aliases": [
      "月"
    ],
    "imagery": "月下两塔夹着小路，犬和狼仰望天空，螯虾从水中爬出。",
    "overview": "月亮牌常与直觉、模糊，以及尚未完全明朗的事情有关。它可以提醒你留意情绪上的感受，但不要把感受直接当成事实。放慢脚步，分清观察与猜测，再依据更清楚的信息决定下一步。",
    "upright": "承认当下的模糊与不安，沿着可核对的细节寻找方向。",
    "reversed": "迷雾可能散开，也可能仍在否认不安。把可观察的细节和想象分开。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktar18.htm"
  },
  {
    "id": "the-sun",
    "name": "太阳",
    "nameEn": "The Sun",
    "arcana": "major",
    "suit": null,
    "number": 19,
    "rank": null,
    "aliases": [
      "日"
    ],
    "imagery": "孩子骑在白马上举旗，墙边向日葵盛开。",
    "overview": "太阳牌常与温暖、活力和愉悦感相关。它可以邀请你留意哪些事情正在顺利发生，让当下的好时刻真正沉淀下来，而不是每有一点成果就立刻设定下一个目标。它关注的是觉察与平衡，并不保证成功。",
    "upright": "清晰、活力和已经取得的成果都可以被看见。把好的进展表达出来。",
    "reversed": "喜悦或信心暂时受遮挡，也可能有过度乐观的成分。照看已经取得的小成果。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktar19.htm"
  },
  {
    "id": "judgement",
    "name": "审判",
    "nameEn": "Judgement",
    "arcana": "major",
    "suit": null,
    "number": 20,
    "rank": null,
    "aliases": [
      "最后的审判",
      "Judgment",
      "Last Judgement"
    ],
    "imagery": "天使吹号，人们从打开的棺中起身，朝空中举手。",
    "overview": "审判牌常被视为一次回顾：看见一段经历带给自己的启发，并决定此刻什么值得关注。它不能确认唯一的“正确道路”，也不要求你戏剧性地重新开始。你可以借它留意自己的进步，辨认哪些已不再适合，并按自己的节奏迈出下一步。",
    "upright": "回顾行动造成的结果，根据新的认识明确接下来的责任和方向。",
    "reversed": "自责或反复怀疑会拖住回应。把真正可以修正的部分挑出来。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktar20.htm"
  },
  {
    "id": "the-world",
    "name": "世界",
    "nameEn": "The World",
    "arcana": "major",
    "suit": null,
    "number": 21,
    "rank": null,
    "aliases": [],
    "imagery": "舞者站在椭圆花环内，四角分别是人、鹰、狮与牛。",
    "overview": "世界牌常被视为一个回顾的时刻，让你看见持续努力后逐渐汇聚起来的成果。它不要求一切都完美收尾，而是可以邀请你留意学到了什么、还有哪些部分需要照料，并思考如何带着这段经历继续前行。",
    "upright": "看见阶段完成与经验整合，收束已经闭环的部分，并确认可延续的成果。",
    "reversed": "完成感受阻或最后一步搁置。给尚未收尾的事项一个明确交代。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktar21.htm"
  },
  {
    "id": "ace-of-wands",
    "name": "权杖一",
    "nameEn": "Ace of Wands",
    "arcana": "minor",
    "suit": "wands",
    "number": 1,
    "rank": "ace",
    "aliases": [
      "权杖1",
      "权杖A",
      "权杖首牌",
      "权杖王牌"
    ],
    "imagery": "云中伸出的手握着发芽的杖，远处有城堡和山丘。",
    "overview": "权杖一常被视为创意能量初现：一个值得探索的念头、冲动或可能性。火花还不是完整计划，后续发展也取决于你选择如何回应。这张牌可以帮助你留意，哪些兴趣正等待一个实际的出口。",
    "upright": "新的想法和动力出现。选一个能快速验证的小动作。",
    "reversed": "火花被延误、耗尽或缺方向。区分缺资源和暂时没有兴趣。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktwaac.htm"
  },
  {
    "id": "two-of-wands",
    "name": "权杖二",
    "nameEn": "Two of Wands",
    "arcana": "minor",
    "suit": "wands",
    "number": 2,
    "rank": "two",
    "aliases": [
      "权杖2"
    ],
    "imagery": "城垛间的人手持小地球，身旁立着两根权杖。",
    "overview": "权杖二常被视为一个向熟悉领域之外张望、同时留意已有基础的时刻。它可以帮助你思考方向与规模，但不会替你决定是否前进。借由这张牌，你可以梳理自己想探索什么，以及需要哪些准备，才能让尝试更可行。",
    "upright": "把已有立足点和远方机会放在一起权衡，选定可以准备的方向。",
    "reversed": "对走出已知范围感到犹豫，或规划尚未接地。给选择补上现实条件。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktwa02.htm"
  },
  {
    "id": "three-of-wands",
    "name": "权杖三",
    "nameEn": "Three of Wands",
    "arcana": "minor",
    "suit": "wands",
    "number": 3,
    "rank": "three",
    "aliases": [
      "权杖3"
    ],
    "imagery": "披风人立于岸边，三根权杖在四周矗立，远处海面有船。",
    "overview": "权杖三常与跳出眼前事务、思考投入将通向何处有关。它可以邀请你拓宽视角，但不保证某种结果。留意已经开始的事情、尚不确定的部分，以及根据目前掌握的信息，哪一步最适合现在采取。",
    "upright": "计划已经展开。留意外界回应，据此安排下一阶段的扩展。",
    "reversed": "进度比预期慢，或规模和时间估错。清点现有准备与外界制约。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktwa03.htm"
  },
  {
    "id": "four-of-wands",
    "name": "权杖四",
    "nameEn": "Four of Wands",
    "arcana": "minor",
    "suit": "wands",
    "number": 4,
    "rank": "four",
    "aliases": [
      "权杖4"
    ],
    "imagery": "四根权杖支撑花果拱门，两人举花，城墙在后方。",
    "overview": "权杖四常与共同的喜悦、归属感，以及让人安定下来的支持有关。它可以邀请你留意什么让一个地方或群体显得温暖，同时也提醒你：庆祝的时刻并不代表所有顾虑都已消失。",
    "upright": "阶段性的稳定值得庆祝。维持使合作、归属或安顿成为可能的条件。",
    "reversed": "庆祝或安顿可能延迟，参与者的感受也可能不同。澄清大家如何参与。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktwa04.htm"
  },
  {
    "id": "five-of-wands",
    "name": "权杖五",
    "nameEn": "Five of Wands",
    "arcana": "minor",
    "suit": "wands",
    "number": 5,
    "rank": "five",
    "aliases": [
      "权杖5"
    ],
    "imagery": "五人手持长杖，动作交错。",
    "overview": "权杖五可以让你留意不同意见、彼此竞争的做法，以及寻找共同点所需的努力。它不会替你判定谁对谁错，也不代表每场争论都有价值。可以借这张牌看看争论的焦点是什么、你重视什么结果，以及当下的沟通方式是否有助于实现它。",
    "upright": "多方意见与竞争同时出现。用清楚的规则把摩擦变成练习或试探。",
    "reversed": "冲突可能被压下或正在缓和。区分有用的争论与消耗，寻找可谈的共同点。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktwa05.htm"
  },
  {
    "id": "six-of-wands",
    "name": "权杖六",
    "nameEn": "Six of Wands",
    "arcana": "minor",
    "suit": "wands",
    "number": 6,
    "rank": "six",
    "aliases": [
      "权杖6"
    ],
    "imagery": "骑手戴着桂冠，权杖也系着花环，其他人跟在身旁。",
    "overview": "权杖六让人留意自己被看见时的感受。你可以借此观察自己为哪些事情付出过、哪些人的反馈对你有参考价值，以及能否在听取他人意见的同时，也用自己的标准看待进步。",
    "upright": "已有表现获得认可。确认成果的缘由，也承认协作给予的帮助。",
    "reversed": "对认同的依赖使信心摇摆。用实际成果重新衡量进度。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktwa06.htm"
  },
  {
    "id": "seven-of-wands",
    "name": "权杖七",
    "nameEn": "Seven of Wands",
    "arcana": "minor",
    "suit": "wands",
    "number": 7,
    "rank": "seven",
    "aliases": [
      "权杖7"
    ],
    "imagery": "一人站在高处持杖抵挡，下方六根权杖朝他伸来。",
    "overview": "权杖七可以让你留意那些感到受挑战、需要说明立场的时刻。它邀请你想想什么值得守护，以及自己的回应是否仍为有效沟通留有空间。坚持一项价值观，并不意味着要把每个不同意见都视为威胁。",
    "upright": "守住争取到的位置，分辨要坚持的边界和可以商量的细节。",
    "reversed": "持续防守造成疲惫或反应过度。决定哪些立场值得投入。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktwa07.htm"
  },
  {
    "id": "eight-of-wands",
    "name": "权杖八",
    "nameEn": "Eight of Wands",
    "arcana": "minor",
    "suit": "wands",
    "number": 8,
    "rank": "eight",
    "aliases": [
      "权杖8"
    ],
    "imagery": "八根权杖沿同一方向飞过河岸和天空。",
    "overview": "权杖八常与节奏、协调以及接连到来的信息有关。行动很快，并不等于你必须匆忙决定。这张牌可以邀请你留意哪些事情已经开始推进，确认自己是否理解现状，再选择把注意力放在哪里。",
    "upright": "行动或消息提速。确定优先次序，让沟通跟上节奏。",
    "reversed": "延迟或沟通错位拖住进展。先把信息与时间表对齐。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktwa08.htm"
  },
  {
    "id": "nine-of-wands",
    "name": "权杖九",
    "nameEn": "Nine of Wands",
    "arcana": "minor",
    "suit": "wands",
    "number": 9,
    "rank": "nine",
    "aliases": [
      "权杖9"
    ],
    "imagery": "头缠绷带的人扶住一根杖，身后竖立八根。",
    "overview": "权杖九常与持续努力后的韧性和警觉有关。它并不是要你靠不停坚持来证明自己。作为反思提示，它可以帮助你看看哪些事仍然重要、当前精力允许做到什么，以及怎样设定适度的边界，让努力能够持续下去。",
    "upright": "已经消耗过力气，仍能守住所需的目标，靠近支持并保存体力。",
    "reversed": "长期提防造成人困乏或易退让。休息后重新估计实际压力。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktwa09.htm"
  },
  {
    "id": "ten-of-wands",
    "name": "权杖十",
    "nameEn": "Ten of Wands",
    "arcana": "minor",
    "suit": "wands",
    "number": 10,
    "rank": "ten",
    "aliases": [
      "权杖10"
    ],
    "imagery": "一人抱着十根权杖，弯腰朝城镇走去。",
    "overview": "权杖十常让人留意自己承担了多少，以及这些努力究竟为了什么。它可以邀请你诚实地盘点责任、界限和优先顺序。这张牌并不是要你独自处理一切，而是提醒你思考哪些事情值得投入精力，以及是否需要调整做法。",
    "upright": "责任集中让人负重。找出最值得处理的事，安排分担。",
    "reversed": "不必要的负担可以卸下，硬扛只会让它加重。练习委托或拒绝。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktwa10.htm"
  },
  {
    "id": "page-of-wands",
    "name": "权杖侍从",
    "nameEn": "Page of Wands",
    "arcana": "minor",
    "suit": "wands",
    "number": 11,
    "rank": "page",
    "aliases": [
      "权杖侍者",
      "权杖侍童",
      "权杖随从"
    ],
    "imagery": "年轻侍从仰头端详权杖，身后起伏着沙丘。",
    "overview": "权杖侍从可以让你留意新兴趣，或尚在成形中的点子。与其把热情当作事情一定能成功的证明，不如把它当成进一步了解的理由。一次小尝试，能帮助你看清什么值得投入时间，什么还需要仔细核实。",
    "upright": "用好奇心接触新的消息或技能，让尝试成为探索的起点。",
    "reversed": "热情跳跃、准备不足或怕开始。以短小任务代替大承诺。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktwapa.htm"
  },
  {
    "id": "knight-of-wands",
    "name": "权杖骑士",
    "nameEn": "Knight of Wands",
    "arcana": "minor",
    "suit": "wands",
    "number": 12,
    "rank": "knight",
    "aliases": [],
    "imagery": "骑士举杖骑在腾跃的马背上，服装绘有火蜥蜴。",
    "overview": "权杖骑士常与主动、热情以及推动事情发生的意愿相关。作为反思提示，它可以帮助你留意精力投向何处，以及接下来的行动是否服务于真正重要的事，而不只是让自己一直忙碌。",
    "upright": "抓住行动的窗口，用热情和勇气推动计划。",
    "reversed": "急躁与方向频繁改变会消耗机会。给行动加上停顿和次序。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktwakn.htm"
  },
  {
    "id": "queen-of-wands",
    "name": "权杖王后",
    "nameEn": "Queen of Wands",
    "arcana": "minor",
    "suit": "wands",
    "number": 13,
    "rank": "queen",
    "aliases": [
      "权杖皇后",
      "权杖女王"
    ],
    "imagery": "女王持向日葵和权杖，脚前蹲着一只黑猫。",
    "overview": "权杖王后常与温暖、创造力和自我认同相关。这张牌可以邀请你留意什么让自己投入其中，以及你如何表达自己；至于要分享多少精力，仍由你决定。",
    "upright": "运用稳定的自信带动行动。承认自己的能量，也给别人表现的空间。",
    "reversed": "比较心和不安使信心摇摆。留意是否过度迎合或忽略了自己的界限。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktwaqu.htm"
  },
  {
    "id": "king-of-wands",
    "name": "权杖国王",
    "nameEn": "King of Wands",
    "arcana": "minor",
    "suit": "wands",
    "number": 14,
    "rank": "king",
    "aliases": [
      "权杖王"
    ],
    "imagery": "国王在饰有火蜥蜴的座位上持杖，脚边也有一只火蜥蜴。",
    "overview": "权杖国王常与愿景、信念和领导力相关。作为反思提示，它能帮助你留意自己如何运用影响力，以及所设定的方向是否给他人的想法留有空间。这张牌并不是对你性格的定论；如何带领他人，仍由你自己选择。",
    "upright": "把长期方向转成可带队执行的计划，并承担决策后果。",
    "reversed": "愿景脱离现实，或推进变成施压。重估条件，再给出可行安排。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktwaki.htm"
  },
  {
    "id": "ace-of-cups",
    "name": "圣杯一",
    "nameEn": "Ace of Cups",
    "arcana": "minor",
    "suit": "cups",
    "number": 1,
    "rank": "ace",
    "aliases": [
      "圣杯1",
      "圣杯A",
      "圣杯首牌",
      "圣杯王牌"
    ],
    "imagery": "云中之手托着溢水的圣杯，一只鸽子飞向杯口。",
    "overview": "圣杯一可以邀请你留意，哪些感受、关怀或创造力正在等待关注。它并不保证某段关系或某种结果，而是提醒你为重视的事留出空间，并思考想以怎样的方式表达。",
    "upright": "情感、灵感或联结开始流动。觉察并表达正在萌芽的感受。",
    "reversed": "感受难以表达或精力外流。先照料自己的情绪，再决定怎样给予。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktcuac.htm"
  },
  {
    "id": "two-of-cups",
    "name": "圣杯二",
    "nameEn": "Two of Cups",
    "arcana": "minor",
    "suit": "cups",
    "number": 2,
    "rank": "two",
    "aliases": [
      "圣杯2"
    ],
    "imagery": "两人面对面举杯，杯上有双蛇杖与有翼的狮首。",
    "overview": "圣杯二常让人留意一段联结如何通过倾听、清楚表达，以及为彼此的需要留出空间而建立。它可以对应恋爱、友谊或合作。它不能证明关系是否平等，但可以提醒你对照言语与行动，看看双方如何参与其中。",
    "upright": "互相回应的关系或合作有建立的可能。把期待和承诺说清楚。",
    "reversed": "联结不再对等，双方理解也可能有差异。用直接沟通核对期待。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktcu02.htm"
  },
  {
    "id": "three-of-cups",
    "name": "圣杯三",
    "nameEn": "Three of Cups",
    "arcana": "minor",
    "suit": "cups",
    "number": 3,
    "rank": "three",
    "aliases": [
      "圣杯3"
    ],
    "imagery": "三人在花果间举杯相庆。",
    "overview": "圣杯三常与友谊、归属感以及值得一起纪念的时刻相关。它可以引导你留意支持如何在群体中流动、谁在为他人留出空间，以及庆祝是否让人感到愉快，而非只是责任。这张牌适合用来反思，并不是对未来的预告。",
    "upright": "从朋友和共同庆祝中获得支持，享受可以分享的成就。",
    "reversed": "出现社交疲劳、小圈子或过量应酬。保留真正互相支持的联结。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktcu03.htm"
  },
  {
    "id": "four-of-cups",
    "name": "圣杯四",
    "nameEn": "Four of Cups",
    "arcana": "minor",
    "suit": "cups",
    "number": 4,
    "rank": "four",
    "aliases": [
      "圣杯4"
    ],
    "imagery": "树下的人没有回应眼前三杯，云中又递来第四杯。",
    "overview": "圣杯四常被解读为一段向内沉思的时刻，此时注意力可能不在眼前的选择上。它可以邀请你分辨：兴趣减退是否反映了真实意愿，还是你需要休息、理清思路，或换一种方式参与其中。",
    "upright": "倦怠或注意力过窄使机会看不清。先辨认不感兴趣的原因。",
    "reversed": "视野可能逐渐打开，也可能无目标地追新。挑一个值得回应的机会。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktcu04.htm"
  },
  {
    "id": "five-of-cups",
    "name": "圣杯五",
    "nameEn": "Five of Cups",
    "arcana": "minor",
    "suit": "cups",
    "number": 5,
    "rank": "five",
    "aliases": [
      "圣杯5"
    ],
    "imagery": "黑衣人望着倒下的三杯，身后仍立着两杯，远处有桥。",
    "overview": "圣杯五常与哀伤，以及为仍然拥有的事物留出空间有关。它并不是要你否认痛苦，也不要求你还没准备好就向前走。它可以提醒你承认失去，同时温和地留意身边仍可依靠的人、资源或日常习惯。",
    "upright": "承认失落，再看手边还有哪些资源和联结。",
    "reversed": "遗憾可能减轻，也可能反复困在旧事。先转向仍可行动的部分。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktcu05.htm"
  },
  {
    "id": "six-of-cups",
    "name": "圣杯六",
    "nameEn": "Six of Cups",
    "arcana": "minor",
    "suit": "cups",
    "number": 6,
    "rank": "six",
    "aliases": [
      "圣杯6"
    ],
    "imagery": "年长的孩子把装花的圣杯递给较小的孩子。",
    "overview": "圣杯六常让人留意记忆、熟悉感，以及过去的经历如何影响现在。它可以邀请你珍惜曾经重要的事，但不必认定过去更简单或更美好。你可以借这张牌看看，哪些特质值得带进眼前的关系与日常。",
    "upright": "回顾旧日记忆、善意和熟悉环境带来的支持。",
    "reversed": "美化过去或依恋旧事可能妨碍当下。重新判断现在真正需要什么。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktcu06.htm"
  },
  {
    "id": "seven-of-cups",
    "name": "圣杯七",
    "nameEn": "Seven of Cups",
    "arcana": "minor",
    "suit": "cups",
    "number": 7,
    "rank": "seven",
    "aliases": [
      "圣杯7"
    ],
    "imagery": "七杯浮在云中，杯里装着珠宝、城堡、蛇等形象。",
    "overview": "圣杯七常出现在多种可能同时吸引你注意的时候。生动的想法值得探索，但想象并不等于证据。这张牌可以帮助你说清自己想要什么，确认现实中有哪些条件，再做出选择；不必等到每个选项都显得完美才行动。",
    "upright": "选项很多，想象也丰富。把真能实施的机会和愿望分开。",
    "reversed": "可能从过多选择中清醒，也可能继续逃避。用一个现实条件缩小范围。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktcu07.htm"
  },
  {
    "id": "eight-of-cups",
    "name": "圣杯八",
    "nameEn": "Eight of Cups",
    "arcana": "minor",
    "suit": "cups",
    "number": 8,
    "rank": "eight",
    "aliases": [
      "圣杯8"
    ],
    "imagery": "夜里一人持杖离开八只杯，朝山地走去。",
    "overview": "当一件曾经很有意义的事需要重新审视时，圣杯八可以成为一个反思提示。它并不意味着离开才是唯一诚实的选择；你可以借此留意仍然重要的事、已经发生的变化，以及是否存在不同的参与方式。",
    "upright": "曾经投入的事可能无法满足当下需求，准备有意识地离开。",
    "reversed": "害怕离开或反复回头。问清留下与离开各自需要承担什么。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktcu08.htm"
  },
  {
    "id": "nine-of-cups",
    "name": "圣杯九",
    "nameEn": "Nine of Cups",
    "arcana": "minor",
    "suit": "cups",
    "number": 9,
    "rank": "nine",
    "aliases": [
      "圣杯9"
    ],
    "imagery": "抱臂而笑的人坐在九只圣杯前方。",
    "overview": "圣杯九常与享受、珍惜以及了解自己看重什么有关。与其把它当作心愿必定实现的保证，不如借它留意现有哪些事支持着你的状态，以及除了短暂的愉悦，你还想培养怎样的满足感。",
    "upright": "承认已有满足和阶段愿望的实现，看清何事确实使自己丰足。",
    "reversed": "表面的满足难以弥补内在缺口，享受也可能失去尺度。重新界定所求。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktcu09.htm"
  },
  {
    "id": "ten-of-cups",
    "name": "圣杯十",
    "nameEn": "Ten of Cups",
    "arcana": "minor",
    "suit": "cups",
    "number": 10,
    "rank": "ten",
    "aliases": [
      "圣杯10"
    ],
    "imagery": "一家人在彩虹般排列的十杯下举手，孩子在旁跳舞。",
    "overview": "圣杯十常让人关注那些让自己感到被接纳的关系与共同空间。它可以引导你思考，日常生活中的联结如何持续，而不只是停留在理想化的幸福图景里。借由这张牌，留意哪些关系滋养着你，以及一场坦诚的小对话能否带来帮助。",
    "upright": "共享的情感安定和归属值得经营。确认彼此真正重视的生活。",
    "reversed": "相处和理想图景有落差。少一些单方预设，谈清需要的支持。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktcu10.htm"
  },
  {
    "id": "page-of-cups",
    "name": "圣杯侍从",
    "nameEn": "Page of Cups",
    "arcana": "minor",
    "suit": "cups",
    "number": 11,
    "rank": "page",
    "aliases": [
      "圣杯侍者",
      "圣杯侍童",
      "圣杯随从"
    ],
    "imagery": "年轻侍从端着杯，一条鱼从杯口探头。",
    "overview": "圣杯侍从常与好奇、想象力和对细微感受的留意有关。它可以邀请你认真探索一个不寻常的想法，但不必把每种感受都当成事实。借这张牌留意什么引起了你的兴趣，再决定是否要把它付诸实践。",
    "upright": "温柔、好奇和新鲜感可以带来灵感。接纳有趣的意外。",
    "reversed": "情绪反应稚嫩、灵感受阻或沉入想象。先辨明感受再解释。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktcupa.htm"
  },
  {
    "id": "knight-of-cups",
    "name": "圣杯骑士",
    "nameEn": "Knight of Cups",
    "arcana": "minor",
    "suit": "cups",
    "number": 12,
    "rank": "knight",
    "aliases": [],
    "imagery": "骑士骑白马缓步走来，向前端着圣杯。",
    "overview": "圣杯骑士常与情感表达、想象力以及带着心意发出的邀请有关。这张牌可以让你留意情感是如何传达的，同时也提醒你看看：一个动人的想法，是否有持续、可观察的行动作为支撑。",
    "upright": "用富有想象力的方式提出邀约或表达关心，观察真实回应。",
    "reversed": "理想化或言行不一。用实际行动检验美好的承诺。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktcukn.htm"
  },
  {
    "id": "queen-of-cups",
    "name": "圣杯王后",
    "nameEn": "Queen of Cups",
    "arcana": "minor",
    "suit": "cups",
    "number": 13,
    "rank": "queen",
    "aliases": [
      "圣杯皇后",
      "圣杯女王"
    ],
    "imagery": "女王坐在水边，专注看着手上有盖的圣杯。",
    "overview": "圣杯王后常与细腻的情感觉察、慈悲心以及倾听内在感受有关。用于反思时，这张牌可以帮助你同时看见自己的感受与他人的需要，不把同理心变成必须承担一切或替别人做决定的责任。",
    "upright": "以同理和安静的观察照料感受，听见自己也尊重他人。",
    "reversed": "承担过多情绪会模糊界限。先回到自己的需求，留出恢复空间。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktcuqu.htm"
  },
  {
    "id": "king-of-cups",
    "name": "圣杯国王",
    "nameEn": "King of Cups",
    "arcana": "minor",
    "suit": "cups",
    "number": 14,
    "rank": "king",
    "aliases": [
      "圣杯王"
    ],
    "imagery": "国王稳坐海中石座，一手持杯，一手持杖。",
    "overview": "圣杯国王常被解读为情绪上的沉稳：即使感受强烈，也能留在当下，不让情绪替自己做所有决定。这张牌邀请你审慎回应，而非疏离情感；也提醒你留意，平静是真正的从容，还是把重要感受藏了起来。",
    "upright": "情绪有起伏时依然能稳定回应。在感受与决策之间留出一点距离。",
    "reversed": "平静可能掩盖压抑，也可能以情绪影响别人。练习诚实表达。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktcuki.htm"
  },
  {
    "id": "ace-of-swords",
    "name": "宝剑一",
    "nameEn": "Ace of Swords",
    "arcana": "minor",
    "suit": "swords",
    "number": 1,
    "rank": "ace",
    "aliases": [
      "宝剑1",
      "宝剑A",
      "宝剑首牌",
      "宝剑王牌",
      "剑一",
      "剑1",
      "剑A",
      "剑首牌",
      "剑王牌"
    ],
    "imagery": "云中之手直举宝剑，剑尖穿过带枝叶的冠冕。",
    "overview": "宝剑一可以让你留意自己如何形成并表达一个想法。它邀请你分清亲眼观察到的事与自己的推测，再考虑说出这些话会怎样影响相关的人。可以把它的主题当作反思提示，而不是某种解读必然正确的证明。",
    "upright": "辨清一个关键事实，让明确的想法和论据支持决断。",
    "reversed": "判断过早，思绪或沟通混乱。先定义问题，区分事实与推测。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktswac.htm"
  },
  {
    "id": "two-of-swords",
    "name": "宝剑二",
    "nameEn": "Two of Swords",
    "arcana": "minor",
    "suit": "swords",
    "number": 2,
    "rank": "two",
    "aliases": [
      "宝剑2",
      "剑二",
      "剑2"
    ],
    "imagery": "蒙眼者持两把交叉的剑坐在水边，夜空悬月。",
    "overview": "宝剑二可以让你留意一个难以面对的选择。它不会替你做决定，而是邀请你分辨已知的信息、内心的感受，以及自己可能正在回避的部分。把这些线索逐一理清，或许能帮助你更审慎地迈出下一步。",
    "upright": "两种立场相持。看看自己暂时不愿面对的是哪些信息。",
    "reversed": "无法再搁置的选择带来压力。先减少噪音，找能解除僵局的条件。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktsw02.htm"
  },
  {
    "id": "three-of-swords",
    "name": "宝剑三",
    "nameEn": "Three of Swords",
    "arcana": "minor",
    "suit": "swords",
    "number": 3,
    "rank": "three",
    "aliases": [
      "宝剑3",
      "剑三",
      "剑3"
    ],
    "imagery": "三把剑刺入一颗心，雨从灰色云层落下。",
    "overview": "宝剑三常被解读为与痛苦、坦诚看见现实和释怀有关。它不能告诉你另一个人的感受，也不能决定接下来会发生什么。用于自我反思时，它可以帮助你说清伤痛、辨认已知事实，并按照自己的节奏回应。",
    "upright": "承认令人难过的分离、话语或事实。给受伤的感受留位置。",
    "reversed": "难过开始松动，也可能因否认而反复。找可承担的方式表达并恢复。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktsw03.htm"
  },
  {
    "id": "four-of-swords",
    "name": "宝剑四",
    "nameEn": "Four of Swords",
    "arcana": "minor",
    "suit": "swords",
    "number": 4,
    "rank": "four",
    "aliases": [
      "宝剑4",
      "剑四",
      "剑4"
    ],
    "imagery": "石台上躺着合手的人，三剑挂在墙上，还有一剑贴着台侧。",
    "overview": "宝剑四常被解读为紧绷或思绪密集之后，有意停下来歇一歇。它可以提醒你，在承担下一项任务前为恢复留出空间，而不必把休息当作必须先完成所有事情才能得到的奖励。也可以借此看看，日常生活里怎样才算真正安静片刻。",
    "upright": "休息、退一步和恢复专注。给必要的暂停设立清晰边界。",
    "reversed": "休息不足却急于行动，或暂停变成停滞。检查自己准备恢复到哪一步。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktsw04.htm"
  },
  {
    "id": "five-of-swords",
    "name": "宝剑五",
    "nameEn": "Five of Swords",
    "arcana": "minor",
    "suit": "swords",
    "number": 5,
    "rank": "five",
    "aliases": [
      "宝剑5",
      "剑五",
      "剑5"
    ],
    "imagery": "一人拾剑，另外两人转身离开，地上还散着剑。",
    "overview": "宝剑五可以让人留意紧张关系、彼此竞争的优先事项，以及人们处理分歧的方式带来的影响。它并不裁定谁对谁错。用于反思时，这张牌可以帮助你看清什么比争辩输赢更重要，以及自己愿意参与怎样的交流。",
    "upright": "争胜可能损害关系和信任。先衡量赢一句话的实际代价。",
    "reversed": "和解机会出现，遗留怨气也可能重现。承认冲突造成的实际影响。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktsw05.htm"
  },
  {
    "id": "six-of-swords",
    "name": "宝剑六",
    "nameEn": "Six of Swords",
    "arcana": "minor",
    "suit": "swords",
    "number": 6,
    "rank": "six",
    "aliases": [
      "宝剑6",
      "剑六",
      "剑6"
    ],
    "imagery": "一人撑船载着两位乘客，六把剑立在船中。",
    "overview": "宝剑六常被解读为从紧张处境驶向更安稳状态的一段路。它可以提醒你留意哪些支持能让变化更容易承受，也承认离开一段艰难时期需要时间。这张牌不保证旅程轻松，而是邀请你想想，什么值得带在身边，什么可以暂时放下。",
    "upright": "从困难环境逐步过渡，承认仍带着一些尚未处理的负担。",
    "reversed": "转变受阻，或旧冲突跟着进入新环境。分清什么该带走、什么该处理完。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktsw06.htm"
  },
  {
    "id": "seven-of-swords",
    "name": "宝剑七",
    "nameEn": "Seven of Swords",
    "arcana": "minor",
    "suit": "swords",
    "number": 7,
    "rank": "seven",
    "aliases": [
      "宝剑7",
      "剑七",
      "剑7"
    ],
    "imagery": "一人悄悄拿走五把剑，营地里仍立着两把。",
    "overview": "宝剑七常与策略、隐私，以及人在难以直接表达时所做的选择有关。它可以帮助你分辨，暂时低调处理是在守护合理的边界，还是让情况变得含糊。这张牌不能说明别人心里怎么想；不妨借它厘清自己的做法与限度。",
    "upright": "策略与谨慎可以提供空间，同时计算绕行可能造成的后果。",
    "reversed": "隐瞒被看见、策略失灵或出现坦白的机会。用清楚的说明修正误判。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktsw07.htm"
  },
  {
    "id": "eight-of-swords",
    "name": "宝剑八",
    "nameEn": "Eight of Swords",
    "arcana": "minor",
    "suit": "swords",
    "number": 8,
    "rank": "eight",
    "aliases": [
      "宝剑8",
      "剑八",
      "剑8"
    ],
    "imagery": "蒙眼绑缚的女子站在八把剑之间，泥地另一侧有城堡。",
    "overview": "宝剑八可以提醒你分辨：哪些事情确实限制了自己，哪些感觉固定不变，可能源于恐惧、习惯或信息不足。它不会替你决定该怎么做。一次有帮助的解读，可以让你说清限制是什么，用眼前的事实核对，并找出仍能做出的小选择。",
    "upright": "分辨真实约束和自己默认的限制，从身边可以试探的一步开始。",
    "reversed": "视线恢复，束缚开始松动。留意旧想法给新机会增加的限制。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktsw08.htm"
  },
  {
    "id": "nine-of-swords",
    "name": "宝剑九",
    "nameEn": "Nine of Swords",
    "arcana": "minor",
    "suit": "swords",
    "number": 9,
    "rank": "nine",
    "aliases": [
      "宝剑9",
      "剑九",
      "剑9"
    ],
    "imagery": "一人夜里坐在床边掩面，墙上排着九把剑。",
    "overview": "宝剑九常与独处时不断加重的担忧有关，尤其是思绪反复打转的时候。它并不能证明你害怕的事情正在发生，而是可以邀请你停下来核对已知信息，并想想什么样的支持或安抚能帮助你面对当下。",
    "upright": "焦虑和反复思虑放大压力。说清所担心的事，辨别具体风险。",
    "reversed": "担忧可能开始缓解，或转为难以开口的压力。找可信的人分担。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktsw09.htm"
  },
  {
    "id": "ten-of-swords",
    "name": "宝剑十",
    "nameEn": "Ten of Swords",
    "arcana": "minor",
    "suit": "swords",
    "number": 10,
    "rank": "ten",
    "aliases": [
      "宝剑10",
      "剑十",
      "剑10"
    ],
    "imagery": "一人倒在地上，背上插着十把剑，远处地平线泛亮。",
    "overview": "宝剑十常被解读为精疲力竭、某个阶段走到尽头，或提醒你不必独自承担一场挣扎。它并没有规定接下来会发生什么。作为反思提示，它可以帮助你看清什么已经走到尽头、有哪些支持可用，并按自己的节奏为恢复留出空间。",
    "upright": "一段耗竭过程到了终点。承认结束并做好必要收尾。",
    "reversed": "正在从最低点恢复，或迟迟不愿停止旧做法。给恢复多一点时间。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktsw10.htm"
  },
  {
    "id": "page-of-swords",
    "name": "宝剑侍从",
    "nameEn": "Page of Swords",
    "arcana": "minor",
    "suit": "swords",
    "number": 11,
    "rank": "page",
    "aliases": [
      "宝剑侍者",
      "宝剑侍童",
      "宝剑随从",
      "剑侍从",
      "剑侍者",
      "剑侍童",
      "剑随从"
    ],
    "imagery": "年轻侍从持剑立在风中，草木和云受到风的吹动。",
    "overview": "宝剑侍从常提醒人保持好奇、留意细节，并检验自己以为已经知道的事。它可以帮助你更清楚地沟通，但匆忙下结论仍然只是下结论。借由这张牌，你可以区分证据与解读，并想想什么问题或对话能让处境更明朗。",
    "upright": "保持好奇和警觉，以提问、学习和核实掌握清楚的信息。",
    "reversed": "消息可能未经核实，紧张也会加快说话。先查证再转述。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktswpa.htm"
  },
  {
    "id": "knight-of-swords",
    "name": "宝剑骑士",
    "nameEn": "Knight of Swords",
    "arcana": "minor",
    "suit": "swords",
    "number": 12,
    "rank": "knight",
    "aliases": [
      "剑骑士"
    ],
    "imagery": "骑士高举宝剑，马在强风下疾驰。",
    "overview": "宝剑骑士常让人留意一个想法变成行动的速度。这张牌可以提示你明确重点、集中精力，也提醒你观察步调过快时可能忽略了什么。借此检查行动依据、精力是否充足，以及自己的表达会给他人带来怎样的影响。",
    "upright": "凭清晰目标迅速推进，把决断用在需要突破的地方。",
    "reversed": "仓促判断或好胜会让行动越界。确认速度有没有超过对条件的了解。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktswkn.htm"
  },
  {
    "id": "queen-of-swords",
    "name": "宝剑王后",
    "nameEn": "Queen of Swords",
    "arcana": "minor",
    "suit": "swords",
    "number": 13,
    "rank": "queen",
    "aliases": [
      "宝剑皇后",
      "宝剑女王",
      "剑王后",
      "剑皇后",
      "剑女王"
    ],
    "imagery": "女王侧坐，一手直举剑，另一手向前伸出。",
    "overview": "宝剑王后常与洞察、直率表达和尊重相关。她可以提醒你清楚说出自己的观察，同时顾及具体情境与他人的处境。清晰的表达不必终止对话；它也能帮助你更好地理解问题，并为倾听留出空间。",
    "upright": "以清楚的判断和表达保护边界，同时尊重真实感受和经验。",
    "reversed": "防御、冷淡或苛求掩盖真正需要。用公平的尺度对待自己与别人。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktswqu.htm"
  },
  {
    "id": "king-of-swords",
    "name": "宝剑国王",
    "nameEn": "King of Swords",
    "arcana": "minor",
    "suit": "swords",
    "number": 14,
    "rank": "king",
    "aliases": [
      "宝剑王",
      "剑国王",
      "剑王"
    ],
    "imagery": "国王端坐执剑，王座上刻有蝶纹。",
    "overview": "宝剑国王常提醒人谨慎作决定、说明自己的理由，并用同一套标准要求自己与他人。这张牌也能让人留意权威是如何被使用的。论据清楚固然重要，背景、倾听，以及言语对他人的影响也同样值得考虑。",
    "upright": "以原则和可查证的信息决断。公开所用尺度，公平运用权威。",
    "reversed": "逻辑可能被用来压人，判断也可能太僵硬。先接受反证再决定。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktswki.htm"
  },
  {
    "id": "ace-of-pentacles",
    "name": "星币一",
    "nameEn": "Ace of Pentacles",
    "arcana": "minor",
    "suit": "pentacles",
    "number": 1,
    "rank": "ace",
    "aliases": [
      "星币1",
      "星币A",
      "星币首牌",
      "星币王牌",
      "钱币一",
      "钱币1",
      "钱币A",
      "钱币首牌",
      "钱币王牌",
      "金币一",
      "金币1",
      "金币A",
      "金币首牌",
      "金币王牌"
    ],
    "imagery": "云中之手呈上星币，下方是花园、拱门和通往山的路。",
    "overview": "星币一常提醒人留意哪些想法有机会通过实际行动逐渐成形。它并不保证成功或安全感，而是邀请你看看自己现在能做些什么、已有哪些支持，以及持续投入能否让一个值得的目标慢慢落地。",
    "upright": "手边出现可以落实的资源或机会。查清成本、条件和第一步。",
    "reversed": "机会的条件未成熟，或现有资源没有被合理利用。先核实投入能否承受。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktpeac.htm"
  },
  {
    "id": "two-of-pentacles",
    "name": "星币二",
    "nameEn": "Two of Pentacles",
    "arcana": "minor",
    "suit": "pentacles",
    "number": 2,
    "rank": "two",
    "aliases": [
      "星币2",
      "钱币二",
      "钱币2",
      "金币二",
      "金币2"
    ],
    "imagery": "一人让两枚星币在环带中回转，海上两艘船随波浪起伏。",
    "overview": "星币二可以让你留意同时维持生活多个部分运转所付出的心力。它并非要求你事事兼顾，而是邀请你看看此刻什么最需要关注、哪些事情可以稍后处理，以及当情况变化时，日常安排如何随之调整。",
    "upright": "同时照顾变动的事务，按轻重调节时间与资源。",
    "reversed": "事务超过能平衡的范围。设定优先级，接受部分事项要延后。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktpe02.htm"
  },
  {
    "id": "three-of-pentacles",
    "name": "星币三",
    "nameEn": "Three of Pentacles",
    "arcana": "minor",
    "suit": "pentacles",
    "number": 3,
    "rank": "three",
    "aliases": [
      "星币3",
      "钱币三",
      "钱币3",
      "金币三",
      "金币3"
    ],
    "imagery": "工匠和持图样者在建筑内讨论，拱顶刻有三枚星币。",
    "overview": "星币三常被解读为通过合作与熟练实践，让成果更加扎实。它可以提醒你重视自己的贡献，也留意身边人的经验。这张牌并不保证获得认可或成功，而是邀请你把期待说清楚，让有用的反馈参与到做事过程中。",
    "upright": "依靠分工、技能和反馈把事情做实。确认每个人负责的部分。",
    "reversed": "配合松散或质量标准不一致。重新约定目标、分工和验收办法。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktpe03.htm"
  },
  {
    "id": "four-of-pentacles",
    "name": "星币四",
    "nameEn": "Four of Pentacles",
    "arcana": "minor",
    "suit": "pentacles",
    "number": 4,
    "rank": "four",
    "aliases": [
      "星币4",
      "钱币四",
      "钱币4",
      "金币四",
      "金币4"
    ],
    "imagery": "一人抱着星币、脚踩两枚，头顶还有一枚。",
    "overview": "星币四常让人留意自己如何保护重要的东西，例如金钱、时间、精力或个人界限。它可以邀请你看看，现有的保护方式是在带来安稳，还是限制了有益的交流。牌面不会替你决定应该保留或分享什么。",
    "upright": "保护积累的资源，决定保留和投入各有多大空间。",
    "reversed": "抓得太紧会停滞，放得太快也会失去尺度。重新安排保留与投入。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktpe04.htm"
  },
  {
    "id": "five-of-pentacles",
    "name": "星币五",
    "nameEn": "Five of Pentacles",
    "arcana": "minor",
    "suit": "pentacles",
    "number": 5,
    "rank": "five",
    "aliases": [
      "星币5",
      "钱币五",
      "钱币5",
      "金币五",
      "金币5"
    ],
    "imagery": "两人在雪中经过亮着的彩窗，其中一人拄杖。",
    "overview": "星币五可以让人留意生活中感到局促的时刻，尤其是与归属感、资源或求助有关的处境。它不能告诉你有哪些支持可用，也不能说明别人怎么想。可以把它当作一个提醒：看清眼下的难处，并想想有没有值得安心求助的人或服务。",
    "upright": "资源紧张或感到被排除时，寻找能够真正接触到的帮助。",
    "reversed": "困境开始松动，支持逐渐可见。留意旧的匮乏感是否让人拒绝援手。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktpe05.htm"
  },
  {
    "id": "six-of-pentacles",
    "name": "星币六",
    "nameEn": "Six of Pentacles",
    "arcana": "minor",
    "suit": "pentacles",
    "number": 6,
    "rank": "six",
    "aliases": [
      "星币6",
      "钱币六",
      "钱币6",
      "金币六",
      "金币6"
    ],
    "imagery": "一人持秤，并向跪着的人分发钱币。",
    "overview": "星币六常从日常的给予与接受来理解。它可以让你留意公平、慷慨，以及资源如何在彼此之间流动。与其急着判断一场交换是好是坏，不如借这张牌观察每个人付出了什么、需要什么，以及对这段安排有怎样的理解。",
    "upright": "在给予和接受之间按实际需要与公平分配资源。",
    "reversed": "帮助可能附带控制，或者彼此对交换理解不同。把条件和界限说清楚。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktpe06.htm"
  },
  {
    "id": "seven-of-pentacles",
    "name": "星币七",
    "nameEn": "Seven of Pentacles",
    "arcana": "minor",
    "suit": "pentacles",
    "number": 7,
    "rank": "seven",
    "aliases": [
      "星币7",
      "钱币七",
      "钱币7",
      "金币七",
      "金币7"
    ],
    "imagery": "园丁倚着工具，望着枝叶间的星币。",
    "overview": "星币七常被视为停下来看看已有成果的时刻。它提醒人保持耐心，但不只是被动等待：留意什么正在发展、什么仍需照料，以及目前的投入是否仍有助于实现目标。",
    "upright": "阶段性检查长期投入。判断该继续等待，还是值得调整方法。",
    "reversed": "投入与回报不成比例，或因为心急离开太早。重估时间与成本。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktpe07.htm"
  },
  {
    "id": "eight-of-pentacles",
    "name": "星币八",
    "nameEn": "Eight of Pentacles",
    "arcana": "minor",
    "suit": "pentacles",
    "number": 8,
    "rank": "eight",
    "aliases": [
      "星币8",
      "钱币八",
      "钱币8",
      "金币八",
      "金币8"
    ],
    "imagery": "工匠坐在长凳旁雕刻星币，作品在旁边排开。",
    "overview": "星币八常让人关注一项技能如何在日常练习中逐渐形成。它可以邀请你观察自己的过程：正在学什么，哪些步骤已经变成习惯，以及投入是否仍与自己在意的目标有关。进步不必毫无瑕疵，依然可以有意义。",
    "upright": "通过反复练习和有反馈的改进提升质量。把精力投向关键技能。",
    "reversed": "敷衍、机械重复或完美主义消耗时间。挑一个真正影响质量的地方改进。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktpe08.htm"
  },
  {
    "id": "nine-of-pentacles",
    "name": "星币九",
    "nameEn": "Nine of Pentacles",
    "arcana": "minor",
    "suit": "pentacles",
    "number": 9,
    "rank": "nine",
    "aliases": [
      "星币9",
      "钱币九",
      "钱币9",
      "金币九",
      "金币9"
    ],
    "imagery": "一人站在葡萄园，手套上托着猎鹰，九枚星币围绕周围。",
    "overview": "星币九常与自立、用心经营的舒适生活，以及欣赏自身付出有关。它可以邀请你留意哪些地方让自己感到自在，也提醒你看看，独立生活是否仍为人际联结与共同享受留有空间。",
    "upright": "享受积累带来的自主和安稳。认清哪些选择已经可以掌握在手里。",
    "reversed": "依赖、过度支出或价值焦虑影响独立。重建能掌控的资源基础。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktpe09.htm"
  },
  {
    "id": "ten-of-pentacles",
    "name": "星币十",
    "nameEn": "Ten of Pentacles",
    "arcana": "minor",
    "suit": "pentacles",
    "number": 10,
    "rank": "ten",
    "aliases": [
      "星币10",
      "钱币十",
      "钱币10",
      "金币十",
      "金币10"
    ],
    "imagery": "老人坐在拱门前，家人和狗围在附近，十枚星币分布在画面中。",
    "overview": "星币十常让人关注塑造归属感的人际网络、习惯与知识。它可以邀请你看看哪些东西来自过去，哪些值得继续传下去，以及在更大的家庭或社群故事中，自己的价值观应占有什么位置。",
    "upright": "把财富和资源放到家庭或组织的延续中审视，维护长期稳定。",
    "reversed": "家族期待、共同资产或传承方式出现分歧。明确各方实际权责。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktpe10.htm"
  },
  {
    "id": "page-of-pentacles",
    "name": "星币侍从",
    "nameEn": "Page of Pentacles",
    "arcana": "minor",
    "suit": "pentacles",
    "number": 11,
    "rank": "page",
    "aliases": [
      "星币侍者",
      "星币侍童",
      "星币随从",
      "钱币侍从",
      "钱币侍者",
      "钱币侍童",
      "钱币随从",
      "金币侍从",
      "金币侍者",
      "金币侍童",
      "金币随从"
    ],
    "imagery": "年轻侍从立在田间，端详手里举起的星币。",
    "overview": "星币侍从可以提醒你，学习离不开耐心、练习和可执行的计划。与其急着证明自己的潜力，不如看看自己愿意持续钻研什么。无论是预算、课程还是动手技能，专注地投入都能让下一步更清楚。",
    "upright": "开始一项着眼实际技能的学习，明确可以练习和衡量的第一步。",
    "reversed": "基础未打牢或行动拖延。缩小目标，留出可兑现的练习时间。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktpepa.htm"
  },
  {
    "id": "knight-of-pentacles",
    "name": "星币骑士",
    "nameEn": "Knight of Pentacles",
    "arcana": "minor",
    "suit": "pentacles",
    "number": 12,
    "rank": "knight",
    "aliases": [
      "钱币骑士",
      "金币骑士"
    ],
    "imagery": "黑马站在耕地旁，骑士端详手上的星币。",
    "overview": "星币骑士常让人留意日常付出如何一点点累积：履行承诺、核对细节，或重新回到手边的任务。重点不在速度，而在是否认真完成。在反思时，可以看看现有习惯是否仍服务于你的目标，以及哪里适合做一点调整。",
    "upright": "用耐心稳步完成承诺。越是长期任务，越要把日常步骤做扎实。",
    "reversed": "重复变得僵硬，效率下降或进展太慢。检查坚持的方法是否仍然合适。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktpekn.htm"
  },
  {
    "id": "queen-of-pentacles",
    "name": "星币王后",
    "nameEn": "Queen of Pentacles",
    "arcana": "minor",
    "suit": "pentacles",
    "number": 13,
    "rank": "queen",
    "aliases": [
      "星币皇后",
      "星币女王",
      "钱币王后",
      "钱币皇后",
      "钱币女王",
      "金币王后",
      "金币皇后",
      "金币女王"
    ],
    "imagery": "女王坐在繁茂的庭园中抱着星币，近处有一只野兔。",
    "overview": "星币王后可以让你留意，关怀如何落实在日常生活中：一顿饭、一份预算、舒适的空间，或可靠的跟进。它不是要你承担所有事情，而是邀请你看看哪些付出能够持续、有哪些支持可用，以及自己的需要如何融入对他人的照顾。",
    "upright": "用实际照料和可持续的资源分配，让人和日常都更安稳。",
    "reversed": "照顾外界过多或忽略实际需要。先盘点时间、花费与休息是否足够。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktpequ.htm"
  },
  {
    "id": "king-of-pentacles",
    "name": "星币国王",
    "nameEn": "King of Pentacles",
    "arcana": "minor",
    "suit": "pentacles",
    "number": 14,
    "rank": "king",
    "aliases": [
      "星币王",
      "钱币国王",
      "钱币王",
      "金币国王",
      "金币王"
    ],
    "imagery": "国王身穿葡萄纹袍服坐在牛首王座上，手持权杖和星币。",
    "overview": "星币国王常与责任感、经验，以及愿意长期维护的事物相关。这张牌并不保证物质上的成功，而是可以帮助你看看：日常习惯是否体现了自己的价值观，你所依靠的生活安排是否仍服务于真正重要的目标。",
    "upright": "用稳健经营保护长期成果，厘清责任、储备和资源如何持续运转。",
    "reversed": "过度把安全等同于占有，或把地位看得太重。检查增长和控制的代价。",
    "sourceUrl": "https://original.sacred-texts.com/tarot/pkt/pktpeki.htm"
  }
];
