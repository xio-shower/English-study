// 雅思8分近似词辨析（形近易混词 + 高分同义升级替换）
window.IELTS_CONFUSABLES = [
  // ========= 一、形近易混词（最易在阅读/听力/写作丢分） =========
  {
    id: 'affect-effect', type: '形近易混', title: 'affect vs effect',
    tip: 'affect 主要是动词“影响”；effect 主要是名词“效果/影响”，作动词时意为“促成/实现”。',
    items: [
      { w: 'affect', ipa: 'əˈfekt', pos: 'v.', zh: '影响；感动', col: 'adversely affect / affect mental health', ex: 'Climate change profoundly affects agricultural yields.' },
      { w: 'effect', ipa: 'ɪˈfekt', pos: 'n. / v.', zh: '效果，影响；(v.) 促成', col: 'have a profound effect on / take effect / effect change', ex: 'The new policy had an immediate effect on carbon emissions.' }
    ],
    quiz: { q: 'Prolonged exposure to urban noise can seriously ___ children\'s cognitive development.', ans: 'affect', why: '此处需要谓语动词“影响”，选 affect。' }
  },
  {
    id: 'adapt-adopt-adept', type: '形近易混', title: 'adapt vs adopt vs adept',
    tip: '中间字母定词义：a(apt适合)→adapt 适应；o(opt选择)→adopt 采纳/收养；e(expert专家)→adept 熟练的。',
    items: [
      { w: 'adapt', ipa: 'əˈdæpt', pos: 'v.', zh: '适应；改编', col: 'adapt to new environments / adapt a novel', ex: 'Species must adapt to rapid climate shifts to survive.' },
      { w: 'adopt', ipa: 'əˈdɒpt', pos: 'v.', zh: '采用，采纳；收养', col: 'adopt a strategy / adopt stricter regulations', ex: 'Governments should adopt renewable energy subsidies.' },
      { w: 'adept', ipa: 'əˈdept', pos: 'adj.', zh: '熟练的，擅长的', col: 'be adept at (doing) sth', ex: 'She is remarkably adept at resolving cross-cultural conflicts.' }
    ],
    quiz: { q: 'Many traditional retailers have been slow to ___ digital payment systems.', ans: 'adopt', why: '意为“采用/采纳”数字支付系统，选 adopt。' }
  },
  {
    id: 'complement-compliment', type: '形近易混', title: 'complement vs compliment',
    tip: 'comple-ment（complete 完整）= 补充、相辅相成；compli-ment（i 像人鞠躬赞美）= 赞美、恭维。',
    items: [
      { w: 'complement', ipa: 'ˈkɒmplɪment', pos: 'v. / n.', zh: '补充，使相得益彰', col: 'complement each other / a perfect complement to', ex: 'Online courses should complement rather than replace classroom teaching.' },
      { w: 'compliment', ipa: 'ˈkɒmplɪmənt', pos: 'n. / v.', zh: '赞美，称赞', col: 'pay sb a compliment / with compliments', ex: 'She received numerous compliments on her research presentation.' }
    ],
    quiz: { q: 'Practical internships ___ theoretical university lectures effectively.', ans: 'complement', why: '实习与理论课“相辅相成/互补”，选 complement。' }
  },
  {
    id: 'economic-economical', type: '形近易混', title: 'economic vs economical',
    tip: 'economic = 经济(学)的；economical = 省钱的、节俭的、划算的。雅思写作高频扣分点！',
    items: [
      { w: 'economic', ipa: 'ˌiːkəˈnɒmɪk', pos: 'adj.', zh: '经济的，经济学的', col: 'economic growth / economic downturn / socio-economic', ex: 'Sustainable economic growth requires investment in education.' },
      { w: 'economical', ipa: 'ˌiːkəˈnɒmɪkl', pos: 'adj.', zh: '节约的，划算的', col: 'an economical car / economical use of resources', ex: 'Public transit is far more economical than commuting by private car.' }
    ],
    quiz: { q: 'Electric vehicles are becoming increasingly ___ to run compared with petrol cars.', ans: 'economical', why: '表示“省钱/划算”，选 economical。' }
  },
  {
    id: 'eminent-imminent-prominent', type: '形近易混', title: 'eminent vs imminent vs prominent',
    tip: 'e(出众)→eminent 杰出的；im(逼近)→imminent 迫在眉睫的；pro(向前突出)→prominent 显著的/著名的。',
    items: [
      { w: 'eminent', ipa: 'ˈemɪnənt', pos: 'adj.', zh: '杰出的，德高望重的', col: 'an eminent scholar / eminent scientist', ex: 'Several eminent economists warned against premature deregulation.' },
      { w: 'imminent', ipa: 'ˈɪmɪnənt', pos: 'adj.', zh: '迫在眉睫的，即将发生的', col: 'imminent threat / imminent collapse', ex: 'Coastal cities face an imminent threat from rising sea levels.' },
      { w: 'prominent', ipa: 'ˈprɒmɪnənt', pos: 'adj.', zh: '显著的，突出的，著名的', col: 'play a prominent role / prominent feature', ex: 'Renewable energy occupies a prominent place in the national agenda.' }
    ],
    quiz: { q: 'Scientists warn that an ___ ecological crisis demands immediate global action.', ans: 'imminent', why: '表示“迫在眉睫的”生态危机，选 imminent。' }
  },
  {
    id: 'principal-principle', type: '形近易混', title: 'principal vs principle',
    tip: 'princip-al（-al 形容词后缀）= 主要的 / 校长 / 本金；princip-le（rule 规则同以 le 结尾）= 原则、原理。',
    items: [
      { w: 'principal', ipa: 'ˈprɪnsəpl', pos: 'adj. / n.', zh: '主要的；校长；本金', col: 'principal cause / principal reason', ex: 'Habitat loss is the principal driver of biodiversity decline.' },
      { w: 'principle', ipa: 'ˈprɪnsəpl', pos: 'n.', zh: '原则，原理', col: 'in principle / guiding principle / moral principles', ex: 'The scheme is sound in principle, yet difficult to enforce.' }
    ],
    quiz: { q: 'Lack of funding remains the ___ obstacle to rural infrastructure development.', ans: 'principal', why: '作定语意为“主要的”障碍，选 principal。' }
  },
  {
    id: 'discrete-discreet', type: '形近易混', title: 'discrete vs discreet',
    tip: 'discr-e-t-e（两个 e 被 t 隔开）= 分离的、不连续的；discr-ee-t（两个 e 靠在一起悄悄话）= 谨慎的、低调的。',
    items: [
      { w: 'discrete', ipa: 'dɪˈskriːt', pos: 'adj.', zh: '分离的，独立的，不连续的', col: 'discrete categories / discrete units', ex: 'The dataset is divided into five discrete age brackets.' },
      { w: 'discreet', ipa: 'dɪˈskriːt', pos: 'adj.', zh: '谨慎的，审慎的，低调的', col: 'discreet inquiry / be discreet about', ex: 'Researchers made discreet observations without disturbing participants.' }
    ],
    quiz: { q: 'The curriculum organizes language skills into four ___ modules.', ans: 'discrete', why: '“彼此独立的”四个模块，选 discrete。' }
  },
  {
    id: 'elicit-illicit', type: '形近易混', title: 'elicit vs illicit',
    tip: 'e-(向外)+licit = 引出、诱出（动词）；il-(不)+licit(合法) = 非法的（形容词）。',
    items: [
      { w: 'elicit', ipa: 'ɪˈlɪsɪt', pos: 'v.', zh: '引出，套出，激起', col: 'elicit a response / elicit feedback', ex: 'Open-ended questions help elicit more thoughtful responses.' },
      { w: 'illicit', ipa: 'ɪˈlɪsɪt', pos: 'adj.', zh: '非法的，违禁的', col: 'illicit trade / illicit substances', ex: 'International cooperation is vital to curb the illicit wildlife trade.' }
    ],
    quiz: { q: 'The controversial proposal ___ strong criticism from environmental groups.', ans: 'elicit', why: '需要动词“引起/激起”（原型 elicit，此处过去式 elicited），选 elicit。' }
  },
  {
    id: 'ingenious-ingenuous', type: '形近易混', title: 'ingenious vs ingenuous',
    tip: 'in-geni-ous（像 genius 天才）= 巧妙的、有独创性的；in-genu-ous（像 genuine 纯真）= 天真的、坦率的。',
    items: [
      { w: 'ingenious', ipa: 'ɪnˈdʒiːniəs', pos: 'adj.', zh: '精巧的，足智多谋的', col: 'an ingenious solution / ingenious design', ex: 'Engineers devised an ingenious method to harvest atmospheric water.' },
      { w: 'ingenuous', ipa: 'ɪnˈdʒenjuəs', pos: 'adj.', zh: '天真的，纯朴的，坦率的', col: 'an ingenuous remark', ex: 'It would be ingenuous to assume corporations always self-regulate.' }
    ],
    quiz: { q: 'The architect proposed an ___ ventilation system that requires no electricity.', ans: 'ingenious', why: '意为“精巧的/富有巧思的”，选 ingenious。' }
  },
  {
    id: 'prescribe-proscribe', type: '形近易混', title: 'prescribe vs proscribe',
    tip: 'pre-(预先写好)→prescribe 规定/开药方；pro-(推到外面)→proscribe 禁止、取缔。',
    items: [
      { w: 'prescribe', ipa: 'prɪˈskraɪb', pos: 'v.', zh: '开处方；规定，指示', col: 'prescribe antibiotics / prescribe strict guidelines', ex: 'Doctors are advised not to prescribe antibiotics unnecessarily.' },
      { w: 'proscribe', ipa: 'prəʊˈskraɪb', pos: 'v.', zh: '正式禁止，取缔', col: 'proscribe the use of / proscribed substances', ex: 'The treaty explicitly proscribes the dumping of toxic waste at sea.' }
    ],
    quiz: { q: 'New safety regulations ___ the sale of uncertified batteries.', ans: 'proscribe', why: '表示“明令禁止”销售，选 proscribe。' }
  },
  {
    id: 'negligent-negligible', type: '形近易混', title: 'negligent vs negligible',
    tip: 'negligent = 疏忽大意的（修饰人/行为）；negligible = 微不足道的、可忽略的（修饰数量/影响，雅思图表/阅读超高频！）。',
    items: [
      { w: 'negligent', ipa: 'ˈneɡlɪdʒənt', pos: 'adj.', zh: '疏忽的，失职的', col: 'grossly negligent / negligent conduct', ex: 'The firm was found negligent for failing to inspect its machinery.' },
      { w: 'negligible', ipa: 'ˈneɡlɪdʒəbl', pos: 'adj.', zh: '微不足道的，可忽略的', col: 'have a negligible impact / negligible difference', ex: 'The price increase had a negligible effect on overall demand.' }
    ],
    quiz: { q: 'Between 2010 and 2015, the fluctuation in coal output was almost ___.', ans: 'negligible', why: '小作文描述极小变化“微不足道”，选 negligible。' }
  },
  {
    id: 'continuous-continual', type: '形近易混', title: 'continuous vs continual',
    tip: 'continuous = 连续不断的（中间不停）；continual = 频繁反复的（断断续续地不断发生，常带贬义）。',
    items: [
      { w: 'continuous', ipa: 'kənˈtɪnjuəs', pos: 'adj.', zh: '连续不断的，持续的', col: 'continuous improvement / continuous monitoring', ex: 'Lifelong learning requires continuous adaptation to emerging skills.' },
      { w: 'continual', ipa: 'kənˈtɪnjuəl', pos: 'adj.', zh: '频繁的，屡次发生的', col: 'continual interruptions / continual complaints', ex: 'Continual power outages disrupted local manufacturing.' }
    ],
    quiz: { q: 'Patients in intensive care require ___ monitoring throughout the night.', ans: 'continuous', why: '“不间断的”监护，选 continuous。' }
  },
  {
    id: 'comprehensive-comprehensible', type: '形近易混', title: 'comprehensive vs comprehensible',
    tip: 'comprehensive = 全面的、综合的；comprehensible = 可以理解的、易懂的。',
    items: [
      { w: 'comprehensive', ipa: 'ˌkɒmprɪˈhensɪv', pos: 'adj.', zh: '全面的，综合的', col: 'a comprehensive review / comprehensive reform', ex: 'The report provides a comprehensive assessment of urban air quality.' },
      { w: 'comprehensible', ipa: 'ˌkɒmprɪˈhensəbl', pos: 'adj.', zh: '可理解的，明白易懂的', col: 'readily comprehensible to the public', ex: 'Scientific findings should be presented in comprehensible language.' }
    ],
    quiz: { q: 'Policymakers need a ___ framework that balances growth and conservation.', ans: 'comprehensive', why: '“全面的”政策框架，选 comprehensive。' }
  },
  {
    id: 'industrial-industrious', type: '形近易混', title: 'industrial vs industrious',
    tip: 'industrial = 工业的；industrious = 勤奋的、努力工作的。',
    items: [
      { w: 'industrial', ipa: 'ɪnˈdʌstriəl', pos: 'adj.', zh: '工业的，产业的', col: 'industrial revolution / industrial waste', ex: 'Industrial emissions account for a large share of greenhouse gases.' },
      { w: 'industrious', ipa: 'ɪnˈdʌstriəs', pos: 'adj.', zh: '勤勉的，勤奋的', col: 'an industrious workforce', ex: 'An industrious student consistently reviews mistakes after every test.' }
    ],
    quiz: { q: 'Rapid ___ expansion often places severe strain on local water supplies.', ans: 'industrial', why: '“工业”扩张，选 industrial。' }
  },
  {
    id: 'sensible-sensitive', type: '形近易混', title: 'sensible vs sensitive',
    tip: 'sensible = 明智的、合情理的（有 common sense）；sensitive = 敏感的、体贴的。',
    items: [
      { w: 'sensible', ipa: 'ˈsensəbl', pos: 'adj.', zh: '明智的，合理的', col: 'a sensible approach / sensible precautions', ex: 'Diversifying energy sources is a sensible long-term strategy.' },
      { w: 'sensitive', ipa: 'ˈsensətɪv', pos: 'adj.', zh: '敏感的；灵敏的', col: 'environmentally sensitive / sensitive data', ex: 'Coral reefs are acutely sensitive to even slight rises in ocean temperature.' }
    ],
    quiz: { q: 'Investing in preventative healthcare is a far more ___ use of public funds.', ans: 'sensible', why: '意为“明智的”资金使用方式，选 sensible。' }
  },
  {
    id: 'simulate-stimulate', type: '形近易混', title: 'simulate vs stimulate',
    tip: 'simu-late（像 similar 相似）= 模拟、仿真；stimu-late（刺一下）= 刺激、激励。',
    items: [
      { w: 'simulate', ipa: 'ˈsɪmjuleɪt', pos: 'v.', zh: '模拟，模仿', col: 'simulate real-world conditions', ex: 'Flight simulators accurately simulate emergency landing scenarios.' },
      { w: 'stimulate', ipa: 'ˈstɪmjuleɪt', pos: 'v.', zh: '刺激，促进，激发', col: 'stimulate economic growth / stimulate curiosity', ex: 'Lower interest rates are designed to stimulate consumer spending.' }
    ],
    quiz: { q: 'Tax incentives for startups can effectively ___ technological innovation.', ans: 'stimulate', why: '意为“激发/促进”技术创新，选 stimulate。' }
  },
  {
    id: 'historic-historical', type: '形近易混', title: 'historic vs historical',
    tip: 'historic = 有重大历史意义的（载入史册的）；historical = 历史上的、与历史研究相关的。',
    items: [
      { w: 'historic', ipa: 'hɪˈstɒrɪk', pos: 'adj.', zh: '具有历史意义的', col: 'a historic agreement / historic landmark', ex: 'The Paris Agreement marked a historic milestone in climate diplomacy.' },
      { w: 'historical', ipa: 'hɪˈstɒrɪkl', pos: 'adj.', zh: '历史的，历史学的', col: 'historical records / historical context', ex: 'Historical records reveal recurring droughts over the past millennium.' }
    ],
    quiz: { q: 'Archaeologists examine ___ artifacts to reconstruct ancient trade routes.', ans: 'historical', why: '表示“历史上的”文物，选 historical。' }
  },
  {
    id: 'assure-ensure-insure', type: '形近易混', title: 'assure vs ensure vs insure',
    tip: 'assure sb（向某人保证/消除疑虑）；ensure sth/that（确保某事发生，写作最常用）；insure（买保险）。',
    items: [
      { w: 'assure', ipa: 'əˈʃʊə', pos: 'v.', zh: '向……保证，使确信', col: 'assure sb that', ex: 'Officials assured residents that the water supply was safe.' },
      { w: 'ensure', ipa: 'ɪnˈʃʊə', pos: 'v.', zh: '确保，保证', col: 'ensure equal access / ensure compliance', ex: 'Strict audits help ensure transparency in public spending.' },
      { w: 'insure', ipa: 'ɪnˈʃʊə', pos: 'v.', zh: '给……投保', col: 'insure against losses', ex: 'Farmers can insure their crops against extreme weather events.' }
    ],
    quiz: { q: 'Governments must ___ that rural schools receive equitable funding.', ans: 'ensure', why: '“确保”某事发生，接 that 从句，选 ensure。' }
  },
  {
    id: 'precede-proceed', type: '形近易混', title: 'precede vs proceed',
    tip: 'pre-(在先)+cede = 在……之前发生；pro-(向前)+ceed = 继续前进/着手进行。',
    items: [
      { w: 'precede', ipa: 'prɪˈsiːd', pos: 'v.', zh: '在……之前，先于', col: 'precede sth / the preceding decade', ex: 'Thorough market research should precede any major product launch.' },
      { w: 'proceed', ipa: 'prəˈsiːd', pos: 'v.', zh: '继续进行，着手', col: 'proceed with caution / proceed to the next stage', ex: 'Once funding is secured, the construction team will proceed.' }
    ],
    quiz: { q: 'A brief warm-up should always ___ strenuous physical exercise.', ans: 'precede', why: '意为“在……之前”，选 precede。' }
  },
  {
    id: 'disinterested-uninterested', type: '形近易混', title: 'disinterested vs uninterested',
    tip: 'disinterested = 公正无私的、不偏不倚的（没有利益牵扯）；uninterested = 不感兴趣的、冷漠的。雅思阅读超高频陷阱！',
    items: [
      { w: 'disinterested', ipa: 'dɪsˈɪntrəstɪd', pos: 'adj.', zh: '公正无私的，客观的', col: 'a disinterested observer / disinterested advice', ex: 'A mediator must remain completely disinterested in the outcome.' },
      { w: 'uninterested', ipa: 'ʌnˈɪntrəstɪd', pos: 'adj.', zh: '不感兴趣的，漠不关心的', col: 'uninterested in politics', ex: 'Many adolescents appear uninterested in traditional print newspapers.' }
    ],
    quiz: { q: 'Peer reviewers are expected to offer ___ feedback free from personal bias.', ans: 'disinterested', why: '意为“公正客观、无私利的”，选 disinterested。' }
  },
  {
    id: 'censor-censure', type: '形近易混', title: 'censor vs censure',
    tip: 'censor = 审查、删节（信息/媒体）；censure = 严厉谴责、公开批评。',
    items: [
      { w: 'censor', ipa: 'ˈsensə', pos: 'v. / n.', zh: '审查，删改；审查员', col: 'censor online content / media censorship', ex: 'Debates persist over whether platforms should censor misinformation.' },
      { w: 'censure', ipa: 'ˈsenʃə', pos: 'v. / n.', zh: '严厉谴责，公开指责', col: 'draw public censure / vote of censure', ex: 'The company faced widespread censure after the data breach.' }
    ],
    quiz: { q: 'The committee issued a formal ___ against the official for ethical violations.', ans: 'censure', why: '意为“公开谴责”，选 censure。' }
  },
  {
    id: 'allude-elude', type: '形近易混', title: 'allude vs elude',
    tip: 'allude (to) = 暗指、间接提到；elude = 逃避、使无法理解/达不到。',
    items: [
      { w: 'allude', ipa: 'əˈluːd', pos: 'v.', zh: '暗指，间接提及', col: 'allude to a problem', ex: 'In his keynote, the author alluded to earlier failed reforms.' },
      { w: 'elude', ipa: 'ɪˈluːd', pos: 'v.', zh: '逃避；使难以捉摸', col: 'elude capture / a solution continues to elude us', ex: 'A universal cure for Alzheimer\'s disease still eludes scientists.' }
    ],
    quiz: { q: 'Despite decades of research, a definitive explanation continues to ___ physicists.', ans: 'elude', why: '“使……难以捉摸/找不到”，选 elude。' }
  },
  {
    id: 'persecute-prosecute', type: '形近易混', title: 'persecute vs prosecute',
    tip: 'persecute = 迫害、残害（宗教/政治）；prosecute = 起诉、依法追究（法律程序）。',
    items: [
      { w: 'persecute', ipa: 'ˈpɜːsɪkjuːt', pos: 'v.', zh: '迫害，歧视虐待', col: 'persecute minorities', ex: 'International law protects refugees who are persecuted for their beliefs.' },
      { w: 'prosecute', ipa: 'ˈprɒsɪkjuːt', pos: 'v.', zh: '起诉，检举', col: 'prosecute offenders / face prosecution', ex: 'Authorities vowed to prosecute firms violating environmental laws.' }
    ],
    quiz: { q: 'Regulators have the power to ___ companies that falsify safety reports.', ans: 'prosecute', why: '法律意义上的“起诉”，选 prosecute。' }
  },
  {
    id: 'respectable-respectful-respective', type: '形近易混', title: 'respectable vs respectful vs respective',
    tip: 'respect-able = 体面的/值得尊敬的；respect-ful = 恭敬的/有礼貌的；respect-ive = 各自的（雅思小作文超高频！）。',
    items: [
      { w: 'respectable', ipa: 'rɪˈspektəbl', pos: 'adj.', zh: '体面的，可观的', col: 'a respectable income / respectable results', ex: 'The startup achieved a respectable market share within two years.' },
      { w: 'respectful', ipa: 'rɪˈspektfl', pos: 'adj.', zh: '恭敬的，尊重他人的', col: 'be respectful of cultural diversity', ex: 'Tourists should be respectful of local customs and heritage sites.' },
      { w: 'respective', ipa: 'rɪˈspektɪv', pos: 'adj.', zh: '各自的，分别的', col: 'in their respective fields / respective figures', ex: 'Graduates went on to excel in their respective professions.' }
    ],
    quiz: { q: 'Both countries invested heavily in their ___ healthcare systems.', ans: 'respective', why: '意为“各自的”，选 respective。' }
  },

  // ========= 二、雅思 8 分写作/阅读高分同义升级对比 =========
  {
    id: 'syn-important', type: '8分高分替换', title: '“重要” 6分→8分升级：important → paramount / pivotal / indispensable / imperative',
    tip: '告别满篇 important！按语境精准替换：最高优先 paramount、转折关键 pivotal、不可或缺 indispensable、刻不容缓 imperative。',
    items: [
      { w: 'paramount', ipa: 'ˈpærəmaʊnt', pos: 'adj.', zh: '至高无上的，首要的', col: 'of paramount importance / paramount concern', ex: 'Passenger safety is of paramount importance in aviation.' },
      { w: 'pivotal', ipa: 'ˈpɪvətl', pos: 'adj.', zh: '关键的，起决定性作用的', col: 'play a pivotal role in', ex: 'Early childhood nutrition plays a pivotal role in brain development.' },
      { w: 'indispensable', ipa: 'ˌɪndɪˈspensəbl', pos: 'adj.', zh: '不可或缺的', col: 'an indispensable tool / indispensable to', ex: 'Digital literacy has become indispensable in the modern workplace.' },
      { w: 'imperative', ipa: 'ɪmˈperətɪv', pos: 'adj.', zh: '极其迫切的，势在必行的', col: 'it is imperative that...', ex: 'It is imperative that nations curb methane emissions immediately.' }
    ],
    quiz: { q: 'Public trust is ___ to the success of any national vaccination campaign.', ans: 'indispensable', why: '“不可或缺的”接介词 to，选 indispensable。' }
  },
  {
    id: 'syn-increase', type: '8分高分替换', title: '“增长” 6分→8分升级：increase → surge / escalate / proliferate / soar',
    tip: '小作文和大作文区分：surge 猛增（数据/需求）；escalate 升级恶化（冲突/成本）；proliferate 激增蔓延（数量/现象）；soar 飙升。',
    items: [
      { w: 'surge', ipa: 'sɜːdʒ', pos: 'v. / n.', zh: '激增，猛涨', col: 'a sharp surge in demand / surge by 40%', ex: 'Demand for remote collaboration software surged during the pandemic.' },
      { w: 'escalate', ipa: 'ˈeskəleɪt', pos: 'v.', zh: '（成本、冲突）不断升级/加剧', col: 'escalating healthcare costs / escalate tensions', ex: 'Escalating housing prices have forced young families out of city centers.' },
      { w: 'proliferate', ipa: 'prəˈlɪfəreɪt', pos: 'v.', zh: '迅速扩散，大量涌现', col: 'proliferate rapidly', ex: 'Short-video platforms have proliferated across every age demographic.' },
      { w: 'soar', ipa: 'sɔː', pos: 'v.', zh: '飙升，高涨', col: 'soar to a record high', ex: 'Solar energy installations soared to an all-time high last year.' }
    ],
    quiz: { q: '___ living costs have placed unprecedented pressure on low-income households.', ans: 'escalate', why: '形容生活成本“不断攀升恶化”，常用 escalating（原型 escalate）。' }
  },
  {
    id: 'syn-decrease', type: '8分高分替换', title: '“减少” 6分→8分升级：decrease → plummet / dwindle / diminish / curtail',
    tip: 'plummet 暴跌（小作文神器）；dwindle 逐渐枯竭（资源/人口）；diminish 减弱（影响/价值）；curtail 刻意削减（开支/自由）。',
    items: [
      { w: 'plummet', ipa: 'ˈplʌmɪt', pos: 'v.', zh: '暴跌，骤降', col: 'plummet sharply / plummet from X to Y', ex: 'Newspaper circulation plummeted after smartphones became widespread.' },
      { w: 'dwindle', ipa: 'ˈdwɪndl', pos: 'v.', zh: '逐渐减少，日渐枯竭', col: 'dwindling natural resources / dwindle away', ex: 'Freshwater reserves are dwindling rapidly in arid regions.' },
      { w: 'diminish', ipa: 'dɪˈmɪnɪʃ', pos: 'v.', zh: '减弱，降低', col: 'diminish the impact / diminishing returns', ex: 'Overuse of antibiotics can diminish their effectiveness.' },
      { w: 'curtail', ipa: 'kɜːˈteɪl', pos: 'v.', zh: '削减，限制（人为）', col: 'curtail public spending / curtail emissions', ex: 'Municipalities must curtail carbon output through greener transit.' }
    ],
    quiz: { q: 'Policymakers introduced congestion charges to ___ peak-hour traffic.', ans: 'curtail', why: '“人为限制/削减”高峰车流，选 curtail。' }
  },
  {
    id: 'syn-harmful', type: '8分高分替换', title: '“有害” 6分→8分升级：harmful → detrimental / adverse / pernicious / deleterious',
    tip: '雅思大作文最地道：detrimental to（对……有害）、adverse effects（不利影响）、pernicious（潜移默化极具危害的）。',
    items: [
      { w: 'detrimental', ipa: 'ˌdetrɪˈmentl', pos: 'adj.', zh: '有害的，不利的', col: 'be detrimental to health / detrimental impact', ex: 'Sedentary lifestyles are profoundly detrimental to cardiovascular health.' },
      { w: 'adverse', ipa: 'ˈædvɜːs', pos: 'adj.', zh: '不利的，负面的', col: 'adverse effects / adverse weather conditions', ex: 'Prolonged unemployment can have adverse psychological consequences.' },
      { w: 'pernicious', ipa: 'pəˈnɪʃəs', pos: 'adj.', zh: '潜移默化有害的，恶性的', col: 'a pernicious influence', ex: 'Algorithmic echo chambers exert a pernicious influence on civic discourse.' },
      { w: 'deleterious', ipa: 'ˌdeləˈtɪəriəs', pos: 'adj.', zh: '（学术正式）有毒害的', col: 'deleterious effects on ecosystems', ex: 'Microplastics have deleterious effects on marine food chains.' }
    ],
    quiz: { q: 'Excessive screen time before bedtime is ___ to adolescents\' sleep quality.', ans: 'detrimental', why: '固定搭配 be detrimental to，选 detrimental。' }
  },
  {
    id: 'syn-solve', type: '8分高分替换', title: '“解决/缓解” 6分→8分升级：solve → address / alleviate / mitigate / rectify',
    tip: '别把所有问题都 solve（很多社会问题只能“缓解”不能彻底解决！）：address 应对、alleviate 减轻痛苦/贫困、mitigate 缓和风险、rectify 纠正错误。',
    items: [
      { w: 'address', ipa: 'əˈdres', pos: 'v.', zh: '着手应对，处理', col: 'address the root causes / address inequalities', ex: 'Governments must address the structural causes of housing shortages.' },
      { w: 'alleviate', ipa: 'əˈliːvieɪt', pos: 'v.', zh: '缓解（贫困、压力、痛苦）', col: 'alleviate poverty / alleviate traffic congestion', ex: 'Targeted subsidies can help alleviate energy poverty.' },
      { w: 'mitigate', ipa: 'ˈmɪtɪɡeɪt', pos: 'v.', zh: '减轻（风险、灾害、负面影响）', col: 'mitigate climate risks / mitigate the impact', ex: 'Urban green belts help mitigate the urban heat island effect.' },
      { w: 'rectify', ipa: 'ˈrektɪfaɪ', pos: 'v.', zh: '纠正，修正（错误、失衡）', col: 'rectify an imbalance / rectify the error', ex: 'Urgent reforms are needed to rectify regional educational disparities.' }
    ],
    quiz: { q: 'Expanding urban parks is a proven way to ___ extreme summer heat.', ans: 'mitigate', why: '缓解自然灾害/负面环境影响，选 mitigate。' }
  },
  {
    id: 'syn-common', type: '8分高分替换', title: '“普遍” 6分→8分升级：common → ubiquitous / prevalent / pervasive',
    tip: 'ubiquitous 无处不在（科技产品/现象）；prevalent 盛行的（疾病/观念）；pervasive 渗透方方面面的（常偏中性或贬义）。',
    items: [
      { w: 'ubiquitous', ipa: 'juːˈbɪkwɪtəs', pos: 'adj.', zh: '无处不在的，随处可见的', col: 'become ubiquitous in daily life', ex: 'Smartphones have become virtually ubiquitous across urban populations.' },
      { w: 'prevalent', ipa: 'ˈprevələnt', pos: 'adj.', zh: '普遍存在的，流行的', col: 'particularly prevalent among', ex: 'Burnout is increasingly prevalent among healthcare professionals.' },
      { w: 'pervasive', ipa: 'pəˈveɪsɪv', pos: 'adj.', zh: '弥漫的，无孔不入的', col: 'a pervasive sense of / pervasive influence', ex: 'Consumer advertising exerts a pervasive influence on young people.' }
    ],
    quiz: { q: 'Contactless payment terminals have become ___ in major metropolitan areas.', ans: 'ubiquitous', why: '科技设备“随处可见、无处不在”，选 ubiquitous。' }
  },
  {
    id: 'syn-support', type: '8分高分替换', title: '“支持/反对” 8分升级：advocate / endorse / bolster vs refute / contest',
    tip: '议论文亮观点神器：advocate 倡导政策；endorse 公开背书；bolster 加强支撑；refute 用证据驳倒；contest 质疑挑战。',
    items: [
      { w: 'advocate', ipa: 'ˈædvəkeɪt', pos: 'v. / n.', zh: '提倡，倡导；倡导者', col: 'advocate stricter policies / staunch advocate', ex: 'Public health experts advocate taxing sugary beverages.' },
      { w: 'endorse', ipa: 'ɪnˈdɔːs', pos: 'v.', zh: '公开支持，赞同，背书', col: 'widely endorsed by', ex: 'The conservation initiative was endorsed by over fifty countries.' },
      { w: 'bolster', ipa: 'ˈbəʊlstə', pos: 'v.', zh: '增强，巩固，支撑', col: 'bolster economic resilience / bolster confidence', ex: 'Vocational training programs can bolster regional employment.' },
      { w: 'refute', ipa: 'rɪˈfjuːt', pos: 'v.', zh: '反驳，驳倒（用证据）', col: 'refute a claim / refute the argument', ex: 'Longitudinal studies refute the claim that bilingualism delays speech.' }
    ],
    quiz: { q: 'Recent clinical data firmly ___ the hypothesis that the drug is ineffective.', ans: 'refute', why: '用数据“驳倒”假说，选 refute。' }
  },
  {
    id: 'syn-cause', type: '8分高分替换', title: '“导致” 6分→8分升级：cause → trigger / precipitate / engender / exacerbate',
    tip: 'trigger 触发（连锁反应）；precipitate 突然引发（危机）；engender 滋生（情绪/氛围）；exacerbate 使原本的问题雪上加霜。',
    items: [
      { w: 'trigger', ipa: 'ˈtrɪɡə', pos: 'v.', zh: '触发，引发', col: 'trigger a chain reaction / trigger debate', ex: 'Automation could trigger widespread shifts in the labor market.' },
      { w: 'precipitate', ipa: 'prɪˈsɪpɪteɪt', pos: 'v.', zh: '加速促成，突然引发（危机）', col: 'precipitate a financial crisis', ex: 'Unchecked speculation precipitated the 2008 housing crash.' },
      { w: 'engender', ipa: 'ɪnˈdʒendə', pos: 'v.', zh: '产生，滋生（信任、怨恨等）', col: 'engender trust / engender resentment', ex: 'Transparent governance helps engender public trust.' },
      { w: 'exacerbate', ipa: 'ɪɡˈzæsəbeɪt', pos: 'v.', zh: '使恶化，加剧', col: 'exacerbate inequality / exacerbate the shortage', ex: 'Extreme droughts have exacerbated global food insecurity.' }
    ],
    quiz: { q: 'Rising fuel prices have further ___ the financial strain on rural commuters.', ans: 'exacerbate', why: '使已有的经济压力“进一步恶化/加剧”，选 exacerbate（此处过去分词 exacerbated）。' }
  },
  {
    id: 'syn-strict', type: '8分高分替换', title: '“严格/彻底” 8分升级：strict → stringent / rigorous / drastic / overhaul',
    tip: 'stringent 严格的法规/标准；rigorous 严谨的学术/训练；drastic 剧烈/大刀阔斧的措施；overhaul 彻底改革检修。',
    items: [
      { w: 'stringent', ipa: 'ˈstrɪndʒənt', pos: 'adj.', zh: '（法规、标准）严格的，严厉的', col: 'stringent environmental regulations', ex: 'Automakers must comply with increasingly stringent emission standards.' },
      { w: 'rigorous', ipa: 'ˈrɪɡərəs', pos: 'adj.', zh: '严谨的，缜密的，严格的', col: 'rigorous scientific testing / rigorous standards', ex: 'New vaccines undergo rigorous multi-phase clinical trials.' },
      { w: 'drastic', ipa: 'ˈdræstɪk', pos: 'adj.', zh: '猛烈的，大刀阔斧的', col: 'take drastic measures / drastic reduction', ex: 'Drastic cuts in single-use plastics are required to protect oceans.' },
      { w: 'overhaul', ipa: 'ˌəʊvəˈhɔːl', pos: 'v. / n.', zh: '彻底改革，全面检修', col: 'a complete overhaul of the tax system', ex: 'Critics call for a comprehensive overhaul of standardized testing.' }
    ],
    quiz: { q: 'Airlines are bound by ___ safety inspections before every international flight.', ans: 'stringent', why: '形容安全检查/规章“严格”，最地道搭配 stringent。' }
  },
  {
    id: 'syn-clear-vague', type: '8分高分替换', title: '“清晰 vs 模糊” 8分升级：lucid / explicit / coherent vs ambiguous / obscure',
    tip: '读懂阅读态度题必备！lucid 清晰易懂、explicit 明确直白、coherent 连贯有条理；ambiguous 模棱两可、obscure 晦涩鲜为人知。',
    items: [
      { w: 'explicit', ipa: 'ɪkˈsplɪsɪt', pos: 'adj.', zh: '明确的，直白的', col: 'explicit guidelines / explicit consent', ex: 'Data privacy laws require explicit user consent before tracking.' },
      { w: 'coherent', ipa: 'kəʊˈhɪərənt', pos: 'adj.', zh: '条理清晰的，连贯的', col: 'a coherent strategy / coherent argument', ex: 'A coherent essay links each paragraph logically to the thesis.' },
      { w: 'ambiguous', ipa: 'æmˈbɪɡjuəs', pos: 'adj.', zh: '模棱两可的，含糊不清的', col: 'ambiguous wording / remain ambiguous', ex: 'Ambiguous contract clauses frequently lead to costly disputes.' },
      { w: 'obscure', ipa: 'əbˈskjʊə', pos: 'adj. / v.', zh: '晦涩的，鲜为人知的；遮蔽', col: 'an obscure dialect / obscure the truth', ex: 'Complex jargon often obscures rather than clarifies public policy.' }
    ],
    quiz: { q: 'Vague and ___ legislation makes enforcement inconsistent across regions.', ans: 'ambiguous', why: '与 vague 并列表示“模棱两可/含糊的”，选 ambiguous。' }
  }
];
