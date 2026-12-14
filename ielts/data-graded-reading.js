// 词汇量评测基础档词库（Band 0: 1500-3000 词） + L1~L4 每档 3 篇分级阅读（含来源与链接、随文测验）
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
  { id: 'L1', name: 'L1 基础启航档', range: '0 - 3,500 词', band: 'IELTS 5.0 - 5.5 · CEFR B1', desc: '每天 3 篇基础科普/生活短文，夯实高频核心词，建立顺畅阅读信心。', spellScope: 'tier1' },
  { id: 'L2', name: 'L2 进阶实用档', range: '3,500 - 5,500 词', band: 'IELTS 6.0 - 6.5 · CEFR B2', desc: '每天 3 篇职场、教育、科技论述文，强化核心学术搭配与句意拆解。', spellScope: 'tier1' },
  { id: 'L3', name: 'L3 学术提分档', range: '5,500 - 7,500 词', band: 'IELTS 7.0 - 7.5 · CEFR C1', desc: '每天 3 篇 The Guardian 风格深度报道，直击雅思阅读 7–7.5 分核心词。', spellScope: 'tier2' },
  { id: 'L4', name: 'L4 8分冲刺档', range: '7,500+ 词', band: 'IELTS 8.0 - 9.0 · CEFR C2', desc: '每天 3 篇学术思辨长文，攻克 The Conversation 风格抽象词汇与高阶替换。', spellScope: 'tier3' }
];

window.IELTS_GRADED_READINGS = [
  // ---- L1 基础启航档（3 篇） ----
  {
    id: 'l1-1', level: 'L1', title: 'Why Short Daily Walks Improve Memory and Mood',
    source: 'BBC Health · 健康与习惯', link: 'https://www.bbc.com/news/health', topic: 'science',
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
    source: 'The Guardian · Education & Culture', link: 'https://www.theguardian.com/books/libraries', topic: 'education',
    paragraphs: [
      'Some people predicted that smartphones and electronic books would make public libraries disappear. In reality, modern libraries have adapted quickly by offering free internet access, quiet study rooms, and community workshops for learners of all ages.',
      'For families with limited budgets, libraries remain an essential bridge to knowledge. Visitors can borrow not only printed books, but also audiobooks, language courses, and digital magazines without paying any fee.'
    ],
    quizzes: [
      { q: 'How have modern libraries responded to the digital age?', opts: ['By closing down printed book sections', 'By charging higher membership fees', 'By adding free internet, study rooms, and workshops', 'By banning smartphones inside'], ans: 2, why: '第一段指出图书馆迅速适应，提供免费网络、自习室和社区工作坊。' }
    ]
  },
  {
    id: 'l1-3', level: 'L1', title: 'The Simple Science Behind Drinking Enough Water',
    source: 'BBC Future · 日常科普', link: 'https://www.bbc.com/future', topic: 'science',
    paragraphs: [
      'Water makes up more than half of the human body, yet many busy adults forget to drink enough fluids during the workday. Even mild dehydration can lead to headaches, low energy, and slower reaction times.',
      'Health experts recommend keeping a reusable bottle on your desk and sipping water regularly rather than waiting until you feel thirsty. Fresh fruits and vegetables such as cucumbers and oranges also contribute significantly to daily hydration.'
    ],
    quizzes: [
      { q: 'What can even mild dehydration cause according to paragraph 1?', opts: ['Improved memory', 'Headaches, low energy, and slower reactions', 'Higher appetite for fruit', 'Longer sleep duration'], ans: 1, why: '第一段指出轻度脱水也会引发头痛、精力不足与反应变慢。' }
    ]
  },

  // ---- L2 进阶实用档（3 篇） ----
  {
    id: 'l2-1', level: 'L2', title: 'The Rise of Remote Work and Its Impact on Urban Transport',
    source: 'BBC Worklife · 职场与城市', link: 'https://www.bbc.com/worklife', topic: 'society',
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
    source: 'The Conversation · 心理学与教育', link: 'https://theconversation.com/uk/topics/bilingualism-2886', topic: 'education',
    paragraphs: [
      'For decades, educators worried that raising children with two languages might cause confusion. Modern neuroscience has overturned this misconception, revealing that managing two linguistic systems acts as a constant workout for the brain\'s executive control network.',
      'Because bilingual speakers must continually select the right vocabulary while suppressing the other language, they often demonstrate sharper attention control and adapt more smoothly when switching between complex tasks.'
    ],
    quizzes: [
      { q: 'What did modern neuroscience reveal about bilingualism?', opts: ['It delays vocabulary growth permanently', 'It strengthens the brain\'s executive control network', 'It only helps adults, not children', 'It reduces attention span'], ans: 1, why: '第一段指出管理两种语言相当于对大脑执行控制网络（executive control network）的持续锻炼。' }
    ]
  },
  {
    id: 'l2-3', level: 'L2', title: 'How Vertical Farming Is Transforming Urban Food Supply',
    source: 'The Guardian · Environment & Tech', link: 'https://www.theguardian.com/environment/farming', topic: 'environment',
    paragraphs: [
      'Traditional agriculture depends heavily on large areas of fertile land and predictable weather. In densely populated cities, vertical farms offer an innovative alternative by growing leafy greens in stacked indoor layers under controlled LED lighting.',
      'Although indoor facilities require substantial electricity, they use up to ninety percent less water than conventional fields and eliminate the need for long-distance refrigerated transport, delivering fresher produce to urban consumers year-round.'
    ],
    quizzes: [
      { q: 'What is one major advantage of vertical farming mentioned in paragraph 2?', opts: ['It uses zero electricity', 'It uses up to 90% less water and cuts long-distance transport', 'It only operates in summer', 'It replaces all rural grain crops'], ans: 1, why: '第二段指出垂直农业节水高达 90% 并省去长途冷链运输。' }
    ]
  },

  // ---- L3 学术提分档（3 篇） ----
  {
    id: 'l3-1', level: 'L3', title: 'Why Urban Green Infrastructure Is Indispensable for Climate Resilience',
    source: 'The Guardian · Environment', link: 'https://www.theguardian.com/environment/climate-crisis', topic: 'environment',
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
    source: 'Nature / The Guardian · Science', link: 'https://www.theguardian.com/science', topic: 'technology',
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
  {
    id: 'l3-3', level: 'L3', title: 'The Hidden Economic Cost of Chronic Sleep Deprivation',
    source: 'The Conversation UK · Health & Economy', link: 'https://theconversation.com/uk/health', topic: 'society',
    paragraphs: [
      'In hyper-connected economies where constant availability is routinely endorsed as a marker of ambition, chronic sleep deprivation has become a pervasive public health concern. Longitudinal surveys reveal that adults who consistently sleep fewer than six hours per night experience measurable declines in cognitive flexibility and emotional regulation.',
      'The adverse consequences extend far beyond individual wellbeing. Economists estimate that fatigue-induced errors, diminished productivity, and escalating healthcare expenditure cost industrialized nations billions annually. Yet corporate cultures frequently overlook rest as a negligible factor rather than a foundational determinant of sustainable performance.'
    ],
    quizzes: [
      { q: 'According to the passage, how do corporate cultures often view rest?', opts: ['As the single most important budget item', 'As a negligible factor rather than a foundation of performance', 'As a mandatory legal requirement', 'As a cause of rising healthcare costs'], ans: 1, why: '第二段指出企业文化常把休息视为微不足道的因素（a negligible factor）。' }
    ]
  },

  // ---- L4 8分冲刺档（3 篇） ----
  {
    id: 'l4-1', level: 'L4', title: 'The Paradox of Algorithmic Personalization in Civic Discourse',
    source: 'The Conversation UK · Politics & Tech', link: 'https://theconversation.com/uk/technology', topic: 'society',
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
    source: 'The Guardian · Economics & Policy', link: 'https://www.theguardian.com/business/economics', topic: 'environment',
    paragraphs: [
      'For nearly a century, Gross Domestic Product has served as the paramount benchmark of national vitality. Yet a growing coalition of economists argues that relying exclusively on aggregate monetary output obscures critical dimensions of collective wellbeing, including ecological degradation, unpaid caregiving, and widening socio-economic disparities.',
      'Paradoxically, catastrophic events such as wildfires or oil spills can temporarily stimulate GDP through reconstruction expenditure, even as they inflict profound, long-term harm on natural capital. Treating natural resource depletion as a negligible externality distorts fiscal priorities and precipitates irreversible environmental thresholds.',
      'Forward-looking administrations are therefore supplementing conventional accounts with composite indices that weigh mental health, equitable access to education, and carbon neutrality alongside material affluence—signalling a pivotal transition from sheer expansion toward resilient prosperity.'
    ],
    quizzes: [
      { q: 'Why does the author call the effect of disasters on GDP "paradoxical"?', opts: ['Disasters always cause GDP to plummet immediately', 'Reconstruction spending can boost GDP even while destroying natural capital', 'Economists cannot measure reconstruction costs', 'Natural disasters only occur in affluent nations'], ans: 1, why: '第二段指出灾难后的重建开支会暂时推高 GDP，尽管它对自然资本造成了深远的长期破坏。' },
      { q: 'In paragraph 2, "precipitates" is closest in meaning to:', opts: ['prevents slowly', 'triggers or hastens suddenly', 'measures accurately', 'compensates for'], ans: 1, why: 'precipitate 在学术语境中意为“加速促成、突然引发（危机/临界点）”。' }
    ]
  },
  {
    id: 'l4-3', level: 'L4', title: 'Preserving Endangered Languages in an Era of Global Standardization',
    source: 'The Conversation UK · Arts & Linguistics', link: 'https://theconversation.com/uk/arts', topic: 'education',
    paragraphs: [
      'Linguists estimate that nearly half of the world\'s seven thousand spoken languages could become extinct before the end of this century. As globalized commerce and digital platforms consolidate around a handful of dominant tongues, younger generations in remote communities face mounting economic pressure to abandon ancestral dialects.',
      'Beyond the sentimental loss of heritage, the disappearance of an indigenous language represents an irreversible erosion of human cognitive diversity. Many local vocabularies encode centuries of botanical, ecological, and astronomical knowledge that have never been documented in mainstream scientific literature.',
      'Revitalization initiatives are now pairing community-led immersion schools with open-source speech archives, demonstrating that modern technology—often blamed for cultural homogenization—can be harnessed to bolster linguistic resilience.'
    ],
    quizzes: [
      { q: 'Why does the author say losing an indigenous language harms more than heritage?', opts: ['It slows down global commerce', 'Local vocabularies encode undocumented ecological and scientific knowledge', 'Immersion schools become too crowded', 'It prevents people from using digital platforms'], ans: 1, why: '第二段指出本土语言承载了数百年未被主流科学文献记录的植物、生态与天文知识。' }
    ]
  }
];
