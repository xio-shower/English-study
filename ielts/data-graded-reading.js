// 词汇量评测基础档词库（Band 0: 1500-3000 词） + L1~L4 分级阅读与随文测验
window.IELTS_BASIC_WORDS = [
  ['achieve', 'əˈtʃiːv', '达到，实现，完成'],
  ['afford', 'əˈfɔːd', '买得起，承担得起'],
  ['ancient', 'ˈeɪnʃənt', '古代的，古老的'],
  ['anxious', 'ˈæŋkʃəs', '焦虑的，担心的'],
  ['average', 'ˈævərɪdʒ', '平均的；普通的'],
  ['balance', 'ˈbæləns', '平衡；余额'],
  ['benefit', 'ˈbenɪfɪt', '益处；有益于'],
  ['borrow', 'ˈbɒrəʊ', '借入'],
  ['challenge', 'ˈtʃælɪndʒ', '挑战；质疑'],
  ['climate', 'ˈklaɪmət', '气候；风气'],
  ['comfort', 'ˈkʌmfət', '安慰；舒适'],
  ['compare', 'kəmˈpeə', '比较，对比'],
  ['confirm', 'kənˈfɜːm', '确认，证实'],
  ['connect', 'kəˈnekt', '连接，联系'],
  ['contain', 'kənˈteɪn', '包含，容纳'],
  ['culture', 'ˈkʌltʃə', '文化，文明'],
  ['curious', 'ˈkjʊəriəs', '好奇的'],
  ['damage', 'ˈdæmɪdʒ', '损害，破坏'],
  ['decade', 'ˈdekeɪd', '十年'],
  ['deliver', 'dɪˈlɪvə', '递送；发表（演讲）'],
  ['depend', 'dɪˈpend', '依靠，取决于'],
  ['develop', 'dɪˈveləp', '发展，开发'],
  ['disease', 'dɪˈziːz', '疾病'],
  ['economy', 'ɪˈkɒnəmi', '经济；节约'],
  ['effort', 'ˈefət', '努力，尝试'],
  ['energy', 'ˈenədʒi', '能量，精力'],
  ['escape', 'ɪˈskeɪp', '逃跑，避开'],
  ['explore', 'ɪkˈsplɔː', '探索，考察'],
  ['familiar', 'fəˈmɪliə', '熟悉的'],
  ['feature', 'ˈfiːtʃə', '特征，特点'],
  ['foreign', 'ˈfɒrən', '外国的；陌生的'],
  ['freedom', 'ˈfriːdəm', '自由'],
  ['general', 'ˈdʒenrəl', '普遍的，一般的'],
  ['gradual', 'ˈɡrædʒuəl', '逐渐的'],
  ['habit', 'ˈhæbɪt', '习惯'],
  ['healthy', 'ˈhelθi', '健康的'],
  ['improve', 'ɪmˈpruːv', '改善，提高'],
  ['include', 'ɪnˈkluːd', '包括，包含'],
  ['journey', 'ˈdʒɜːni', '旅程，旅行'],
  ['knowledge', 'ˈnɒlɪdʒ', '知识，学问']
];

window.IELTS_LEVEL_TIERS = [
  { id: 'L1', name: 'L1 基础启航档', range: '0 - 3,500 词', band: 'IELTS 5.0 - 5.5 · CEFR B1', desc: '夯实高频核心词与日常科普短文，先建立顺畅阅读信心。', spellScope: 'tier1' },
  { id: 'L2', name: 'L2 进阶实用档', range: '3,500 - 5,500 词', band: 'IELTS 6.0 - 6.5 · CEFR B2', desc: '强化职场、教育、科技类清晰论述文，积累核心学术搭配。', spellScope: 'tier1' },
  { id: 'L3', name: 'L3 学术提分档', range: '5,500 - 7,500 词', band: 'IELTS 7.0 - 7.5 · CEFR C1', desc: '精读 The Guardian 风格深度报道与雅思真题同源学术文章。', spellScope: 'tier2' },
  { id: 'L4', name: 'L4 8分冲刺档', range: '7,500+ 词', band: 'IELTS 8.0 - 9.0 · CEFR C2', desc: '攻克 The Conversation 学术评论、抽象思辨与高阶同义替换。', spellScope: 'tier3' }
];

window.IELTS_GRADED_READINGS = [
  // ---- L1 基础启航档 ----
  {
    id: 'l1-1', level: 'L1', title: 'Why Short Daily Walks Improve Memory and Mood',
    source: 'L1 基础科普阅读 · 健康与习惯', topic: 'science',
    paragraphs: [
      'Many people believe that staying healthy requires expensive gym memberships or intense workouts. However, recent studies show that a simple twenty-minute walk every day can bring remarkable benefits to both physical health and mental clarity.',
      'When you walk outdoors, blood flows more smoothly to the brain, helping you concentrate better and reduce daily anxiety. Researchers also noticed that students who take short walking breaks while studying remember new vocabulary more effectively than those who sit indoors for hours.'
    ],
    quizzes: [
      { q: 'According to the passage, what is a key benefit of taking short walking breaks while studying?', opts: ['It replaces the need for sleep', 'It helps students remember new vocabulary better', 'It makes gym memberships cheaper', 'It removes all daily stress permanently'], ans: 1, why: '第二段明确指出：短途散步休息的学生能更有效地记住新词汇（remember new vocabulary more effectively）。' },
      { q: 'In paragraph 1, the word "remarkable" is closest in meaning to:', opts: ['ordinary', 'notable and impressive', 'expensive', 'temporary'], ans: 1, why: 'remarkable 意为“显著的、引人注目的”，对应 notable and impressive。' }
    ]
  },
  {
    id: 'l1-2', level: 'L1', title: 'How Public Libraries Are Changing in the Digital Age',
    source: 'L1 基础社会阅读 · 教育与社区', topic: 'education',
    paragraphs: [
      'Some people predicted that smartphones and electronic books would make public libraries disappear. In reality, modern libraries have adapted quickly by offering free internet access, quiet study rooms, and community workshops for learners of all ages.',
      'For families with limited budgets, libraries remain an essential bridge to knowledge. Visitors can borrow not only printed books, but also audiobooks, language courses, and digital magazines without paying any fee.'
    ],
    quizzes: [
      { q: 'How have modern libraries responded to the digital age?', opts: ['By closing down printed book sections', 'By charging higher membership fees', 'By adding free internet, study rooms, and workshops', 'By banning smartphones inside'], ans: 2, why: '第一段指出图书馆迅速适应，提供免费网络、自习室和社区工作坊。' }
    ]
  },

  // ---- L2 进阶实用档 ----
  {
    id: 'l2-1', level: 'L2', title: 'The Rise of Remote Work and Its Impact on Urban Transport',
    source: 'L2 进阶社会阅读 · 职场与城市', topic: 'society',
    paragraphs: [
      'Over the past few years, flexible working arrangements have shifted from a rare privilege to a mainstream expectation across many industries. Employees who work from home two or three days a week report lower commuting stress and greater productivity during focused tasks.',
      'This behavioral shift has also altered traditional urban traffic patterns. While peak-hour congestion on Mondays and Fridays has noticeably declined, public transit agencies face declining ticket revenue and must adjust their schedules to remain financially sustainable.'
    ],
    quizzes: [
      { q: 'What challenge do public transit agencies face because of remote work?', opts: ['Too many passengers on Fridays', 'Declining ticket revenue', 'Lack of internet on trains', 'Higher fuel subsidies'], ans: 1, why: '第二段提到公共交通机构面临票务收入下降（declining ticket revenue），需要调整班次以保持财务可持续性。' },
      { q: 'What does "sustainable" mean in the last sentence?', opts: ['able to continue over the long term', 'extremely fast', 'completely free of charge', 'temporarily delayed'], ans: 0, why: 'sustainable 意为“可持续的”，即能够长期维持。' }
    ]
  },
  {
    id: 'l2-2', level: 'L2', title: 'Why Bilingual Brains Excel at Filtering Distractions',
    source: 'L2 进阶科学阅读 · 语言与认知', topic: 'education',
    paragraphs: [
      'For decades, educators worried that raising children with two languages might cause confusion. Modern neuroscience has overturned this misconception, revealing that managing two linguistic systems acts as a constant workout for the brain\'s executive control network.',
      'Because bilingual speakers must continually select the right vocabulary while suppressing the other language, they often demonstrate sharper attention control and adapt more smoothly when switching between complex tasks.'
    ],
    quizzes: [
      { q: 'What did modern neuroscience reveal about bilingualism?', opts: ['It delays vocabulary growth permanently', 'It strengthens the brain\'s executive control network', 'It only helps adults, not children', 'It reduces attention span'], ans: 1, why: '第一段指出管理两种语言相当于对大脑执行控制网络（executive control network）的持续锻炼。' }
    ]
  },

  // ---- L3 学术提分档 ----
  {
    id: 'l3-1', level: 'L3', title: 'Why Urban Green Infrastructure Is Indispensable for Climate Resilience',
    source: 'L3 学术精读 · 环境与城市规划', topic: 'environment',
    paragraphs: [
      'As metropolitan populations continue to surge, municipal planners face an imminent challenge: mitigating extreme summer temperatures while sustaining economic productivity. Traditional concrete infrastructure absorbs solar radiation, exacerbating the urban heat island effect and placing unprecedented strain on electricity grids.',
      'Recent empirical studies demonstrate that integrating green corridors, permeable pavements, and rooftop ecosystems offers a remarkably economical and sustainable alternative. Beyond alleviating peak temperatures, these initiatives bolster urban biodiversity and significantly diminish stormwater runoff during severe weather events.',
      'Nevertheless, policymakers contend that fragmented pilot schemes are insufficient. To achieve coherent, long-term resilience, governments must adopt stringent building codes and allocate substantial public subsidies that prioritize vulnerable, low-income neighbourhoods.'
    ],
    quizzes: [
      { q: 'Why does traditional concrete infrastructure worsen summer heat?', opts: ['It blocks rainfall completely', 'It absorbs solar radiation and intensifies the urban heat island effect', 'It requires too many public subsidies', 'It reduces biodiversity in rural farms'], ans: 1, why: '第一段指出传统混凝土吸收太阳辐射，加剧城市热岛效应（exacerbating the urban heat island effect）。' },
      { q: 'In paragraph 3, "stringent" is closest in meaning to:', opts: ['flexible', 'strict and rigorous', 'outdated', 'optional'], ans: 1, why: 'stringent 常修饰法规标准，意为“严格的、严厉的”。' }
    ]
  },
  {
    id: 'l3-2', level: 'L3', title: 'How Artificial Intelligence Is Reshaping Scientific Discovery',
    source: 'L3 学术精读 · 科技与科研方法', topic: 'technology',
    paragraphs: [
      'Over the past decade, machine learning algorithms have proliferated across disciplines ranging from molecular biology to astrophysics. By synthesizing vast datasets that would otherwise elude human observation, automated models can accelerate hypothesis generation and identify subtle anomalies with remarkable precision.',
      'However, eminent researchers caution that over-reliance on opaque predictive systems could erode scientific rigour. When complex neural networks produce accurate forecasts without explicit causal explanations, replicating experimental findings becomes increasingly difficult, raising legitimate concerns over accountability and bias.',
      'Consequently, academic institutions are advocating a balanced framework in which computational tools complement rather than substitute human judgment. Establishing transparent auditing protocols is now considered imperative to preserve public credibility in contemporary research.'
    ],
    quizzes: [
      { q: 'What concern do eminent researchers raise about opaque AI systems?', opts: ['They are too slow to process datasets', 'They lack explicit causal explanations, making replication harder', 'They cannot detect anomalies', 'They cost less than human researchers'], ans: 1, why: '第二段指出黑箱预测缺乏明确因果解释（without explicit causal explanations），导致实验复现更困难。' },
      { q: 'In paragraph 3, "imperative" means:', opts: ['unnecessary', 'urgently essential', 'controversial', 'ambiguous'], ans: 1, why: 'imperative 意为“势在必行的、极其迫切的”。' }
    ]
  },

  // ---- L4 8分冲刺档 ----
  {
    id: 'l4-1', level: 'L4', title: 'The Paradox of Algorithmic Personalization in Civic Discourse',
    source: 'L4 8分冲刺精读 · 媒体与社会思辨', topic: 'society',
    paragraphs: [
      'Algorithmic curation was initially heralded as an ingenious remedy for information overload, promising to tailor digital feeds to each user\'s distinct intellectual curiosity. Yet empirical audits increasingly indicate that engagement-driven recommendation engines inadvertently engender ideological polarization by privileging emotionally provocative content over nuanced analysis.',
      'When citizens inhabit hermetically sealed informational ecosystems, exposure to dissenting viewpoints dwindles, eroding the shared factual baseline indispensable for democratic deliberation. Critics contend that self-regulation by commercial platforms has proven woefully inadequate, as business models remain structurally tethered to maximizing attention span.',
      'Addressing this systemic vulnerability requires a multifaceted overhaul: mandating algorithmic transparency, fostering disinterested public-interest media, and embedding critical digital literacy throughout secondary and tertiary curricula.'
    ],
    quizzes: [
      { q: 'According to the author, why has platform self-regulation been inadequate?', opts: ['Users refuse to read nuanced analysis', 'Commercial business models remain tied to maximizing attention', 'Governments banned algorithmic curation', 'Digital literacy is too expensive to teach'], ans: 1, why: '第二段明确指出商业模式在结构上仍与最大化注意力绑定（structurally tethered to maximizing attention span）。' },
      { q: 'In paragraph 3, what does "disinterested" mean?', opts: ['bored and indifferent', 'impartial and free from commercial bias', 'unpopular among readers', 'financially insolvent'], ans: 1, why: 'disinterested 是雅思 8 分经典高频陷阱词，意为“公正无私的、不偏不倚的”，而非“不感兴趣（uninterested）”。' }
    ]
  },
  {
    id: 'l4-2', level: 'L4', title: 'Rethinking GDP: Alternative Metrics of Sustainable Prosperity',
    source: 'L4 8分冲刺精读 · 经济与公共政策', topic: 'environment',
    paragraphs: [
      'For nearly a century, Gross Domestic Product has served as the paramount benchmark of national vitality. Yet a growing coalition of economists argues that relying exclusively on aggregate monetary output obscures critical dimensions of collective wellbeing, including ecological degradation, unpaid caregiving, and widening socio-economic disparities.',
      'Paradoxically, catastrophic events such as wildfires or oil spills can temporarily stimulate GDP through reconstruction expenditure, even as they inflict profound, long-term harm on natural capital. Treating natural resource depletion as a negligible externality distorts fiscal priorities and precipitates irreversible environmental thresholds.',
      'Forward-looking administrations are therefore supplementing conventional accounts with composite indices that weigh mental health, equitable access to education, and carbon neutrality alongside material affluence—signalling a pivotal transition from sheer expansion toward resilient prosperity.'
    ],
    quizzes: [
      { q: 'Why does the author call the effect of disasters on GDP "paradoxical"?', opts: ['Disasters always cause GDP to plummet immediately', 'Reconstruction spending can boost GDP even while destroying natural capital', 'Economists cannot measure reconstruction costs', 'Natural disasters only occur in affluent nations'], ans: 1, why: '第二段指出灾难后的重建开支会暂时推高 GDP，尽管它对自然资本造成了深远的长期破坏。' },
      { q: 'In paragraph 2, "precipitates" is closest in meaning to:', opts: ['prevents slowly', 'triggers or hastens suddenly', 'measures accurately', 'compensates for'], ans: 1, why: 'precipitate 在学术语境中意为“加速促成、突然引发（危机/临界点）”。' }
    ]
  }
];
