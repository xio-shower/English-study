/* 48 国际音标数据 · 元音 20 个（英式 RP，与国内教材一致）
   words: "s[ee]" 方括号内为拼出该音的字母；f: 常见度 3=最常见 */
window.PHONEMES = window.PHONEMES || [];
window.PHONEMES.push(
{
  id: 'i_long', ipa: 'iː', cat: 'vowel', group: '长元音', audio: 'i_long', commons: 'Close_front_unrounded_vowel.ogg',
  mouth: '嘴角向两边拉开，像微笑说"茄子"；上下齿几乎合拢，舌尖抵下齿，舌前部抬到最高，肌肉绷紧。',
  steps: ['先做"微笑"口型，嘴角用力往两边拉', '舌尖顶住下门牙背', '发"衣"并拉长到 2 拍，全程口型不动、肌肉保持紧张'],
  mistake: '读得不够长、不够紧，和短音 /ɪ/ 混淆（sheep 读成 ship）。',
  fix: '用手指摸嘴角，感觉被拉紧；读 see–sit、sheep–ship 对比，长音一定要"拖"出来。',
  words: ['s[ee]|siː', 't[ea]|tiː', 'm[ee]t|miːt', 'h[e]|hiː', 'p[ie]ce|piːs', 'k[ey]|kiː', 'rec[ei]ve|rɪˈsiːv', 'pol[i]ce|pəˈliːs'],
  pairs: [['sheep', 'ship', '/iː/ 读短读松了，变成了 /ɪ/。嘴角再拉开，并拖长。'], ['leave', 'live', '/iː/ 不够长，听起来像 live。'], ['seat', 'sit', '长音没拖住，变成 sit。'], ['feel', 'fill', '/iː/ 太短，像 fill。']],
  spell: [
    { k: 'ee', f: 3, rule: '最常见，词中词尾都可用', ex: 'see, meet, tree, week, green' },
    { k: 'ea', f: 3, rule: '和 ee 一样常见，需靠词义区分（see/sea, meet/meat）', ex: 'tea, eat, read, sea, teach' },
    { k: 'e', f: 2, rule: '开音节 e（词尾单个 e 或 e_e）', ex: 'he, she, me, be, these' },
    { k: 'ie', f: 2, rule: '词中，常见于 -ief / -ield / -iece', ex: 'piece, field, believe, chief' },
    { k: 'ei', f: 1, rule: '"i 在 e 前，c 后除外"：c 后写 ei', ex: 'receive, ceiling, receipt' },
    { k: 'ey', f: 1, rule: '少数词尾', ex: 'key' },
    { k: 'i', f: 1, rule: '法语外来词', ex: 'police, machine, pizza' }
  ],
  lock: '听到 /iː/ → 先想 ee / ea；词尾单独的 e（he/me）；c 后用 ei（receive）。'
},
{
  id: 'i_short', ipa: 'ɪ', cat: 'vowel', group: '短元音', audio: 'i_short', commons: 'Near-close_near-front_unrounded_vowel.ogg',
  mouth: '嘴角微微咧开，比 /iː/ 放松，开口略大；舌前部抬起但比 /iː/ 低。',
  steps: ['口型自然放松，不要咧嘴', '介于汉语"衣"和"诶"之间', '短促一下就收，像打个嗝那么快'],
  mistake: '读成汉语"衣"且拖长，ship 变 sheep；或者口型太紧。',
  fix: '放松下巴，让嘴比 /iː/ 稍张开一点；短、快、松三个字。',
  words: ['s[i]t|sɪt', 'b[i]g|bɪɡ', 'g[y]m|dʒɪm', 'b[e]gin|bɪˈɡɪn', 'vill[a]ge|ˈvɪlɪdʒ', 'b[ui]ld|bɪld', 'w[o]men|ˈwɪmɪn', 'b[u]sy|ˈbɪzi'],
  pairs: [['ship', 'sheep', '/ɪ/ 读得太长太紧，变成了 /iː/。放松、短促。'], ['sit', 'seat', '短音拖长了，像 seat。'], ['live', 'leave', '/ɪ/ 太长，像 leave。'], ['fill', 'feel', '太紧太长，像 feel。']],
  spell: [
    { k: 'i', f: 3, rule: '重读闭音节（辅+i+辅）', ex: 'sit, big, fish, milk, think' },
    { k: 'y', f: 2, rule: '希腊来源词的词中', ex: 'gym, myth, system, symbol' },
    { k: 'e', f: 2, rule: '非重读前缀/后缀 be- re- de- -es -ed', ex: 'begin, return, wanted, boxes' },
    { k: 'a', f: 1, rule: '后缀 -age', ex: 'village, cabbage, message' },
    { k: 'ui', f: 1, rule: '少数词', ex: 'build, guitar, biscuit' },
    { k: 'o', f: 1, rule: '特例单独记', ex: 'women' },
    { k: 'u', f: 1, rule: '特例单独记', ex: 'busy, business' }
  ],
  lock: '听到短促的 /ɪ/ → 闭音节里写 i；"学术味"的词用 y（gym, system）；非重读前缀写 e。'
},
{
  id: 'e', ipa: 'e', cat: 'vowel', group: '短元音', audio: 'e', commons: 'Open-mid_front_unrounded_vowel.ogg',
  mouth: '嘴角稍向两边咧，上下齿间约能放一根食指；舌前部稍抬起，舌尖抵下齿。',
  steps: ['张开约一指宽', '像汉语"哎"但去掉尾巴的"i"，口型不能滑动', '短促有力'],
  mistake: '读成汉语"哎 ai"（有滑动），或开口太大和 /æ/ 混（bed 读成 bad）。',
  fix: '阶梯练习：/iː/（一条缝）→ /e/（一指）→ /æ/（两指），感受下巴一级一级下降。',
  words: ['b[e]d|bed', 'p[e]n|pen', 'h[ea]d|hed', 'br[ea]d|bred', 'w[ea]ther|ˈweðə', 's[ai]d|sed', 'm[a]ny|ˈmeni', 'fr[ie]nd|frend'],
  pairs: [['bed', 'bad', '嘴张太大，/e/ 变成了 /æ/。开口只要一指宽。'], ['pen', 'pan', '开口过大，像 pan。'], ['men', 'man', '/e/ 发成了 /æ/。'], ['said', 'sad', '开口过大。']],
  spell: [
    { k: 'e', f: 3, rule: '重读闭音节', ex: 'bed, pen, red, egg, desk' },
    { k: 'ea', f: 2, rule: 'ea 后接 d / th / v 时常读 /e/', ex: 'head, bread, breath, weather, heavy' },
    { k: 'ai', f: 1, rule: '特例', ex: 'said, again' },
    { k: 'a', f: 1, rule: '特例', ex: 'any, many' },
    { k: 'ie', f: 1, rule: '特例', ex: 'friend' }
  ],
  lock: '听到 /e/ → 闭音节写 e；后面跟 d / th 时想到 ea（head, bread, weather）。'
},
{
  id: 'ae', ipa: 'æ', cat: 'vowel', group: '短元音', audio: 'ae', commons: 'Near-open_front_unrounded_vowel.ogg',
  mouth: '下巴往下"掉"，上下齿可放两根手指；嘴角同时向两边拉；舌尖抵下齿，舌面低平。',
  steps: ['先做 /e/ 的口型', '下巴继续往下掉，嘴角往两边拉', '发出介于"啊"和"哎"之间的扁音，英音可略长'],
  mistake: '嘴巴张不开，读成 /e/（bad→bed），或读成汉语"爱"。',
  fix: '照镜子，下巴必须明显下沉；像羊叫"咩"那样扁而开。',
  words: ['c[a]t|kæt', 'b[a]g|bæɡ', 'h[a]nd|hænd', '[a]pple|ˈæpl', 'bl[a]ck|blæk', 'm[a]p|mæp', 'h[a]ppy|ˈhæpi', 'th[a]nk|θæŋk'],
  pairs: [['bad', 'bed', '开口太小，/æ/ 变成了 /e/。下巴再往下掉。'], ['man', 'men', '嘴没张开，像 men。'], ['cat', 'cut', '舌位太靠后，像 /ʌ/。'], ['hat', 'hut', '读成了 /ʌ/。']],
  spell: [
    { k: 'a', f: 3, rule: '重读闭音节，几乎唯一拼法', ex: 'cat, bag, hand, black, apple' }
  ],
  lock: '听到 /æ/ → 几乎 100% 写 a（重读闭音节 辅+a+辅）。'
},
{
  id: 'er_long', ipa: 'ɜː', cat: 'vowel', group: '长元音', audio: 'er_long', commons: 'Open-mid_central_unrounded_vowel.ogg',
  mouth: '双唇扁平、半开，舌身平放在口腔中间，舌尖不卷（英音）。',
  steps: ['嘴唇微扁，牙齿半开', '舌头放平不卷', '从口腔中部发"呃"并拉长，肌肉稍紧'],
  mistake: '读成汉语"饿"位置太靠后，或像美音那样卷舌过度；和 /ɔː/ 混（work 读成 walk）。',
  fix: '嘴唇不要圆！一圆就变成 /ɔː/。对比 work–walk、bird–board。',
  words: ['h[er]|hɜː', 'b[ir]d|bɜːd', 't[ur]n|tɜːn', 'w[or]k|wɜːk', 'l[ear]n|lɜːn', 'n[ur]se|nɜːs', 'f[ir]st|fɜːst', 'j[our]ney|ˈdʒɜːni'],
  pairs: [['work', 'walk', '嘴唇圆了，/ɜː/ 变成 /ɔː/。保持扁唇。'], ['word', 'ward', '嘴唇太圆。'], ['firm', 'farm', '嘴张太大，像 /ɑː/。'], ['hurt', 'heart', '开口太大，像 heart。'], ['bird', 'bed', '太短，变成 /e/。']],
  spell: [
    { k: 'er', f: 3, rule: '重读的 er', ex: 'her, term, person, serve' },
    { k: 'ir', f: 3, rule: '和 er 同音', ex: 'bird, girl, first, shirt' },
    { k: 'ur', f: 3, rule: '和 er 同音', ex: 'turn, nurse, hurt, Thursday' },
    { k: 'or', f: 2, rule: 'w 后的 or', ex: 'work, word, world, worse' },
    { k: 'ear', f: 2, rule: 'ear + 辅音', ex: 'learn, early, earth, heard' },
    { k: 'our', f: 1, rule: '少数', ex: 'journey, courtesy' }
  ],
  lock: '听到 /ɜː/ → er / ir / ur 三兄弟（需记词）；w 后写 or（work）；ear+辅音（learn）。'
},
{
  id: 'schwa', ipa: 'ə', cat: 'vowel', group: '短元音', audio: 'schwa', commons: 'Mid-central_vowel.ogg',
  mouth: '最懒的音：嘴自然微张，舌头完全放松居中，轻而短。',
  steps: ['全身放松，嘴自然微张', '轻轻发一个很短的"呃"', '只出现在非重读音节，越轻越地道'],
  mistake: '把弱读音节按字母读（about 读成"爱-bout"），每个音节都一样重。',
  fix: '先找出单词重音，其余音节一律"糊"成轻 /ə/：a-BOUT, TEACH-er, to-DAY。',
  words: ['[a]bout|əˈbaʊt', 'sof[a]|ˈsəʊfə', 'teach[er]|ˈtiːtʃə', 'doct[or]|ˈdɒktə', 't[o]day|təˈdeɪ', 'op[e]n|ˈəʊpən', 'fam[ou]s|ˈfeɪməs', 's[u]pport|səˈpɔːt'],
  pairs: [],
  spell: [
    { k: 'a', f: 3, rule: '非重读的 a', ex: 'about, banana, sofa, again' },
    { k: 'er', f: 3, rule: '词尾 -er（人、比较级）', ex: 'teacher, water, bigger' },
    { k: 'or', f: 2, rule: '词尾 -or（多为职业）', ex: 'doctor, actor, visitor' },
    { k: 'ar', f: 1, rule: '词尾 -ar', ex: 'sugar, dollar, grammar' },
    { k: 'e', f: 2, rule: '非重读的 e', ex: 'open, taken, problem' },
    { k: 'o', f: 2, rule: '非重读的 o', ex: 'today, second, lemon' },
    { k: 'u', f: 1, rule: '非重读的 u', ex: 'support, upon' },
    { k: 'ou', f: 2, rule: '形容词后缀 -ous', ex: 'famous, dangerous' }
  ],
  lock: '/ə/ 拼写最不固定 → 词尾 /ə/ 先想 -er/-or；/əs/ 写 -ous；/ʃən/ 写 -tion；其它用"同根词找重音"（photograph → photography）。'
},
{
  id: 'wedge', ipa: 'ʌ', cat: 'vowel', group: '短元音', audio: 'wedge', commons: 'Open-mid_back_unrounded_vowel.ogg',
  mouth: '嘴半张（比 /æ/ 小），嘴唇不圆，舌头平放稍后缩。',
  steps: ['嘴自然半开', '像汉语"阿"但短促、急', '一出声立即收住，不要拖'],
  mistake: '读成汉语"啊"太长太大，和 /ɑː/、/æ/ 混。',
  fix: '想象被人在肚子上轻轻打了一拳："ʌ!"——短、急、有力。',
  words: ['c[u]p|kʌp', 'b[u]s|bʌs', 's[o]n|sʌn', 'l[o]ve|lʌv', 'm[o]ther|ˈmʌðə', 'c[ou]ntry|ˈkʌntri', 'y[ou]ng|jʌŋ', 'bl[oo]d|blʌd'],
  pairs: [['cup', 'cap', '舌位太靠前、嘴太扁，变成 /æ/。'], ['hut', 'hot', '嘴唇圆了，变成 /ɒ/。'], ['run', 'ran', '变成 /æ/。'], ['cut', 'cart', '拖太长，像 /ɑː/。']],
  spell: [
    { k: 'u', f: 3, rule: '重读闭音节', ex: 'cup, bus, sun, much, lucky' },
    { k: 'o', f: 3, rule: 'o 后接 m / n / v / th 常读 /ʌ/', ex: 'son, come, love, mother, money, month' },
    { k: 'ou', f: 2, rule: '少数高频词', ex: 'country, young, touch, double, enough' },
    { k: 'oo', f: 1, rule: '只有两个', ex: 'blood, flood' },
    { k: 'oe', f: 1, rule: '特例', ex: 'does' }
  ],
  lock: '听到 /ʌ/ → 闭音节写 u；后面是 m/n/v/th 时可能写 o（come, son, love, mother）。'
},
{
  id: 'u_long', ipa: 'uː', cat: 'vowel', group: '长元音', audio: 'u_long', commons: 'Close_back_rounded_vowel.ogg',
  mouth: '双唇收成小圆并向前突出（像吹口哨），舌后部抬高，肌肉紧张。',
  steps: ['嘴唇撅起成小圆孔', '舌头往后缩、后部抬高', '发"乌"并拉长两拍'],
  mistake: '嘴唇不够圆不够突出，或太短，和 /ʊ/ 混（pool 读成 pull）。',
  fix: '对着镜子，嘴唇要明显"撅"出去；pool–pull 对比，长音一定拖住。',
  words: ['f[oo]d|fuːd', 'm[oo]n|muːn', 'r[u]l[e]|ruːl', 'bl[ue]|bluː', 'gr[ew]|ɡruː', 's[ou]p|suːp', 'fr[ui]t|fruːt', 'd[o]|duː'],
  pairs: [['pool', 'pull', '太短太松，变成 /ʊ/。嘴唇撅圆并拖长。'], ['fool', 'full', '/uː/ 不够长。'], ['Luke', 'look', '读短了。']],
  spell: [
    { k: 'oo', f: 3, rule: '最常见（oo 后不是 k）', ex: 'food, moon, school, too, room' },
    { k: 'u_e', f: 2, rule: 'r / l / j 后的 u_e', ex: 'rule, June, flute' },
    { k: 'ue', f: 2, rule: '词尾', ex: 'blue, true, glue' },
    { k: 'ew', f: 2, rule: '词尾', ex: 'grew, flew, chew' },
    { k: 'ou', f: 2, rule: '少数高频词', ex: 'soup, group, you, through' },
    { k: 'ui', f: 1, rule: '少数', ex: 'fruit, juice, suit' },
    { k: 'o', f: 2, rule: '高频特例', ex: 'do, who, two, move, lose' }
  ],
  lock: '听到 /uː/ → 先想 oo；词尾用 ue / ew / oo；r/l/j 后用 u_e（rule, June）。注意 /juː/ 见 /j/。'
},
{
  id: 'u_short', ipa: 'ʊ', cat: 'vowel', group: '短元音', audio: 'u_short', commons: 'Near-close_near-back_rounded_vowel.ogg',
  mouth: '双唇稍圆，但不用力突出；舌后部抬起，比 /uː/ 放松。',
  steps: ['嘴唇轻轻收圆，不撅', '舌头放松', '短促地发"乌"，马上收'],
  mistake: '嘴唇过圆过紧并拖长，读成 /uː/（book 像 "boo-k"）。',
  fix: '想象叹气"唔"一声的放松感。对比 pull–pool。',
  words: ['b[oo]k|bʊk', 'l[oo]k|lʊk', 'g[oo]d|ɡʊd', 'f[oo]t|fʊt', 'p[u]t|pʊt', 'f[u]ll|fʊl', 'c[ou]ld|kʊd', 'w[o]man|ˈwʊmən'],
  pairs: [['pull', 'pool', '太紧太长，变成 /uː/。'], ['full', 'fool', '读长了。'], ['look', 'Luke', '读长了。']],
  spell: [
    { k: 'oo', f: 3, rule: 'oo + k 几乎全是短音；oo + d/t 少数', ex: 'book, look, cook, good, foot, wood' },
    { k: 'u', f: 2, rule: '多在 p / b / f / sh 后', ex: 'put, push, pull, full, bull, sugar' },
    { k: 'ou', f: 2, rule: '情态动词 -ould（l 不发音）', ex: 'could, would, should' },
    { k: 'o', f: 1, rule: '特例', ex: 'woman, wolf' }
  ],
  lock: '听到 /ʊ/ → ook 一定是短音（book, look）；-ould 三兄弟；p/b/f 后写 u（put, full）。'
},
{
  id: 'o_long', ipa: 'ɔː', cat: 'vowel', group: '长元音', audio: 'o_long', commons: 'Open-mid_back_rounded_vowel.ogg',
  mouth: '双唇收圆并向前突出（比 /ɒ/ 圆而小），舌后部抬起。',
  steps: ['嘴唇收成圆形向前突', '舌后缩', '发深沉的"哦"并拉长，口型全程不变'],
  mistake: '读成汉语"奥"（口型从大到小滑动），或和 /əʊ/ 混（law 读成 low）。',
  fix: '口型绝对不能动！一动就成双元音。对比 law–low、caught–coat。',
  words: ['f[or]|fɔː', 'sh[or]t|ʃɔːt', 't[al]k|tɔːk', '[a]ll|ɔːl', 'd[au]ghter|ˈdɔːtə', 's[aw]|sɔː', 'm[ore]|mɔː', 'd[oor]|dɔː', 'b[ough]t|bɔːt', 'w[ar]m|wɔːm'],
  pairs: [['law', 'low', '口型滑动了，变成 /əʊ/。口型要定住。'], ['caught', 'coat', '读成了双元音 /əʊ/。'], ['walk', 'work', '嘴唇不够圆，像 /ɜː/。'], ['short', 'shot', '太短，变成 /ɒ/。']],
  spell: [
    { k: 'or', f: 3, rule: '最常见', ex: 'for, short, horse, morning' },
    { k: 'ore', f: 2, rule: '词尾', ex: 'more, store, before' },
    { k: 'al', f: 3, rule: 'al + l / k（talk 中 l 不发音）', ex: 'all, ball, talk, walk' },
    { k: 'a', f: 2, rule: '-all 中的 a', ex: 'all, ball, call, tall' },
    { k: 'au', f: 2, rule: '词中', ex: 'August, daughter, autumn' },
    { k: 'aw', f: 2, rule: '词尾或 n/l 前', ex: 'saw, law, draw, lawn' },
    { k: 'oor', f: 1, rule: '少数', ex: 'door, floor' },
    { k: 'our', f: 1, rule: '少数', ex: 'four, your, pour' },
    { k: 'ar', f: 1, rule: 'w 后的 ar', ex: 'warm, war, quarter' },
    { k: 'ough', f: 2, rule: '/ɔːt/ 结尾', ex: 'bought, thought, brought' }
  ],
  lock: '听到 /ɔː/ → 先想 or / ore；al+l/k（talk, ball）；词中 au、词尾 aw；/ɔːt/ 写 ought / aught。'
},
{
  id: 'o_short', ipa: 'ɒ', cat: 'vowel', group: '短元音', audio: 'o_short', commons: 'Open_back_rounded_vowel.ogg',
  mouth: '嘴张大，双唇略圆，舌头后缩放低。（美音为 /ɑː/）',
  steps: ['嘴巴张大', '嘴唇轻轻收圆', '短促发"奥"的开头，不要滑动'],
  mistake: '读成汉语"凹 ao"（有滑动），或太长。',
  fix: '只保留"奥"的第一半；对比 shot–short、hot–hut。',
  words: ['h[o]t|hɒt', 'd[o]g|dɒɡ', 'st[o]p|stɒp', 'b[o]x|bɒks', 'w[a]nt|wɒnt', 'w[a]tch|wɒtʃ', 'wh[a]t|wɒt', 'kn[ow]ledge|ˈnɒlɪdʒ'],
  pairs: [['hot', 'hut', '嘴唇不圆，变成 /ʌ/。'], ['lock', 'luck', '变成 /ʌ/。'], ['shot', 'short', '太长，变成 /ɔː/。'], ['not', 'nut', '嘴唇不圆。']],
  spell: [
    { k: 'o', f: 3, rule: '重读闭音节', ex: 'hot, dog, stop, box, clock' },
    { k: 'a', f: 2, rule: 'w / qu 后的 a', ex: 'want, watch, what, wash, quality' },
    { k: 'ow', f: 1, rule: '特例', ex: 'knowledge' },
    { k: 'ou', f: 1, rule: '特例', ex: 'cough' }
  ],
  lock: '听到 /ɒ/ → 闭音节写 o；w/qu 后写 a（want, watch, what）。'
},
{
  id: 'a_long', ipa: 'ɑː', cat: 'vowel', group: '长元音', audio: 'a_long', commons: 'Open_back_unrounded_vowel.ogg',
  mouth: '嘴巴张大，舌身放低后缩，像医生让你"啊——"看喉咙。',
  steps: ['下巴放松张大', '舌头平躺后缩', '从喉咙深处发"啊"，拉长两拍'],
  mistake: '和 /ʌ/ 混（太短），或和 /ɜː/ 混。',
  fix: '感觉声音从喉咙深处出来，比汉语"啊"更靠后。',
  words: ['c[ar]|kɑː', 'st[ar]t|stɑːt', 'p[ar]k|pɑːk', 'f[a]ther|ˈfɑːðə', 'cl[a]ss|klɑːs', '[a]sk|ɑːsk', 'h[al]f|hɑːf', 'h[ear]t|hɑːt'],
  pairs: [['heart', 'hurt', '开口太小，变成 /ɜː/。'], ['farm', 'firm', '嘴没张开。'], ['cart', 'cut', '太短，变成 /ʌ/。'], ['bark', 'back', '变成 /æ/。']],
  spell: [
    { k: 'ar', f: 3, rule: '最常见', ex: 'car, star, park, arm, garden' },
    { k: 'a', f: 2, rule: '英音：a 在 s / f / th / n 前', ex: 'class, ask, fast, after, father, path, dance' },
    { k: 'al', f: 1, rule: 'l 不发音（-alm / -alf）', ex: 'calm, palm, half, calf' },
    { k: 'ear', f: 1, rule: '特例', ex: 'heart' },
    { k: 'au', f: 1, rule: '特例', ex: 'aunt, laugh' }
  ],
  lock: '听到 /ɑː/ → 首选 ar；英音 ask/class/after/father 类写 a；-alf/-alm 的 l 不发音。'
},
{
  id: 'ei', ipa: 'eɪ', cat: 'vowel', group: '双元音', audio: null, sayAs: 'A',
  mouth: '从 /e/ 滑向 /ɪ/：嘴从半开到微合，前重后轻。',
  steps: ['先发清楚的 /e/（一指宽）', '滑向 /ɪ/，嘴慢慢合上一点', '前长后短，滑动要完整'],
  mistake: '读成汉语"诶 ei"（短平无滑动），或只发 /e/（late 读成 let）。',
  fix: '想象字母 A 的读音，放慢成两段 e~ɪ。',
  words: ['n[a]m[e]|neɪm', 'c[a]k[e]|keɪk', 'r[ai]n|reɪn', 'd[ay]|deɪ', 't[a]ble|ˈteɪbl', 'th[ey]|ðeɪ', '[eigh]t|eɪt', 'gr[ea]t|ɡreɪt'],
  pairs: [['late', 'let', '没有滑到 /ɪ/，变成单元音 /e/。'], ['pain', 'pen', '缺少滑动。'], ['wait', 'wet', '缺少后半个 /ɪ/。'], ['sale', 'sell', '缺少滑动。']],
  spell: [
    { k: 'a_e', f: 3, rule: '魔法 e：a+辅音+e', ex: 'name, cake, make, late' },
    { k: 'ai', f: 3, rule: '词中', ex: 'rain, wait, train, paint' },
    { k: 'ay', f: 3, rule: '词尾', ex: 'day, play, say, May' },
    { k: 'a', f: 2, rule: '开音节 a', ex: 'table, paper, baby, lady' },
    { k: 'ey', f: 1, rule: '少数词尾', ex: 'they, grey, obey' },
    { k: 'eigh', f: 1, rule: '少数', ex: 'eight, weight, neighbour' },
    { k: 'ea', f: 1, rule: '特例', ex: 'great, break, steak' }
  ],
  lock: '听到 /eɪ/ → 词中 ai、词尾 ay（rain/day）；a_e 魔法 e；eigh 少数（eight, weigh）。'
},
{
  id: 'ai', ipa: 'aɪ', cat: 'vowel', group: '双元音', audio: null, sayAs: 'I',
  mouth: '从大开口的 /a/ 滑向 /ɪ/：嘴从大张到微合。',
  steps: ['嘴张大发"啊"', '向 /ɪ/ 滑动，嘴角微微咧开', '前长后短'],
  mistake: '开头嘴张不够大，读成汉语"爱"。',
  fix: '开头张大嘴，滑动过程要听得见。',
  words: ['t[i]m[e]|taɪm', 'l[i]k[e]|laɪk', 'm[y]|maɪ', 'h[igh]|haɪ', 'n[igh]t|naɪt', 'p[ie]|paɪ', 'f[i]nd|faɪnd', 'b[uy]|baɪ'],
  pairs: [['bite', 'bit', '缺少开头的 /a/，变成 /ɪ/。'], ['ride', 'rid', '滑动不完整。'], ['fine', 'fin', '读成了短音。']],
  spell: [
    { k: 'i_e', f: 3, rule: '魔法 e', ex: 'time, like, bike, five' },
    { k: 'i', f: 2, rule: '开音节 i，-ind / -ild', ex: 'I, hi, find, mind, child' },
    { k: 'y', f: 3, rule: '重读词尾', ex: 'my, fly, why, cry, type' },
    { k: 'igh', f: 3, rule: 'gh 不发音', ex: 'high, night, light, right' },
    { k: 'ie', f: 2, rule: '词尾', ex: 'pie, die, tie, lie' },
    { k: 'uy', f: 1, rule: '特例', ex: 'buy, guy' }
  ],
  lock: '听到 /aɪ/ → 词中 i_e / igh，词尾 y / ie；-ind/-ild（find, child）。'
},
{
  id: 'oi', ipa: 'ɔɪ', cat: 'vowel', group: '双元音', audio: null, sayAs: 'oy',
  mouth: '从圆唇的 /ɔː/ 滑向 /ɪ/：嘴从圆到扁。',
  steps: ['嘴唇收圆发"哦"', '滑向 /ɪ/，嘴角向两边展开', '前长后短'],
  mistake: '开头嘴唇不够圆，滑动不清。',
  fix: '开头一定要圆唇，结尾一定要扁唇。',
  words: ['b[oy]|bɔɪ', 't[oy]|tɔɪ', 'enj[oy]|ɪnˈdʒɔɪ', 'c[oi]n|kɔɪn', '[oi]l|ɔɪl', 'v[oi]ce|vɔɪs', 'p[oi]nt|pɔɪnt'],
  pairs: [['toy', 'tie', '开头没有圆唇，变成 /aɪ/。'], ['boy', 'buy', '开头嘴唇不圆。'], ['voice', 'vice', '变成 /aɪ/。']],
  spell: [
    { k: 'oi', f: 3, rule: '词中', ex: 'coin, oil, voice, point' },
    { k: 'oy', f: 3, rule: '词尾或元音前', ex: 'boy, toy, enjoy, loyal' }
  ],
  lock: '听到 /ɔɪ/ → 只有两种：词中 oi，词尾 oy —— 规律 100%。'
},
{
  id: 'au', ipa: 'aʊ', cat: 'vowel', group: '双元音', audio: null, sayAs: 'ow',
  mouth: '从大开口的 /a/ 滑向 /ʊ/：嘴从大张到收圆。',
  steps: ['嘴张大发"啊"', '嘴唇慢慢收圆滑向 /ʊ/', '像被烫到"啊呜"'],
  mistake: '开头张不够大，读成汉语"凹"；或和 /əʊ/ 混（now 读成 no）。',
  fix: '开头张大嘴！对比 now–no、town–tone。',
  words: ['h[ou]se|haʊs', '[ou]t|aʊt', 'm[ou]th|maʊθ', 'l[ou]d|laʊd', 'n[ow]|naʊ', 'h[ow]|haʊ', 'd[ow]n|daʊn', 'fl[ow]er|ˈflaʊə'],
  pairs: [['now', 'no', '开头没张大，变成 /əʊ/。'], ['town', 'tone', '开头嘴太小。'], ['loud', 'load', '变成 /əʊ/。']],
  spell: [
    { k: 'ou', f: 3, rule: '词中', ex: 'house, out, mouth, loud, round' },
    { k: 'ow', f: 3, rule: '词尾或 n / l / er 前', ex: 'now, how, cow, down, town, flower' }
  ],
  lock: '听到 /aʊ/ → 词中 ou，词尾 ow；注意 ow 也可读 /əʊ/（know），how/now/cow/down 单独记。'
},
{
  id: 'ou', ipa: 'əʊ', cat: 'vowel', group: '双元音', audio: null, sayAs: 'oh',
  mouth: '从放松的 /ə/ 滑向 /ʊ/：嘴从半开到收圆。（美音 /oʊ/）',
  steps: ['先发轻松的"呃"', '嘴唇慢慢收圆滑向"乌"', '英音不要读成汉语"欧"'],
  mistake: '读成汉语"欧"开口太大，或无滑动和 /ɔː/ 混（coat 读成 caught）。',
  fix: '起点是"呃"不是"哦"；对比 low–law。',
  words: ['h[o]m[e]|həʊm', 'g[o]|ɡəʊ', 'b[oa]t|bəʊt', 'r[oa]d|rəʊd', 'kn[ow]|nəʊ', 'sl[ow]|sləʊ', '[o]ld|əʊld', 't[oe]|təʊ'],
  pairs: [['coat', 'caught', '没有滑动，变成 /ɔː/。'], ['low', 'law', '口型定住了，缺少滑动。'], ['boat', 'bought', '变成 /ɔː/。'], ['won\'t', 'want', '变成短音。']],
  spell: [
    { k: 'o_e', f: 3, rule: '魔法 e', ex: 'home, nose, hope' },
    { k: 'o', f: 3, rule: '开音节 o；-old / -ost', ex: 'go, no, so, open, old, most' },
    { k: 'oa', f: 3, rule: '词中', ex: 'boat, road, coat' },
    { k: 'ow', f: 3, rule: '词尾', ex: 'know, slow, snow, window' },
    { k: 'oe', f: 1, rule: '少数', ex: 'toe, goes' },
    { k: 'ou', f: 1, rule: '少数', ex: 'soul, shoulder, though' }
  ],
  lock: '听到 /əʊ/ → 词中 oa / o_e，词尾 ow / o；-old/-ost 写 o（cold, most）。'
},
{
  id: 'ie', ipa: 'ɪə', cat: 'vowel', group: '双元音', audio: null, sayAs: 'ear',
  mouth: '从 /ɪ/ 滑向 /ə/：嘴从微扁到自然半开。英音结尾不卷舌。',
  steps: ['发短 /ɪ/', '下巴放松滑向轻 /ə/', '"衣~呃"，结尾不卷舌'],
  mistake: '结尾卷舌过重，或和 /eə/ 混（beer 读成 bear）。',
  fix: '起点是 /ɪ/（嘴小）；对比 ear–air。',
  words: ['[ear]|ɪə', 'h[ear]|hɪə', 'y[ear]|jɪə', 'b[eer]|bɪə', 'd[eer]|dɪə', 'h[ere]|hɪə', 'id[ea]|aɪˈdɪə', 'engin[eer]|ˌendʒɪˈnɪə'],
  pairs: [['beer', 'bear', '起点嘴太大，变成 /eə/。'], ['ear', 'air', '起点读成了 /e/。'], ['hear', 'hair', '变成 /eə/。'], ['cheer', 'chair', '起点不对。']],
  spell: [
    { k: 'ear', f: 3, rule: '最常见', ex: 'ear, hear, near, year, clear' },
    { k: 'eer', f: 2, rule: '多为人/职业', ex: 'beer, deer, career, engineer' },
    { k: 'ere', f: 2, rule: '少数', ex: 'here, mere, severe' },
    { k: 'ea', f: 1, rule: 'ea + 元音音节', ex: 'idea, real, theatre' }
  ],
  lock: '听到 /ɪə/ → 首选 ear；-eer 多指人（engineer）；here 写 ere。'
},
{
  id: 'ea', ipa: 'eə', cat: 'vowel', group: '双元音', audio: null, sayAs: 'air',
  mouth: '从 /e/ 滑向 /ə/：嘴从一指宽到自然放松。（现代英音常读成长音 /ɛː/）',
  steps: ['发 /e/', '舌头放松滑向轻 /ə/', '"诶~呃"，不卷舌'],
  mistake: '和 /ɪə/ 混（hair 读成 hear）。',
  fix: '起点嘴张开一指；对比 air–ear。',
  words: ['[air]|eə', 'h[air]|heə', 'ch[air]|tʃeə', 'c[are]|keə', 'sh[are]|ʃeə', 'b[ear]|beə', 'wh[ere]|weə', 'th[eir]|ðeə'],
  pairs: [['hair', 'hear', '起点嘴太小，变成 /ɪə/。'], ['air', 'ear', '起点读成了 /ɪ/。'], ['chair', 'cheer', '变成 /ɪə/。'], ['fair', 'fear', '起点不对。']],
  spell: [
    { k: 'air', f: 3, rule: '最常见', ex: 'air, hair, chair, fair' },
    { k: 'are', f: 3, rule: '最常见', ex: 'care, share, square, parent' },
    { k: 'ear', f: 2, rule: '仅少数', ex: 'bear, pear, wear' },
    { k: 'ere', f: 2, rule: '少数', ex: 'where, there' },
    { k: 'eir', f: 1, rule: '少数', ex: 'their' }
  ],
  lock: '听到 /eə/ → air / are 最常见；ear 只有 bear/pear/wear；where/there/their 单独记。'
},
{
  id: 'ue', ipa: 'ʊə', cat: 'vowel', group: '双元音', audio: null, sayAs: 'poor',
  mouth: '从 /ʊ/ 滑向 /ə/：嘴从小圆到放松。（现代英音很多词读成 /ɔː/）',
  steps: ['嘴唇小圆发短"乌"', '放松滑向轻 /ə/', '"乌~呃"'],
  mistake: '滑动不完整，或读成汉语"乌饿"两个音节。',
  fix: '连成一个音节，前重后轻。',
  words: ['p[oor]|pʊə', 't[our]|tʊə', 's[ure]|ʃʊə', 'p[ure]|pjʊə', 'c[ure]|kjʊə', 'd[ur]ing|ˈdjʊərɪŋ'],
  pairs: [],
  spell: [
    { k: 'ure', f: 3, rule: '词尾，常带 /j/：/jʊə/', ex: 'sure, pure, cure, mature' },
    { k: 'our', f: 2, rule: '少数', ex: 'tour, tourist' },
    { k: 'oor', f: 1, rule: '少数', ex: 'poor, moor' },
    { k: 'ur', f: 1, rule: 'ur + 元音', ex: 'during, plural, jury' }
  ],
  lock: '听到 /ʊə/ → 词尾写 ure（sure, pure）；tour / poor 单独记。'
}
);
