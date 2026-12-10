/* 48 国际音标数据 · 辅音 28 个 */
window.PHONEMES = window.PHONEMES || [];
window.PHONEMES.push(
{
  id: 'p', ipa: 'p', cat: 'consonant', group: '爆破音', voice: '清', audio: 'p', commons: 'Voiceless_bilabial_plosive.ogg',
  mouth: '双唇紧闭憋气，然后突然张开，送出一股强气流；声带不振动。',
  steps: ['双唇紧闭', '憋住气', '突然张开送气，手放嘴前能感到气流；只送气，不出声'],
  mistake: '词尾加"呃"（stop 读成 "stop-uh"）；s 后仍然送气。',
  fix: '词尾 /p/ 只闭唇不爆破；sp 后读得像 b（speak, sport）。',
  words: ['[p]en|pen', '[p]ig|pɪɡ', 'o[p]en|ˈəʊpən', 'ha[pp]y|ˈhæpi', 's[p]ort|spɔːt', 'sto[p]|stɒp'],
  pairs: [['pea', 'bee', '送气不够，变成 /b/。'], ['pig', 'big', '送气太弱。'], ['cap', 'cab', '词尾清浊不分。']],
  spell: [
    { k: 'p', f: 3, rule: '基本拼法', ex: 'pen, open, stop' },
    { k: 'pp', f: 2, rule: '短元音后双写', ex: 'happy, apple, stopped' }
  ],
  lock: '听到 /p/ → 写 p；短元音后可能双写 pp（happy）。注意 ph 读 /f/。'
},
{
  id: 'b', ipa: 'b', cat: 'consonant', group: '爆破音', voice: '浊', audio: 'b', commons: 'Voiced_bilabial_plosive.ogg',
  mouth: '与 /p/ 口型相同，但声带振动、不送气。',
  steps: ['双唇紧闭', '声带先振动', '轻轻放开，喉咙有震感'],
  mistake: '词尾 /b/ 变成 /p/，或加"呃"。',
  fix: '手摸喉咙，发 /b/ 要感到振动。',
  words: ['[b]ag|bæɡ', '[b]ig|bɪɡ', 'ra[bb]it|ˈræbɪt', 'ca[b]|kæb', 'ta[b]le|ˈteɪbl', 'jo[b]|dʒɒb'],
  pairs: [['bee', 'pea', '送气了，变成 /p/。'], ['cab', 'cap', '词尾 /b/ 清化了。'], ['rib', 'rip', '词尾清化。']],
  spell: [
    { k: 'b', f: 3, rule: '基本拼法', ex: 'bag, job, table' },
    { k: 'bb', f: 2, rule: '短元音后双写', ex: 'rabbit, rubber' }
  ],
  lock: '听到 /b/ → 写 b；注意 -mb 结尾 b 不发音（climb, comb）——听不到也要写。'
},
{
  id: 't', ipa: 't', cat: 'consonant', group: '爆破音', voice: '清', audio: 't', commons: 'Voiceless_alveolar_plosive.ogg',
  mouth: '舌尖抵住上齿龈（门牙后面的硬肉，不是牙齿），憋气后弹开送气。',
  steps: ['舌尖顶上齿龈', '憋气', '弹开送气，声带不振动'],
  mistake: '舌尖顶在牙齿上；词尾加"特"。',
  fix: '舌尖往后找到门牙后面的"小坎"；词尾只成阻不爆（sit）。',
  words: ['[t]en|ten', '[t]ea|tiː', 'le[tt]er|ˈletə', 'si[t]|sɪt', 's[t]op|stɒp', 'work[ed]|wɜːkt'],
  pairs: [['ten', 'den', '送气不足，变成 /d/。'], ['tie', 'die', '送气不足。'], ['bet', 'bed', '词尾清浊不分。']],
  spell: [
    { k: 't', f: 3, rule: '基本拼法', ex: 'ten, sit, stop' },
    { k: 'tt', f: 2, rule: '短元音后双写', ex: 'letter, better' },
    { k: 'ed', f: 3, rule: '清辅音后的过去式 -ed', ex: 'worked, stopped, looked' }
  ],
  lock: '听到 /t/ → 写 t；动词结尾 /kt/ /pt/ /st/ /ʃt/ → 想到 -ed（worked）。'
},
{
  id: 'd', ipa: 'd', cat: 'consonant', group: '爆破音', voice: '浊', audio: 'd', commons: 'Voiced_alveolar_plosive.ogg',
  mouth: '与 /t/ 口型相同，声带振动，不送气。',
  steps: ['舌尖抵上齿龈', '声带振动', '轻轻弹开'],
  mistake: '词尾 /d/ 读成 /t/，或加"的"。',
  fix: '词尾也要保持振动，但不加元音（bed 不是 "bed-uh"）。',
  words: ['[d]og|dɒɡ', '[d]ay|deɪ', 'mi[dd]le|ˈmɪdl', 'be[d]|bed', 'play[ed]|pleɪd', 'call[ed]|kɔːld'],
  pairs: [['den', 'ten', '送气了，变成 /t/。'], ['bed', 'bet', '词尾清化。'], ['card', 'cart', '词尾清化。']],
  spell: [
    { k: 'd', f: 3, rule: '基本拼法', ex: 'dog, bed, day' },
    { k: 'dd', f: 2, rule: '短元音后双写', ex: 'middle, add' },
    { k: 'ed', f: 3, rule: '浊音后的过去式 -ed', ex: 'played, called, lived' }
  ],
  lock: '听到 /d/ → 写 d；动词浊音后的 /d/ → -ed（played）；/t/ /d/ 后的 -ed 读 /ɪd/。'
},
{
  id: 'k', ipa: 'k', cat: 'consonant', group: '爆破音', voice: '清', audio: 'k', commons: 'Voiceless_velar_plosive.ogg',
  mouth: '舌后部抬起抵住软腭，憋气后突然放开送气。',
  steps: ['舌根抬起堵住', '憋气', '突然放开送气，声带不振动'],
  mistake: '词尾加"克"；sk 后仍送气。',
  fix: 'sk 后读得像 g（sky, school）。',
  words: ['[c]at|kæt', '[c]up|kʌp', '[k]ey|kiː', '[k]ite|kaɪt', 'ba[ck]|bæk', 'du[ck]|dʌk', 'ma[k]e|meɪk', 's[ch]ool|skuːl'],
  pairs: [['coat', 'goat', '送气不足，变成 /g/。'], ['back', 'bag', '词尾清浊不分。'], ['cold', 'gold', '送气不足。']],
  spell: [
    { k: 'c', f: 3, rule: '在 a / o / u / 辅音前', ex: 'cat, come, cup, class' },
    { k: 'k', f: 3, rule: '在 e / i / y 前（c 在这些字母前读 /s/）', ex: 'key, kite, kid, sky' },
    { k: 'ck', f: 3, rule: '短元音之后', ex: 'back, duck, clock' },
    { k: 'ch', f: 1, rule: '希腊词', ex: 'school, Christmas, stomach' },
    { k: 'qu', f: 2, rule: 'qu 读 /kw/', ex: 'queen, quick' },
    { k: 'x', f: 2, rule: 'x 读 /ks/', ex: 'box, six' }
  ],
  lock: '听到 /k/ → "c 配 a/o/u，k 配 e/i/y，短元音后 ck，长元音后 ke（make）"。'
},
{
  id: 'g', ipa: 'ɡ', cat: 'consonant', group: '爆破音', voice: '浊', audio: 'g', commons: 'Voiced_velar_plosive.ogg',
  mouth: '与 /k/ 口型相同，声带振动，不送气。',
  steps: ['舌根抬起堵住', '声带振动', '轻轻放开'],
  mistake: '词尾 /g/ 读成 /k/（bag 读成 back）。',
  fix: '摸喉咙确认振动。',
  words: ['[g]o|ɡəʊ', '[g]et|ɡet', 'ba[g]|bæɡ', 'e[gg]|eɡ', '[gu]ess|ɡes', '[gh]ost|ɡəʊst'],
  pairs: [['goat', 'coat', '送气了，变成 /k/。'], ['bag', 'back', '词尾清化。'], ['gold', 'cold', '送气了。']],
  spell: [
    { k: 'g', f: 3, rule: '基本拼法', ex: 'go, bag, big' },
    { k: 'gg', f: 2, rule: '短元音后', ex: 'egg, bigger' },
    { k: 'gu', f: 1, rule: '在 e / i 前防止读成 /dʒ/', ex: 'guess, guide, guitar' },
    { k: 'gh', f: 1, rule: '少数', ex: 'ghost' }
  ],
  lock: '听到 /ɡ/ → 写 g；后面是 e/i 时要写 gu（guess, guide），否则会读成 /dʒ/。'
},
{
  id: 'f', ipa: 'f', cat: 'consonant', group: '摩擦音', voice: '清', audio: 'f', commons: 'Voiceless_labiodental_fricative.ogg',
  mouth: '上齿轻触下唇，气流从唇齿缝隙中摩擦而出，声带不振动。',
  steps: ['上门牙轻放在下唇上', '吹气', '只有气流声'],
  mistake: '南方部分地区 f / h 不分（fine 读成 "huai"）。',
  fix: '一定要看到上齿碰下唇。',
  words: ['[f]ish|fɪʃ', '[f]ive|faɪv', 'o[ff]|ɒf', 'co[ff]ee|ˈkɒfi', '[ph]one|fəʊn', 'lau[gh]|lɑːf', 'enou[gh]|ɪˈnʌf'],
  pairs: [['fan', 'van', '读成了浊音 /v/。'], ['fine', 'vine', '清浊不分。'], ['leaf', 'leave', '清浊不分。']],
  spell: [
    { k: 'f', f: 3, rule: '基本拼法', ex: 'fish, five, left' },
    { k: 'ff', f: 2, rule: '短元音后词尾（FLOSS 规则）', ex: 'off, stuff, coffee' },
    { k: 'ph', f: 2, rule: '希腊/科学词', ex: 'phone, photo, elephant' },
    { k: 'gh', f: 1, rule: '-ough / -augh 结尾', ex: 'laugh, enough, cough' }
  ],
  lock: '听到 /f/ → 写 f；科学/希腊词写 ph；-ough/-augh 结尾的 /f/ 写 gh。'
},
{
  id: 'v', ipa: 'v', cat: 'consonant', group: '摩擦音', voice: '浊', audio: 'v', commons: 'Voiced_labiodental_fricative.ogg',
  mouth: '上齿咬住下唇，声带振动，发出"嗡嗡"的摩擦声。',
  steps: ['上门牙轻咬下唇', '声带振动', '持续"嗡——"，下唇能感到发麻'],
  mistake: '读成 /w/（very 读成 wery），牙齿没碰嘴唇。',
  fix: '用手指捏一下下唇，确保上齿"踩"在下唇上；对比 vest–west。',
  words: ['[v]ery|ˈveri', '[v]oice|vɔɪs', 'ri[v]er|ˈrɪvə', 'ha[ve]|hæv', 'lo[ve]|lʌv', 'o[f]|ɒv'],
  pairs: [['vest', 'west', '牙齿没碰下唇，变成 /w/。'], ['vine', 'wine', '变成 /w/。'], ['vet', 'wet', '变成 /w/。'], ['van', 'fan', '声带没振动，变成 /f/。']],
  spell: [
    { k: 'v', f: 3, rule: '基本拼法', ex: 'very, voice, river' },
    { k: 've', f: 3, rule: '词尾必加 e（英语词不以 v 结尾）', ex: 'have, love, live, give' },
    { k: 'f', f: 1, rule: '唯一特例', ex: 'of' }
  ],
  lock: '听到词尾 /v/ → 一定写 -ve（英语单词几乎不以 v 结尾）。'
},
{
  id: 'th', ipa: 'θ', cat: 'consonant', group: '摩擦音', voice: '清', audio: 'th', commons: 'Voiceless_dental_fricative.ogg',
  mouth: '舌尖轻放在上下门牙之间（露出 1-2 毫米），气流从舌齿缝隙摩擦而出，声带不振动。',
  steps: ['舌尖伸出一点点，轻夹在上下齿间', '不要用力咬', '吹气，只有气流声'],
  mistake: '读成 /s/（think→sink）、/f/（three→free）或 /t/（thank→tank）。中国学生头号难点！',
  fix: '照镜子必须看到舌尖；手指放嘴前能碰到舌尖。先夸张地伸出舌头练，熟练后再缩回一点。',
  words: ['[th]ink|θɪŋk', '[th]ree|θriː', '[th]ank|θæŋk', 'ba[th]|bɑːθ', 'mon[th]|mʌnθ', 'mou[th]|maʊθ'],
  pairs: [['think', 'sink', '舌头没伸出来，读成了 /s/。舌尖放到上下齿之间！'], ['thank', 'tank', '舌尖顶住了，读成 /t/。'], ['three', 'free', '用了嘴唇，读成 /f/。'], ['thin', 'sin', '读成了 /s/。'], ['mouth', 'mouse', '词尾读成了 /s/。'], ['path', 'pass', '读成了 /s/。']],
  spell: [
    { k: 'th', f: 3, rule: '唯一拼法；实义词词首、名词词尾多读 /θ/', ex: 'think, three, bath, month, fifth' }
  ],
  lock: '听到 /θ/ → 100% 写 th。'
},
{
  id: 'dh', ipa: 'ð', cat: 'consonant', group: '摩擦音', voice: '浊', audio: 'dh', commons: 'Voiced_dental_fricative.ogg',
  mouth: '与 /θ/ 口型相同，但声带振动。',
  steps: ['舌尖轻夹在上下齿间', '声带振动', '舌尖会感到发麻'],
  mistake: '读成 /z/ 或 /d/（this 读成 "zis" / "dis"）。',
  fix: '先发 /θ/，再加上声带振动。',
  words: ['[th]is|ðɪs', '[th]e|ðə', '[th]ey|ðeɪ', 'mo[th]er|ˈmʌðə', 'wea[th]er|ˈweðə', 'brea[th]e|briːð'],
  pairs: [['they', 'day', '舌尖顶住了，读成 /d/。'], ['then', 'zen', '舌尖没伸出，读成 /z/。'], ['though', 'dough', '读成 /d/。'], ['breathe', 'breeze', '读成 /z/。']],
  spell: [
    { k: 'th', f: 3, rule: '虚词词首、元音间 -ther-、动词 -the', ex: 'the, this, mother, weather, breathe' }
  ],
  lock: '听到 /ð/ → 100% 写 th；动词 -the（breathe）vs 名词 -th（breath）。'
},
{
  id: 's', ipa: 's', cat: 'consonant', group: '摩擦音', voice: '清', audio: 's', commons: 'Voiceless_alveolar_sibilant.ogg',
  mouth: '舌尖靠近上齿龈但不接触，留窄缝，气流摩擦发出"嘶"，声带不振动。',
  steps: ['上下齿几乎合拢', '舌尖靠近上齿龈', '吹出"嘶——"'],
  mistake: '词尾 s 后加元音（bus 读成"巴士"）；和 /θ/、/ʃ/ 混。',
  fix: '词尾 /s/ 是纯气流，不要带"斯"的元音。',
  words: ['[s]un|sʌn', '[s]it|sɪt', 'gla[ss]|ɡlɑːs', '[c]ity|ˈsɪti', 'ni[ce]|naɪs', '[sc]ience|ˈsaɪəns', 'book[s]|bʊks'],
  pairs: [['sea', 'she', '嘴唇突出了，变成 /ʃ/。'], ['sip', 'zip', '声带振动了，变成 /z/。'], ['sink', 'think', '舌头伸出来了。']],
  spell: [
    { k: 's', f: 3, rule: '基本拼法；清辅音后的复数 -s', ex: 'sun, sit, books' },
    { k: 'ss', f: 3, rule: '短元音后词尾（FLOSS 规则）', ex: 'glass, miss, class' },
    { k: 'c', f: 3, rule: '软 c：在 e / i / y 前', ex: 'city, cell, cycle' },
    { k: 'ce', f: 2, rule: '长元音/辅音后词尾', ex: 'nice, face, dance' },
    { k: 'sc', f: 1, rule: '少数', ex: 'science, scene' }
  ],
  lock: '听到 /s/ → 后面是 e/i/y 可能写 c（city）；短元音后词尾 ss；长元音后词尾常写 -ce（nice）。'
},
{
  id: 'z', ipa: 'z', cat: 'consonant', group: '摩擦音', voice: '浊', audio: 'z', commons: 'Voiced_alveolar_sibilant.ogg',
  mouth: '与 /s/ 口型相同，声带振动，像蜜蜂"滋——"。',
  steps: ['/s/ 的口型', '加上声带振动', '持续的"滋——"，不是拼音 z 的"资"'],
  mistake: '读成 /s/（尤其词尾：is, has, dogs）。',
  fix: '摸喉咙；dogs、is 的结尾都要振动。',
  words: ['[z]oo|zuː', '[z]ero|ˈzɪərəʊ', 'ro[s]e|rəʊz', 'mu[s]ic|ˈmjuːzɪk', 'i[s]|ɪz', 'dog[s]|dɒɡz', 'si[z]e|saɪz'],
  pairs: [['zoo', 'Sue', '声带没振动，变成 /s/。'], ['prize', 'price', '词尾清化。'], ['rise', 'rice', '词尾清化。'], ['eyes', 'ice', '词尾清化。']],
  spell: [
    { k: 's', f: 3, rule: '两元音之间、词尾 is/has、浊音后的复数', ex: 'rose, music, is, dogs' },
    { k: 'z', f: 2, rule: '真正写 z 的较少', ex: 'zoo, zero, size, lazy' },
    { k: 'zz', f: 1, rule: '短元音后', ex: 'buzz, jazz' }
  ],
  lock: '听到 /z/ → 先想 s（两元音间、复数）；只有 zoo/zero/size 这类才写 z。'
},
{
  id: 'sh', ipa: 'ʃ', cat: 'consonant', group: '摩擦音', voice: '清', audio: 'sh', commons: 'Voiceless_palato-alveolar_sibilant.ogg',
  mouth: '双唇略突出呈喇叭形，舌尖抬向齿龈后部（不卷舌），气流摩擦"嘘——"。',
  steps: ['嘴唇向前突出', '舌尖抬起但不卷', '吹"嘘——"让人安静'],
  mistake: '读成汉语 sh（卷舌太多）或 x（"西"）。',
  fix: '嘴唇一定要突出；舌头不要卷。',
  words: ['[sh]ip|ʃɪp', '[sh]e|ʃiː', 'fi[sh]|fɪʃ', 'na[ti]on|ˈneɪʃn', 'spe[ci]al|ˈspeʃl', '[s]ure|ʃʊə', 'ma[ch]ine|məˈʃiːn', 'mi[ssi]on|ˈmɪʃn'],
  pairs: [['ship', 'sip', '嘴唇没突出，变成 /s/。'], ['she', 'sea', '变成 /s/。'], ['shoe', 'chew', '多了阻塞，变成 /tʃ/。']],
  spell: [
    { k: 'sh', f: 3, rule: '词首、词尾', ex: 'ship, she, fish' },
    { k: 'ti', f: 3, rule: '后缀 -tion / -tial / -tious', ex: 'nation, station, initial' },
    { k: 'ssi', f: 2, rule: '后缀 -ssion', ex: 'mission, passion' },
    { k: 'ci', f: 2, rule: '-cial / -cious / -cian', ex: 'special, delicious, musician' },
    { k: 'ch', f: 1, rule: '法语词', ex: 'machine, chef' },
    { k: 's', f: 1, rule: '少数', ex: 'sure, sugar' }
  ],
  lock: '听到 /ʃ/ → 词首词尾写 sh；词中后缀 /ʃən/ 九成是 -tion（-ssion、-cian 指人）；/ʃəs/ → -cious/-tious。'
},
{
  id: 'zh', ipa: 'ʒ', cat: 'consonant', group: '摩擦音', voice: '浊', audio: 'zh', commons: 'Voiced_palato-alveolar_sibilant.ogg',
  mouth: '与 /ʃ/ 口型相同，声带振动。',
  steps: ['/ʃ/ 的口型', '加上声带振动', '不要卷舌，不是汉语"日"'],
  mistake: '读成汉语 r（卷舌），或读成 /dʒ/。',
  fix: '先发 /ʃ/，再加振动；整个过程舌头不碰上腭。',
  words: ['plea[s]ure|ˈpleʒə', 'mea[s]ure|ˈmeʒə', 'u[s]ual|ˈjuːʒuəl', 'vi[si]on|ˈvɪʒn', 'deci[si]on|dɪˈsɪʒn', 'gara[ge]|ˈɡærɑːʒ'],
  pairs: [],
  spell: [
    { k: 's', f: 3, rule: 's + ure / ual', ex: 'pleasure, measure, usual' },
    { k: 'si', f: 3, rule: '元音后的 -sion', ex: 'vision, decision, television' },
    { k: 'ge', f: 1, rule: '法语词', ex: 'garage, beige, massage' }
  ],
  lock: '听到 /ʒ/ → 绝大多数是 -sure（/ʒə/）或元音后的 -sion（/ʒən/）。'
},
{
  id: 'h', ipa: 'h', cat: 'consonant', group: '摩擦音', voice: '清', audio: 'h', commons: 'Voiceless_glottal_fricative.ogg',
  mouth: '口型随后面的元音，气流从喉咙轻轻呼出，像对玻璃哈气。',
  steps: ['摆好后面元音的口型', '轻轻哈气', '没有摩擦感'],
  mistake: '读成汉语 h（喉部摩擦太重，像"喝"）。',
  fix: '像冬天对着手哈气那样轻。',
  words: ['[h]at|hæt', '[h]ello|həˈləʊ', '[h]ouse|haʊs', 'be[h]ind|bɪˈhaɪnd', '[wh]o|huː', '[wh]ole|həʊl'],
  pairs: [['hat', 'at', '/h/ 太弱没发出来。'], ['high', 'eye', '丢了 /h/。'], ['hold', 'old', '丢了 /h/。']],
  spell: [
    { k: 'h', f: 3, rule: '基本拼法', ex: 'hat, hello, behind' },
    { k: 'wh', f: 1, rule: 'o 前的 wh', ex: 'who, whole, whose' }
  ],
  lock: '听到 /h/ → 写 h；who/whole/whose 写 wh；hour/honest 的 h 不发音。'
},
{
  id: 'r', ipa: 'r', cat: 'consonant', group: '摩擦音', voice: '浊', audio: 'r', commons: 'Alveolar_approximant.ogg',
  mouth: '舌尖向上卷，靠近但不碰上齿龈后部；双唇稍圆向前突出；声带振动。',
  steps: ['嘴唇先做出小圆形（像要发 w）', '舌尖卷起，不碰任何地方', '发声后滑向元音'],
  mistake: '读成汉语"日"（摩擦太重）；r / l 不分。',
  fix: '舌尖不能碰上腭（一碰就是 /l/）；嘴唇要圆。对比 right–light。',
  words: ['[r]ed|red', '[r]un|rʌn', 'ca[rr]y|ˈkæri', 'so[rr]y|ˈsɒri', '[wr]ite|raɪt', '[wr]ong|rɒŋ'],
  pairs: [['right', 'light', '舌尖碰到了上齿龈，变成 /l/。'], ['red', 'led', '变成 /l/。'], ['road', 'load', '变成 /l/。'], ['wrong', 'long', '变成 /l/。']],
  spell: [
    { k: 'r', f: 3, rule: '基本拼法', ex: 'red, run' },
    { k: 'rr', f: 2, rule: '短元音后', ex: 'carry, sorry' },
    { k: 'wr', f: 2, rule: 'w 不发音', ex: 'write, wrong, wrist' }
  ],
  lock: '听到词首 /r/ → 可能是 wr（write, wrong, wrap）。英音 r 只在元音前发音。'
},
{
  id: 'ch', ipa: 'tʃ', cat: 'consonant', group: '破擦音', voice: '清', audio: 'ch', commons: 'Voiceless_palato-alveolar_affricate.ogg',
  mouth: '舌尖抵上齿龈后部憋气，然后放开摩擦成 /ʃ/；双唇突出；声带不振动。',
  steps: ['嘴唇突出', '舌尖抵住齿龈后部', '突然放开发出"嘁"，不卷舌'],
  mistake: '读成汉语 q（"七"）或卷舌 ch。',
  fix: '= /t/ + /ʃ/ 快速合一；嘴唇一定突出。',
  words: ['[ch]air|tʃeə', '[ch]ild|tʃaɪld', 'mu[ch]|mʌtʃ', 'wa[tch]|wɒtʃ', 'ki[tch]en|ˈkɪtʃɪn', 'pic[t]ure|ˈpɪktʃə', 'ques[t]ion|ˈkwestʃən'],
  pairs: [['chip', 'ship', '没有阻塞，变成 /ʃ/。'], ['watch', 'wash', '变成 /ʃ/。'], ['cheap', 'jeep', '声带振动了，变成 /dʒ/。']],
  spell: [
    { k: 'ch', f: 3, rule: '基本拼法', ex: 'chair, child, teach, much' },
    { k: 'tch', f: 3, rule: '短元音后', ex: 'watch, catch, kitchen' },
    { k: 't', f: 3, rule: '-ture / -stion', ex: 'picture, future, question' }
  ],
  lock: '听到 /tʃ/ → 短元音后写 tch（watch）；/tʃə/ 结尾写 -ture；其它写 ch。'
},
{
  id: 'dj', ipa: 'dʒ', cat: 'consonant', group: '破擦音', voice: '浊', audio: 'dj', commons: 'Voiced_palato-alveolar_affricate.ogg',
  mouth: '与 /tʃ/ 口型相同，声带振动。',
  steps: ['嘴唇突出', '舌尖抵齿龈后部', '声带振动放开，不是汉语"居"'],
  mistake: '读成汉语 j（"鸡"）或 zh。',
  fix: '嘴唇突出、舌尖靠后。',
  words: ['[j]ob|dʒɒb', '[j]ump|dʒʌmp', '[g]ym|dʒɪm', '[g]iant|ˈdʒaɪənt', 'a[ge]|eɪdʒ', 'chan[ge]|tʃeɪndʒ', 'bri[dge]|brɪdʒ', 'e[dge]|edʒ'],
  pairs: [['jeep', 'cheap', '声带没振动，变成 /tʃ/。'], ['joke', 'choke', '变成 /tʃ/。'], ['ridge', 'rich', '词尾清化。']],
  spell: [
    { k: 'j', f: 3, rule: '词首（a / o / u 前）', ex: 'job, jump, just' },
    { k: 'g', f: 3, rule: '软 g：e / i / y 前', ex: 'gym, giant, German' },
    { k: 'ge', f: 3, rule: '长元音/辅音后词尾', ex: 'age, large, change' },
    { k: 'dge', f: 2, rule: '短元音后词尾', ex: 'bridge, judge, edge' }
  ],
  lock: '听到 /dʒ/ → 词首 a/o/u 前写 j，e/i/y 前多写 g；词尾一定是 -ge / -dge（短元音后 -dge）。'
},
{
  id: 'tr', ipa: 'tr', cat: 'consonant', group: '破擦音', voice: '清', audio: null, sayAs: 'tree',
  mouth: '舌尖抵上齿龈后部（比 /t/ 靠后），爆破后立即滑向 /r/；双唇突出。',
  steps: ['舌尖卷起顶在齿龈后部', '嘴唇突出', '放开时直接变成 /r/，中间不加元音'],
  mistake: '中间加元音读成"特-r"；或读成汉语"缺/吹"。',
  fix: '/t/ 和 /r/ 同时准备好，一口气完成。',
  words: ['[tr]ee|triː', '[tr]y|traɪ', '[tr]ain|treɪn', '[tr]avel|ˈtrævl', 'coun[tr]y|ˈkʌntri'],
  pairs: [['train', 'chain', '舌位太靠后，变成 /tʃ/。'], ['try', 'tie', '丢了 /r/。']],
  spell: [{ k: 'tr', f: 3, rule: '唯一拼法', ex: 'tree, try, train, country' }],
  lock: '听到 /tr/ → 100% 写 tr。'
},
{
  id: 'dr', ipa: 'dr', cat: 'consonant', group: '破擦音', voice: '浊', audio: null, sayAs: 'dream',
  mouth: '与 /tr/ 口型相同，声带振动。',
  steps: ['舌尖卷起顶在齿龈后部', '声带振动', '直接滑向 /r/'],
  mistake: '读成"得-r"或汉语"捉"。',
  fix: '一口气完成，不加元音。',
  words: ['[dr]eam|driːm', '[dr]ive|draɪv', '[dr]ink|drɪŋk', '[dr]ess|dres', 'chil[dr]en|ˈtʃɪldrən'],
  pairs: [['dry', 'die', '丢了 /r/。'], ['drain', 'Jane', '变成 /dʒ/。']],
  spell: [{ k: 'dr', f: 3, rule: '唯一拼法', ex: 'dream, drive, children' }],
  lock: '听到 /dr/ → 100% 写 dr。'
},
{
  id: 'ts', ipa: 'ts', cat: 'consonant', group: '破擦音', voice: '清', audio: 'ts', commons: 'Voiceless_alveolar_affricate.ogg',
  mouth: '舌尖先抵上齿龈形成 /t/，不爆破，直接转成 /s/；声带不振动。',
  steps: ['舌尖抵上齿龈', '不送气爆破', '直接漏出"嘶"'],
  mistake: '加元音：cats 读成 "cat 次"。',
  fix: '像汉语"次"去掉元音，只留气流。',
  words: ['ca[ts]|kæts', 'i[ts]|ɪts', 'le[ts]|lets', 'ha[ts]|hæts', 'boo[ts]|buːts', 'minu[tes]|ˈmɪnɪts'],
  pairs: [['cats', 'cat', '尾音 /s/ 丢了。'], ['lets', 'let', '尾音丢了。']],
  spell: [
    { k: 'ts', f: 3, rule: 't + 复数/三单 s，it\'s', ex: 'cats, lets, its' },
    { k: 'tes', f: 1, rule: '-te 结尾词加 s', ex: 'minutes' }
  ],
  lock: '听到 /ts/ → 只出现在词尾，几乎都是 t + s。'
},
{
  id: 'dz', ipa: 'dz', cat: 'consonant', group: '破擦音', voice: '浊', audio: 'dz', commons: 'Voiced_alveolar_affricate.ogg',
  mouth: '与 /ts/ 口型相同，声带振动。',
  steps: ['舌尖抵上齿龈', '声带振动', '直接转成 /z/'],
  mistake: '读成 /ts/，或加元音"字"。',
  fix: '像汉语"字"去掉元音，喉咙要振动。',
  words: ['be[ds]|bedz', 'frien[ds]|frendz', 'han[ds]|hændz', 'car[ds]|kɑːdz', 'roa[ds]|rəʊdz', 'si[des]|saɪdz'],
  pairs: [['beds', 'bets', '清化成 /ts/。'], ['cards', 'carts', '清化。'], ['beds', 'bed', '尾音丢了。']],
  spell: [
    { k: 'ds', f: 3, rule: 'd + 复数/三单 s', ex: 'beds, friends, hands' },
    { k: 'des', f: 1, rule: '-de 结尾词加 s', ex: 'sides' }
  ],
  lock: '听到 /dz/ → 只出现在词尾，几乎都是 d + s。'
},
{
  id: 'm', ipa: 'm', cat: 'consonant', group: '鼻音', voice: '浊', audio: 'm', commons: 'Bilabial_nasal.ogg',
  mouth: '双唇紧闭，气流从鼻腔出，声带振动。',
  steps: ['双唇闭紧', '哼"嗯——"', '鼻子有振动感'],
  mistake: '词尾 /m/ 嘴没闭上（time 读成 tine）。',
  fix: '词尾 /m/ 一定要闭嘴！',
  words: ['[m]an|mæn', '[m]ilk|mɪlk', 'co[m]e|kʌm', 'su[mm]er|ˈsʌmə', 'cli[mb]|klaɪm', 'autu[mn]|ˈɔːtəm'],
  pairs: [['some', 'sun', '词尾嘴没闭，变成 /n/。'], ['mine', 'nine', '双唇没闭合。'], ['map', 'nap', '变成 /n/。']],
  spell: [
    { k: 'm', f: 3, rule: '基本拼法', ex: 'man, come' },
    { k: 'mm', f: 2, rule: '短元音后', ex: 'summer, swimming' },
    { k: 'mb', f: 1, rule: 'b 不发音', ex: 'climb, comb, lamb' },
    { k: 'mn', f: 1, rule: 'n 不发音', ex: 'autumn, column' }
  ],
  lock: '听到 /m/ → 写 m；词尾 /m/ 可能是 -mb / -mn（climb, autumn）。'
},
{
  id: 'n', ipa: 'n', cat: 'consonant', group: '鼻音', voice: '浊', audio: 'n', commons: 'Alveolar_nasal.ogg',
  mouth: '舌尖抵上齿龈，气流完全从鼻腔出；捏住鼻子声音会中断。',
  steps: ['舌尖顶上齿龈', '从鼻子哼出声音', '捏鼻测试：声音断了就对了'],
  mistake: 'n / l 不分（南方学生重灾区）；词尾 n 读成 ng。',
  fix: '捏鼻测试法：发 /n/ 捏鼻声音中断，发 /l/ 捏鼻声音不断。',
  words: ['[n]o|nəʊ', '[n]ine|naɪn', 'te[n]|ten', 'di[nn]er|ˈdɪnə', '[kn]ow|nəʊ', '[kn]ife|naɪf', 'si[gn]|saɪn'],
  pairs: [['night', 'light', '气流从舌两侧出了，变成 /l/。'], ['no', 'low', '变成 /l/。'], ['need', 'lead', '变成 /l/。'], ['sin', 'sing', '舌根抬起，变成 /ŋ/。']],
  spell: [
    { k: 'n', f: 3, rule: '基本拼法', ex: 'no, ten' },
    { k: 'nn', f: 2, rule: '短元音后', ex: 'dinner, funny' },
    { k: 'kn', f: 2, rule: 'k 不发音（词首）', ex: 'know, knife, knee, knock' },
    { k: 'gn', f: 1, rule: 'g 不发音', ex: 'sign, design, foreign' }
  ],
  lock: '听到词首 /n/ → 可能是 kn（know/knee/knife）；词尾可能是 -gn（sign）。'
},
{
  id: 'ng', ipa: 'ŋ', cat: 'consonant', group: '鼻音', voice: '浊', audio: 'ng', commons: 'Velar_nasal.ogg',
  mouth: '舌后部抬起抵住软腭，嘴微张，气流从鼻腔出，像"昂"的尾音。',
  steps: ['嘴微张', '舌根抬起', '从鼻腔哼出，后面不要加 /g/'],
  mistake: '后面加 /g/（sing 读成 "sing-g"）；和 /n/ 混。',
  fix: '发"昂"然后只保留尾音。',
  words: ['si[ng]|sɪŋ', 'lo[ng]|lɒŋ', 'thi[ng]|θɪŋ', 'thi[n]k|θɪŋk', 'ba[n]k|bæŋk', 'fi[n]ger|ˈfɪŋɡə', 'u[n]cle|ˈʌŋkl'],
  pairs: [['sing', 'sin', '舌尖顶上去了，变成 /n/。'], ['thing', 'thin', '变成 /n/。'], ['wing', 'win', '变成 /n/。'], ['rang', 'ran', '变成 /n/。']],
  spell: [
    { k: 'ng', f: 3, rule: '词尾、-ing', ex: 'sing, long, reading' },
    { k: 'n', f: 3, rule: 'n 在 k / c / g / x 前', ex: 'think, bank, uncle, finger' }
  ],
  lock: '听到 /ŋ/ → 词尾写 ng；/ŋk/ 写 nk（think）。英语词首不会出现 /ŋ/。'
},
{
  id: 'l', ipa: 'l', cat: 'consonant', group: '舌侧音', voice: '浊', audio: 'l', commons: 'Alveolar_lateral_approximant.ogg',
  mouth: '舌尖抵上齿龈，气流从舌头两侧出。元音前是清晰 l；词尾/辅音前是"含糊 l"，舌后部抬起，像"欧"。',
  steps: ['舌尖顶上齿龈', '舌头两侧放松', '词首：清亮的 l；词尾：舌尖顶住同时舌根抬起'],
  mistake: 'n / l 不分；词尾 l 加元音（ball 读成"保罗"）。',
  fix: '捏鼻测试：发 /l/ 时捏鼻声音不断；词尾 l 舌尖要顶到。',
  words: ['[l]eg|leɡ', '[l]ike|laɪk', 'he[ll]o|həˈləʊ', 'ba[ll]|bɔːl', 'mi[l]k|mɪlk', 'tab[le]|ˈteɪbl', 'anim[al]|ˈænɪml'],
  pairs: [['light', 'night', '气流从鼻子出了，变成 /n/。'], ['low', 'no', '变成 /n/。'], ['long', 'wrong', '舌尖没碰上齿龈，变成 /r/。'], ['lead', 'need', '变成 /n/。']],
  spell: [
    { k: 'l', f: 3, rule: '基本拼法', ex: 'leg, like, milk' },
    { k: 'll', f: 3, rule: '短元音后词尾（FLOSS 规则）', ex: 'ball, tell, will, hello' },
    { k: 'le', f: 3, rule: '词尾 /əl/ 最常见', ex: 'table, apple, little' },
    { k: 'al', f: 2, rule: '形容词/名词词尾 /əl/', ex: 'animal, final' },
    { k: 'el', f: 1, rule: '词尾 /əl/', ex: 'travel, level' }
  ],
  lock: '听到 /l/ → 短元音后词尾 ll；/əl/ 结尾首选 -le，其次 -al、-el；注意 walk/half/could 的 l 不发音。'
},
{
  id: 'w', ipa: 'w', cat: 'consonant', group: '半元音', voice: '浊', audio: 'w', commons: 'Voiced_labio-velar_approximant.ogg',
  mouth: '双唇收圆并用力突出（比 /uː/ 还圆），然后迅速滑向后面的元音；牙齿不碰嘴唇。',
  steps: ['嘴唇撅到最圆', '牙齿离开嘴唇', '迅速向后面元音张开'],
  mistake: '和 /v/ 混；读成"乌"；唇不够圆。',
  fix: '想象用吸管喝饮料，双唇撅紧再放开。对比 west–vest。',
  words: ['[w]e|wiː', '[w]eek|wiːk', '[w]indow|ˈwɪndəʊ', '[wh]at|wɒt', '[wh]ite|waɪt', 'q[u]een|kwiːn', 'lang[u]age|ˈlæŋɡwɪdʒ', '[o]ne|wʌn'],
  pairs: [['west', 'vest', '牙齿碰到嘴唇了，变成 /v/。'], ['wine', 'vine', '变成 /v/。'], ['wet', 'vet', '变成 /v/。']],
  spell: [
    { k: 'w', f: 3, rule: '基本拼法', ex: 'we, week, window' },
    { k: 'wh', f: 3, rule: '疑问词等', ex: 'what, when, where, white, why' },
    { k: 'u', f: 2, rule: 'qu=/kw/、gu、su 中的 u', ex: 'queen, quick, language' },
    { k: 'o', f: 1, rule: '特例', ex: 'one, once' }
  ],
  lock: '听到 /w/ → 疑问词写 wh；/kw/ 写 qu；one/once 特例。'
},
{
  id: 'j', ipa: 'j', cat: 'consonant', group: '半元音', voice: '浊', audio: 'j', commons: 'Palatal_approximant.ogg',
  mouth: '舌前部抬向硬腭，像快速的"衣"，然后迅速滑向后面元音。',
  steps: ['舌面抬高，像要发"衣"', '马上滑向后面的元音', '不要拖成独立的"衣"'],
  mistake: '不发出来（year 读成 ear）；music 漏掉 /j/。',
  fix: '对比 year–ear、yeast–east。',
  words: ['[y]es|jes', '[y]ellow|ˈjeləʊ', '[y]ou|juː', '[y]ear|jɪə', '[u]se|juːz', 'm[u]sic|ˈmjuːzɪk', 'f[ew]|fjuː', '[Eu]rope|ˈjʊərəp'],
  pairs: [['year', 'ear', '没发出 /j/。舌面先抬高。'], ['yeast', 'east', '丢了 /j/。'], ['Yale', 'ale', '丢了 /j/。']],
  spell: [
    { k: 'y', f: 3, rule: '词首', ex: 'yes, yellow, you, year' },
    { k: 'u', f: 3, rule: '隐藏在 u / u_e 里的 /juː/', ex: 'use, music, cute' },
    { k: 'ew', f: 2, rule: '/juː/', ex: 'few, new' },
    { k: 'Eu', f: 1, rule: '/jʊə/', ex: 'Europe' }
  ],
  lock: '听到词首 /j/ → 写 y；听到 /juː/ 往往没有 y，写 u / u_e / ew（use, cute, few）。'
}
);
