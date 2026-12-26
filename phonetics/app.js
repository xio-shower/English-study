/* 48 音标 · 发音 + AI 跟读 + 听音锁拼写  */
(function () {
  'use strict';

  const P = window.PHONEMES;
  const byId = {};

  const $ = (s, el) => (el || document).querySelector(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const rand = a => a[Math.floor(Math.random() * a.length)];
  const _initLater = () => P.forEach(p => { byId[p.id] = p; p.wordObjs = p.words.map(parseWord); });
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  function parseWord(s) {
    const [raw, ipa] = s.split('|');
    const chunks = [];
    const html = esc(raw).replace(/\[([^\]]+)\]/g, (m, c) => { chunks.push(c); return '<b class="hl">' + c + '</b>'; });
    const w = raw.replace(/[\[\]]/g, '');
    const masked = raw.replace(/\[([^\]]+)\]/g, (m, c) => '<span class="blank">' + '＿'.repeat(c.length) + '</span>');
    return { w, ipa, html, chunks, answer: chunks.join('_'), masked };
  }

  _initLater();

  /* ---------------- 设置 / 进度 ---------------- */
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { localStorage.setItem(k, JSON.stringify(v)); }
  };
  const S = {
    accent: store.get('phon48_accent', 'uk'),
    progress: store.get('phon48_progress', {}),
    quiz: { mode: 'chunk', scope: 'all', cue: 'both', ok: 0, n: 0, item: null }
  };
  function saveProgress(id, score) {
    const r = S.progress[id] || { best: 0, n: 0 };
    r.best = Math.max(r.best, score); r.n++;
    S.progress[id] = r; store.set('phon48_progress', S.progress);
  }

  /* ---------------- 音频 ---------------- */
  const Audio2 = {
    cur: null,
    stop() { if (this.cur) { try { this.cur.pause(); } catch (e) {} } if ('speechSynthesis' in window) speechSynthesis.cancel(); },
    tts(text, rate) {
      if (!('speechSynthesis' in window)) return;
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      const lang = S.accent === 'uk' ? 'en-GB' : 'en-US';
      u.lang = lang; u.rate = rate || 0.9;
      const vs = speechSynthesis.getVoices();
      const v = vs.find(v => v.lang === lang && /Natural|Online|Google/i.test(v.name)) || vs.find(v => v.lang === lang) || vs.find(v => /^en/.test(v.lang));
      if (v) u.voice = v;
      speechSynthesis.speak(u);
    },
    playUrls(urls, rate, fallback) {
      this.stop();
      const tryNext = (i) => {
        if (i >= urls.length) { if (fallback) fallback(); return; }
        const a = new Audio(urls[i]);
        a.playbackRate = rate || 1;
        a.preservesPitch = true;
        this.cur = a;
        a.onerror = () => tryNext(i + 1);
        a.play().catch(() => tryNext(i + 1));
      };
      tryNext(0);
    },
    word(w, slow) {
      const type = S.accent === 'uk' ? 1 : 2;
      this.playUrls(['https://dict.youdao.com/dictvoice?audio=' + encodeURIComponent(w) + '&type=' + type], slow ? 0.65 : 1,
        () => this.tts(w, slow ? 0.55 : 0.9));
    },
    phoneme(p, slow) {
      this.playUrls(['audio/' + p.id + '.mp3'], slow ? 0.72 : 1);
    }
  };
  if ('speechSynthesis' in window) speechSynthesis.getVoices();

  /* ---------------- 语音识别 + 录音 ---------------- */
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const Rec = {
    busy: false, lastUrl: null,
    async listen(onDone) {
      if (!SR) { onDone({ error: 'unsupported' }); return; }
      if (this.busy) return;
      this.busy = true;
      let recorder = null, chunks = [], stream = null;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        recorder = new MediaRecorder(stream);
        recorder.ondataavailable = e => chunks.push(e.data);
        recorder.onstop = () => {
          if (chunks.length) { if (this.lastUrl) URL.revokeObjectURL(this.lastUrl); this.lastUrl = URL.createObjectURL(new Blob(chunks, { type: recorder.mimeType })); }
          stream.getTracks().forEach(t => t.stop());
        };
        recorder.start();
      } catch (e) { /* 无录音也能识别 */ }

      const r = new SR();
      r.lang = S.accent === 'uk' ? 'en-GB' : 'en-US';
      r.interimResults = false; r.maxAlternatives = 10; r.continuous = false;
      let alts = [], err = null, finished = false;
      const finish = () => {
        if (finished) return; finished = true;
        this.busy = false;
        setTimeout(() => { if (recorder && recorder.state !== 'inactive') recorder.stop(); else if (stream) stream.getTracks().forEach(t => t.stop()); }, 250);
        setTimeout(() => onDone({ alts, error: err }), 400);
      };
      r.onresult = e => {
        const res = e.results[0];
        for (let i = 0; i < res.length; i++) alts.push({ t: res[i].transcript, c: res[i].confidence });
      };
      r.onerror = e => { err = e.error; };
      r.onend = finish;
      try { r.start(); } catch (e) { err = 'start'; finish(); }
      setTimeout(() => { try { r.stop(); } catch (e) {} }, 6000);
    }
  };

  /* ---------------- 本地评分引擎 ---------------- */
  const HOMO = {
    see: ['sea', 'c'], sea: ['see', 'c'], tea: ['tee', 't'], be: ['bee', 'b'], bee: ['be', 'b'], pea: ['p', 'pee'], two: ['to', 'too', '2'],
    eight: ['ate', '8'], i: ['eye', 'aye'], eye: ['i', 'aye'], no: ['know'], know: ['no'], hear: ['here'], here: ['hear'], air: ['heir'],
    their: ['there', "they're"], where: ['wear'], buy: ['by', 'bye'], you: ['u', 'ewe'], why: ['y'], one: ['won', '1'], four: ['for', '4'], for: ['four', '4'],
    hi: ['high'], high: ['hi'], new: ['knew'], do: ['due', 'dew'], key: ['quay'], whole: ['hole'], son: ['sun'], sun: ['son'], ate: ['eight'], oh: ['o', 'owe'],
    week: ['weak'], meet: ['meat'], right: ['write'], write: ['right'], road: ['rode'], blue: ['blew'], flower: ['flour'], piece: ['peace'], sure: ['shore'],
    poor: ['pour', 'pore'], tour: ['tore'], ear: ['year'], dear: ['deer'], deer: ['dear'], pear: ['pair', 'pare'], bear: ['bare'], won: ['one'], toe: ['tow'],
    hour: ['our'], ate2: [], nine: ['9'], ten: ['10'], three: ['3'], five: ['5'], all: ['awl'], saw: ['soar', 'sore'], more: ['moor'], door: [], warm: [],
    ball: ['bawl'], wait: ['weight'], great: ['grate'], made: ['maid'], tail: ['tale'], sale: ['sail'], rain: ['reign', 'rein'], days: ['daze']
  };
  const DIAG = {};
  P.forEach(p => p.pairs.forEach(([a, b, note]) => { (DIAG[a.toLowerCase()] = DIAG[a.toLowerCase()] || {})[b.toLowerCase()] = { note, p }; }));

  const norm = s => s.toLowerCase().replace(/[^a-z0-9' ]/g, ' ').replace(/\s+/g, ' ').trim();
  function matches(transcript, target) {
    const words = norm(transcript).split(' ');
    const t = target.toLowerCase();
    const ok = [t].concat(HOMO[t] || []);
    return words.some(w => ok.includes(w));
  }
  function lev(a, b) {
    const m = a.length, n = b.length, d = Array.from({ length: m + 1 }, (_, i) => [i]);
    for (let j = 1; j <= n; j++) d[0][j] = j;
    for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[m][n];
  }

  function evaluate(target, p, alts) {
    if (!alts.length) return { score: 0, level: 'none', heard: '', title: '没有听清', msg: '没有识别到声音。请靠近麦克风，点击后 1 秒内清楚地读出单词。' };
    const heard = alts[0].t.trim();
    const idx = alts.findIndex(a => matches(a.t, target));
    if (idx === 0) {
      const c = alts[0].c || 0.85;
      const score = Math.min(100, Math.round(86 + c * 14));
      return { score, level: score >= 92 ? 'great' : 'good', heard, title: score >= 92 ? '发音标准！' : '发音正确', msg: score >= 92 ? '识别引擎第一选择就是目标词，且置信度高。保持这个口型！' : '识别正确。可以再夸张一点口型，让 /' + p.ipa + '/ 更饱满。' };
    }
    if (idx > 0) {
      const score = Math.max(66, 80 - idx * 3);
      return { score, level: 'ok', heard, title: '基本可辨认，但不够清晰', msg: '目标词在候选第 ' + (idx + 1) + ' 位，识别器首先听成了 "' + heard + '"。' + p.fix };
    }
    const hw = norm(heard).split(' ');
    const d = DIAG[target.toLowerCase()];
    if (d) {
      const hit = Object.keys(d).find(b => hw.includes(b) || alts.some(a => norm(a.t).split(' ').includes(b)));
      if (hit) return { score: 45, level: 'bad', heard, title: '听起来像 "' + hit + '"', msg: d[hit].note + ' ' + p.fix, diag: true };
    }
    // 其它音标里的对立词（例如练 ship 时被听成 sheep）
    for (const a of Object.keys(DIAG)) {
      if (hw.includes(a) && DIAG[a][target.toLowerCase()]) {
        const q = DIAG[a][target.toLowerCase()].p;
        return { score: 45, level: 'bad', heard, title: '听起来像 "' + a + '"', msg: '你的发音更接近 /' + q.ipa + '/。请对比两个音的口型：' + p.mouth, diag: true };
      }
    }
    const best = hw.reduce((m, w) => Math.min(m, lev(w, target.toLowerCase())), 99);
    const sim = Math.max(0, 1 - best / Math.max(target.length, 3));
    const score = Math.round(25 + sim * 35);
    return { score, level: 'bad', heard, title: '识别成了 "' + heard + '"', msg: '常见问题：' + p.mistake + ' 纠正：' + p.fix };
  }

  /* ---------------- 在线大模型（与单词/新概念课件共用配置） ---------------- */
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
  const llmReady = () => { const c = getCfg(); return !!(c.apiKey && c.baseUrl && c.model); };
  async function llm(messages) {
    const c = getCfg();
    const base = c.baseUrl.replace(/\/+$/, '');
    const body = JSON.stringify({ model: c.model, messages, temperature: 0.4 });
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
      } catch (e) {}
    }
    if (!res) res = await fetch(base + '/chat/completions', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: auth }, body });
    if (!res.ok) throw new Error('API ' + res.status + ': ' + (await res.text()).slice(0, 150));
    const j = await res.json();
    return j.choices[0].message.content;
  }
  async function deepReview(p, word, alts, local) {
    const sys = '你是专门帮助中国学生纠正英语发音的语音教练，熟悉英式 RP 音标（国内教材 48 音标体系）和中国学生的母语负迁移问题。' +
      '你拿到的是浏览器语音识别对学生朗读的识别结果（候选列表+置信度），据此推断学生的发音问题。用简洁中文回答，Markdown 格式，包含：' +
      '1) 判断（一句话）2) 最可能的问题音及原因 3) 3 个具体的口型/舌位纠正步骤 4) 2 组针对性练习词或最小对立词。不超过 200 字。';
    const user = '目标音标：/' + p.ipa + '/\n目标单词：' + word.w + ' /' + word.ipa + '/\n识别候选：' +
      alts.map((a, i) => (i + 1) + '. "' + a.t + '" (' + (a.c ? a.c.toFixed(2) : '?') + ')').join('；') +
      '\n本地评分：' + local.score + ' 分（' + local.title + '）\n该音标中国学生常见错误：' + p.mistake;
    return llm([{ role: 'system', content: sys }, { role: 'user', content: user }]);
  }
  const md = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/^#+\s*(.+)$/gm, '<b>$1</b>').replace(/\n/g, '<br>');

  /* ---------------- 视图 ---------------- */
  const app = $('#app');
  const GROUPS = [
    { cat: 'vowel', g: '长元音', title: '长元音 · 5' }, { cat: 'vowel', g: '短元音', title: '短元音 · 7' }, { cat: 'vowel', g: '双元音', title: '双元音 · 8' },
    { cat: 'consonant', g: '爆破音', title: '爆破音 · 6' }, { cat: 'consonant', g: '摩擦音', title: '摩擦音 · 10' }, { cat: 'consonant', g: '破擦音', title: '破擦音 · 6' },
    { cat: 'consonant', g: '鼻音', title: '鼻音 · 3' }, { cat: 'consonant', g: '舌侧音', title: '舌侧音 · 1' }, { cat: 'consonant', g: '半元音', title: '半元音 · 2' }
  ];
  const stars = f => '★'.repeat(f) + '<span class="dim">' + '★'.repeat(3 - f) + '</span>';
  const badge = id => { const r = S.progress[id]; if (!r) return ''; return '<span class="dot ' + (r.best >= 85 ? 'g' : r.best >= 60 ? 'y' : 'r') + '" title="最高 ' + r.best + ' 分"></span>'; };

  function header(active) {
    const mastered = P.filter(p => (S.progress[p.id] || {}).best >= 85).length;
    const tabs = [['#/', '48 音标'], ['#/rules', '听音锁拼写规律'], ['#/quiz', '听写训练'], ['#/method', '学习方法']];
    return '<header class="top"><div class="brand">' +
      '<select id="section-switcher" class="section-switcher" aria-label="切换学习板块" title="切换单词、课程、音标或雅思板块">' +
      '<option value="words">📚 单词板块</option>' +
      '<option value="course">📖 课程板块</option>' +
      '<option value="phonetics" selected>🔤 音标板块</option>' +
      '<option value="ielts">🎯 雅思8分词汇</option>' +
      '<option value="book">📘 原版电子书</option>' +
      '</select>' +
      '<span>48 国际音标 · 发音与拼写</span></div>' +
      '<nav>' + tabs.map(t => '<a href="' + t[0] + '" class="' + (active === t[0] ? 'on' : '') + '">' + t[1] + '</a>').join('') + '</nav>' +
      '<div class="tools"><span class="prog">已掌握 <b>' + mastered + '</b>/48</span>' +
      '<button class="acc" data-act="accent">' + (S.accent === 'uk' ? '🇬🇧 英音' : '🇺🇸 美音') + '</button>' +
      '<button data-act="settings" title="AI 设置">⚙ AI</button></div></header>';
  }

  function viewGrid() {
    let h = header('#/') + '<main class="wrap">';
    h += '<div class="intro"><b>用法：</b>点击音标进入详情 → 看口型 → 听示范 → 用 AI 跟读打分 → 背拼写规律。圆点：<span class="dot g"></span>≥85 已掌握 <span class="dot y"></span>60-84 <span class="dot r"></span>&lt;60。' +
      (SR ? '' : '<br><span class="warn">⚠ 当前浏览器不支持语音识别，AI 跟读请使用 Microsoft Edge 或 Chrome。</span>') + '</div>';
    ['vowel', 'consonant'].forEach(cat => {
      h += '<h2 class="sec">' + (cat === 'vowel' ? '元音 20 个' : '辅音 28 个') + '</h2><div class="groups">';
      GROUPS.filter(g => g.cat === cat).forEach(g => {
        h += '<section class="grp"><h3>' + g.title + '</h3><div class="cards">';
        P.filter(p => p.group === g.g).forEach(p => {
          h += '<a class="card ' + cat + (p.voice === '浊' ? ' voiced' : '') + '" href="#/p/' + p.id + '">' + badge(p.id) +
            '<span class="ipa">/' + p.ipa + '/</span><span class="ex">' + p.wordObjs[0].html + '</span>' +
            (p.voice ? '<span class="vc">' + p.voice + '</span>' : '') + '</a>';
        });
        h += '</div></section>';
      });
      h += '</div>';
    });
    return h + '</main>';
  }

  function practiceList(p) {
    const list = p.wordObjs.map(w => w);
    p.pairs.forEach(([a]) => { if (!list.some(w => w.w.toLowerCase() === a.toLowerCase())) list.push({ w: a, ipa: '', html: esc(a), extra: true }); });
    return list;
  }

  function viewDetail(id) {
    const p = byId[id]; if (!p) return viewGrid();
    const i = P.indexOf(p), prev = P[(i + 47) % 48], next = P[(i + 1) % 48];
    const r = S.progress[id];
    let h = header('') + '<main class="wrap detail">';
    h += '<div class="dnav"><a href="#/p/' + prev.id + '">← /' + prev.ipa + '/</a><a href="#/">全部音标</a><a href="#/p/' + next.id + '">/' + next.ipa + '/ →</a></div>';
    h += '<div class="hero"><div class="big">/' + p.ipa + '/</div><div class="meta"><div class="tags"><span>' + (p.cat === 'vowel' ? '元音' : '辅音') + '</span><span>' + p.group + '</span>' + (p.voice ? '<span>' + p.voice + '辅音</span>' : '') +
      (r ? '<span class="best">最高 ' + r.best + ' 分 · 练习 ' + r.n + ' 次</span>' : '') + '</div>' +
      '<div class="btns"><button class="pri" data-act="ph">🔊 音素示范</button><button data-act="ph-slow">🐢 慢速</button><button data-act="w0">🔊 代表词 ' + esc(p.wordObjs[0].w) + '</button></div>' +
      '<div class="note">音素示范采用牛津高阶词典（OALD 10）等真人标准英式 RP 原声录音，48 个音标均为独立真人录制 · 快捷键：← / → 切换上一个/下一个，Space 播放示范。</div></div></div>';

    h += '<div class="cols"><div class="col">';
    h += '<section class="box"><h3>👄 口型舌位</h3><p>' + esc(p.mouth) + '</p><ol class="steps">' + p.steps.map(s => '<li>' + esc(s) + '</li>').join('') + '</ol></section>';
    h += '<section class="box warnbox"><h3>⚠ 中国学生常见错误</h3><p>' + esc(p.mistake) + '</p><h4>纠正方法</h4><p>' + esc(p.fix) + '</p></section>';
    h += '<section class="box"><h3>📖 例词（点击发音，红色字母 = 拼出 /' + p.ipa + '/ 的字母）</h3><div class="words">' +
      p.wordObjs.map(w => '<button class="word" data-word="' + esc(w.w) + '"><span class="w">' + w.html + '</span><span class="wi">/' + esc(w.ipa) + '/</span></button>').join('') + '</div></section>';
    if (p.pairs.length) {
      h += '<section class="box"><h3>👂 最小对立词（先听出区别，再读出区别）</h3><div class="pairs">' +
        p.pairs.map(([a, b]) => '<div class="pair"><button class="word" data-word="' + esc(a) + '">' + esc(a) + '</button><span>vs</span><button class="word alt" data-word="' + esc(b) + '">' + esc(b) + '</button></div>').join('') +
        '</div><div class="listen-q"><button data-act="pairquiz">🎧 听辨挑战</button><div id="pq"></div></div></section>';
    }
    h += '</div><div class="col">';
    h += '<section class="box ai"><h3>🎙 AI 跟读评测</h3><p class="sub">选一个词 → 点"开始读" → 读完自动打分。最小对立词能精准诊断你把音读成了什么。</p>' +
      '<div class="plist">' + practiceList(p).map((w, k) => '<button class="pw' + (k === 0 ? ' on' : '') + (w.extra ? ' ex' : '') + '" data-pw="' + k + '">' + esc(w.w) + '</button>').join('') + '</div>' +
      '<div class="target"><span id="tw"></span><button data-act="tw-play">🔊 听标准</button><button data-act="tw-slow">🐢</button></div>' +
      '<button class="rec" data-act="rec">● 开始读</button><div id="fb"></div></section>';
    h += '<section class="box spell"><h3>🔤 拼写规律：听到 /' + p.ipa + '/ 写什么？</h3><table><thead><tr><th>拼写</th><th>常见度</th><th>规则</th><th>例词</th></tr></thead><tbody>' +
      p.spell.map(s => '<tr><td class="k">' + esc(s.k) + '</td><td class="st">' + stars(s.f) + '</td><td>' + esc(s.rule) + '</td><td class="exs">' + s.ex.split(', ').map(e => '<a data-word="' + esc(e) + '">' + esc(e) + '</a>').join(', ') + '</td></tr>').join('') +
      '</tbody></table><div class="lock">🔒 <b>锁定口诀：</b>' + esc(p.lock) + '</div><a class="go-quiz" href="#/quiz?s=' + p.id + '">→ 用这个音做听写训练</a></section>';
    h += '</div></div></main>';
    return h;
  }

  function viewRules() {
    let h = header('#/rules') + '<main class="wrap">';
    h += '<div class="intro">从"听到声音"到"写出字母"分三步：<b>① 拆音</b>（把单词拆成音标）→ <b>② 查规律</b>（下面 11 条总规律 + 每个音的拼写卡）→ <b>③ 按位置选拼法</b>（词首/词中/词尾、长短元音后）。</div>';
    h += '<div class="rules">' + window.SPELL_RULES.map(r => '<section class="box rule"><h3>' + esc(r.t) + '</h3><p>' + esc(r.d) + '</p><div class="rex">' + esc(r.ex) + '</div></section>').join('') + '</div>';
    h += '<h2 class="sec">48 个音标 · 拼写速查表</h2><div class="box"><table class="cheat"><thead><tr><th>音标</th><th>最常见拼写（★★★）</th><th>其它拼写</th><th>锁定口诀</th></tr></thead><tbody>' +
      P.map(p => '<tr><td><a href="#/p/' + p.id + '" class="ipa-l">/' + p.ipa + '/</a></td><td class="k">' + p.spell.filter(s => s.f === 3).map(s => esc(s.k)).join(' · ') + '</td><td>' + p.spell.filter(s => s.f < 3).map(s => esc(s.k)).join(' · ') + '</td><td class="small">' + esc(p.lock) + '</td></tr>').join('') +
      '</tbody></table></div>';
    return h + '</main>';
  }

  function viewMethod() {
    const M = window.LEARN_METHOD;
    let h = header('#/method') + '<main class="wrap">';
    h += '<section class="box"><h3>📺 本页方法参考的高口碑教程（面向中国学生）</h3><ul class="src">' +
      M.sources.map(s => '<li><b>' + esc(s.name) + '</b> — ' + esc(s.why) + ' <a target="_blank" href="https://search.bilibili.com/all?keyword=' + encodeURIComponent(s.q) + '">B站搜索 ↗</a></li>').join('') + '</ul></section>';
    h += '<section class="box"><h3>🧭 五步学习法</h3><ol class="steps big">' + M.steps.map(s => '<li><b>' + esc(s.t) + '</b>：' + esc(s.d) + '</li>').join('') + '</ol></section>';
    h += '<div class="cols"><section class="box col"><h3>📅 21 天计划</h3><table>' + M.plan.map(r => '<tr><td class="k">' + r[0] + '</td><td>' + esc(r[1]) + '</td></tr>').join('') + '</table></section>';
    h += '<section class="box col warnbox"><h3>🚫 中国学生 8 大发音雷区</h3><ol>' + M.traps.map(t => '<li>' + esc(t) + '</li>').join('') + '</ol></section></div>';
    h += '<section class="box"><h3>🎙 关于 AI 评测</h3><p>本地引擎：使用浏览器语音识别（推荐 <b>Microsoft Edge</b>，国内网络下 Chrome 的识别服务可能无法连接）。识别器只有在你读得清楚时才会把声音识别成目标词；读成对立词（如 think → sink）时会精确提示是哪个音出错。</p><p>深度点评：在右上角 ⚙ AI 中填入 DeepSeek / 通义千问等 API Key（与新概念课件共用），可获得大模型给出的个性化纠音建议。</p></section>';
    return h + '</main>';
  }

  /* ---------------- 听写训练 ---------------- */
  function quizPool() {
    const sc = S.quiz.scope;
    const ps = sc === 'all' ? P : sc === 'vowel' || sc === 'consonant' ? P.filter(p => p.cat === sc) : [byId[sc]].filter(Boolean);
    const pool = [];
    ps.forEach(p => p.wordObjs.forEach(w => pool.push({ p, w })));
    return pool;
  }
  function newQuizItem() {
    const it = rand(quizPool());
    let opts = [...new Set(it.p.wordObjs.map(w => w.answer))];
    if (opts.length < 4) {
      const others = shuffle([...new Set(P.filter(q => q.cat === it.p.cat && q !== it.p).flatMap(q => q.wordObjs.map(w => w.answer)))]);
      for (const o of others) { if (opts.length >= 4) break; if (!opts.includes(o)) opts.push(o); }
    }
    opts = shuffle(opts.slice(0, 6).includes(it.w.answer) ? opts.slice(0, 6) : opts.slice(0, 5).concat(it.w.answer));
    S.quiz.item = { ...it, opts, done: false };
  }
  function viewQuiz() {
    const q = S.quiz;
    if (!q.item) newQuizItem();
    const it = q.item;
    let h = header('#/quiz') + '<main class="wrap quiz">';
    h += '<div class="qbar"><label>范围 <select id="qscope"><option value="all">全部 48 音</option><option value="vowel">只练元音</option><option value="consonant">只练辅音</option>' +
      P.map(p => '<option value="' + p.id + '">/' + p.ipa + '/</option>').join('') + '</select></label>' +
      '<label>题型 <select id="qmode"><option value="chunk">锁定拼写（选字母组合）</option><option value="dict">完整听写（输入单词）</option></select></label>' +
      '<label>提示 <select id="qcue"><option value="both">声音 + 音标</option><option value="audio">只听声音</option><option value="ipa">只看音标</option></select></label>' +
      '<span class="qscore">正确 ' + q.ok + ' / ' + q.n + '</span></div>';
    h += '<section class="box qcard"><div class="qhint">目标音：<b>/' + it.p.ipa + '/</b> · ' + it.p.group + '</div>';
    if (q.cue !== 'ipa') h += '<button class="pri qplay" data-act="qplay">🔊 播放</button> <button data-act="qslow">🐢 慢速</button>';
    if (q.cue !== 'audio') h += '<div class="qipa">/' + esc(it.w.ipa) + '/</div>';
    if (q.mode === 'chunk') {
      h += '<div class="qword">' + it.w.masked + '</div><p class="sub">空格处拼出 /' + it.p.ipa + '/ 的字母是？（a_e 表示"a…e"魔法 e 结构）</p><div class="opts">' +
        it.opts.map(o => '<button class="opt" data-opt="' + esc(o) + '">' + esc(o) + '</button>').join('') + '</div>';
    } else {
      h += '<div class="dict"><input id="din" autocomplete="off" spellcheck="false" placeholder="输入你听到的单词"><button class="pri" data-act="dcheck">检查</button></div>';
    }
    h += '<div id="qres"></div></section>';
    return h + '</main>';
  }
  function showQuizResult(ok, given) {
    const q = S.quiz, it = q.item;
    if (it.done) return; it.done = true;
    q.n++; if (ok) q.ok++;
    const rule = it.p.spell.find(s => s.k === it.w.answer) || it.p.spell.find(s => s.k.replace('_', '') === it.w.answer.replace('_', ''));
    $('#qres').innerHTML = '<div class="res ' + (ok ? 'ok' : 'no') + '">' + (ok ? '✔ 正确！' : '✘ ' + (given ? '你的答案：' + esc(given) + '，' : '') + '正确答案如下') + '</div>' +
      '<div class="qword big">' + it.w.html + ' <span class="wi">/' + esc(it.w.ipa) + '/</span></div>' +
      (rule ? '<div class="lock">📌 <b>' + esc(rule.k) + '</b>：' + esc(rule.rule) + '（' + esc(rule.ex) + '）</div>' : '') +
      '<div class="lock">🔒 ' + esc(it.p.lock) + '</div><button class="pri" data-act="qnext">下一题 →</button>';
    $('.qscore').textContent = '正确 ' + q.ok + ' / ' + q.n;
    Audio2.word(it.w.w);
  }

  /* ---------------- 设置弹窗 ---------------- */
  function openSettings() {
    const c = getCfg();
    const d = document.createElement('div');
    d.className = 'modal';
    d.innerHTML = '<div class="mbox"><h3>AI 深度点评设置</h3><p class="sub">可选。不填也能使用本地语音识别评分。配置与新概念课件共用，仅保存在本机浏览器。</p>' +
      '<label>服务商<select id="cp">' + Object.keys(PRESETS).map(k => '<option value="' + k + '"' + (c.preset === k ? ' selected' : '') + '>' + PRESETS[k][0] + '</option>').join('') + '</select></label>' +
      '<label>Base URL<input id="cb" value="' + esc(c.baseUrl || '') + '"></label><label>模型<input id="cm" value="' + esc(c.model || '') + '"></label>' +
      '<label>API Key<input id="ck" type="password" value="' + esc(c.apiKey || '') + '"></label>' +
      '<div class="mbtn"><button data-m="test">测试连接</button><button data-m="save" class="pri">保存</button><button data-m="close">关闭</button></div><div id="mst"></div></div>';
    document.body.appendChild(d);
    $('#cp', d).onchange = e => { const v = PRESETS[e.target.value]; $('#cb', d).value = v[1]; $('#cm', d).value = v[2]; };
    const save = () => store.set(CFG_KEY, { preset: $('#cp', d).value, baseUrl: $('#cb', d).value.trim(), model: $('#cm', d).value.trim(), apiKey: $('#ck', d).value.trim() });
    d.onclick = async e => {
      const m = e.target.dataset.m;
      if (e.target === d || m === 'close') d.remove();
      if (m === 'save') { save(); $('#mst', d).textContent = '已保存 ✔'; }
      if (m === 'test') { save(); $('#mst', d).textContent = '测试中…'; try { await llm([{ role: 'user', content: 'Reply OK' }]); $('#mst', d).textContent = '连接成功 ✔'; } catch (err) { $('#mst', d).textContent = '失败：' + err.message; } }
    };
  }

  /* ---------------- 路由与事件 ---------------- */
  let curP = null, curList = [], curWord = null, lastEval = null;

  function render() {
    Audio2.stop();
    const hash = location.hash || '#/';
    curP = null;
    if (hash.startsWith('#/p/')) {
      curP = byId[hash.slice(4)];
      app.innerHTML = viewDetail(hash.slice(4));
      if (curP) { curList = practiceList(curP); setWord(0); }
    } else if (hash.startsWith('#/rules')) app.innerHTML = viewRules();
    else if (hash.startsWith('#/method')) app.innerHTML = viewMethod();
    else if (hash.startsWith('#/quiz')) {
      const m = hash.match(/s=([\w]+)/);
      if (m && byId[m[1]] && S.quiz.scope !== m[1]) { S.quiz.scope = m[1]; S.quiz.item = null; }
      app.innerHTML = viewQuiz();
      $('#qscope').value = S.quiz.scope; $('#qmode').value = S.quiz.mode; $('#qcue').value = S.quiz.cue;
      if (S.quiz.cue !== 'ipa') setTimeout(() => Audio2.word(S.quiz.item.w.w), 300);
      const din = $('#din'); if (din) { din.focus(); din.onkeydown = e => { if (e.key === 'Enter') checkDict(); }; }
    } else app.innerHTML = viewGrid();
    window.scrollTo(0, 0);
  }

  function setWord(k) {
    curWord = curList[k];
    document.querySelectorAll('.pw').forEach(b => b.classList.toggle('on', +b.dataset.pw === k));
    $('#tw').innerHTML = curWord.html + (curWord.ipa ? ' <span class="wi">/' + esc(curWord.ipa) + '/</span>' : '');
    $('#fb').innerHTML = '';
  }

  function checkDict() {
    const v = ($('#din').value || '').trim().toLowerCase();
    if (!v) return;
    showQuizResult(v === S.quiz.item.w.w.toLowerCase(), v);
  }

  function startRec() {
    const btn = $('.rec');
    if (!SR) { $('#fb').innerHTML = '<div class="res no">当前浏览器不支持语音识别，请用 Microsoft Edge 或 Chrome 打开（需通过 http://127.0.0.1 访问）。</div>'; return; }
    btn.classList.add('live'); btn.textContent = '● 正在听…请读 ' + curWord.w;
    $('#fb').innerHTML = '';
    const word = curWord, p = curP;
    Rec.listen(({ alts, error }) => {
      btn.classList.remove('live'); btn.textContent = '● 再读一次';
      if (error && error !== 'no-speech' && !alts.length) {
        const m = { 'not-allowed': '麦克风权限被拒绝，请在地址栏左侧允许麦克风。', network: '语音识别服务连接失败。国内网络下请改用 Microsoft Edge 浏览器。', unsupported: '浏览器不支持语音识别。' };
        $('#fb').innerHTML = '<div class="res no">' + (m[error] || '识别出错：' + error) + '</div>';
        return;
      }
      const ev = evaluate(word.w, p, alts);
      lastEval = { ev, alts, word, p };
      if (ev.score > 0) saveProgress(p.id, ev.score);
      const cls = ev.level === 'great' || ev.level === 'good' ? 'ok' : ev.level === 'ok' ? 'mid' : 'no';
      $('#fb').innerHTML = '<div class="score ' + cls + '"><div class="ring" style="--v:' + ev.score + '"><span>' + ev.score + '</span></div><div><div class="st">' + esc(ev.title) + '</div>' +
        (ev.heard ? '<div class="heard">识别结果：<b>' + esc(ev.heard) + '</b>' + (alts.length > 1 ? ' <span class="dim">（候选：' + alts.slice(1, 4).map(a => esc(a.t)).join(' / ') + '）</span>' : '') + '</div>' : '') +
        '</div></div><p class="msg">' + esc(ev.msg) + '</p><div class="fbbtn"><button data-act="tw-play">🔊 标准音</button>' +
        (Rec.lastUrl ? '<button data-act="mine">▶ 我的录音</button>' : '') + '<button data-act="rec2">● 再读一次</button>' +
        '<button data-act="deep" class="pri">🤖 AI 深度点评</button></div><div id="deep"></div>';
    });
  }

  let pq = null;
  function pairQuiz() {
    const [a, b] = rand(curP.pairs);
    pq = { a, b, ans: Math.random() < 0.5 ? a : b };
    $('#pq').innerHTML = '<p>你听到的是哪个？ <button data-act="pq-replay">🔁 重播</button></p><div class="pair"><button class="opt" data-pq="' + esc(a) + '">' + esc(a) + '</button><button class="opt" data-pq="' + esc(b) + '">' + esc(b) + '</button></div>';
    Audio2.word(pq.ans);
  }

  document.addEventListener('click', async e => {
    const t = e.target.closest('[data-act],[data-word],[data-pw],[data-opt],[data-pq]');
    if (!t) return;
    if (t.dataset.word) { Audio2.word(t.dataset.word); return; }
    if (t.dataset.pw) { setWord(+t.dataset.pw); Audio2.word(curWord.w); return; }
    if (t.dataset.opt) { const it = S.quiz.item; if (!it.done) { showQuizResult(t.dataset.opt === it.w.answer, t.dataset.opt); document.querySelectorAll('.opt').forEach(b => b.classList.add(b.dataset.opt === it.w.answer ? 'right' : 'dim2')); } return; }
    if (t.dataset.pq) { const ok = t.dataset.pq === pq.ans; t.classList.add(ok ? 'right' : 'wrong'); $('#pq').insertAdjacentHTML('beforeend', '<div class="res ' + (ok ? 'ok' : 'no') + '">' + (ok ? '✔ 听对了！' : '✘ 刚才是 ' + esc(pq.ans)) + ' <button data-act="pairquiz">下一组</button></div>'); return; }
    switch (t.dataset.act) {
      case 'accent': S.accent = S.accent === 'uk' ? 'us' : 'uk'; store.set('phon48_accent', S.accent); render(); break;
      case 'settings': openSettings(); break;
      case 'ph': Audio2.phoneme(curP); break;
      case 'ph-slow': Audio2.phoneme(curP, true); break;
      case 'w0': Audio2.word(curP.wordObjs[0].w); break;
      case 'tw-play': Audio2.word(curWord.w); break;
      case 'tw-slow': Audio2.word(curWord.w, true); break;
      case 'rec': case 'rec2': startRec(); break;
      case 'mine': if (Rec.lastUrl) Audio2.playUrls([Rec.lastUrl]); break;
      case 'pairquiz': pairQuiz(); break;
      case 'pq-replay': if (pq) Audio2.word(pq.ans); break;
      case 'deep':
        if (!llmReady()) { $('#deep').innerHTML = '<div class="res mid">尚未配置大模型 API。点击右上角 ⚙ AI 填写 DeepSeek / 通义千问等 Key 后可用。</div>'; break; }
        if (!lastEval) break;
        $('#deep').innerHTML = '<div class="res mid">AI 分析中…</div>';
        try { const txt = await deepReview(lastEval.p, lastEval.word, lastEval.alts, lastEval.ev); $('#deep').innerHTML = '<div class="deepbox">' + md(txt) + '</div>'; }
        catch (err) { $('#deep').innerHTML = '<div class="res no">' + esc(err.message) + '</div>'; }
        break;
      case 'qplay': Audio2.word(S.quiz.item.w.w); break;
      case 'qslow': Audio2.word(S.quiz.item.w.w, true); break;
      case 'qnext': newQuizItem(); render(); break;
      case 'dcheck': checkDict(); break;
    }
  });
  document.addEventListener('change', e => {
    const id = e.target.id;
    if (id === 'section-switcher') {
      const v = e.target.value;
      if (v === 'ielts') { location.href = '../ielts/index.html'; return; }
      if (v === 'book') { location.href = '../book/index.html'; return; }
      if (v === 'words' || v === 'course') {
        fetch('../course/index.html', { method: 'HEAD' })
          .then(r => {
            if (r.ok) location.href = v === 'course' ? '../course/index.html' : '../index.html';
            else location.href = v === 'course' ? '../index.html' : '../words/index.html';
          })
          .catch(() => {
            location.href = v === 'course' ? '../index.html' : '../words/index.html';
          });
      }
      return;
    }
    if (id === 'qscope') { S.quiz.scope = e.target.value; history.replaceState(null, '', '#/quiz'); }
    if (id === 'qmode') S.quiz.mode = e.target.value;
    if (id === 'qcue') S.quiz.cue = e.target.value;
    if (['qscope', 'qmode', 'qcue'].includes(id)) { newQuizItem(); render(); }
  });
  document.addEventListener('keydown', e => {
    if (!curP) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const tag = e.target && e.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (e.target && e.target.isContentEditable)) return;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const idx = P.indexOf(curP);
      if (idx >= 0) location.hash = '#/p/' + P[(idx + P.length - 1) % P.length].id;
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      const idx = P.indexOf(curP);
      if (idx >= 0) location.hash = '#/p/' + P[(idx + 1) % P.length].id;
    } else if (e.code === 'Space' || e.key === ' ') {
      e.preventDefault();
      Audio2.phoneme(curP);
    }
  });
  window.addEventListener('hashchange', render);
  render();
})();
