/* 雅思 8 分全量词汇板块：词根词缀 + 近似词辨析 + 拼写训练 + 每日外刊翻译 */
(function () {
  'use strict';

  const RAW = window.IELTS_VOCAB || [];
  const ROOTS = window.IELTS_ROOTS || [];
  const CONF = window.IELTS_CONFUSABLES || [];

  const $ = (s, el) => (el || document).querySelector(s);
  const esc = s => String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const rand = a => a[Math.floor(Math.random() * a.length)];

  // Build normalized vocab list & fast lookup map
  const VOCAB = RAW.map(r => ({ w: r[0], k: r[0].toLowerCase(), uk: r[1] || '', us: r[2] || r[1] || '', t: r[3] || '', tier: r[4] || 1 }));
  const BY_KEY = {};
  VOCAB.forEach(v => { BY_KEY[v.k] = v; });

  // Precompute root -> matching IELTS words
  const ROOT_MAP = {};
  ROOTS.forEach(r => {
    const re = new RegExp(r.re, 'i');
    const anchorSet = new Set((r.anchors || []).map(a => a.toLowerCase()));
    const list = VOCAB.filter(v => re.test(v.w) && v.w.length >= 4);
    list.sort((a, b) => {
      const aa = anchorSet.has(a.k) ? 0 : 1, ba = anchorSet.has(b.k) ? 0 : 1;
      if (aa !== ba) return aa - ba;
      if (a.tier !== b.tier) return a.tier - b.tier;
      return a.w.localeCompare(b.w);
    });
    r.words = list;
    r.regex = re;
    ROOT_MAP[r.id] = r;
  });

  /* ---------------- Local Storage ---------------- */
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
  };

  const S = {
    accent: store.get('ielts8_accent', 'uk'),
    mastered: store.get('ielts8_mastered', {}),   // { key: 1 }
    wrongs: store.get('ielts8_wrongs', {}),       // { key: count }
    dailyDone: store.get('ielts8_daily_done', {}),// { 'YYYY-MM-DD': { title, trans, ai } }
    rootCat: 'all',
    rootQ: '',
    confType: 'all',
    allTier: 'all',
    allLetter: '',
    allQ: '',
    allPage: 1,
    spell: { scope: 'tier1', hideIpa: false, showHint: false, item: null, done: false, ok: 0, n: 0 },
    daily: { topic: 'all', loading: false, articles: [], idx: 0, err: '', activeWord: null, draft: '', aiHtml: '', aiLoading: false }
  };

  const getIpa = v => (S.accent === 'uk' ? (v.uk || v.us) : (v.us || v.uk));
  const toggleMaster = k => { if (S.mastered[k]) delete S.mastered[k]; else S.mastered[k] = 1; store.set('ielts8_mastered', S.mastered); };
  const addWrong = k => { S.wrongs[k] = (S.wrongs[k] || 0) + 1; store.set('ielts8_wrongs', S.wrongs); };
  const clearWrong = k => { if (S.wrongs[k]) { delete S.wrongs[k]; store.set('ielts8_wrongs', S.wrongs); } };

  /* ---------------- Audio ---------------- */
  const Audio2 = {
    cur: null,
    stop() { if (this.cur) { try { this.cur.pause(); } catch {} } if ('speechSynthesis' in window) speechSynthesis.cancel(); },
    tts(text, rate) {
      if (!('speechSynthesis' in window)) return;
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      const lang = S.accent === 'uk' ? 'en-GB' : 'en-US';
      u.lang = lang; u.rate = rate || 0.92;
      const vs = speechSynthesis.getVoices();
      const v = vs.find(x => x.lang === lang && /Natural|Online|Google/i.test(x.name)) || vs.find(x => x.lang === lang) || vs.find(x => /^en/.test(x.lang));
      if (v) u.voice = v;
      speechSynthesis.speak(u);
    },
    word(w, slow) {
      this.stop();
      if (!w) return;
      if (w.split(/\s+/).length > 4) { this.tts(w, slow ? 0.72 : 0.92); return; }
      const type = S.accent === 'uk' ? 1 : 2;
      const a = new Audio('https://dict.youdao.com/dictvoice?audio=' + encodeURIComponent(w) + '&type=' + type);
      a.playbackRate = slow ? 0.7 : 1;
      a.preservesPitch = true;
      this.cur = a;
      a.onerror = () => this.tts(w, slow ? 0.65 : 0.92);
      a.play().catch(() => this.tts(w, slow ? 0.65 : 0.92));
    }
  };
  if ('speechSynthesis' in window) speechSynthesis.getVoices();

  /* ---------------- Shared AI Config & Proxy ---------------- */
  const CFG_KEY = 'nce2_ai_config_v1';
  const WORDS_CFG_KEY = 'danci_tts_config_v1';
  const DEFAULT_AI = { preset: 'bandao', baseUrl: 'https://sub.bandaoapi.com/v1', model: 'deepseek-v4.1-flash', apiKey: 'sk-6abe6f41c66a11f5260c52c5dfa24cbbe272f8b29938a3cef976146973255ce5' };
  const PRESETS = {
    bandao: ['默认内置接口 (DeepSeek)', DEFAULT_AI.baseUrl, DEFAULT_AI.model],
    deepseek: ['DeepSeek 官方', 'https://api.deepseek.com/v1', 'deepseek-chat'],
    qwen: ['通义千问', 'https://dashscope.aliyuncs.com/compatible-mode/v1', 'qwen-plus'],
    kimi: ['Kimi', 'https://api.moonshot.cn/v1', 'moonshot-v1-8k'],
    glm: ['智谱 GLM', 'https://open.bigmodel.cn/api/paas/v4', 'glm-4-flash'],
    openai: ['OpenAI', 'https://api.openai.com/v1', 'gpt-4o-mini'],
    custom: ['自定义', '', '']
  };
  const getCfg = () => {
    const c = store.get(CFG_KEY, null);
    if (c && c.apiKey && c.apiKey.trim()) return c;
    const w = store.get(WORDS_CFG_KEY, null);
    if (w && w.openaiApiKey && w.openaiApiKey.trim()) {
      return { preset: 'custom', baseUrl: (w.openaiBaseUrl || DEFAULT_AI.baseUrl).trim(), model: (w.openaiChatModel || DEFAULT_AI.model).trim(), apiKey: w.openaiApiKey.trim() };
    }
    return { ...DEFAULT_AI };
  };
  async function callLLM(messages) {
    const c = getCfg();
    const base = c.baseUrl.replace(/\/+$/, '');
    const body = JSON.stringify({ model: c.model, messages, temperature: 0.35 });
    const auth = 'Bearer ' + c.apiKey.trim();
    const host = (location.hostname || '').toLowerCase();
    let res = null;
    if ((location.protocol === 'http:' || location.protocol === 'https:') && !host.endsWith('.github.io')) {
      try { res = await fetch('/api/ai/chat/completions', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: auth, 'X-Target-Base': base }, body }); } catch { res = null; }
      if (res && (res.status === 404 || res.status === 405)) res = null;
    }
    if (!res) res = await fetch(base + '/chat/completions', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: auth }, body });
    if (!res.ok) throw new Error('API ' + res.status + ': ' + (await res.text()).slice(0, 150));
    const j = await res.json();
    return j.choices[0].message.content;
  }
  const md = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/^###?\s*(.+)$/gm, '<h4 style="margin:10px 0 4px">$1</h4>').replace(/\n/g, '<br>');

  /* ---------------- Curated Fallback Articles (offline / static backup) ---------------- */
  const FALLBACK_ARTICLES = [
    {
      title: 'Why Urban Green Infrastructure Is Indispensable for Climate Resilience',
      source: '精选学术外刊 · 环境与城市',
      topic: 'environment',
      pubDate: new Date().toISOString().slice(0, 10),
      link: 'https://www.theguardian.com/environment',
      paragraphs: [
        'As metropolitan populations continue to surge, municipal planners face an imminent challenge: mitigating extreme summer temperatures while sustaining economic productivity. Traditional concrete infrastructure absorbs solar radiation, exacerbating the urban heat island effect and placing unprecedented strain on electricity grids.',
        'Recent empirical studies demonstrate that integrating green corridors, permeable pavements, and rooftop ecosystems offers a remarkably economical and sustainable alternative. Beyond alleviating peak temperatures, these initiatives bolster urban biodiversity and significantly diminish stormwater runoff during severe weather events.',
        'Nevertheless, policymakers contend that fragmented pilot schemes are insufficient. To achieve coherent, long-term resilience, governments must adopt stringent building codes and allocate substantial public subsidies that prioritize vulnerable, low-income neighbourhoods.'
      ]
    },
    {
      title: 'How Artificial Intelligence Is Reshaping Scientific Discovery and Peer Review',
      source: '精选学术外刊 · 科技与学术',
      topic: 'technology',
      pubDate: new Date().toISOString().slice(0, 10),
      link: 'https://www.theguardian.com/technology',
      paragraphs: [
        'Over the past decade, machine learning algorithms have proliferated across disciplines ranging from molecular biology to astrophysics. By synthesizing vast datasets that would otherwise elude human observation, automated models can accelerate hypothesis generation and identify subtle anomalies with remarkable precision.',
        'However, eminent researchers caution that over-reliance on opaque predictive systems could erode scientific rigour. When complex neural networks produce accurate forecasts without explicit causal explanations, replicating experimental findings becomes increasingly difficult, raising legitimate concerns over accountability and bias.',
        'Consequently, academic institutions are advocating a balanced framework in which computational tools complement rather than substitute human judgment. Establishing transparent auditing protocols is now considered imperative to preserve public credibility in contemporary research.'
      ]
    },
    {
      title: 'The Hidden Economic Cost of Chronic Sleep Deprivation in Modern Workplaces',
      source: '精选学术外刊 · 社会与健康',
      topic: 'society',
      pubDate: new Date().toISOString().slice(0, 10),
      link: 'https://theconversation.com/uk',
      paragraphs: [
        'In hyper-connected economies where constant availability is routinely endorsed as a marker of ambition, chronic sleep deprivation has become a pervasive public health concern. Longitudinal surveys reveal that adults who consistently sleep fewer than six hours per night experience measurable declines in cognitive flexibility and emotional regulation.',
        'The adverse consequences extend far beyond individual wellbeing. Economists estimate that fatigue-induced errors, diminished productivity, and escalating healthcare expenditure cost industrialized nations billions annually. Yet corporate cultures frequently overlook rest as a negligible factor rather than a foundational determinant of sustainable performance.',
        'Progressive organizations are beginning to overhaul rigid schedules by introducing flexible hours and discouraging after-hours emails. Evidence suggests that such sensible interventions not only curb employee burnout but also foster long-term innovation and retention.'
      ]
    }
  ];

  // Stopwords to avoid highlighting trivial A1 words in articles
  const STOP = new Set('the,and,for,that,with,this,from,have,has,had,are,was,were,been,being,will,would,could,should,their,there,these,those,about,into,over,after,under,more,most,some,many,much,such,than,then,when,where,which,while,what,who,how,only,also,very,just,even,still,both,each,other,between,through,during,before,because,however,without,within,across,around,among,against,every,first,second,third,new,old,good,bad,big,small,long,short,high,low,own,same,last,next,well,make,made,take,took,give,gave,get,got,come,came,go,went,see,saw,know,knew,think,thought,work,use,used,find,found,tell,told,ask,seem,feel,try,leave,call,keep,let,begin,help,show,hear,play,run,move,live,believe,bring,happen,write,sit,stand,lose,pay,meet,set,learn,change,lead,understand,watch,follow,stop,create,speak,read,allow,add,spend,grow,open,walk,win,offer,remember,love,consider,appear,buy,wait,serve,die,send,expect,build,stay,fall,cut,reach,kill,remain,year,years,people,time,way,day,man,thing,woman,life,child,world,school,state,family,student,group,country,problem,hand,part,place,case,week,company,system,program,question,number,night,point,home,water,room,mother,area,money,story,fact,month,lot,right,study,book,eye,job,word,business,issue,side,kind,head,house,service,friend,father,power,hour,game,line,end,member,law,car,city,community,name,president,team,minute,idea,kid,body,information,back,parent,face,others,level,office,door,health,person,art,war,history,party,result,morning,reason,research,girl,guy,moment,air,teacher,force,education'.split(','));

  function findVocabWord(rawTok) {
    const t = rawTok.toLowerCase();
    if (t.length < 5 || STOP.has(t)) return null;
    if (BY_KEY[t]) return BY_KEY[t];
    // Simple lemmatization for plurals / -ed / -ing / -ly
    const cands = [];
    if (t.endsWith('ies') && t.length > 5) cands.push(t.slice(0, -3) + 'y');
    if (t.endsWith('es') && t.length > 5) cands.push(t.slice(0, -2));
    if (t.endsWith('s') && t.length > 5) cands.push(t.slice(0, -1));
    if (t.endsWith('ing') && t.length > 6) { cands.push(t.slice(0, -3), t.slice(0, -3) + 'e'); }
    if (t.endsWith('ed') && t.length > 5) { cands.push(t.slice(0, -2), t.slice(0, -1)); }
    if (t.endsWith('ied') && t.length > 6) cands.push(t.slice(0, -3) + 'y');
    for (const c of cands) { if (!STOP.has(c) && BY_KEY[c]) return BY_KEY[c]; }
    return null;
  }

  function scanArticleIelts(art) {
    const found = new Map();
    const text = (art.paragraphs || []).join(' ');
    const tokens = text.match(/[A-Za-z]{5,}/g) || [];
    for (const tok of tokens) {
      const v = findVocabWord(tok);
      if (v && !found.has(v.k)) found.set(v.k, v);
    }
    return Array.from(found.values());
  }

  function highlightArticlePara(text) {
    return esc(text).replace(/\b([A-Za-z]{5,})\b/g, (m) => {
      const v = findVocabWord(m);
      if (!v) return m;
      return `<span class="iw" data-iw="${esc(v.k)}" title="${esc(v.w)} /${esc(getIpa(v))}/ ${esc(v.t)}">${m}</span>`;
    });
  }

  async function loadDailyArticles(topic) {
    S.daily.loading = true;
    S.daily.err = '';
    S.daily.topic = topic || S.daily.topic;
    render();
    try {
      const r = await fetch('/api/ielts/daily-article?topic=' + encodeURIComponent(S.daily.topic));
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const data = await r.json();
      if (!data.articles || !data.articles.length) throw new Error('empty');
      // Sort by IELTS Band 8 vocab density!
      const enriched = data.articles.map(a => {
        const ieltsWords = scanArticleIelts(a);
        return { ...a, ieltsWords };
      }).sort((a, b) => b.ieltsWords.length - a.ieltsWords.length);
      S.daily.articles = enriched;
      // Deterministic pick for today based on YYYY-MM-DD
      const dayNum = parseInt(new Date().toISOString().slice(0, 10).replace(/-/g, ''), 10);
      S.daily.idx = dayNum % Math.min(5, enriched.length);
    } catch (e) {
      S.daily.articles = FALLBACK_ARTICLES.map(a => ({ ...a, ieltsWords: scanArticleIelts(a) }));
      const dayNum = parseInt(new Date().toISOString().slice(0, 10).replace(/-/g, ''), 10);
      S.daily.idx = dayNum % S.daily.articles.length;
      S.daily.err = '当前环境未连接实时外刊接口（本地离线或静态托管），已自动加载内置雅思 8 分精选学术外刊。在 Vercel 链接打开可每天自动抓取 The Guardian / The Conversation 实时文章。';
    }
    S.daily.loading = false;
    S.daily.activeWord = null;
    S.daily.aiHtml = '';
    const todayKey = new Date().toISOString().slice(0, 10) + ':' + S.daily.idx;
    const saved = S.dailyDone[todayKey];
    S.daily.draft = saved ? saved.trans : '';
    S.daily.aiHtml = saved ? saved.ai : '';
    render();
  }

  /* ---------------- UI Helpers ---------------- */
  const app = $('#app');

  function header(active) {
    const masteredCnt = Object.keys(S.mastered).length;
    const tabs = [
      ['#/roots', '🌳 词根词缀'],
      ['#/confusables', '⚖️ 近似词辨析'],
      ['#/spell', '✍️ 拼写训练'],
      ['#/daily', '📰 每日外刊翻译'],
      ['#/all', '📚 8515 全量词库']
    ];
    return '<header class="top"><div class="brand">' +
      '<select id="section-switcher" class="section-switcher" aria-label="切换学习板块" title="切换单词、课程、音标或雅思板块">' +
      '<option value="words">📚 单词板块</option>' +
      '<option value="course">📖 课程板块</option>' +
      '<option value="phonetics">🔤 音标板块</option>' +
      '<option value="ielts" selected>🎯 雅思8分词汇</option>' +
      '</select><span>雅思 8 分全量词汇</span></div>' +
      '<nav>' + tabs.map(t => `<a href="${t[0]}" class="${active === t[0] ? 'on' : ''}">${t[1]}</a>`).join('') + '</nav>' +
      '<div class="tools"><span class="prog">已掌握 <b>' + masteredCnt + '</b>/' + VOCAB.length + '</span>' +
      '<button data-act="accent">' + (S.accent === 'uk' ? '🇬🇧 英音' : '🇺🇸 美音') + '</button>' +
      '<button data-act="settings">⚙ AI</button></div></header>';
  }

  function highlightRoot(word, re) {
    if (!re) return esc(word);
    return esc(word).replace(new RegExp('(' + re.source + ')', 'i'), '<span class="hl">$1</span>');
  }

  function renderWordCard(v, re) {
    const m = !!S.mastered[v.k];
    const ipa = getIpa(v);
    const tLabel = v.tier === 1 ? '核心高频' : v.tier === 2 ? '7分真经' : '8分进阶';
    return `<div class="wcard ${m ? 'mastered' : ''}">
      <div class="wcard-top">
        <span class="wterm" data-speak="${esc(v.w)}" title="点击朗读">${highlightRoot(v.w, re)}</span>
        ${ipa ? `<span class="wipa" data-speak="${esc(v.w)}" title="点击朗读">/${esc(ipa)}/</span>` : ''}
        <span class="tier tier-${v.tier}">${tLabel}</span>
      </div>
      <div class="wtrans">${esc(v.t)}</div>
      <div class="wacts">
        <button data-speak="${esc(v.w)}">🔊 朗读</button>
        <button data-speak-slow="${esc(v.w)}">🐢 慢速</button>
        <button data-spell-one="${esc(v.k)}">✍️ 拼写</button>
        <button class="${m ? 'ok' : ''}" data-master="${esc(v.k)}">${m ? '✓ 已掌握' : '标记掌握'}</button>
      </div>
    </div>`;
  }

  /* ---------------- View 1: Roots ---------------- */
  function viewRoots() {
    const cats = ['all', '高频动词词根', '高频名词/学术词根', '高频前缀/词根', '雅思高频学科词根'];
    const q = S.rootQ.trim().toLowerCase();
    const list = ROOTS.filter(r => (S.rootCat === 'all' || r.cat === S.rootCat) &&
      (!q || r.root.toLowerCase().includes(q) || r.meaning.toLowerCase().includes(q) || r.anchors.some(a => a.includes(q))));
    let h = header('#/roots') + '<main class="wrap">';
    h += `<div class="banner"><div><h1>🌳 词根词缀串联记忆（雅思 8 分全量 ${VOCAB.length.toLocaleString()} 词）</h1>
      <p>用 60 组拉丁/希腊高频词根把零散单词串成家族，记 1 个词根 = 串起 20～120 个雅思 8 分词，点击任意词根展开全家族。</p></div>
      <div class="stats-pills"><span class="pill">词库 <b>${VOCAB.length}</b></span><span class="pill">词根家族 <b>${ROOTS.length}</b></span><span class="pill">错词本 <b>${Object.keys(S.wrongs).length}</b></span></div></div>`;
    h += '<div class="bar"><input id="root-q" placeholder="搜索词根、中文意思或例词 (如 spect / 看 / sustain)..." value="' + esc(S.rootQ) + '">' +
      cats.map(c => `<button class="chip ${S.rootCat === c ? 'on' : ''}" data-rcat="${esc(c)}">${c === 'all' ? '全部 60 组' : c}</button>`).join('') + '</div>';
    h += '<div class="grid">' + list.map(r => `<div class="rcard" data-open-root="${esc(r.id)}">
      <div class="rcard-top"><span class="rname">${esc(r.root)}</span><span class="rcnt">${r.words.length} 词</span></div>
      <div class="rmean">${esc(r.meaning)}</div>
      <p class="rstory">${esc(r.story)}</p>
      <div class="rtags">${r.anchors.slice(0, 6).map(a => `<span>${esc(a)}</span>`).join('')}</div>
    </div>`).join('') + '</div></main>';
    return h;
  }

  function viewRootDetail(id) {
    const r = ROOT_MAP[id];
    if (!r) return viewRoots();
    let h = header('#/roots') + '<main class="wrap">';
    h += `<div class="bar"><a href="#/roots"><button>← 返回全部 60 组词根</button></a>
      <button class="pri" data-spell-root="${esc(r.id)}">✍️ 专项拼写本组 ${r.words.length} 词</button></div>`;
    h += `<div class="box"><h2><span class="rname">${esc(r.root)}</span> · ${esc(r.meaning)} <span class="rcnt">${r.words.length} 个雅思词</span></h2>
      <p style="margin:6px 0 0;color:#334155">${esc(r.story)}</p></div>`;
    h += '<div class="wgrid">' + r.words.map(v => renderWordCard(v, r.regex)).join('') + '</div></main>';
    return h;
  }

  /* ---------------- View 2: Confusables ---------------- */
  function viewConfusables() {
    const list = CONF.filter(c => S.confType === 'all' || c.type === S.confType);
    let h = header('#/confusables') + '<main class="wrap">';
    h += `<div class="banner"><div><h1>⚖️ 近似词辨析 & 雅思 8 分高分同义升级</h1>
      <p>横向对比最容易混淆的形近词（如 affect/effect、negligent/negligible），以及 6 分词升级 8 分学术词的精准语境搭配，每组自带随堂辨析题。</p></div></div>`;
    h += '<div class="bar">' +
      [['all', '全部 ' + CONF.length + ' 组'], ['形近易混', '形近易混 (' + CONF.filter(c => c.type === '形近易混').length + ')'], ['8分高分替换', '8分高分同义升级 (' + CONF.filter(c => c.type === '8分高分替换').length + ')']]
        .map(([k, l]) => `<button class="chip ${S.confType === k ? 'on' : ''}" data-ctype="${esc(k)}">${l}</button>`).join('') + '</div>';
    h += list.map(c => `<section class="ccard" data-cid="${esc(c.id)}">
      <div class="ccard-head"><h3>${esc(c.title)}</h3><span class="ctag ${c.type === '形近易混' ? 'ctag-mix' : 'ctag-syn'}">${esc(c.type)}</span></div>
      <div class="ctip">💡 <b>核心区别：</b>${esc(c.tip)}</div>
      <div class="citems">${c.items.map(it => `<div class="citem">
        <div class="citem-top">
          <span class="wterm" data-speak="${esc(it.w)}">${esc(it.w)}</span>
          <span class="wipa" data-speak="${esc(it.w)}">/${esc(it.ipa)}/</span>
          <span class="pos">${esc(it.pos)}</span>
        </div>
        <div><b>${esc(it.zh)}</b></div>
        <div class="col">${esc(it.col)}</div>
        <p class="ex">${esc(it.ex)} <button style="padding:1px 6px;font-size:11px" data-speak="${esc(it.ex)}">🔊</button></p>
      </div>`).join('')}</div>
      ${c.quiz ? `<div class="cquiz"><div class="cquiz-q">🧪 辨析小测：${esc(c.quiz.q)}</div>
        <div class="cquiz-opts">${c.items.map(it => `<button data-cq="${esc(c.id)}" data-ans="${esc(it.w)}">${esc(it.w)}</button>`).join('')}</div>
        <div id="cq-${esc(c.id)}"></div></div>` : ''}
    </section>`).join('');
    return h + '</main>';
  }

  /* ---------------- View 3: Spelling Trainer ---------------- */
  function spellPool() {
    const sc = S.spell.scope;
    if (sc === 'wrongs') {
      const ks = Object.keys(S.wrongs);
      return ks.map(k => BY_KEY[k]).filter(Boolean);
    }
    if (sc.startsWith('root:')) {
      const r = ROOT_MAP[sc.slice(5)];
      return r ? r.words : VOCAB;
    }
    if (sc === 'tier1') return VOCAB.filter(v => v.tier === 1 && !S.mastered[v.k]);
    if (sc === 'tier2') return VOCAB.filter(v => v.tier === 2 && !S.mastered[v.k]);
    if (sc === 'tier3') return VOCAB.filter(v => v.tier === 3 && !S.mastered[v.k]);
    return VOCAB.filter(v => !S.mastered[v.k]);
  }

  function nextSpell(specificKey) {
    if (specificKey && BY_KEY[specificKey]) {
      S.spell.item = BY_KEY[specificKey];
    } else {
      const pool = spellPool();
      S.spell.item = pool.length ? rand(pool) : rand(VOCAB);
    }
    S.spell.done = false;
    S.spell.showHint = false;
    S.spell.lastInput = '';
  }

  function buildHint(w) {
    if (w.length <= 3) return w[0] + '_'.repeat(w.length - 1);
    return w[0] + '_'.repeat(w.length - 2) + w[w.length - 1] + ` (${w.length} 字母)`;
  }

  function renderDiff(target, given) {
    let out = '';
    const t = target.toLowerCase(), g = given.toLowerCase();
    for (let i = 0; i < target.length; i++) {
      const ok = g[i] === t[i];
      out += `<span class="${ok ? 'ch-ok' : 'ch-no'}">${esc(target[i])}</span>`;
    }
    return out;
  }

  function viewSpell() {
    if (!S.spell.item) nextSpell();
    const v = S.spell.item;
    const ipa = getIpa(v);
    const wrongCnt = Object.keys(S.wrongs).length;
    const matchRoots = ROOTS.filter(r => r.regex.test(v.w)).slice(0, 2);
    let h = header('#/spell') + '<main class="wrap">';
    h += `<div class="bar"><label>词库范围 <select id="spell-scope">
      <option value="tier1">核心高频 (Tier 1)</option>
      <option value="tier2">7分真经 (Tier 2)</option>
      <option value="tier3">8分进阶 (Tier 3)</option>
      <option value="all">全部未掌握 (${VOCAB.length - Object.keys(S.mastered).length})</option>
      <option value="wrongs">我的错词本 (${wrongCnt})</option>
      ${ROOTS.map(r => `<option value="root:${esc(r.id)}">词根: ${esc(r.root)} (${r.words.length})</option>`).join('')}
    </select></label>
    <button data-act="toggle-ipa">${S.spell.hideIpa ? '显示音标' : '隐藏音标'}</button>
    <span class="pill" style="margin-left:auto">本次正确 <b>${S.spell.ok}</b> / ${S.spell.n}</span></div>`;

    h += `<section class="box spell-box">
      <div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap">
        <button class="pri" data-speak="${esc(v.w)}">🔊 朗读单词</button>
        <button data-speak-slow="${esc(v.w)}">🐢 慢速朗读</button>
        <button data-act="spell-hint">💡 首尾/词根提示</button>
      </div>
      <div class="spell-zh">${esc(v.t)}</div>
      ${!S.spell.hideIpa && ipa ? `<div class="spell-ipa">/${esc(ipa)}/</div>` : ''}
      ${S.spell.showHint ? `<div class="spell-hint">${esc(buildHint(v.w))}</div>${matchRoots.length ? `<div class="sub">词根线索：${matchRoots.map(r => `<b>${esc(r.root)}</b> (${esc(r.meaning)})`).join(' · ')}</div>` : ''}` : ''}
      <div class="spell-in">
        <input id="spell-input" autocomplete="off" spellcheck="false" placeholder="听音看释义，输入英文拼写..." value="${esc(S.spell.lastInput || '')}">
        <button class="pri" data-act="spell-check">检查 (Enter)</button>
      </div>
      <div id="spell-res"></div>
    </section></main>`;
    return h;
  }

  function checkSpell() {
    const inp = $('#spell-input');
    if (!inp) return;
    const given = inp.value.trim();
    if (!given) return;
    const v = S.spell.item;
    const ok = given.toLowerCase() === v.w.toLowerCase();
    if (!S.spell.done) {
      S.spell.done = true;
      S.spell.n++;
      if (ok) { S.spell.ok++; clearWrong(v.k); }
      else addWrong(v.k);
    }
    S.spell.lastInput = given;
    const matchRoots = ROOTS.filter(r => r.regex.test(v.w)).slice(0, 2);
    $('#spell-res').innerHTML = `
      <div class="diff">${renderDiff(v.w, given)}</div>
      <div class="res ${ok ? 'ok' : 'no'}">
        ${ok ? '✔ 拼写完全正确！' : `✘ 你的拼写：<b>${esc(given)}</b> → 正确拼写：<b>${esc(v.w)}</b>（已自动加入错词本）`}
        ${matchRoots.length ? `<br>🌳 关联词根：${matchRoots.map(r => `<a href="#/root/${esc(r.id)}"><b>${esc(r.root)}</b> (${esc(r.meaning)})</a>`).join(' · ')}` : ''}
      </div>
      <div style="margin-top:12px;display:flex;justify-content:center;gap:8px;flex-wrap:wrap">
        <button data-speak="${esc(v.w)}">🔊 再听一遍</button>
        <button data-master="${esc(v.k)}">${S.mastered[v.k] ? '✓ 已掌握' : '标记已掌握'}</button>
        <button class="pri" data-act="spell-next">下一个单词 →</button>
      </div>`;
    Audio2.word(v.w);
  }

  /* ---------------- View 4: Daily English Article Translation ---------------- */
  function viewDaily() {
    const D = S.daily;
    const art = D.articles[D.idx];
    const doneDays = new Set(Object.keys(S.dailyDone).map(k => k.split(':')[0])).size;
    let h = header('#/daily') + '<main class="wrap">';
    h += `<div class="banner"><div><h1>📰 每日外刊翻译（自动匹配雅思 8 分词汇）</h1>
      <p>每天自动从 The Guardian / The Conversation / BBC 抓取真实英文文章，自动高亮文中的雅思 8 分词，提交中文翻译后由 AI 逐句精批。</p></div>
      <div class="stats-pills"><span class="pill">今日日期 <b>${new Date().toISOString().slice(0, 10)}</b></span><span class="pill">累计打卡 <b>${doneDays}</b> 天</span></div></div>`;

    h += `<div class="bar">
      <label>外刊题材 <select id="daily-topic">
        <option value="all">全部综合（按雅思词密度优选）</option>
        <option value="science">科学与研究 (Guardian)</option>
        <option value="environment">环境与气候 (Guardian)</option>
        <option value="technology">人工智能与科技 (Guardian)</option>
        <option value="education">教育与学术 (Guardian)</option>
        <option value="society">深度学术评论 (The Conversation)</option>
        <option value="bbc">科学环境 (BBC News)</option>
      </select></label>
      <button data-act="daily-next">🔄 换一篇文章</button>
      <button data-act="daily-reload">🌐 重新抓取今日外刊</button>
    </div>`;

    if (D.err) h += `<div class="res mid" style="margin-bottom:14px">${esc(D.err)}</div>`;

    if (D.loading || !art) {
      h += '<div class="box" style="text-align:center;padding:40px">🌐 正在从外刊源抓取今日英文文章并扫描雅思 8 分词汇…</div></main>';
      return h;
    }

    const ieltsList = art.ieltsWords || [];
    h += '<div class="daily-grid">';
    // Left: Article + IELTS highlights
    h += `<section class="box">
      <div class="art-meta"><span>📌 ${esc(art.source)}</span><span>🎯 含 <b>${ieltsList.length}</b> 个雅思核心词</span>${art.link ? `<a href="${esc(art.link)}" target="_blank" rel="noopener">查看原文 ↗</a>` : ''}</div>
      <h2 style="font-size:20px;line-height:1.35;margin-bottom:12px">${esc(art.title)}</h2>`;
    if (D.activeWord) {
      const aw = D.activeWord;
      h += `<div class="popword"><div><b style="font-size:17px">${esc(aw.w)}</b> <span class="wipa" data-speak="${esc(aw.w)}">/${esc(getIpa(aw))}/</span>
        <div style="font-size:13.5px;margin-top:3px">${esc(aw.t)}</div></div>
        <div style="display:flex;gap:6px"><button data-speak="${esc(aw.w)}">🔊 朗读</button><button data-spell-one="${esc(aw.k)}">✍️ 去拼写</button></div></div>`;
    }
    h += art.paragraphs.map((p, i) => `<p class="art-p">${highlightArticlePara(p)} <button style="padding:1px 7px;font-size:12px" data-speak="${esc(p)}" title="朗读本段">🔊</button></p>`).join('');
    if (ieltsList.length) {
      h += `<div style="margin-top:14px;padding-top:12px;border-top:1px solid var(--line)"><b style="font-size:13.5px">🎯 本文出现的雅思词汇（点击查看释义与发音）：</b>
        <div class="ielts-chips">${ieltsList.slice(0, 30).map(v => `<button data-iw="${esc(v.k)}">${esc(v.w)}</button>`).join('')}</div></div>`;
    }
    h += '</section>';

    // Right: Translation studio + AI grading
    h += `<section class="box">
      <h3>✍️ 你的中文翻译</h3>
      <p class="sub">先尝试独立把左侧英文翻译成通顺的中文（重点注意黄色高亮的雅思词在语境里的准确含义），然后让 AI 批改并给出参考译文。</p>
      <textarea id="daily-ta" class="ta" placeholder="在这里输入你的中文翻译...">${esc(D.draft)}</textarea>
      <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap">
        <button class="pri" data-act="daily-grade" ${D.aiLoading ? 'disabled' : ''}>${D.aiLoading ? '🤖 AI 批改中…' : '🤖 AI 批改与参考译文'}</button>
        <button data-act="daily-ref" ${D.aiLoading ? 'disabled' : ''}>📖 直接看参考译文与词汇精讲</button>
      </div>
      ${D.aiHtml ? `<div class="ai-out">${D.aiHtml}</div>` : ''}
    </section></div></main>`;
    return h;
  }

  async function runDailyAI(refOnly) {
    const D = S.daily, art = D.articles[D.idx];
    if (!art) return;
    const ta = $('#daily-ta');
    if (ta) D.draft = ta.value;
    if (!refOnly && (!D.draft || D.draft.trim().length < 10)) {
      D.aiHtml = '<span style="color:var(--no)">请先输入至少 10 个字的中文翻译，或点击「直接看参考译文与词汇精讲」。</span>';
      render(); return;
    }
    D.aiLoading = true;
    render();
    try {
      const ieltsTop = (art.ieltsWords || []).slice(0, 12).map(v => v.w).join(', ');
      const enText = art.paragraphs.join('\n\n');
      const sys = refOnly
        ? '你是资深雅思 8 分阅读与翻译名师。请提供：1) 信达雅的逐段中文参考译文；2) 文中 6-8 个关键雅思 8 分词汇的语境精准译法与写作复用搭配。用清晰 Markdown 输出。'
        : '你是资深雅思 8 分阅读与翻译名师。请对学生的英译中作答进行专业批改，用清晰 Markdown 输出：1) **综合评分（0-100）**与总体评价；2) **误译/漏译/生硬处逐条纠正**；3) **8分水平参考译文**；4) **文中关键雅思词汇语境解析**。';
      const user = refOnly
        ? `文章标题：${art.title}\n\n英文原文：\n${enText}\n\n文中雅思词汇：${ieltsTop}`
        : `文章标题：${art.title}\n\n英文原文：\n${enText}\n\n文中雅思词汇：${ieltsTop}\n\n学生中文翻译：\n${D.draft}`;
      const reply = await callLLM([{ role: 'system', content: sys }, { role: 'user', content: user }]);
      D.aiHtml = md(reply);
      const todayKey = new Date().toISOString().slice(0, 10) + ':' + D.idx;
      S.dailyDone[todayKey] = { title: art.title, trans: D.draft, ai: D.aiHtml };
      store.set('ielts8_daily_done', S.dailyDone);
    } catch (err) {
      D.aiHtml = '<span style="color:var(--no)">AI 请求失败：' + esc(err.message) + '</span>';
    }
    D.aiLoading = false;
    render();
  }

  /* ---------------- View 5: Full 8515 Wordlist ---------------- */
  function viewAll() {
    const q = S.allQ.trim().toLowerCase();
    const list = VOCAB.filter(v => {
      if (S.allTier === '1' && v.tier !== 1) return false;
      if (S.allTier === '2' && v.tier !== 2) return false;
      if (S.allTier === '3' && v.tier !== 3) return false;
      if (S.allTier === 'mastered' && !S.mastered[v.k]) return false;
      if (S.allTier === 'wrongs' && !S.wrongs[v.k]) return false;
      if (S.allLetter && !v.k.startsWith(S.allLetter)) return false;
      if (q && !v.k.includes(q) && !v.t.toLowerCase().includes(q)) return false;
      return true;
    });
    const perPage = 48;
    const totalPages = Math.max(1, Math.ceil(list.length / perPage));
    if (S.allPage > totalPages) S.allPage = 1;
    const slice = list.slice((S.allPage - 1) * perPage, S.allPage * perPage);

    let h = header('#/all') + '<main class="wrap">';
    h += `<div class="bar">
      <input id="all-q" placeholder="搜索英文单词或中文释义（共 ${VOCAB.length} 词）..." value="${esc(S.allQ)}">
      <select id="all-tier">
        <option value="all">全部级别 (${VOCAB.length})</option>
        <option value="1">核心高频 (Tier 1)</option>
        <option value="2">7分真经 (Tier 2)</option>
        <option value="3">8分进阶 (Tier 3)</option>
        <option value="mastered">已掌握 (${Object.keys(S.mastered).length})</option>
        <option value="wrongs">错词本 (${Object.keys(S.wrongs).length})</option>
      </select>
      <span class="pill">筛选结果 <b>${list.length}</b> 词</span>
    </div>`;
    h += '<div class="az"><button class="' + (S.allLetter === '' ? 'on' : '') + '" data-az="">全部</button>' +
      'abcdefghijklmnopqrstuvwxyz'.split('').map(ch => `<button class="${S.allLetter === ch ? 'on' : ''}" data-az="${ch}">${ch.toUpperCase()}</button>`).join('') + '</div>';
    h += '<div class="wgrid">' + slice.map(v => renderWordCard(v, null)).join('') + '</div>';
    h += `<div class="pager"><button data-page="${S.allPage - 1}" ${S.allPage <= 1 ? 'disabled' : ''}>← 上一页</button>
      <span>第 <b>${S.allPage}</b> / ${totalPages} 页</span>
      <button data-page="${S.allPage + 1}" ${S.allPage >= totalPages ? 'disabled' : ''}>下一页 →</button></div></main>`;
    return h;
  }

  /* ---------------- Settings Modal ---------------- */
  function openSettings() {
    const c = getCfg();
    const d = document.createElement('div');
    d.className = 'modal';
    d.innerHTML = '<div class="mbox"><h3>AI 翻译批改设置</h3><p class="sub">默认已与单词/课程板块共用接口，无需重复填写。</p>' +
      '<label>服务商<select id="cp">' + Object.keys(PRESETS).map(k => `<option value="${k}"${c.preset === k ? ' selected' : ''}>${PRESETS[k][0]}</option>`).join('') + '</select></label>' +
      `<label>Base URL<input id="cb" value="${esc(c.baseUrl || '')}"></label><label>模型<input id="cm" value="${esc(c.model || '')}"></label>` +
      `<label>API Key<input id="ck" type="password" value="${esc(c.apiKey || '')}"></label>` +
      '<div class="mbtn"><button data-m="test">测试连接</button><button data-m="save" class="pri">保存</button><button data-m="close">关闭</button></div><div id="mst" style="margin-top:8px;font-size:13px"></div></div>';
    document.body.appendChild(d);
    $('#cp', d).onchange = e => { const v = PRESETS[e.target.value]; $('#cb', d).value = v[1]; $('#cm', d).value = v[2]; };
    const save = () => store.set(CFG_KEY, { preset: $('#cp', d).value, baseUrl: $('#cb', d).value.trim(), model: $('#cm', d).value.trim(), apiKey: $('#ck', d).value.trim() });
    d.onclick = async e => {
      const m = e.target.dataset.m;
      if (e.target === d || m === 'close') d.remove();
      if (m === 'save') { save(); $('#mst', d).textContent = '已保存 ✔'; }
      if (m === 'test') { save(); $('#mst', d).textContent = '测试中…'; try { await callLLM([{ role: 'user', content: 'Reply OK' }]); $('#mst', d).textContent = '连接成功 ✔'; } catch (err) { $('#mst', d).textContent = '失败：' + err.message; } }
    };
  }

  /* ---------------- Router & Events ---------------- */
  function render() {
    const hash = location.hash || '#/roots';
    if (hash.startsWith('#/root/')) app.innerHTML = viewRootDetail(hash.slice(7));
    else if (hash.startsWith('#/confusables')) app.innerHTML = viewConfusables();
    else if (hash.startsWith('#/spell')) {
      app.innerHTML = viewSpell();
      const sc = $('#spell-scope'); if (sc) sc.value = S.spell.scope;
      const inp = $('#spell-input');
      if (inp) { inp.focus(); inp.onkeydown = e => { if (e.key === 'Enter') { if (S.spell.done) { nextSpell(); render(); } else checkSpell(); } }; }
      if (!S.spell.done && S.spell.item) setTimeout(() => Audio2.word(S.spell.item.w), 200);
    } else if (hash.startsWith('#/daily')) {
      if (!S.daily.articles.length && !S.daily.loading) { loadDailyArticles(); return; }
      app.innerHTML = viewDaily();
      const dt = $('#daily-topic'); if (dt) dt.value = S.daily.topic;
    } else if (hash.startsWith('#/all')) {
      app.innerHTML = viewAll();
      const at = $('#all-tier'); if (at) at.value = S.allTier;
    } else {
      app.innerHTML = viewRoots();
    }
  }

  document.addEventListener('click', e => {
    const t = e.target.closest('[data-speak],[data-speak-slow],[data-open-root],[data-rcat],[data-ctype],[data-cq],[data-master],[data-spell-one],[data-spell-root],[data-iw],[data-az],[data-page],[data-act]');
    if (!t) return;
    if (t.dataset.speak) { Audio2.word(t.dataset.speak, false); return; }
    if (t.dataset.speakSlow) { Audio2.word(t.dataset.speakSlow, true); return; }
    if (t.dataset.openRoot) { location.hash = '#/root/' + t.dataset.openRoot; return; }
    if (t.dataset.rcat) { S.rootCat = t.dataset.rcat; render(); return; }
    if (t.dataset.ctype) { S.confType = t.dataset.ctype; render(); return; }
    if (t.dataset.cq) {
      const c = CONF.find(x => x.id === t.dataset.cq);
      if (!c || !c.quiz) return;
      const ok = t.dataset.ans === c.quiz.ans;
      t.parentElement.querySelectorAll('button').forEach(b => b.classList.remove('right', 'wrong'));
      t.classList.add(ok ? 'right' : 'wrong');
      $('#cq-' + c.id).innerHTML = `<div class="res ${ok ? 'ok' : 'no'}">${ok ? '✔ 选对了！' : '✘ 正确答案：<b>' + esc(c.quiz.ans) + '</b>。'} ${esc(c.quiz.why)}</div>`;
      return;
    }
    if (t.dataset.master) { toggleMaster(t.dataset.master); render(); return; }
    if (t.dataset.spellOne) { nextSpell(t.dataset.spellOne); location.hash = '#/spell'; render(); return; }
    if (t.dataset.spellRoot) { S.spell.scope = 'root:' + t.dataset.spellRoot; nextSpell(); location.hash = '#/spell'; render(); return; }
    if (t.dataset.iw) { const v = BY_KEY[t.dataset.iw]; if (v) { S.daily.activeWord = v; Audio2.word(v.w); render(); } return; }
    if ('az' in t.dataset) { S.allLetter = t.dataset.az; S.allPage = 1; render(); return; }
    if (t.dataset.page) { S.allPage = Math.max(1, +t.dataset.page); render(); window.scrollTo(0, 0); return; }

    switch (t.dataset.act) {
      case 'accent': S.accent = S.accent === 'uk' ? 'us' : 'uk'; store.set('ielts8_accent', S.accent); render(); break;
      case 'settings': openSettings(); break;
      case 'toggle-ipa': S.spell.hideIpa = !S.spell.hideIpa; render(); break;
      case 'spell-hint': S.spell.showHint = true; render(); break;
      case 'spell-check': checkSpell(); break;
      case 'spell-next': nextSpell(); render(); break;
      case 'daily-next':
        if (S.daily.articles.length > 1) {
          S.daily.idx = (S.daily.idx + 1) % S.daily.articles.length;
          S.daily.activeWord = null; S.daily.draft = ''; S.daily.aiHtml = '';
          render();
        }
        break;
      case 'daily-reload': loadDailyArticles(S.daily.topic); break;
      case 'daily-grade': runDailyAI(false); break;
      case 'daily-ref': runDailyAI(true); break;
    }
  });

  document.addEventListener('input', e => {
    if (e.target.id === 'root-q') { S.rootQ = e.target.value; render(); $('#root-q').focus(); }
    if (e.target.id === 'all-q') { S.allQ = e.target.value; S.allPage = 1; render(); $('#all-q').focus(); }
    if (e.target.id === 'daily-ta') { S.daily.draft = e.target.value; }
  });

  document.addEventListener('change', e => {
    const id = e.target.id;
    if (id === 'section-switcher') {
      const v = e.target.value;
      if (v === 'phonetics') { location.href = '../phonetics/index.html'; return; }
      if (v === 'words' || v === 'course') {
        fetch('../course/index.html', { method: 'HEAD' })
          .then(r => {
            if (r.ok) location.href = v === 'course' ? '../course/index.html' : '../index.html';
            else location.href = v === 'course' ? '../index.html' : '../words/index.html';
          })
          .catch(() => { location.href = v === 'course' ? '../index.html' : '../words/index.html'; });
      }
      return;
    }
    if (id === 'spell-scope') { S.spell.scope = e.target.value; nextSpell(); render(); }
    if (id === 'daily-topic') { loadDailyArticles(e.target.value); }
    if (id === 'all-tier') { S.allTier = e.target.value; S.allPage = 1; render(); }
  });

  window.addEventListener('hashchange', render);
  render();
})();
