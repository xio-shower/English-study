/* 雅思 8 分全量词汇板块：词根词缀 + 近似词辨析 + 拼写训练 + 每日外刊翻译 */
(function () {
  'use strict';

  const RAW = window.IELTS_VOCAB || [];
  const ROOTS = window.IELTS_ROOTS || [];
  const CONF = window.IELTS_CONFUSABLES || [];
  const BASIC = (window.IELTS_BASIC_WORDS || []).map(r => ({ w: r[0], k: r[0].toLowerCase(), uk: r[1] || '', us: r[1] || '', t: r[2] || '', tier: 0 }));
  const TIERS = window.IELTS_LEVEL_TIERS || [];
  const GRADED = window.IELTS_GRADED_READINGS || [];

  const $ = (s, el) => (el || document).querySelector(s);
  const esc = s => String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const rand = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // Build normalized vocab list & fast lookup map
  const VOCAB = RAW.map(r => ({ w: r[0], k: r[0].toLowerCase(), uk: r[1] || '', us: r[2] || r[1] || '', t: r[3] || '', tier: r[4] || 1 }));
  const BY_KEY = {};
  BASIC.forEach(v => { BY_KEY[v.k] = v; });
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
    wrongBook: store.get('ielts8_wrong_book_v1', {}), // { id: { id, kind, word, prompt, wrongAns, correctAns, ipa, trans, why, count, ts } }
    studyWords: store.get('ielts8_study_words_v1', {}), // { key: { w, k, uk, us, t, from, ts } }
    vocabTest: store.get('ielts8_vocab_test_v1', null), // { est, level, band, bands, date, total, right }
    dailyDone: store.get('ielts8_daily_done', {}),// { key: { title, trans, ai } }
    readHistory: store.get('ielts8_read_history_v1', []), // [{ id, date, time, level, title, source, link, score, paragraphs, quizzes, trans, aiHtml }]
    rootCat: 'all',
    rootQ: '',
    confType: 'all',
    allTier: 'all',
    allLetter: '',
    allQ: '',
    allPage: 1,
    mistakeTab: 'mistakes', // 'mistakes' | 'study'
    mistakeFilter: 'all',
    testRun: null, // active test session
    spell: { scope: 'tier1', hideIpa: false, showHint: false, item: null, done: false, ok: 0, n: 0 },
    daily: { mode: 'L3', topic: 'all', loading: false, articles: [], batchOffset: 0, idx: 0, err: '', notice: '', activeWord: null, draft: '', aiHtml: '', aiLoading: false, quizAns: {}, hideText: false, rate: 0.9, playing: false, paused: false, playParaIdx: -1 }
  };

  const getIpa = v => (S.accent === 'uk' ? (v.uk || v.us || '') : (v.us || v.uk || ''));
  const toggleMaster = k => { if (S.mastered[k]) delete S.mastered[k]; else S.mastered[k] = 1; store.set('ielts8_mastered', S.mastered); };
  const addWrong = k => { S.wrongs[k] = (S.wrongs[k] || 0) + 1; store.set('ielts8_wrongs', S.wrongs); };
  const clearWrong = k => { if (S.wrongs[k]) { delete S.wrongs[k]; store.set('ielts8_wrongs', S.wrongs); } };

  function recordMistake(entry) {
    const id = entry.id || (entry.kind + ':' + (entry.word || entry.prompt || '').toLowerCase().slice(0, 40));
    const prev = S.wrongBook[id];
    S.wrongBook[id] = {
      ...entry,
      id,
      count: (prev ? prev.count : 0) + 1,
      ts: Date.now()
    };
    store.set('ielts8_wrong_book_v1', S.wrongBook);
    if (entry.word && BY_KEY[entry.word.toLowerCase()]) addWrong(entry.word.toLowerCase());
  }
  function removeMistake(id) {
    if (S.wrongBook[id]) {
      const w = S.wrongBook[id].word;
      delete S.wrongBook[id];
      store.set('ielts8_wrong_book_v1', S.wrongBook);
      if (w) clearWrong(w.toLowerCase());
    }
  }
  function toggleStudyWord(v, fromTitle) {
    if (!v || !v.k) return;
    if (S.studyWords[v.k]) delete S.studyWords[v.k];
    else S.studyWords[v.k] = { w: v.w, k: v.k, uk: v.uk || '', us: v.us || '', t: v.t || '', from: fromTitle || '分级阅读', ts: Date.now() };
    store.set('ielts8_study_words_v1', S.studyWords);
  }
  function levelFromEst(est) {
    if (est < 3500) return 'L1';
    if (est < 5500) return 'L2';
    if (est < 7500) return 'L3';
    return 'L4';
  }
  function getTodayStr() { return new Date().toISOString().slice(0, 10); }
  function articleKey(art) { return (art.id || art.link || art.title || '').slice(0, 100); }
  function logReadHistory(art, extra) {
    if (!art || !art.title) return;
    const today = getTodayStr();
    const nowTime = new Date().toTimeString().slice(0, 5);
    const key = articleKey(art);
    const idx = S.readHistory.findIndex(h => h.key === key && h.date === today);
    const rec = {
      key,
      date: today,
      time: nowTime,
      level: art.level || (S.daily.mode === 'live' ? '实时外刊' : S.daily.mode),
      title: art.title,
      source: art.source || '精选外刊',
      link: art.link || '',
      score: extra && typeof extra.score === 'number' ? extra.score : (idx >= 0 ? S.readHistory[idx].score : null),
      paragraphs: art.paragraphs || [],
      quizzes: art.quizzes || [],
      trans: extra && extra.trans !== undefined ? extra.trans : (idx >= 0 ? S.readHistory[idx].trans : S.daily.draft || ''),
      aiHtml: extra && extra.aiHtml !== undefined ? extra.aiHtml : (idx >= 0 ? S.readHistory[idx].aiHtml : S.daily.aiHtml || '')
    };
    if (idx >= 0) S.readHistory[idx] = rec;
    else S.readHistory.unshift(rec);
    if (S.readHistory.length > 100) S.readHistory = S.readHistory.slice(0, 100);
    store.set('ielts8_read_history_v1', S.readHistory);
  }
  function isReadToday(art) {
    if (!art) return false;
    const today = getTodayStr(), k = articleKey(art);
    return S.readHistory.some(h => h.key === k && h.date === today);
  }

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
    const pUrls = [];
    if ((location.protocol === 'http:' || location.protocol === 'https:') && !host.endsWith('.github.io')) pUrls.push('/api/ai/chat/completions');
    if (!/english-study-puce\.vercel\.app/i.test(host)) pUrls.push('https://english-study-puce.vercel.app/api/ai/chat/completions');
    for (const pUrl of pUrls) {
      try {
        const r = await fetch(pUrl, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: auth, 'X-Target-Base': base }, body });
        if (r && r.status !== 404 && r.status !== 405) { res = r; break; }
      } catch {}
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
    return esc(text).replace(/\b([A-Za-z]{3,})\b/g, (m) => {
      const v = findVocabWord(m);
      if (v) return `<span class="iw" data-iw="${esc(v.k)}" title="${esc(v.w)} /${esc(getIpa(v))}/ ${esc(v.t)}">${m}</span>`;
      if (m.length >= 4 && !STOP.has(m.toLowerCase())) {
        return `<span class="rw" data-rw="${esc(m.toLowerCase())}" title="点击查词并可加入生词学习本">${m}</span>`;
      }
      return m;
    });
  }

  async function inspectAnyWord(rawWord) {
    const k = rawWord.toLowerCase();
    const known = BY_KEY[k] || findVocabWord(k) || S.studyWords[k];
    if (known) {
      S.daily.activeWord = known;
      Audio2.word(known.w);
      render();
      return;
    }
    S.daily.activeWord = { w: rawWord, k, uk: '', us: '', t: '正在联网查词…', loading: true };
    Audio2.word(rawWord);
    render();
    try {
      const r = await fetch('https://api.dictionaryapi.dev/api/v2/entries/en/' + encodeURIComponent(k));
      if (!r.ok) throw new Error('404');
      const d = await r.json();
      const entry = d && d[0];
      const ipa = ((entry.phonetics || []).find(p => p.text) || {}).text || entry.phonetic || '';
      const def = entry.meanings && entry.meanings[0] && entry.meanings[0].definitions && entry.meanings[0].definitions[0]
        ? (entry.meanings[0].partOfSpeech + '. ' + entry.meanings[0].definitions[0].definition)
        : '英文词汇（可点击加入生词学习本）';
      const cleanIpa = String(ipa).replace(/^\/|\/$/g, '');
      S.daily.activeWord = { w: rawWord, k, uk: cleanIpa, us: cleanIpa, t: def };
    } catch {
      S.daily.activeWord = { w: rawWord, k, uk: '', us: '', t: '暂未查到释义，可直接加入生词学习本或听发音记忆' };
    }
    render();
  }

  function loadGradedTier(level) {
    loadDailyArticles(level, false);
  }

  /* ---------------- Full-Article Paragraph Audio Player ---------------- */
  const Player = {
    session: 0,
    stop() {
      this.session++;
      Audio2.stop();
      S.daily.playing = false;
      S.daily.paused = false;
      S.daily.playParaIdx = -1;
    },
    playFrom(idx) {
      const trio = getTodayThreeArticles();
      const art = trio[S.daily.idx] || trio[0];
      if (!art || !art.paragraphs || !art.paragraphs.length) return;
      if (!('speechSynthesis' in window)) { alert('当前浏览器不支持朗读功能'); return; }
      this.stop();
      const sid = ++this.session;
      const paras = art.paragraphs;
      let cur = Math.max(0, Math.min(idx, paras.length - 1));
      S.daily.playing = true;
      S.daily.paused = false;

      const speakOne = () => {
        if (sid !== this.session) return;
        if (cur >= paras.length) {
          S.daily.playing = false; S.daily.paused = false; S.daily.playParaIdx = -1;
          render(); return;
        }
        S.daily.playParaIdx = cur;
        render();
        speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(paras[cur]);
        const lang = S.accent === 'uk' ? 'en-GB' : 'en-US';
        u.lang = lang;
        u.rate = S.daily.rate || 0.9;
        const vs = speechSynthesis.getVoices();
        const v = vs.find(x => x.lang === lang && /Natural|Online|Google/i.test(x.name)) || vs.find(x => x.lang === lang) || vs.find(x => /^en/.test(x.lang));
        if (v) u.voice = v;
        u.onend = () => {
          if (sid !== this.session) return;
          cur++;
          speakOne();
        };
        u.onerror = () => {
          if (sid !== this.session) return;
          S.daily.playing = false; S.daily.paused = false; render();
        };
        speechSynthesis.speak(u);
      };
      speakOne();
    },
    togglePause() {
      if (!('speechSynthesis' in window)) return;
      if (!S.daily.playing) { this.playFrom(Math.max(0, S.daily.playParaIdx)); return; }
      if (S.daily.paused) { speechSynthesis.resume(); S.daily.paused = false; render(); }
      else { speechSynthesis.pause(); S.daily.paused = true; render(); }
    }
  };

  function openCustomArticleModal() {
    const d = document.createElement('div');
    d.className = 'modal';
    d.innerHTML = `<div class="mbox" style="width:min(560px,94vw)">
      <h3>📝 手动导入自定义英语文章</h3>
      <p class="sub">粘贴任意约 1000 词的英文文章，自动高亮雅思 8 分词，支持盲听朗读与逐句翻译精批。</p>
      <label>文章标题<input id="ca-title" placeholder="例如：How Climate Policy Shapes Urban Design"></label>
      <label>来源名称（可选）<input id="ca-src" placeholder="例如：The Economist / BBC / 自定义语料"></label>
      <label>原文链接（可选）<input id="ca-link" placeholder="https://..."></label>
      <label>英文正文（段落之间空一行）<textarea id="ca-body" class="ta" style="min-height:160px" placeholder="粘贴英文正文..."></textarea></label>
      <div class="mbtn"><button class="pri" data-ca="save">导入并开始学习</button><button data-ca="close">取消</button></div>
    </div>`;
    document.body.appendChild(d);
    d.onclick = e => {
      const act = e.target.dataset.ca;
      if (e.target === d || act === 'close') { d.remove(); return; }
      if (act === 'save') {
        const title = ($('#ca-title', d).value || '').trim() || '自定义精读文章';
        const src = ($('#ca-src', d).value || '').trim() || '自定义导入语料';
        const link = ($('#ca-link', d).value || '').trim();
        const body = ($('#ca-body', d).value || '').trim();
        const paras = body.split(/\n+/).map(s => s.trim()).filter(s => s.length > 10);
        if (!paras.length) { alert('请先粘贴英文正文'); return; }
        const wc = paras.join(' ').split(/\s+/).filter(Boolean).length;
        const art = { id: 'custom-' + Date.now(), level: S.daily.mode, title, source: src, link, paragraphs: paras, wordCount: wc, quizzes: [] };
        art.ieltsWords = scanArticleIelts(art);
        Player.stop();
        S.daily.articles = [art].concat(S.daily.articles);
        S.daily.batchOffset = 0;
        S.daily.idx = 0;
        S.daily.activeWord = null;
        S.daily.draft = '';
        S.daily.aiHtml = '';
        d.remove();
        render();
      }
    };
  }

  async function loadDailyArticles(levelOrTopic, forceRefresh) {
    Player.stop();
    const lv = ['L1', 'L2', 'L3', 'L4'].includes(levelOrTopic) ? levelOrTopic : (S.daily.mode || 'L3');
    S.daily.mode = lv;
    S.daily.hideText = (lv === 'L1' || lv === 'L2'); // L1 & L2 default to blind-listening mode!
    S.daily.loading = true;
    S.daily.err = '';
    S.daily.notice = '';
    render();
    try {
      const qs = 'level=' + encodeURIComponent(lv) + (forceRefresh ? '&refresh=1&t=' + Date.now() : '');
      const endpoints = ['/api/ielts/daily-article?' + qs];
      if (!/english-study-puce\.vercel\.app/i.test(location.hostname || '')) {
        endpoints.push('https://english-study-puce.vercel.app/api/ielts/daily-article?' + qs);
      }
      let data = null;
      for (const ep of endpoints) {
        try {
          const r = await fetch(ep);
          if (r.ok) {
            const j = await r.json();
            if (j && j.articles && j.articles.length) { data = j; break; }
          }
        } catch {}
      }
      if (!data) throw new Error('all endpoints failed');
      const enriched = data.articles.map(a => ({ ...a, ieltsWords: scanArticleIelts(a) }));
      S.daily.articles = enriched;
      if (forceRefresh) {
        S.daily.batchOffset = ((S.daily.batchOffset || 0) + 3) % Math.max(1, enriched.length);
        const now = new Date().toTimeString().slice(0, 8);
        S.daily.notice = `✅ 语料已于 ${now} 手动更新：已从外刊源实时拉取 ${enriched.length} 篇最新千字语料，并切换为全新一组 3 篇文章。`;
      } else {
        const dayNum = parseInt(getTodayStr().replace(/-/g, ''), 10);
        S.daily.batchOffset = (dayNum * 3) % Math.max(1, enriched.length);
      }
      S.daily.idx = 0;
    } catch (e) {
      const fb = GRADED.filter(g => g.level === lv);
      const baseList = fb.length ? fb : FALLBACK_ARTICLES;
      S.daily.articles = baseList.map(a => ({ ...a, wordCount: a.paragraphs.join(' ').split(/\s+/).length, ieltsWords: scanArticleIelts(a) }));
      S.daily.batchOffset = 0;
      S.daily.idx = 0;
      S.daily.err = '未能连接到实时外刊后端接口，已回退到内置离线语料。请检查网络后重试，或点击「📝 导入自定义文章」。';
    }
    S.daily.loading = false;
    S.daily.activeWord = null;
    S.daily.quizAns = {};
    syncDailySavedState();
    render();
  }

  function getTodayThreeArticles() {
    const arr = S.daily.articles || [];
    if (!arr.length) return [];
    if (arr.length <= 3) return arr;
    const off = S.daily.batchOffset || 0;
    return [0, 1, 2].map(i => arr[(off + i) % arr.length]);
  }

  function syncDailySavedState() {
    const trio = getTodayThreeArticles();
    const art = trio[S.daily.idx] || trio[0];
    if (!art) { S.daily.draft = ''; S.daily.aiHtml = ''; return; }
    const saved = S.dailyDone[articleKey(art)];
    S.daily.draft = saved ? (saved.trans || '') : '';
    S.daily.aiHtml = saved ? (saved.ai || '') : '';
  }

  /* ---------------- UI Helpers ---------------- */
  const app = $('#app');

  function header(active) {
    const masteredCnt = Object.keys(S.mastered).length;
    const mistakeCnt = Object.keys(S.wrongBook).length;
    const tabs = [
      ['#/test', '📊 词汇量评测'],
      ['#/roots', '🌳 词根词缀'],
      ['#/confusables', '⚖️ 近似词辨析'],
      ['#/spell', '✍️ 拼写训练'],
      ['#/daily', '📰 分级阅读与翻译'],
      ['#/mistakes', '📕 错题与生词本' + (mistakeCnt ? `<span class="nav-badge">${mistakeCnt}</span>` : '')],
      ['#/all', '📚 8515 全量词库']
    ];
    return '<header class="top"><div class="brand">' +
      '<select id="section-switcher" class="section-switcher" aria-label="切换学习板块" title="切换单词、课程、音标或雅思板块">' +
      '<option value="words">📚 单词板块</option>' +
      '<option value="course">📖 课程板块</option>' +
      '<option value="phonetics">🔤 音标板块</option>' +
      '<option value="ielts" selected>🎯 雅思8分词汇</option>' +
      '<option value="book">📘 原版电子书</option>' +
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
    if (sc === 'study') {
      return Object.values(S.studyWords);
    }
    if (sc === 'wrongs') {
      const ks = Object.keys(S.wrongs);
      return ks.map(k => BY_KEY[k] || S.studyWords[k]).filter(Boolean);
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
      <option value="study">⭐ 阅读生词学习本 (${Object.keys(S.studyWords).length})</option>
      <option value="wrongs">📕 我的错词本 (${wrongCnt})</option>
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
      if (ok) {
        S.spell.ok++;
        clearWrong(v.k);
        if (S.wrongBook['spell:' + v.k]) removeMistake('spell:' + v.k);
      } else {
        addWrong(v.k);
        recordMistake({
          id: 'spell:' + v.k,
          kind: '拼写错误',
          word: v.w,
          ipa: getIpa(v),
          trans: v.t,
          wrongAns: given,
          correctAns: v.w,
          why: '拼写与正确字母不一致，建议结合音标与词根重新拼写。'
        });
      }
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

  /* ---------------- View 0: Vocab Size Test ---------------- */
  function startVocabTest() {
    const pick = (arr, n) => shuffle(arr.filter(v => v.t && v.w.indexOf(' ') === -1)).slice(0, n);
    const b0 = pick(BASIC, 6).map(v => ({ v, band: 0 }));
    const b1 = pick(VOCAB.filter(v => v.tier === 1), 8).map(v => ({ v, band: 1 }));
    const b2 = pick(VOCAB.filter(v => v.tier === 2), 8).map(v => ({ v, band: 2 }));
    const b3 = pick(VOCAB.filter(v => v.tier === 3), 8).map(v => ({ v, band: 3 }));
    const allPool = BASIC.concat(VOCAB.filter(v => v.w.indexOf(' ') === -1));
    const qs = b0.concat(b1, b2, b3).map(q => {
      const distractors = [];
      const seen = new Set([q.v.t]);
      while (distractors.length < 3) {
        const cand = rand(allPool);
        if (cand && cand.t && !seen.has(cand.t)) { seen.add(cand.t); distractors.push(cand.t); }
      }
      return { ...q, opts: shuffle([q.v.t].concat(distractors)), chosen: null, ok: null };
    });
    S.testRun = { qs, idx: 0, finished: false };
    render();
    if (qs[0]) Audio2.word(qs[0].v.w);
  }

  function finishVocabTest() {
    const run = S.testRun;
    if (!run) return;
    run.finished = true;
    const bands = [0, 1, 2, 3].map(b => {
      const sub = run.qs.filter(q => q.band === b);
      const ok = sub.filter(q => q.ok).length;
      return { band: b, total: sub.length, ok, rate: sub.length ? ok / sub.length : 0 };
    });
    const est = Math.round(bands[0].rate * 2500 + bands[1].rate * 2500 + bands[2].rate * 2500 + bands[3].rate * 3500);
    const level = levelFromEst(est);
    const tierObj = TIERS.find(t => t.id === level) || TIERS[1];
    const total = run.qs.length, right = run.qs.filter(q => q.ok).length;
    S.vocabTest = { est, level, band: tierObj.band, bands, date: new Date().toISOString().slice(0, 10), total, right };
    store.set('ielts8_vocab_test_v1', S.vocabTest);
    render();
  }

  function viewTest() {
    let h = header('#/test') + '<main class="wrap test-wrap">';
    const run = S.testRun;
    if (run && !run.finished) {
      const q = run.qs[run.idx];
      const pct = Math.round(((run.idx + 1) / run.qs.length) * 100);
      const bandNames = ['基础高频 (0-2500)', '核心进阶 (2500-5000)', '雅思7分 (5000-7500)', '雅思8分+ (7500-11000)'];
      const ipa = getIpa(q.v);
      h += `<div class="box">
        <div style="display:flex;justify-content:space-between;align-items:center;font-size:13px;color:var(--mute)">
          <span>第 <b>${run.idx + 1}</b> / ${run.qs.length} 题 · ${bandNames[q.band]}</span>
          <span>不认识请直接点「不认识」，自动记入错题本</span>
        </div>
        <div class="tprog-bar"><div class="tprog-fill" style="width:${pct}%"></div></div>
        <div style="text-align:center">
          <div class="tword">${esc(q.v.w)}</div>
          <div style="display:flex;justify-content:center;gap:8px;align-items:center;margin-bottom:8px">
            ${ipa ? `<span class="wipa" data-speak="${esc(q.v.w)}">/${esc(ipa)}/</span>` : ''}
            <button data-speak="${esc(q.v.w)}">🔊 朗读</button>
          </div>
        </div>
        <div class="topts">${q.opts.map((opt, oi) => {
          let cls = 'topt';
          if (q.chosen !== null) {
            if (opt === q.v.t) cls += ' right';
            else if (q.chosen === oi) cls += ' wrong';
          }
          return `<button class="${cls}" data-test-opt="${oi}" ${q.chosen !== null ? 'disabled' : ''}>${esc(opt)}</button>`;
        }).join('')}</div>
        <button class="tdk" data-act="test-dk" ${q.chosen !== null ? 'disabled' : ''}>❓ 不认识这个词（跳过并自动记入错题本）</button>
        ${q.chosen !== null ? `<div class="res ${q.ok ? 'ok' : 'no'}">${q.ok ? '✔ 回答正确！' : `✘ 正确释义：<b>${esc(q.v.t)}</b>（已自动加入错题本）`}</div>
          <div style="text-align:center;margin-top:12px"><button class="pri" data-act="test-next">${run.idx + 1 < run.qs.length ? '下一题 →' : '查看词汇量评测报告 →'}</button></div>` : ''}
      </div></main>`;
      return h;
    }

    const res = S.vocabTest;
    h += `<div class="banner"><div><h1>📊 雅思词汇量分层评测系统</h1>
      <p>通过 4 梯度 30 词分层抽测（基础 → 核心 → 雅思7分 → 雅思8分+），科学估算你的真实词汇量，自动匹配对应档次的阅读内容，并将所有错词自动收录进错题本。</p></div>
      <button class="pri" data-act="test-start" style="padding:10px 18px;font-size:15px">${res ? '🔄 重新评测词汇量' : '🚀 开始 2 分钟词汇量评测'}</button></div>`;

    if (res) {
      const tierObj = TIERS.find(t => t.id === res.level) || TIERS[1];
      const bLabels = ['基础高频 (0-2500)', '核心进阶 (2500-5000)', '雅思7分 (5000-7500)', '雅思8分+ (7500-11000)'];
      h += `<div class="tresult-hero">
        <div style="font-size:14px;color:#99f6e4">估算有效词汇量（评测日期 ${esc(res.date)} · 答对 ${res.right}/${res.total} 题）</div>
        <div class="tresult-num">≈ ${res.est.toLocaleString()} 词</div>
        <div class="tresult-sub">${esc(tierObj.name)} · ${esc(tierObj.band)}</div>
      </div>`;

      h += `<section class="box"><h3>📈 各难度梯度掌握率</h3><div class="bars">` +
        res.bands.map((b, i) => `<div class="brow"><span>${bLabels[i]}</span><div class="btrack"><div class="bfill" style="width:${Math.round(b.rate * 100)}%"></div></div><b>${b.ok}/${b.total}</b></div>`).join('') +
        '</div></section>';

      h += `<section class="rec-card">
        <h3 style="margin:0 0 6px">🎯 为你推荐的专属阅读档次：${esc(tierObj.name)}（${esc(tierObj.range)}）</h3>
        <p style="margin:0 0 12px;color:#334155">${esc(tierObj.desc)}</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button class="pri" data-go-tier="${esc(tierObj.id)}">📖 进入 ${esc(tierObj.name)} 阅读与学习 →</button>
          <button data-act="go-mistakes">📕 查看错题本 (${Object.keys(S.wrongBook).length})</button>
          <button data-act="test-start">🔄 再测一次</button>
        </div>
      </section>`;
    } else {
      h += `<section class="box"><h3>为什么先测词汇量？</h3>
        <ul style="margin:6px 0;padding-left:20px;color:#334155">
          <li><b>精准定级</b>：4 个梯度分层抽测，避免“瞎猜虚高”，同时给出对应雅思阅读估分与 CEFR 等级。</li>
          <li><b>自动推文</b>：根据你的词汇量自动匹配 L1 基础 / L2 进阶 / L3 学术 / L4 8分冲刺 四档阅读材料。</li>
          <li><b>边读边学</b>：阅读时点击文章里任意生词即可一键加入「阅读生词学习本」，配合听写拼写反复巩固。</li>
          <li><b>自动收错</b>：评测、拼写、近似词、阅读测验里的所有错题都会自动汇总到「错题本」中。</li>
        </ul>
      </section>`;
    }
    return h + '</main>';
  }

  function renderTimelineHTML() {
    if (!S.readHistory.length) {
      return `<section class="box timeline-box"><h3>📅 过往阅读时间轴</h3>
        <p class="sub">你完成翻译、随文小测或点击「✓ 标记本篇已读」后，文章会自动按日期记录到时间轴中，随时回看原文与译文。</p></section>`;
    }
    const byDate = {};
    S.readHistory.forEach((item, idx) => {
      (byDate[item.date] = byDate[item.date] || []).push({ item, idx });
    });
    const dates = Object.keys(byDate).sort((a, b) => b.localeCompare(a));
    return `<section class="box timeline-box"><h3>📅 过往阅读时间轴（共记录 ${S.readHistory.length} 篇）</h3>` +
      dates.map(dt => `<div class="tl-day"><div class="tl-date">${esc(dt)} · ${byDate[dt].length} 篇</div><div class="tl-list">` +
        byDate[dt].map(({ item, idx }) => `<div class="tl-item"><span class="tl-dot"></span>
          <div class="tl-head">
            <span class="tl-title"><span class="tier tier-1" style="margin-right:6px">${esc(item.level)}</span>${esc(item.title)}</span>
            <span style="font-size:12px;color:var(--mute)">${esc(item.time || '')}</span>
          </div>
          <div class="tl-meta">
            <span>📌 来源：${esc(item.source)}</span>
            ${item.link ? `<a href="${esc(item.link)}" target="_blank" rel="noopener">🔗 原文链接 ↗</a>` : ''}
            ${item.score !== null && item.score !== undefined ? `<span class="tier tier-2">AI 翻译 ${item.score} 分</span>` : ''}
            <button style="margin-left:auto;padding:2px 10px;font-size:12px" data-tl-open="${idx}">📖 回看本文与译文</button>
          </div>
        </div>`).join('') + '</div></div>').join('') + '</section>';
  }

  /* ---------------- View 4: Graded Listening (L1-L2) & Reading (L3-L4), ~1000 words, 3/day ---------------- */
  function viewDaily() {
    const D = S.daily;
    const trio = getTodayThreeArticles();
    const art = trio[D.idx] || trio[0];
    const todayDoneCnt = trio.filter(a => isReadToday(a)).length;
    const recTier = S.vocabTest ? S.vocabTest.level : null;
    const isListenTier = D.mode === 'L1' || D.mode === 'L2';
    let h = header('#/daily') + '<main class="wrap">';
    h += `<div class="banner"><div><h1>📰 每日 3 篇分级精听与精读（每篇约 1,000 词）</h1>
      <p><b>L1 / L2 主打盲听训练</b>（默认隐藏原文 + 连续朗读播放器），<b>L3 / L4 主打学术精读</b>（默认显示原文）；随时可点击<b>手动更新语料</b>或导入自定义文章。</p></div>
      <div class="stats-pills">${recTier ? `<span class="pill">推荐档次 <b>${recTier}</b></span>` : '<a href="#/test"><button class="pri">📊 先测词汇量定级</button></a>'}<span class="pill">今日进度 <b>${todayDoneCnt}/3</b> 篇</span><span class="pill">生词本 <b>${Object.keys(S.studyWords).length}</b></span></div></div>`;

    h += '<div class="bar">' +
      TIERS.map(t => {
        const icon = (t.id === 'L1' || t.id === 'L2') ? '🎧' : '📖';
        const tag = (t.id === 'L1' || t.id === 'L2') ? '听力' : '阅读';
        return `<button class="chip ${D.mode === t.id ? 'on' : ''}" data-read-mode="${t.id}">${icon} ${t.id} ${tag}${recTier === t.id ? ' ★推荐' : ''}</button>`;
      }).join('') +
      `<button class="pri" data-act="daily-reload" ${D.loading ? 'disabled' : ''}>🔄 手动更新本档语料</button>` +
      `<button data-act="daily-batch">🔀 换一批 (3篇)</button>` +
      `<button data-act="custom-art">📝 导入自定义文章</button>` +
      '</div>';

    if (D.err) h += `<div class="res mid" style="margin-bottom:14px">${esc(D.err)}</div>`;
    if (D.notice) h += `<div class="res ok" style="margin-bottom:14px">${esc(D.notice)}</div>`;

    if (D.loading || !art) {
      h += '<div class="box" style="text-align:center;padding:40px">🌐 正在从 The Conversation UK 抓取 ~1,000 词最新原版文章并匹配雅思词汇…</div>' + renderTimelineHTML() + '</main>';
      return h;
    }

    // Daily 3-article slot bar
    h += '<div class="daily-slots">' + trio.map((a, si) => {
      const done = isReadToday(a);
      const wc = a.wordCount || a.paragraphs.join(' ').split(/\s+/).filter(Boolean).length;
      return `<button class="slot-btn ${si === D.idx ? 'on' : ''} ${done ? 'done' : ''}" data-slot="${si}">
        <div class="slot-top"><span>今日第 ${si + 1} 篇 · 约 ${wc} 词</span><span>${done ? '✓ 已完成' : '待学习'}</span></div>
        <div class="slot-title">${esc(a.title)}</div>
        <div class="slot-src">📌 ${esc(a.source)}</div>
      </button>`;
    }).join('') + '</div>';

    const ieltsList = art.ieltsWords || [];
    const readDone = isReadToday(art);
    const wc = art.wordCount || art.paragraphs.join(' ').split(/\s+/).filter(Boolean).length;
    const estMin = Math.max(2, Math.round(wc / 150));

    h += '<div class="daily-grid">';
    // Left: Audio Player + Hide/Show Text + Article + Source bar
    h += `<section class="box">
      <div class="art-source-bar">
        <span class="mode-tag ${isListenTier ? 'listen' : ''}">${isListenTier ? '🎧 听力训练档' : '📖 阅读训练档'}</span>
        <span>📌 <b>来源：</b>${esc(art.source)}</span>
        <span>📝 <b>${wc}</b> 词（约 ${estMin} 分钟）</span>
        <span>🎯 <b>${ieltsList.length}</b> 个雅思词</span>
        ${art.link ? `<a class="art-source-link" href="${esc(art.link)}" target="_blank" rel="noopener">🔗 原文来源链接 ↗</a>` : ''}
      </div>
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin-bottom:10px">
        <h2 style="font-size:20px;line-height:1.35;margin:0">${esc(art.title)}</h2>
        <button class="${readDone ? 'ok' : ''}" style="flex-shrink:0;font-size:12.5px" data-act="mark-read">${readDone ? '✓ 今日已读' : '✓ 标记已读'}</button>
      </div>
      <div class="player-bar">
        <button class="play-main" data-act="play-toggle">${D.playing ? (D.paused ? '▶ 继续播放' : '⏸ 暂停') : '▶ 播放全文'}</button>
        <button data-act="play-prev" title="上一段">⏮</button>
        <button data-act="play-replay" title="重读当前段">🔁</button>
        <button data-act="play-next" title="下一段">⏭</button>
        <button data-act="play-stop" title="停止">⏹</button>
        <select id="play-rate" title="调节语速">
          <option value="0.75">0.75x 慢速</option>
          <option value="0.9">0.9x 适中</option>
          <option value="1.0">1.0x 原速</option>
          <option value="1.15">1.15x 倍速</option>
        </select>
        <button data-act="toggle-hide-text">${D.hideText ? '👁 显示原文' : '🙈 隐藏原文（盲听）'}</button>
        <span class="player-status">${D.playing ? (D.paused ? '已暂停' : `正在朗读第 ${D.playParaIdx + 1} / ${art.paragraphs.length} 段`) : `共 ${art.paragraphs.length} 段`}</span>
      </div>`;

    if (D.hideText) {
      h += `<div class="blind-box">
        <h3>🎧 盲听训练模式（原文已隐藏）</h3>
        <p>适合 L1 / L2 阶段专攻雅思听力：先点击上方「▶ 播放全文」盲听，可在右侧输入听译或笔记，听完再点下方按钮核对原文与生词。</p>
        <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap">
          <button class="pri" data-act="play-toggle">${D.playing && !D.paused ? '⏸ 暂停播放' : '▶ 开始盲听播放'}</button>
          <button data-act="toggle-hide-text">👁 显示原文核对</button>
        </div>
      </div>`;
    } else {
      if (D.activeWord) {
        const aw = D.activeWord;
        const inStudy = !!S.studyWords[aw.k];
        h += `<div class="popword"><div><b style="font-size:17px">${esc(aw.w)}</b> ${getIpa(aw) ? `<span class="wipa" data-speak="${esc(aw.w)}">/${esc(getIpa(aw))}/</span>` : ''}
          <div style="font-size:13.5px;margin-top:3px">${esc(aw.t)}</div></div>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <button data-speak="${esc(aw.w)}">🔊 朗读</button>
            <button class="${inStudy ? 'ok' : 'pri'}" data-add-study="${esc(aw.k)}">${inStudy ? '✓ 已在生词本' : '+ 加入生词学习本'}</button>
            <button data-spell-one="${esc(aw.k)}">✍️ 拼写</button>
          </div></div>`;
      } else {
        h += '<div class="sub" style="margin-bottom:10px">💡 提示：点击文章中<b>黄色雅思词</b>或<b>任意英文单词</b>查词并加入生词本；点击每段末尾 🔊 可从该段起连续播放。</div>';
      }
      h += art.paragraphs.map((p, pi) => `<p class="art-p ${D.playParaIdx === pi ? 'speaking-p' : ''}">${highlightArticlePara(p)} <button style="padding:1px 7px;font-size:12px" data-play-from="${pi}" title="从本段开始播放">🔊</button></p>`).join('');
    }

    if (art.quizzes && art.quizzes.length) {
      h += '<div class="rquiz"><h3 style="margin:0 0 10px">🧪 随文阅读理解与词汇小测（错题自动记入错题本）</h3>' +
        art.quizzes.map((qz, qi) => {
          const chosen = D.quizAns[articleKey(art) + ':' + qi];
          return `<div class="rq-item"><div><b>Q${qi + 1}.</b> ${esc(qz.q)}</div><div class="rq-opts">` +
            qz.opts.map((op, oi) => {
              let cls = '';
              if (chosen !== undefined) {
                if (oi === qz.ans) cls = 'right';
                else if (oi === chosen) cls = 'wrong';
              }
              return `<button class="${cls}" data-rquiz="${qi}" data-ropt="${oi}" ${chosen !== undefined ? 'disabled' : ''}>${String.fromCharCode(65 + oi)}. ${esc(op)}</button>`;
            }).join('') +
            `</div>${chosen !== undefined ? `<div class="res ${chosen === qz.ans ? 'ok' : 'no'}" style="margin-top:8px">${chosen === qz.ans ? '✔ 回答正确！' : '✘ 回答错误（已自动记入错题本）。'} ${esc(qz.why)}</div>` : ''}</div>`;
        }).join('') + '</div>';
    }

    if (ieltsList.length && !D.hideText) {
      h += `<div style="margin-top:14px;padding-top:12px;border-top:1px solid var(--line)"><b style="font-size:13.5px">🎯 本文出现的雅思词汇（点击查词并可加入生词学习本）：</b>
        <div class="ielts-chips">${ieltsList.slice(0, 36).map(v => `<button data-iw="${esc(v.k)}">${esc(v.w)}${S.studyWords[v.k] ? ' ★' : ''}</button>`).join('')}</div></div>`;
    }
    h += '</section>';

    // Right: Translation studio + Scrollable structured AI grading filling full card height
    h += `<section class="box daily-trans-box">
      <h3>✍️ ${isListenTier ? '你的听译 / 中文翻译' : '你的中文翻译'}</h3>
      <p class="sub">输入你的中文翻译（长文可只翻译核心段落，AI 会按你翻译的内容批改并给出逐句精讲；下方撑满板块支持滚动）。</p>
      <textarea id="daily-ta" class="ta" placeholder="在这里输入你的中文翻译或听译笔记...">${esc(D.draft)}</textarea>
      <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap">
        <button class="pri" data-act="daily-grade" ${D.aiLoading ? 'disabled' : ''}>${D.aiLoading ? '🤖 AI 批改中…' : '🤖 AI 批改与逐句解析'}</button>
        <button data-act="daily-ref" ${D.aiLoading ? 'disabled' : ''}>📖 直接看逐句参考译文与精讲</button>
      </div>
      ${D.aiHtml ? `<div class="ai-report-host"><div class="ai-report-scroll">${D.aiHtml}</div></div>` : ''}
    </section></div>`;
    h += renderTimelineHTML() + '</main>';
    return h;
  }

  /* ---------------- View 6: Unified Mistake Book & Reading Study Words ---------------- */
  function viewMistakes() {
    const allM = Object.values(S.wrongBook).sort((a, b) => (b.ts || 0) - (a.ts || 0));
    const studyList = Object.values(S.studyWords).sort((a, b) => (b.ts || 0) - (a.ts || 0));
    const kinds = ['all', '词汇量评测', '拼写错误', '近似词辨析', '阅读测验'];
    const filtered = allM.filter(m => S.mistakeFilter === 'all' || m.kind === S.mistakeFilter);

    let h = header('#/mistakes') + '<main class="wrap">';
    h += `<div class="banner"><div><h1>📕 错题本 & ⭐ 阅读生词学习本</h1>
      <p>词汇量评测、拼写训练、近似词辨析、阅读测验中的所有错误都会自动汇总到这里；阅读时点击加入的新生词也在「生词学习本」集中复习。</p></div>
      <div class="stats-pills"><span class="pill">待攻克错题 <b>${allM.length}</b></span><span class="pill">生词学习本 <b>${studyList.length}</b></span></div></div>`;

    h += `<div class="bar">
      <button class="chip ${S.mistakeTab === 'mistakes' ? 'on' : ''}" data-mtab="mistakes">📕 错题本 (${allM.length})</button>
      <button class="chip ${S.mistakeTab === 'study' ? 'on' : ''}" data-mtab="study">⭐ 阅读生词学习本 (${studyList.length})</button>
      ${S.mistakeTab === 'mistakes' && allM.some(m => m.word) ? '<button class="pri" style="margin-left:auto" data-act="spell-wrongs">✍️ 专项拼写全部错词</button>' : ''}
      ${S.mistakeTab === 'study' && studyList.length ? '<button class="pri" style="margin-left:auto" data-act="spell-study">✍️ 专项拼写生词本</button>' : ''}
    </div>`;

    if (S.mistakeTab === 'mistakes') {
      h += '<div class="bar">' + kinds.map(k => `<button class="chip ${S.mistakeFilter === k ? 'on' : ''}" data-mfilter="${esc(k)}">${k === 'all' ? '全部来源' : k}</button>`).join('') + '</div>';
      if (!filtered.length) {
        h += '<div class="box" style="text-align:center;padding:36px;color:var(--mute)">🎉 当前分类暂无错题！去做一下 <a href="#/test">词汇量评测</a>、<a href="#/daily">分级阅读测验</a> 或 <a href="#/spell">拼写训练</a>，错题会自动记到这里。</div>';
      } else {
        h += filtered.map(m => `<div class="mcard">
          <div class="mcard-head">
            <div><span class="msrc">${esc(m.kind)}</span> ${m.word ? `<b style="font-size:18px;margin-left:6px;cursor:pointer" data-speak="${esc(m.word)}">${esc(m.word)}</b>` : ''} ${m.ipa ? `<span class="wipa" data-speak="${esc(m.word)}">/${esc(m.ipa)}/</span>` : ''}</div>
            <span class="mcnt">出错 ${m.count} 次</span>
          </div>
          ${m.prompt ? `<div style="font-size:14px;margin-bottom:4px"><b>题目：</b>${esc(m.prompt)}</div>` : ''}
          ${m.trans ? `<div style="font-size:14px;margin-bottom:4px"><b>释义：</b>${esc(m.trans)}</div>` : ''}
          <div style="font-size:13.5px"><span style="color:var(--no)">✘ 你的作答：${esc(m.wrongAns || '不认识')}</span> &nbsp;|&nbsp; <span style="color:var(--ok)">✔ 正确答案：<b>${esc(m.correctAns)}</b></span></div>
          ${m.why ? `<div class="sub" style="margin-top:4px">💡 ${esc(m.why)}</div>` : ''}
          <div class="wacts" style="margin-top:8px">
            ${m.word ? `<button data-speak="${esc(m.word)}">🔊 朗读</button><button data-spell-one="${esc(m.word.toLowerCase())}">✍️ 拼写重练</button>` : ''}
            <button class="ok" data-del-mistake="${esc(m.id)}">✓ 已攻克（移出错题本）</button>
          </div>
        </div>`).join('');
      }
    } else {
      if (!studyList.length) {
        h += '<div class="box" style="text-align:center;padding:36px;color:var(--mute)">还没有收藏阅读生词。去 <a href="#/daily">分级阅读与翻译</a> 点击文中任意英文单词，点「+ 加入生词学习本」就会出现在这里。</div>';
      } else {
        h += '<div class="wgrid">' + studyList.map(v => `<div class="mcard study-card" style="margin:0">
          <div class="mcard-head">
            <div><b style="font-size:18px;cursor:pointer" data-speak="${esc(v.w)}">${esc(v.w)}</b> ${getIpa(v) ? `<span class="wipa" data-speak="${esc(v.w)}">/${esc(getIpa(v))}/</span>` : ''}</div>
            <span class="msrc msrc-study">来自阅读</span>
          </div>
          <div class="wtrans">${esc(v.t)}</div>
          <div class="sub">出处：${esc(v.from)}</div>
          <div class="wacts" style="margin-top:6px">
            <button data-speak="${esc(v.w)}">🔊 朗读</button>
            <button data-spell-one="${esc(v.k)}">✍️ 拼写</button>
            <button data-del-study="${esc(v.k)}">移除</button>
          </div>
        </div>`).join('') + '</div>';
      }
    }
    return h + '</main>';
  }

  function parseAiJson(raw) {
    if (!raw) return null;
    const cleaned = String(raw).trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
    try { return JSON.parse(cleaned); } catch {}
    const m = cleaned.match(/\{[\s\S]*\}/);
    if (m) { try { return JSON.parse(m[0]); } catch {} }
    return null;
  }

  function renderStructuredAIReport(obj, refOnly) {
    if (!obj || typeof obj !== 'object') return '';
    let h = '<div class="ai-report">';
    if (!refOnly && typeof obj.score === 'number') {
      const sc = Math.max(0, Math.min(100, Math.round(obj.score)));
      const ringCls = sc >= 85 ? '' : sc >= 70 ? 'mid' : 'low';
      h += `<div class="ai-score-banner">
        <div class="ai-ring ${ringCls}" style="--v:${sc}"><span>${sc}</span></div>
        <div>
          <span class="ai-band">${esc(obj.band || (sc >= 85 ? '约 IELTS 7.5–8.0 水平' : sc >= 70 ? '约 IELTS 6.5–7.0 水平' : '约 IELTS 5.5–6.0 水平'))}</span>
          <p class="ai-summary">${esc(obj.summary || '')}</p>
        </div>
      </div>`;
    } else if (obj.summary) {
      h += `<div class="ai-sec"><div class="ai-sec-title">💡 文本结构与翻译要点</div><p style="margin:0;font-size:14px;color:#334155">${esc(obj.summary)}</p></div>`;
    }

    if (!refOnly && Array.isArray(obj.fixes) && obj.fixes.length) {
      h += `<div class="ai-sec"><div class="ai-sec-title">🔍 逐条纠错与地道改译（${obj.fixes.length} 处）</div>` +
        obj.fixes.map(f => `<div class="ai-fix-item">
          ${f.source ? `<div class="ai-fix-src"><b>原文：</b>${esc(f.source)}</div>` : ''}
          <div class="ai-fix-cmp">
            ${f.yours ? `<div class="ai-fix-bad">✘ 你的译法：${esc(f.yours)}</div>` : ''}
            ${f.better ? `<div class="ai-fix-good">✔ 建议改译：${esc(f.better)}</div>` : ''}
          </div>
          ${f.reason ? `<div class="ai-fix-why">💡 ${esc(f.reason)}</div>` : ''}
        </div>`).join('') + '</div>';
    }

    const sents = Array.isArray(obj.sentences) ? obj.sentences : [];
    const refs = Array.isArray(obj.reference) ? obj.reference : (obj.reference ? [String(obj.reference)] : []);
    if (sents.length) {
      h += `<div class="ai-sec"><div class="ai-sec-title">📖 逐句中文参考译文与句意解析（共 ${sents.length} 句）</div>` +
        sents.map((s, i) => `<div class="ai-sent-card">
          <div class="ai-ref-num">第 ${i + 1} 句</div>
          ${s.en ? `<div class="ai-sent-en">${highlightArticlePara(s.en)}</div>` : ''}
          <div class="ai-sent-zh">${esc(s.zh || '')}</div>
          ${s.note ? `<div class="ai-sent-note">💡 解析：${esc(s.note)}</div>` : ''}
        </div>`).join('') + '</div>';
    } else if (refs.length) {
      h += `<div class="ai-sec"><div class="ai-sec-title">📖 8 分信达雅参考译文（逐句/逐段）</div>` +
        refs.map((p, i) => `<div class="ai-sent-card"><div class="ai-ref-num">第 ${i + 1} 句/段</div><div class="ai-sent-zh">${esc(p)}</div></div>`).join('') + '</div>';
    }

    if (Array.isArray(obj.vocab) && obj.vocab.length) {
      h += `<div class="ai-sec"><div class="ai-sec-title">🎯 文中高频雅思 8 分词汇精讲（可一键加入生词本）</div><div class="ai-vocab-grid">` +
        obj.vocab.map(v => {
          const wStr = String(v.word || '').trim();
          const k = wStr.toLowerCase();
          const saved = !!S.studyWords[k];
          return `<div class="ai-vcard">
            <div class="ai-vcard-top">
              <span class="ai-vcard-w" data-speak="${esc(wStr)}" title="点击朗读">🔊 ${esc(wStr)}</span>
              <span class="ai-vcard-zh">${esc(v.meaning || '')}</span>
            </div>
            ${v.collocation ? `<div class="ai-vcard-col">${esc(v.collocation)}</div>` : ''}
            ${v.note ? `<div class="ai-vcard-note">${esc(v.note)}</div>` : ''}
            <div class="ai-vcard-acts">
              <button class="${saved ? 'ok' : ''}" data-add-ai-word="${esc(wStr)}" data-add-ai-zh="${esc(v.meaning || '')}">${saved ? '✓ 已在生词本' : '+ 标记到生词本'}</button>
              <button data-spell-one="${esc(k)}">✍️ 拼写</button>
            </div>
          </div>`;
        }).join('') + '</div></div>';
    }
    return h + '</div>';
  }

  async function runDailyAI(refOnly) {
    const D = S.daily;
    const trio = getTodayThreeArticles();
    const art = trio[D.idx] || trio[0];
    if (!art) return;
    const ta = $('#daily-ta');
    if (ta) D.draft = ta.value;
    if (!refOnly && (!D.draft || D.draft.trim().length < 10)) {
      D.aiHtml = '<div class="res no">请先输入至少 10 个字的中文翻译，或点击「直接看逐句参考译文与精讲」。</div>';
      render(); return;
    }
    D.aiLoading = true;
    render();
    try {
      const ieltsTop = (art.ieltsWords || []).slice(0, 10).map(v => v.w).join(', ');
      const enText = art.paragraphs.slice(0, 6).map((p, i) => `[P${i + 1}] ${p}`).join('\n\n');
      const sys = refOnly
        ? '你是资深雅思8分阅读与翻译名师。请严格返回合法 JSON（不要输出多余文字），结构如下：{"summary":"一句话总结文章主旨与翻译难点","sentences":[{"en":"英文核心句1","zh":"信达雅中文译文","note":"该句核心结构或词汇翻译解析"}],"vocab":[{"word":"英文词","meaning":"文中精准中文义","collocation":"雅思写作高分搭配","note":"一句语境解析"}]}。sentences 精选文中 6-8 个最具价值的句子逐句解析，vocab 选 6 个最有价值的雅思8分词。'
        : '你是资深雅思8分阅读与翻译名师。请对学生的英译中作答进行专业批改，严格返回合法 JSON（不要输出多余文字），结构如下：{"score":85,"band":"约 IELTS 7.5 水平","summary":"2句话总评亮点与主要提升方向","fixes":[{"source":"英文原句片段","yours":"学生原译法","better":"更地道改译","reason":"简明原因"}],"sentences":[{"en":"英文核心句1","zh":"8分参考中文译文","note":"该句翻译要点"}],"vocab":[{"word":"英文词","meaning":"文中精准中文义","collocation":"雅思写作搭配","note":"语境解析"}]}。fixes 给 3-5 条关键纠错，sentences 给 6-8 个核心句逐句解析，vocab 给 6 个核心词。';
      const user = refOnly
        ? `文章标题：${art.title}\n\n英文原文：\n${enText}\n\n文中雅思词汇：${ieltsTop}`
        : `文章标题：${art.title}\n\n英文原文：\n${enText}\n\n文中雅思词汇：${ieltsTop}\n\n学生中文翻译：\n${D.draft}`;
      const reply = await callLLM([{ role: 'system', content: sys }, { role: 'user', content: user }]);
      const parsed = parseAiJson(reply);
      D.aiHtml = parsed ? renderStructuredAIReport(parsed, refOnly) : `<div class="ai-out">${md(reply)}</div>`;
      const saveKey = articleKey(art);
      S.dailyDone[saveKey] = { title: art.title, trans: D.draft, ai: D.aiHtml };
      store.set('ielts8_daily_done', S.dailyDone);
      logReadHistory(art, { score: parsed && typeof parsed.score === 'number' ? parsed.score : null, trans: D.draft, aiHtml: D.aiHtml });
    } catch (err) {
      D.aiHtml = '<div class="res no">AI 请求失败：' + esc(err.message) + '（请稍后重试）</div>';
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
    if (hash.startsWith('#/test')) app.innerHTML = viewTest();
    else if (hash.startsWith('#/mistakes')) app.innerHTML = viewMistakes();
    else if (hash.startsWith('#/root/')) app.innerHTML = viewRootDetail(hash.slice(7));
    else if (hash.startsWith('#/confusables')) app.innerHTML = viewConfusables();
    else if (hash.startsWith('#/spell')) {
      app.innerHTML = viewSpell();
      const sc = $('#spell-scope'); if (sc) sc.value = S.spell.scope;
      const inp = $('#spell-input');
      if (inp) { inp.focus(); inp.onkeydown = e => { if (e.key === 'Enter') { if (S.spell.done) { nextSpell(); render(); } else checkSpell(); } }; }
      if (!S.spell.done && S.spell.item) setTimeout(() => Audio2.word(S.spell.item.w), 200);
    } else if (hash.startsWith('#/daily')) {
      if (!S.daily.articles.length && !S.daily.loading) {
        const initLv = (S.vocabTest && S.vocabTest.level) ? S.vocabTest.level : (S.daily.mode || 'L3');
        loadDailyArticles(initLv, false); return;
      }
      app.innerHTML = viewDaily();
      const pr = $('#play-rate'); if (pr) pr.value = String(S.daily.rate || 0.9);
    } else if (hash.startsWith('#/all')) {
      app.innerHTML = viewAll();
      const at = $('#all-tier'); if (at) at.value = S.allTier;
    } else {
      app.innerHTML = viewRoots();
    }
  }

  document.addEventListener('click', e => {
    const t = e.target.closest('[data-speak],[data-speak-slow],[data-play-from],[data-open-root],[data-rcat],[data-ctype],[data-cq],[data-master],[data-spell-one],[data-spell-root],[data-iw],[data-rw],[data-add-study],[data-add-ai-word],[data-slot],[data-tl-open],[data-read-mode],[data-go-tier],[data-rquiz],[data-test-opt],[data-mtab],[data-mfilter],[data-del-mistake],[data-del-study],[data-az],[data-page],[data-act]');
    if (!t) return;
    if (t.dataset.playFrom !== undefined) { Player.playFrom(+t.dataset.playFrom); return; }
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
      if (!ok) {
        recordMistake({
          id: 'conf:' + c.id,
          kind: '近似词辨析',
          word: c.quiz.ans,
          prompt: c.quiz.q,
          wrongAns: t.dataset.ans,
          correctAns: c.quiz.ans,
          why: c.quiz.why
        });
      }
      $('#cq-' + c.id).innerHTML = `<div class="res ${ok ? 'ok' : 'no'}">${ok ? '✔ 选对了！' : '✘ 正确答案：<b>' + esc(c.quiz.ans) + '</b>（已自动记入错题本）。'} ${esc(c.quiz.why)}</div>`;
      return;
    }
    if (t.dataset.master) { toggleMaster(t.dataset.master); render(); return; }
    if (t.dataset.spellOne) {
      const k = t.dataset.spellOne;
      if (BY_KEY[k] || S.studyWords[k]) S.spell.item = BY_KEY[k] || S.studyWords[k];
      S.spell.done = false; S.spell.showHint = false; S.spell.lastInput = '';
      location.hash = '#/spell'; render(); return;
    }
    if (t.dataset.spellRoot) { S.spell.scope = 'root:' + t.dataset.spellRoot; nextSpell(); location.hash = '#/spell'; render(); return; }
    if (t.dataset.iw) { const v = BY_KEY[t.dataset.iw]; if (v) { S.daily.activeWord = v; Audio2.word(v.w); render(); } return; }
    if (t.dataset.rw) { inspectAnyWord(t.dataset.rw); return; }
    if (t.dataset.addStudy) {
      const aw = S.daily.activeWord;
      const trio = getTodayThreeArticles();
      const art = trio[S.daily.idx] || trio[0];
      if (aw && aw.k === t.dataset.addStudy) { toggleStudyWord(aw, art ? art.title : '分级阅读'); render(); }
      return;
    }
    if (t.dataset.addAiWord) {
      const wStr = t.dataset.addAiWord;
      const k = wStr.toLowerCase();
      const known = BY_KEY[k] || findVocabWord(k);
      const trio = getTodayThreeArticles();
      const art = trio[S.daily.idx] || trio[0];
      const vObj = known ? { ...known, t: t.dataset.addAiZh || known.t } : { w: wStr, k, uk: '', us: '', t: t.dataset.addAiZh || '来自翻译解析' };
      toggleStudyWord(vObj, art ? art.title : '翻译解析');
      // Update button visually in-place without losing scroll position inside .ai-report-scroll
      const saved = !!S.studyWords[k];
      t.classList.toggle('ok', saved);
      t.textContent = saved ? '✓ 已在生词本' : '+ 标记到生词本';
      return;
    }
    if (t.dataset.slot !== undefined) {
      Player.stop();
      S.daily.idx = +t.dataset.slot;
      S.daily.activeWord = null;
      S.daily.quizAns = {};
      syncDailySavedState();
      render();
      return;
    }
    if (t.dataset.tlOpen !== undefined) {
      const rec = S.readHistory[+t.dataset.tlOpen];
      if (rec && rec.paragraphs && rec.paragraphs.length) {
        const art = { id: rec.key, level: rec.level, title: rec.title, source: rec.source, link: rec.link, paragraphs: rec.paragraphs, quizzes: rec.quizzes || [], ieltsWords: scanArticleIelts(rec) };
        S.daily.articles = [art].concat(S.daily.articles.filter(a => articleKey(a) !== rec.key));
        S.daily.batchOffset = 0;
        S.daily.idx = 0;
        S.daily.activeWord = null;
        S.daily.draft = rec.trans || '';
        S.daily.aiHtml = rec.aiHtml || '';
        render();
        window.scrollTo(0, 0);
      }
      return;
    }
    if (t.dataset.readMode) {
      const m = t.dataset.readMode;
      if (m === 'live') { S.daily.mode = 'live'; loadDailyArticles(S.daily.topic); }
      else loadGradedTier(m);
      return;
    }
    if (t.dataset.goTier) { loadGradedTier(t.dataset.goTier); location.hash = '#/daily'; return; }
    if (t.dataset.rquiz !== undefined) {
      const qi = +t.dataset.rquiz, oi = +t.dataset.ropt;
      const trio = getTodayThreeArticles();
      const art = trio[S.daily.idx] || trio[0];
      if (!art || !art.quizzes || !art.quizzes[qi]) return;
      const qz = art.quizzes[qi];
      S.daily.quizAns[articleKey(art) + ':' + qi] = oi;
      logReadHistory(art);
      if (oi !== qz.ans) {
        recordMistake({
          id: 'read:' + articleKey(art) + ':' + qi,
          kind: '阅读测验',
          prompt: `《${art.title}》 ${qz.q}`,
          wrongAns: qz.opts[oi],
          correctAns: qz.opts[qz.ans],
          why: qz.why
        });
      }
      render();
      return;
    }
    if (t.dataset.testOpt !== undefined) {
      const run = S.testRun;
      if (!run || run.finished) return;
      const q = run.qs[run.idx];
      if (q.chosen !== null) return;
      const oi = +t.dataset.testOpt;
      q.chosen = oi;
      q.ok = q.opts[oi] === q.v.t;
      if (!q.ok) {
        recordMistake({
          id: 'test:' + q.v.k,
          kind: '词汇量评测',
          word: q.v.w,
          ipa: getIpa(q.v),
          trans: q.v.t,
          wrongAns: q.opts[oi],
          correctAns: q.v.t,
          why: '词汇量评测中选错该词释义，建议加入拼写与词根巩固。'
        });
      }
      render();
      return;
    }
    if (t.dataset.mtab) { S.mistakeTab = t.dataset.mtab; render(); return; }
    if (t.dataset.mfilter) { S.mistakeFilter = t.dataset.mfilter; render(); return; }
    if (t.dataset.delMistake) { removeMistake(t.dataset.delMistake); render(); return; }
    if (t.dataset.delStudy) { delete S.studyWords[t.dataset.delStudy]; store.set('ielts8_study_words_v1', S.studyWords); render(); return; }
    if ('az' in t.dataset) { S.allLetter = t.dataset.az; S.allPage = 1; render(); return; }
    if (t.dataset.page) { S.allPage = Math.max(1, +t.dataset.page); render(); window.scrollTo(0, 0); return; }

    switch (t.dataset.act) {
      case 'accent': S.accent = S.accent === 'uk' ? 'us' : 'uk'; store.set('ielts8_accent', S.accent); render(); break;
      case 'settings': openSettings(); break;
      case 'test-start': startVocabTest(); break;
      case 'test-dk': {
        const run = S.testRun;
        if (!run || run.finished) break;
        const q = run.qs[run.idx];
        if (q.chosen !== null) break;
        q.chosen = -1; q.ok = false;
        recordMistake({
          id: 'test:' + q.v.k,
          kind: '词汇量评测',
          word: q.v.w,
          ipa: getIpa(q.v),
          trans: q.v.t,
          wrongAns: '不认识',
          correctAns: q.v.t,
          why: '词汇量评测中标记为不认识，已自动收录进错题本。'
        });
        render();
        break;
      }
      case 'test-next': {
        const run = S.testRun;
        if (!run) break;
        if (run.idx + 1 < run.qs.length) { run.idx++; render(); Audio2.word(run.qs[run.idx].v.w); }
        else finishVocabTest();
        break;
      }
      case 'go-mistakes': location.hash = '#/mistakes'; break;
      case 'spell-wrongs': S.spell.scope = 'wrongs'; nextSpell(); location.hash = '#/spell'; render(); break;
      case 'spell-study': S.spell.scope = 'study'; nextSpell(); location.hash = '#/spell'; render(); break;
      case 'toggle-ipa': S.spell.hideIpa = !S.spell.hideIpa; render(); break;
      case 'spell-hint': S.spell.showHint = true; render(); break;
      case 'spell-check': checkSpell(); break;
      case 'spell-next': nextSpell(); render(); break;
      case 'mark-read': {
        const trio = getTodayThreeArticles();
        const art = trio[S.daily.idx] || trio[0];
        if (art) { logReadHistory(art); render(); }
        break;
      }
      case 'daily-batch':
        Player.stop();
        if (S.daily.articles.length > 3) {
          S.daily.batchOffset = (S.daily.batchOffset + 3) % S.daily.articles.length;
          S.daily.idx = 0; S.daily.activeWord = null; S.daily.quizAns = {};
          syncDailySavedState();
          render();
        }
        break;
      case 'daily-reload': loadDailyArticles(S.daily.mode, true); break;
      case 'custom-art': openCustomArticleModal(); break;
      case 'toggle-hide-text': S.daily.hideText = !S.daily.hideText; render(); break;
      case 'play-toggle': Player.togglePause(); break;
      case 'play-prev': Player.playFrom(Math.max(0, (S.daily.playParaIdx > 0 ? S.daily.playParaIdx - 1 : 0))); break;
      case 'play-replay': Player.playFrom(Math.max(0, S.daily.playParaIdx)); break;
      case 'play-next': Player.playFrom(Math.max(0, S.daily.playParaIdx + 1)); break;
      case 'play-stop': Player.stop(); render(); break;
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
      if (v === 'book') { location.href = '../book/index.html'; return; }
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
    if (id === 'play-rate') {
      S.daily.rate = parseFloat(e.target.value) || 0.9;
      if (S.daily.playing && !S.daily.paused) Player.playFrom(Math.max(0, S.daily.playParaIdx));
    }
    if (id === 'all-tier') { S.allTier = e.target.value; S.allPage = 1; render(); }
  });

  window.addEventListener('hashchange', render);
  render();
})();
