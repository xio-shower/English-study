/* 听音锁拼写 · 总规律 + 学习方法 */
window.SPELL_RULES = [
  { t: '① 闭音节 → 短元音写单个字母', d: '"辅音+元音+辅音"结构里元音读短音。听到 /æ/ /e/ /ɪ/ /ɒ/ /ʌ/，直接写 a / e / i / o / u。', ex: 'cat · bed · sit · hot · cup' },
  { t: '② 听到"字母名" → 开音节或魔法 e', d: '听到 /eɪ/ /iː/ /aɪ/ /əʊ/ /juː/（就是字母 A E I O U 的读音），写成开音节（go, he, my）或 元音+辅音+e（name, these, bike, home, cute）。', ex: 'name · these · bike · home · cute' },
  { t: '③ 词中 i/u，词尾 y/w', d: '英语单词不以 i、u 结尾，于是成对出现：ai/ay、oi/oy、ou/ow、au/aw、ei/ey。听到这些音，看位置：在中间写 i/u，在末尾写 y/w。', ex: 'rain/day · coin/boy · house/now · August/saw' },
  { t: '④ 英语单词不以 v、j 结尾', d: '词尾 /v/ 一定写 -ve；词尾 /dʒ/ 一定写 -ge 或 -dge。', ex: 'have · love · age · bridge' },
  { t: '⑤ 短元音后的"保护"拼法', d: '短元音后：/k/→ck，/tʃ/→tch，/dʒ/→dge；/f s l z/ 在词尾双写（FLOSS 规则）。长元音后则用 ke / ch / ge / ce。', ex: 'back/make · watch/teach · bridge/page · off · miss · tell · buzz' },
  { t: '⑥ 软 c、软 g', d: 'c、g 在 e/i/y 前读 /s/、/dʒ/。所以：听到 /k/+e/i 必须写 k（kid, keep）；听到 /ɡ/+e/i 写 gu（guess）；听到 /s/+i/e 可能是 c（city, cell）。', ex: 'city · gym · kid · guess' },
  { t: '⑦ r 控元音', d: '/ɑː/→ar，/ɔː/→or/ore，/ɜː/→er/ir/ur（重读），/ə/→-er/-or/-ar（非重读词尾），/eə/→air/are，/ɪə/→ear/eer。', ex: 'car · for · bird · teacher · hair · near' },
  { t: '⑧ 双写规则', d: '重读短元音 + 一个辅音结尾，加 -ing/-ed/-er/-est 时双写辅音；听到"短元音+后缀"就要双写。', ex: 'run→running · stop→stopped · big→bigger' },
  { t: '⑨ 后缀听音直接写', d: '/ʃən/→-tion（-ssion/-cian）；/ʒən/→-sion；/tʃə/→-ture；/ʒə/→-sure；/əs/→-ous；/əl/→-le/-al/-el；/t/ /d/ /ɪd/→-ed；/s/ /z/ /ɪz/→-s/-es。', ex: 'nation · vision · picture · pleasure · famous · table' },
  { t: '⑩ 听不到但要写的字母', d: 'kn-（know）、wr-（write）、-mb（climb）、-mn（autumn）、gh（night）、-gn（sign）、h（hour）、l（walk, half, could）、t（listen, castle）、w（answer）。整理成"哑字母清单"专门记。', ex: 'know · write · climb · night · listen · answer' },
  { t: '⑪ /ə/ 拼不准？找同根词的重音', d: '弱读 /ə/ 可能是任何元音字母。找一个让它变重读的同根词就知道写什么：', ex: 'photograph→photography · comp(e)tition→compete · gramm(a)r→grammatical' }
];

window.LEARN_METHOD = {
  sources: [
    { name: '艾伦英语部落《48个音标保姆级精讲》', why: 'B站同类播放量领先（单支百万级），站在中国学生角度对比中式发音误区，口型讲解细。', q: '48个国际音标 艾伦英语部落' },
    { name: '惊叹号的英语世界《48国际音标·发音精炼》', why: '真人口型 + 单词示范 + 照镜子跟练，收藏量高，适合逐个纠音。', q: '惊叹号的英语世界 48国际音标' },
    { name: 'BBC Learning English《The Sounds of English》', why: '英式 RP 标准音，国内教材同款音标体系，每个音 1-2 分钟，适合反复模仿。', q: 'BBC 英式发音 44个音标 Sounds of English' },
    { name: '英语兔 · 发音/自然拼读系列', why: 'B站百万粉丝 UP 主，擅长把拼读规律讲清楚，适合"听音写词"阶段。', q: '英语兔 音标 自然拼读' }
  ],
  steps: [
    { t: '看口型', d: '先看本页"口型舌位"说明（或上面的视频），对着镜子摆出口型。很多中国学生的问题是"看不见自己的嘴"。' },
    { t: '慢速模仿', d: '点"音素示范"和"慢速"反复听，一个音跟读 10 遍以上，配合手摸喉咙（清浊）、手放嘴前（送气）、捏鼻子（鼻音）。' },
    { t: '单词定型', d: '音标不能单独读，马上放进例词里读，并用 AI 跟读检测，直到稳定 85 分以上。' },
    { t: '最小对立词辨音', d: 'ship/sheep、think/sink……先能"听出区别"，才能"读出区别"。用本页的"听辨挑战"。' },
    { t: '听音锁拼写', d: '每学一个音，背它的"拼写规律卡"（★★★ 优先），然后用"听写训练"把声音直接转成字母。' }
  ],
  plan: [
    ['第 1-3 天', '长短单元音对比：iː/ɪ, uː/ʊ, ɔː/ɒ, ɑː/ʌ, ɜː/ə, e/æ'],
    ['第 4-5 天', '8 个双元音：注意"滑动"，前长后短'],
    ['第 6-9 天', '清浊辅音成对练：p/b t/d k/g f/v s/z ʃ/ʒ tʃ/dʒ tr/dr ts/dz'],
    ['第 10-11 天', '中国学生难点音专攻：θ ð v w n l r ŋ 以及词尾辅音不加元音'],
    ['第 12-14 天', '总规律 ①-⑥：开闭音节、魔法 e、词中词尾、软 c 软 g'],
    ['第 15-21 天', '每天 50 词听写训练 + 总规律 ⑦-⑪，背单词时先看音标再写拼写']
  ],
  traps: [
    '/θ/ /ð/ 读成 s、z、f、d —— 舌尖一定要伸出来',
    '/v/ 读成 /w/ —— 上齿必须咬下唇',
    'n / l 不分 —— 捏鼻子测试',
    '长短音不分（ship/sheep）—— 长音靠"紧+长"，短音靠"松+短"',
    '/æ/ 读成 /e/ —— 下巴要往下掉',
    '双元音不滑动（读成汉语"诶""欧"）',
    '词尾辅音加元音（book 读成"布克"）',
    '弱读 /ə/ 读成字母音（about 读成"爱bout"）'
  ]
};
