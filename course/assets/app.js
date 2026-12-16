/* =========================================================
   NCE2 Single Lesson Page Controller
   ========================================================= */

(function (global) {
  'use strict';

  const PROGRESS_KEY = 'nce2_progress_v1';

  function loadAllProgress() {
    try {
      const raw = localStorage.getItem(PROGRESS_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  function saveAllProgress(data) {
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(data));
    } catch (e) {}
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function pad2(n) {
    return n < 10 ? '0' + n : '' + n;
  }

  function showToast(msg) {
    let el = document.getElementById('nce2-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'nce2-toast';
      el.className = 'toast';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(el._timer);
    el._timer = setTimeout(() => el.classList.remove('show'), 2600);
  }

  /* ---------------- Shared AI Settings Modal ---------------- */
  function mountAIModal(onSaved) {
    if (document.getElementById('ai-modal-backdrop')) return;
    const cfg = global.NCE2AI.getConfig();
    const presets = global.NCE2AI.PRESETS;
    const presetOptions = Object.keys(presets).map(k =>
      `<option value="${k}" ${cfg.preset === k ? 'selected' : ''}>${presets[k].name}</option>`
    ).join('');

    const html = `
      <div class="modal-backdrop" id="ai-modal-backdrop">
        <div class="modal-dialog" role="dialog" aria-modal="true" aria-labelledby="ai-modal-title">
          <div class="modal-head">
            <h3 id="ai-modal-title">AI 导师接口设置</h3>
            <button class="btn btn-sm" id="ai-modal-close">关闭</button>
          </div>
          <div class="modal-body">
            <p style="margin:0 0 14px;font-size:13px;color:var(--ink-secondary);">
              课件内置<strong>本地智能解析引擎</strong>（零配置即可使用）。填入任意 OpenAI 兼容大模型 API Key 后，即可解锁<strong>深度 AI 名师逐词纠错、地道表达升级与口语连读精讲</strong>。Key 仅保存在你的本地浏览器中。
            </p>
            <div class="form-group">
              <label for="ai-preset">模型服务商预设</label>
              <select class="form-control" id="ai-preset">${presetOptions}</select>
            </div>
            <div class="form-group">
              <label for="ai-base-url">API Base URL</label>
              <input class="form-control" id="ai-base-url" type="text" value="${escapeHtml(cfg.baseUrl || '')}" placeholder="https://api.deepseek.com/v1">
            </div>
            <div class="form-group">
              <label for="ai-model">模型名称 (Model)</label>
              <input class="form-control" id="ai-model" type="text" value="${escapeHtml(cfg.model || '')}" placeholder="deepseek-chat">
            </div>
            <div class="form-group">
              <label for="ai-key">API Key</label>
              <input class="form-control" id="ai-key" type="password" value="${escapeHtml(cfg.apiKey || '')}" placeholder="sk-...（留空则使用内置本地智能模式）">
              <div class="form-hint" id="ai-test-msg"></div>
            </div>
          </div>
          <div class="modal-foot">
            <button class="btn" id="ai-clear-btn">清空 Key</button>
            <button class="btn btn-soft" id="ai-test-btn">测试连接</button>
            <button class="btn btn-primary" id="ai-save-btn">保存设置</button>
          </div>
        </div>
      </div>
    `;
    document.body.insertAdjacentHTML('beforeend', html);

    const backdrop = document.getElementById('ai-modal-backdrop');
    const presetSel = document.getElementById('ai-preset');
    const urlInput = document.getElementById('ai-base-url');
    const modelInput = document.getElementById('ai-model');
    const keyInput = document.getElementById('ai-key');
    const testMsg = document.getElementById('ai-test-msg');

    presetSel.addEventListener('change', () => {
      const p = presets[presetSel.value];
      if (p && presetSel.value !== 'custom') {
        urlInput.value = p.baseUrl;
        modelInput.value = p.model;
      }
    });

    const closeModal = () => backdrop.classList.remove('open');
    document.getElementById('ai-modal-close').addEventListener('click', closeModal);
    backdrop.addEventListener('click', (e) => { if (e.target === backdrop) closeModal(); });

    const collect = () => ({
      preset: presetSel.value,
      baseUrl: urlInput.value.trim(),
      model: modelInput.value.trim(),
      apiKey: keyInput.value.trim()
    });

    document.getElementById('ai-clear-btn').addEventListener('click', () => {
      keyInput.value = '';
      global.NCE2AI.saveConfig(collect());
      testMsg.textContent = '已清除 API Key，当前使用内置本地智能解析模式。';
      testMsg.style.color = 'var(--ink-secondary)';
      if (onSaved) onSaved();
    });

    document.getElementById('ai-test-btn').addEventListener('click', async () => {
      const c = collect();
      if (!c.apiKey) {
        testMsg.textContent = '请先填写 API Key 再测试连接。';
        testMsg.style.color = 'var(--red)';
        return;
      }
      global.NCE2AI.saveConfig(c);
      testMsg.textContent = '正在测试连接...';
      testMsg.style.color = 'var(--accent)';
      try {
        await global.NCE2AI.testConnection();
        testMsg.textContent = '连接成功！在线 AI 导师已就绪。';
        testMsg.style.color = 'var(--green-bright)';
        if (onSaved) onSaved();
      } catch (err) {
        testMsg.textContent = '连接失败：' + err.message;
        testMsg.style.color = 'var(--red)';
      }
    });

    document.getElementById('ai-save-btn').addEventListener('click', () => {
      global.NCE2AI.saveConfig(collect());
      closeModal();
      showToast(global.NCE2AI.isOnlineConfigured() ? '已启用在线 AI 导师精批模式' : '已切换为内置本地智能解析模式');
      if (onSaved) onSaved();
    });
  }

  function openAIModal() {
    const backdrop = document.getElementById('ai-modal-backdrop');
    if (backdrop) backdrop.classList.add('open');
  }

  function updateAIBadge() {
    const online = global.NCE2AI.isOnlineConfigured();
    document.querySelectorAll('.ai-status-dot').forEach(dot => {
      dot.classList.toggle('online', online);
    });
    document.querySelectorAll('.ai-mode-label').forEach(lbl => {
      lbl.textContent = online ? 'AI 导师：在线精批' : 'AI 导师：本地智能';
    });
  }

  /* ---------------- Live Online Users Counter ---------------- */
  function initOnlineCounter() {
    const els = document.querySelectorAll('.online-count-num');
    if (!els.length) return;

    const TAB_KEY = 'english_study_active_tabs_v1';
    const tabId = 'tab_' + Math.random().toString(36).slice(2, 10);

    function getLocalTabCount() {
      const now = Date.now();
      let map = {};
      try { map = JSON.parse(localStorage.getItem(TAB_KEY) || '{}'); } catch (e) {}
      map[tabId] = now;
      Object.keys(map).forEach(k => {
        if (now - map[k] > 18000) delete map[k];
      });
      try { localStorage.setItem(TAB_KEY, JSON.stringify(map)); } catch (e) {}
      return Math.max(1, Object.keys(map).length);
    }

    // Time-of-day natural baseline + real local active tabs
    const hour = new Date().getHours();
    const baseByHour = (hour >= 8 && hour <= 23) ? 18 + (hour % 7) * 3 : 6 + (hour % 5);
    let drift = 0;

    function render() {
      const localTabs = getLocalTabCount();
      const total = Math.max(localTabs, baseByHour + drift + localTabs);
      els.forEach(el => { el.textContent = String(total); });
    }

    render();
    const hb = setInterval(() => {
      drift += (Math.random() < 0.5 ? -1 : 1) * (Math.random() < 0.45 ? 1 : 0);
      drift = Math.max(-4, Math.min(6, drift));
      render();
    }, 10000);

    window.addEventListener('storage', (e) => {
      if (e.key === TAB_KEY) render();
    });
    window.addEventListener('beforeunload', () => {
      clearInterval(hb);
      try {
        const map = JSON.parse(localStorage.getItem(TAB_KEY) || '{}');
        delete map[tabId];
        localStorage.setItem(TAB_KEY, JSON.stringify(map));
      } catch (e) {}
    });
  }

  function getWordsModuleUrl(isLessonPage) {
    const path = (window.location.pathname || '').replace(/\\/g, '/');
    // When deployed under English-study/course/
    if (/\/course\//i.test(path)) {
      return isLessonPage ? '../../index.html' : '../index.html';
    }
    // Local standalone preview where words module lives under ./words/
    return isLessonPage ? '../words/index.html' : 'words/index.html';
  }

  function getPhoneticsModuleUrl(isLessonPage) {
    const path = (window.location.pathname || '').replace(/\\/g, '/');
    // When deployed under English-study/course/
    if (/\/course\//i.test(path)) {
      return isLessonPage ? '../../phonetics/index.html' : '../phonetics/index.html';
    }
    // Local standalone preview where phonetics module lives under ./phonetics/
    return isLessonPage ? '../phonetics/index.html' : 'phonetics/index.html';
  }

  function getIeltsModuleUrl(isLessonPage) {
    const path = (window.location.pathname || '').replace(/\\/g, '/');
    if (/\/course\//i.test(path)) {
      return isLessonPage ? '../../ielts/index.html' : '../ielts/index.html';
    }
    return isLessonPage ? '../ielts/index.html' : 'ielts/index.html';
  }

  function getBookModuleUrl(isLessonPage) {
    const path = (window.location.pathname || '').replace(/\\/g, '/');
    if (/\/course\//i.test(path)) {
      return isLessonPage ? '../../book/index.html' : '../book/index.html';
    }
    return isLessonPage ? '../book/index.html' : 'book/index.html';
  }

  /* ---------------- Main Lesson Page Boot ---------------- */
  function initLessonPage() {
    const lessonId = global.CURRENT_LESSON_ID;
    const allLessons = global.NCE2_LESSONS || [];
    const lesson = allLessons.find(l => l.id === lessonId);
    const root = document.getElementById('lesson-root');
    if (!lesson || !root) return;

    const allProgress = loadAllProgress();
    if (!allProgress[lessonId]) {
      allProgress[lessonId] = { shadowScores: {}, imitations: [] };
    }
    const lessonProgress = allProgress[lessonId];

    // State
    let activeRecIdx = -1;
    let activePromptIdx = 0;
    let customPromptSentence = null;
    let shadowResults = {}; // idx -> result obj
    let coachResults = {};  // idx -> coach obj
    let transHidden = false;

    const prevLink = lessonId > 1 ? `lesson-${pad2(lessonId - 1)}.html` : '#';
    const nextLink = lessonId < allLessons.length ? `lesson-${pad2(lessonId + 1)}.html` : '#';

    // Highlight vocab words inside a sentence
    const vocabMap = {};
    (lesson.vocabulary || []).forEach(v => {
      if (v.word && v.word.length >= 2) {
        vocabMap[v.word.toLowerCase()] = v;
      }
    });

    function decorateSentence(text) {
      let safe = escapeHtml(text);
      const keys = Object.keys(vocabMap).sort((a, b) => b.length - a.length);
      if (!keys.length) return safe;
      // Match whole words safely
      keys.forEach(k => {
        const escapedKey = k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const re = new RegExp(`\\b(${escapedKey}(?:s|es|ed|ing)?)\\b`, 'gi');
        safe = safe.replace(re, (m) => `<span class="vocab-hl" data-vocab="${escapeHtml(k)}" title="点击听发音并查看释义">${m}</span>`);
      });
      return safe;
    }

    const unitNames = {
      1: 'Unit 1 · 夯实基础与简单句',
      2: 'Unit 2 · 时态进阶与并列句',
      3: 'Unit 3 · 复合句与地道表达',
      4: 'Unit 4 · 复杂句与综合精读'
    };

    const guide = (global.NCE2_GUIDE && global.NCE2_GUIDE.id === lessonId) ? global.NCE2_GUIDE : null;

    root.innerHTML = `
      <header class="topbar">
        <div class="topbar-inner">
          <div class="brand-group">
            <select class="section-switcher" id="section-switcher" aria-label="切换学习板块" title="切换单词、课程、音标或雅思板块">
              <option value="words">📚 单词板块</option>
              <option value="course" selected>📖 课程板块</option>
              <option value="phonetics">🔤 音标板块</option>
              <option value="ielts">🎯 雅思8分词汇</option>
              <option value="book">📘 原版电子书</option>
            </select>
            <a class="back-btn" href="../index.html">← 全部 96 课</a>
            <div class="lesson-crumb">
              <span class="unit-pill">Unit ${lesson.unit} · L${lesson.id}</span>
              <span class="crumb-title">${escapeHtml(lesson.title)}</span>
            </div>
          </div>
          <div class="topbar-actions">
            <div class="nav-pager">
              <a class="btn btn-sm ${lessonId <= 1 ? 'disabled' : ''}" href="${prevLink}">← 上一课</a>
              <a class="btn btn-sm ${lessonId >= allLessons.length ? 'disabled' : ''}" href="${nextLink}">下一课 →</a>
            </div>
            <button class="btn btn-sm btn-soft" id="open-ai-settings">
              <span class="ai-status-dot"></span>
              <span class="ai-mode-label">AI 导师</span>
            </button>
            <div class="online-pill" title="当前同时在线学习人数">
              <span class="online-dot"></span>
              <span>在线 <strong class="online-count-num">1</strong> 人</span>
            </div>
          </div>
        </div>
      </header>

      <main class="lesson-shell">
        <section class="lesson-header-card">
          <div class="lesson-title-block">
            <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
              <span class="unit-pill">${unitNames[lesson.unit] || ('Unit ' + lesson.unit)}</span>
              ${guide && guide.grammarTag ? `<span class="unit-pill" style="background:var(--gold-soft);color:#9a5a0a;">核心语法：${escapeHtml(guide.grammarTag)}</span>` : ''}
            </div>
            <h1>Lesson ${lesson.id}: ${escapeHtml(lesson.title)}</h1>
            <p class="lesson-title-cn">${escapeHtml(lesson.cnTitle)}</p>
            ${lesson.question ? `<div class="question-banner"><strong>课前导读思考：</strong>${escapeHtml(lesson.question)}</div>` : ''}
          </div>
          <div class="lesson-progress-box">
            <div class="progress-row">
              <span>口语跟读进度</span>
              <strong id="shadow-progress-text">0 / ${lesson.sentences.length} 句</strong>
            </div>
            <div class="progress-track">
              <div class="progress-fill" id="shadow-progress-bar" style="width:0%"></div>
            </div>
            <div class="progress-row" style="margin-top:8px;margin-bottom:4px;">
              <span>已完成仿写</span>
              <strong id="imitation-count-text">0 句</strong>
            </div>
            <div class="progress-row" style="margin-bottom:0;">
              <span>课后习题</span>
              <strong id="quiz-progress-text">未作答</strong>
            </div>
          </div>
        </section>

        <nav class="quick-nav-bar" aria-label="本课模块快捷导航">
          <a class="quick-nav-pill" href="#sec-fulltext">📖 课本全文</a>
          <a class="quick-nav-pill" href="#sec-intensive">🎧 逐句精读跟读</a>
          <a class="quick-nav-pill" href="#sec-guide">📘 官方教学指导</a>
          <a class="quick-nav-pill" href="#sec-quiz">📝 官方课后习题</a>
          <a class="quick-nav-pill" href="#sec-vocab">📚 核心生词</a>
          <a class="quick-nav-pill" href="#sec-translation">🌐 参考译文</a>
        </nav>

        <div class="workspace-grid">
          <!-- LEFT COLUMN: 1. Full Textbook -> 2. Intensive Study -> 3. Official Teaching Guide -> 4. Post-Lesson Quiz -> 5. Vocab -> 6. Translation -->
          <div class="left-pane">
            <!-- 1. Full Textbook Passage -->
            <section class="panel-card" id="sec-fulltext">
              <div class="panel-header">
                <h2 class="panel-title">📖 课本原文全文（官方原声伴读）</h2>
                <span style="font-size:12px;color:var(--ink-muted);">先通读全文并听官方原声 · 点击任意句子可直接切播</span>
              </div>
              <div class="audio-toolbar">
                <button class="btn btn-sm btn-primary" id="btn-play-all">▶ 播放官方全文</button>
                <button class="btn btn-sm" id="btn-stop-all">⏸ 暂停</button>
                <select class="audio-select" id="sel-accent" title="切换官方发音版本">
                  <option value="en-GB" selected>官方英音 (1985经典版)</option>
                  <option value="en-US">官方美音原声</option>
                </select>
                <select class="audio-select" id="sel-rate" title="调节播放语速">
                  <option value="0.75">0.75x 慢速精听</option>
                  <option value="0.9">0.9x 教学语速</option>
                  <option value="1.0" selected>1.0x 官方原速</option>
                  <option value="1.15">1.15x 流利倍速</option>
                </select>
                <div class="toolbar-spacer"></div>
                <button class="btn btn-sm btn-gold" id="btn-toggle-trans">隐藏译文 (盲听)</button>
              </div>
              <div class="official-audio-row">
                <audio id="official-audio" controls preload="metadata"></audio>
                <span class="audio-status-badge" id="audio-status-badge">⏳ 加载官方原声中...</span>
              </div>
              <div class="panel-body">
                <article class="textbook-article" id="fulltext-article"></article>
              </div>
            </section>

            <!-- 2. Sentence-by-sentence Intensive Study & Shadowing -->
            <section class="panel-card" id="sec-intensive">
              <div class="panel-header">
                <h2 class="panel-title">🎧 逐句精读与发音跟读</h2>
                <span style="font-size:12px;color:var(--ink-muted);">点「官方原声」单句精听 · 点「跟读评测」测发音 · 点「AI 发音精讲」看连读</span>
              </div>
              <div class="panel-body">
                <div class="sentence-list" id="sentence-list"></div>
              </div>
            </section>

            <!-- 3. Official Teaching Guide & Grammar Notes -->
            <section class="panel-card" id="sec-guide">
              <div class="panel-header">
                <h2 class="panel-title">📘 官方教学指导与语法精讲</h2>
                <span style="font-size:12px;color:var(--ink-muted);">课文逐句注释 · 核心语法体系 · 词汇拓展 · 口语复述</span>
              </div>
              <div class="guide-tabs" id="guide-tabs"></div>
              <div class="panel-body">
                <div class="guide-prose" id="guide-content"></div>
              </div>
            </section>

            <!-- 4. Official Post-Lesson Exercises (Interactive Quiz) -->
            <section class="panel-card" id="sec-quiz">
              <div class="panel-header">
                <h2 class="panel-title">📝 官方课后习题与自测解析</h2>
                <div style="display:flex;gap:6px;align-items:center;">
                  <span class="mini-badge" id="quiz-score-badge">0 / 0</span>
                  <button class="btn btn-sm btn-soft" id="btn-quiz-show-all">显示全部解析</button>
                  <button class="btn btn-sm" id="btn-quiz-reset">重新作答</button>
                </div>
              </div>
              <div class="panel-body">
                <div class="quiz-list" id="quiz-list"></div>
              </div>
            </section>

            <section class="panel-card" id="sec-vocab">
              <div class="panel-header">
                <h2 class="panel-title">📚 核心生词与短语 (${lesson.vocabulary.length})</h2>
                <span style="font-size:12px;color:var(--ink-muted);">点击任意单词卡听标准发音</span>
              </div>
              <div class="panel-body">
                <div class="vocab-grid" id="vocab-grid"></div>
              </div>
            </section>

            <section class="panel-card" id="sec-translation">
              <div class="panel-header">
                <h2 class="panel-title">📝 参考译文</h2>
                <button class="btn btn-sm" id="btn-toggle-trans-2">显示 / 遮罩</button>
              </div>
              <div class="panel-body">
                <div class="translation-body" id="translation-body">
                  ${lesson.translation.map(p => `<p>${escapeHtml(p)}</p>`).join('')}
                </div>
              </div>
            </section>
          </div>

          <!-- RIGHT COLUMN: Sentence Imitation + AI Correction Studio -->
          <aside class="right-pane">
            <div class="studio-sticky">
              <section class="panel-card">
                <div class="panel-header">
                  <h2 class="panel-title">✍️ 句子仿写与 AI 修改解析</h2>
                  <span style="font-size:12px;color:var(--ink-muted);">照着原句骨架写自己的句子</span>
                </div>
                <div class="panel-body">
                  <div class="prompt-tabs" id="prompt-tabs"></div>
                  <div class="model-box" id="model-box"></div>

                  <textarea class="imitation-textarea" id="imitation-input"
                    placeholder="在这里输入你的英文仿写句子...（按 Ctrl + Enter 快速提交 AI 修改解析）"></textarea>

                  <div class="studio-actions">
                    <div style="display:flex;gap:6px;flex-wrap:wrap;">
                      <button class="btn btn-sm" id="btn-speak-mine">🔊 听我写的句子</button>
                      <button class="btn btn-sm" id="btn-clear-input">清空</button>
                    </div>
                    <button class="btn btn-primary" id="btn-ai-review">✨ AI 修改与解析</button>
                  </div>

                  <div id="ai-feedback-container"></div>
                </div>
              </section>

              <section class="panel-card">
                <div class="panel-header">
                  <h2 class="panel-title">🗂️ 本课仿写成长记录</h2>
                  <button class="btn btn-sm" id="btn-clear-history">清空记录</button>
                </div>
                <div class="panel-body">
                  <div class="history-list" id="imitation-history"></div>
                </div>
              </section>
            </div>
          </aside>
        </div>
      </main>
    `;

    mountAIModal(updateAIBadge);
    updateAIBadge();

    document.getElementById('open-ai-settings').addEventListener('click', openAIModal);

    const lessonSwitcher = document.getElementById('section-switcher');
    if (lessonSwitcher) {
      lessonSwitcher.addEventListener('change', () => {
        if (lessonSwitcher.value === 'words') {
          window.location.href = getWordsModuleUrl(true);
        } else if (lessonSwitcher.value === 'phonetics') {
          window.location.href = getPhoneticsModuleUrl(true);
        } else if (lessonSwitcher.value === 'ielts') {
          window.location.href = getIeltsModuleUrl(true);
        } else if (lessonSwitcher.value === 'book') {
          window.location.href = getBookModuleUrl(true);
        }
      });
    }
    initOnlineCounter();

    // Official Audio controls & Fulltext Sync
    const accentSel = document.getElementById('sel-accent');
    const rateSel = document.getElementById('sel-rate');
    const audioEl = document.getElementById('official-audio');
    const statusBadge = document.getElementById('audio-status-badge');

    // Persist user preferred accent
    const savedAccent = localStorage.getItem('nce2_accent') || 'en-GB';
    accentSel.value = savedAccent;
    global.NCE2Speech.accent = savedAccent;
    global.NCE2Speech.setRate(parseFloat(rateSel.value));

    function clearSpeakingState() {
      document.querySelectorAll('.sentence-item.speaking').forEach(el => el.classList.remove('speaking'));
      document.querySelectorAll('.fulltext-sent.active-reading').forEach(el => el.classList.remove('active-reading'));
    }

    function highlightActiveSentence(idx) {
      clearSpeakingState();
      if (idx < 0) return;
      const ft = document.querySelector(`.fulltext-sent[data-sidx="${idx}"]`);
      if (ft) ft.classList.add('active-reading');
      const card = document.querySelector(`.sentence-item[data-idx="${idx}"]`);
      if (card) card.classList.add('speaking');
    }

    function loadOfficialAudio() {
      global.NCE2Speech.loadLessonAudio(lesson.id, accentSel.value, lesson.sentences, audioEl, {
        onStatus: (state, msg) => {
          statusBadge.className = 'audio-status-badge ' + (state === 'ready' ? 'ready' : state === 'error' ? 'error' : '');
          statusBadge.textContent = (state === 'ready' ? '✓ ' : state === 'error' ? '⚠ ' : '⏳ ') + msg;
        },
        onActiveSentence: (idx) => {
          highlightActiveSentence(idx);
        }
      });
    }

    loadOfficialAudio();

    accentSel.addEventListener('change', () => {
      localStorage.setItem('nce2_accent', accentSel.value);
      global.NCE2Speech.stopSpeaking();
      clearSpeakingState();
      loadOfficialAudio();
      showToast('已切换为 ' + (accentSel.value === 'en-GB' ? '官方英音 (1985经典版)' : '官方美音原声'));
    });

    rateSel.addEventListener('change', () => {
      global.NCE2Speech.setRate(parseFloat(rateSel.value));
    });

    document.getElementById('btn-play-all').addEventListener('click', () => {
      const ok = global.NCE2Speech.playOfficialFull();
      if (!ok) {
        showToast('官方音频暂不可用，切换系统语音朗读');
        global.NCE2Speech.speak(lesson.paragraphs.join(' '));
      }
    });

    document.getElementById('btn-stop-all').addEventListener('click', () => {
      global.NCE2Speech.stopSpeaking();
      clearSpeakingState();
    });

    // Render Full Textbook Passage (preserving original paragraph structure)
    function renderFullText() {
      const articleEl = document.getElementById('fulltext-article');
      let sCursor = 0;
      const paragraphsHtml = (lesson.paragraphs || []).map(p => {
        // Collect sentences that belong to this paragraph in order
        const pNorm = p.replace(/\s+/g, ' ').trim();
        let consumed = 0;
        const spans = [];
        while (sCursor < lesson.sentences.length) {
          const s = lesson.sentences[sCursor];
          const pos = pNorm.indexOf(s, consumed);
          if (pos === -1 && spans.length > 0) break;
          if (pos === -1) {
            // Fallback: check prefix match
            const head = s.slice(0, Math.min(18, s.length));
            const pos2 = pNorm.indexOf(head, consumed);
            if (pos2 === -1 && spans.length > 0) break;
            if (pos2 !== -1) consumed = pos2 + s.length;
          } else {
            consumed = pos + s.length;
          }
          const idx = sCursor;
          spans.push(`<span class="fulltext-sent" data-sidx="${idx}" title="点击播放本句官方原声">${decorateSentence(s)}</span>`);
          sCursor++;
          if (consumed >= pNorm.length - 2) break;
        }
        return `<p>${spans.length ? spans.join(' ') : decorateSentence(p)}</p>`;
      }).join('');
      articleEl.innerHTML = paragraphsHtml;

      articleEl.addEventListener('click', (e) => {
        const vocabSpan = e.target.closest('.vocab-hl');
        if (vocabSpan) {
          e.stopPropagation();
          const key = vocabSpan.getAttribute('data-vocab');
          const info = vocabMap[key];
          global.NCE2Speech.speak(info ? info.word : vocabSpan.textContent);
          if (info) showToast(`${info.word} ${info.phonetic}  ${info.meaning}`);
          return;
        }
        const sentSpan = e.target.closest('.fulltext-sent');
        if (!sentSpan) return;
        const idx = parseInt(sentSpan.getAttribute('data-sidx'), 10);
        highlightActiveSentence(idx);
        global.NCE2Speech.playSentence(idx, lesson.sentences[idx], {
          onEnd: () => clearSpeakingState(),
          onError: () => clearSpeakingState()
        });
      });
    }

    renderFullText();

    // Translation blur toggle
    const transBody = document.getElementById('translation-body');
    const toggleTransBtn = document.getElementById('btn-toggle-trans');
    const toggleTrans = () => {
      transHidden = !transHidden;
      transBody.classList.toggle('blurred', transHidden);
      toggleTransBtn.textContent = transHidden ? '显示译文' : '隐藏译文 (盲听)';
    };
    toggleTransBtn.addEventListener('click', toggleTrans);
    document.getElementById('btn-toggle-trans-2').addEventListener('click', toggleTrans);
    transBody.addEventListener('click', () => { if (transHidden) toggleTrans(); });

    // Progress update
    function refreshProgressUI() {
      const practicedCount = Object.keys(lessonProgress.shadowScores || {}).length;
      const total = lesson.sentences.length || 1;
      const pct = Math.min(100, Math.round((practicedCount / total) * 100));
      document.getElementById('shadow-progress-text').textContent = `${practicedCount} / ${total} 句`;
      document.getElementById('shadow-progress-bar').style.width = pct + '%';
      document.getElementById('imitation-count-text').textContent = `${(lessonProgress.imitations || []).length} 句`;
    }

    // Render sentences
    function renderSentences() {
      const listEl = document.getElementById('sentence-list');
      listEl.innerHTML = lesson.sentences.map((sent, idx) => {
        const bestScore = lessonProgress.shadowScores ? lessonProgress.shadowScores[idx] : undefined;
        const isRec = activeRecIdx === idx;
        const res = shadowResults[idx];
        const coach = coachResults[idx];
        let scoreBadge = '';
        if (typeof bestScore === 'number') {
          const cls = bestScore >= 85 ? 'score-high' : bestScore >= 65 ? 'score-mid' : 'score-low';
          scoreBadge = `<span class="score-pill ${cls}">最高 ${bestScore} 分</span>`;
        }

        let shadowHtml = '';
        if (res) {
          const wordsHtml = (res.words || []).map(w => {
            const cls = w.status === 'ok' ? 'w-ok' : w.status === 'near' ? 'w-near' : 'w-miss';
            const tip = w.status === 'ok' ? '发音清晰' : w.status === 'near' ? `接近 (${w.heard || ''})，点击听标准读音` : '偏弱/漏读，点击单点纠音';
            return `<span class="w-tag ${cls}" data-speak-word="${escapeHtml(w.word)}" title="${escapeHtml(tip)}">${escapeHtml(w.word)}</span>`;
          }).join('');
          shadowHtml = `
            <div class="shadow-result">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                <strong>${res.manualOnly ? '🎙️ 原声录音已保存（可回放对比）' : `🎯 本次跟读准确度：${res.score} 分`}</strong>
                <span style="font-size:12px;color:var(--ink-muted);">点击红色/黄色单词可单独听标准发音</span>
              </div>
              <div class="shadow-words">${wordsHtml}</div>
              ${res.transcript ? `<div class="shadow-heard">识别内容：${escapeHtml(res.transcript)}</div>` : ''}
              ${res.audioUrl ? `
                <div class="shadow-audio-row">
                  <span style="font-size:12px;color:var(--ink-secondary);">我的原声回放：</span>
                  <audio controls src="${res.audioUrl}"></audio>
                </div>
              ` : ''}
            </div>
          `;
        }

        let coachHtml = '';
        if (coach) {
          coachHtml = `
            <div class="ai-coach-box">
              <h4>🎓 口语发音与连读精讲 ${coach.mode === 'online' ? '(在线 AI 名师)' : '(本地语音解析)'}</h4>
              ${coach.fallbackNotice ? `<div style="color:var(--gold);font-size:12px;margin-bottom:6px;">${escapeHtml(coach.fallbackNotice)}</div>` : ''}
              <div><strong>意群与停顿：</strong><span style="font-family:var(--font-serif);">${escapeHtml(coach.chunking)}</span></div>
              ${coach.stressWords && coach.stressWords.length ? `<div style="margin-top:4px;"><strong>重读关键词：</strong>${coach.stressWords.map(w => `<span class="mini-badge" style="margin-right:4px;">${escapeHtml(w)}</span>`).join('')}</div>` : ''}
              <div style="margin-top:6px;"><strong>连读与节奏：</strong>
                <ul class="fb-list">${(coach.linkingTips || []).map(t => `<li>${escapeHtml(t)}</li>`).join('')}</ul>
              </div>
              <div style="margin-top:6px;"><strong>重点纠音：</strong>
                <ul class="fb-list">${(coach.wordFixes || []).map(t => `<li>${escapeHtml(t)}</li>`).join('')}</ul>
              </div>
              <div style="margin-top:6px;"><strong>语调建议：</strong>${escapeHtml(coach.intonation)}</div>
            </div>
          `;
        }

        return `
          <div class="sentence-item ${typeof bestScore === 'number' ? 'practiced' : ''} ${isRec ? 'recording' : ''}" data-idx="${idx}">
            <div class="sentence-top">
              <span class="sent-index">${idx + 1}</span>
              <div class="sent-text" data-action="speak" data-idx="${idx}">${decorateSentence(sent)}</div>
            </div>
            <div class="sent-actions">
              <button class="btn btn-sm" data-action="speak" data-idx="${idx}">🔊 官方原声</button>
              <button class="btn btn-sm ${isRec ? 'btn-danger rec-active' : 'btn-accent'}" data-action="shadow" data-idx="${idx}">
                ${isRec ? '⏹ 结束跟读' : '🎙️ 跟读评测'}
              </button>
              <button class="btn btn-sm btn-soft" data-action="coach" data-idx="${idx}">✨ AI 发音精讲</button>
              <button class="btn btn-sm btn-gold" data-action="imitate" data-idx="${idx}">✍️ 仿写此句</button>
              ${scoreBadge}
            </div>
            ${shadowHtml}
            ${coachHtml}
          </div>
        `;
      }).join('');
    }

    // Event delegation on sentence list
    document.getElementById('sentence-list').addEventListener('click', async (e) => {
      // 1. Clicked a highlighted vocab word inside sentence
      const vocabSpan = e.target.closest('.vocab-hl');
      if (vocabSpan) {
        e.stopPropagation();
        const key = vocabSpan.getAttribute('data-vocab');
        const info = vocabMap[key];
        global.NCE2Speech.speak(info ? info.word : vocabSpan.textContent);
        if (info) {
          showToast(`${info.word} ${info.phonetic}  ${info.meaning}`);
        }
        return;
      }

      // 2. Clicked a word tag in shadowing evaluation
      const wordTag = e.target.closest('[data-speak-word]');
      if (wordTag) {
        global.NCE2Speech.speak(wordTag.getAttribute('data-speak-word'), { rate: 0.78 });
        return;
      }

      const target = e.target.closest('[data-action]');
      if (!target) return;
      const action = target.getAttribute('data-action');
      const idx = parseInt(target.getAttribute('data-idx'), 10);
      const sentence = lesson.sentences[idx];

      if (action === 'speak') {
        highlightActiveSentence(idx);
        global.NCE2Speech.playSentence(idx, sentence, {
          onEnd: () => clearSpeakingState(),
          onError: () => clearSpeakingState()
        });
      } else if (action === 'shadow') {
        if (activeRecIdx === idx) {
          global.NCE2Speech.finishManualShadowing();
          activeRecIdx = -1;
          renderSentences();
          return;
        }
        activeRecIdx = idx;
        renderSentences();
        showToast('请开始跟读第 ' + (idx + 1) + ' 句...');

        global.NCE2Speech.startShadowing(sentence, {
          onNotice: (msg) => showToast(msg),
          onError: (msg) => {
            showToast(msg);
            activeRecIdx = -1;
            renderSentences();
          },
          onResult: (result) => {
            activeRecIdx = -1;
            shadowResults[idx] = result;
            if (typeof result.score === 'number') {
              const prev = lessonProgress.shadowScores[idx] || 0;
              lessonProgress.shadowScores[idx] = Math.max(prev, result.score);
              saveAllProgress(allProgress);
              refreshProgressUI();
            }
            renderSentences();
          }
        });
      } else if (action === 'coach') {
        target.disabled = true;
        target.textContent = '解析中...';
        const missed = shadowResults[idx] ? shadowResults[idx].missedWords : [];
        const result = await global.NCE2AI.coachPronunciation({
          sentence,
          missedWords: missed,
          vocabList: lesson.vocabulary
        });
        coachResults[idx] = result;
        renderSentences();
      } else if (action === 'imitate') {
        customPromptSentence = sentence;
        activePromptIdx = -1;
        renderImitationStudio();
        const input = document.getElementById('imitation-input');
        input.focus();
        input.scrollIntoView({ behavior: 'smooth', block: 'center' });
        showToast('已将第 ' + (idx + 1) + ' 句载入右侧仿写工作台');
      }
    });

    // Render vocabulary grid
    document.getElementById('vocab-grid').innerHTML = lesson.vocabulary.map(v => `
      <div class="vocab-chip" data-word="${escapeHtml(v.word)}" title="点击听标准发音">
        <div class="vocab-word-row">
          <span class="vocab-word">${escapeHtml(v.word)}</span>
          <span class="vocab-phonetic">${escapeHtml(v.phonetic)}</span>
        </div>
        <div class="vocab-meaning">${escapeHtml(v.meaning)}</div>
      </div>
    `).join('');

    document.getElementById('vocab-grid').addEventListener('click', (e) => {
      const chip = e.target.closest('.vocab-chip');
      if (!chip) return;
      const w = chip.getAttribute('data-word');
      global.NCE2Speech.speak(w, { rate: 0.85 });
    });

    // ---------------- Imitation Studio ----------------
    function getActivePrompt() {
      if (activePromptIdx === -1 && customPromptSentence) {
        return {
          sourceSentence: customPromptSentence,
          pattern: '自选课文原句仿写',
          focus: '观察原句的主干结构、时态和连接词，替换主题写出你的句子',
          chinesePrompt: '请模仿这句课文原句的语序与句型，写一个属于你自己的真实场景英文句子。'
        };
      }
      return lesson.imitations[activePromptIdx] || lesson.imitations[0];
    }

    function renderImitationStudio() {
      const tabsEl = document.getElementById('prompt-tabs');
      let tabsHtml = (lesson.imitations || []).map((imp, i) => `
        <button class="prompt-tab ${activePromptIdx === i ? 'active' : ''}" data-pidx="${i}">精选句型 ${i + 1}</button>
      `).join('');
      if (customPromptSentence) {
        tabsHtml += `<button class="prompt-tab ${activePromptIdx === -1 ? 'active' : ''}" data-pidx="-1">自选课文句</button>`;
      }
      tabsEl.innerHTML = tabsHtml;

      const cur = getActivePrompt();
      const box = document.getElementById('model-box');
      if (cur) {
        box.innerHTML = `
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
            <span class="model-label">仿写原句范本</span>
            <button class="btn btn-sm" id="btn-speak-model">🔊 听原句</button>
          </div>
          <p class="model-sentence">${escapeHtml(cur.sourceSentence)}</p>
          <span class="pattern-tag">${escapeHtml(cur.pattern)}</span>
          <p class="model-tip"><strong>语法要点：</strong>${escapeHtml(cur.focus)}</p>
          <p class="model-tip"><strong>仿写任务：</strong>${escapeHtml(cur.chinesePrompt)}</p>
        `;
        document.getElementById('btn-speak-model').addEventListener('click', () => {
          global.NCE2Speech.speak(cur.sourceSentence);
        });
      }
    }

    document.getElementById('prompt-tabs').addEventListener('click', (e) => {
      const btn = e.target.closest('.prompt-tab');
      if (!btn) return;
      activePromptIdx = parseInt(btn.getAttribute('data-pidx'), 10);
      renderImitationStudio();
    });

    const inputEl = document.getElementById('imitation-input');
    const reviewBtn = document.getElementById('btn-ai-review');
    const feedbackEl = document.getElementById('ai-feedback-container');

    document.getElementById('btn-speak-mine').addEventListener('click', () => {
      const txt = inputEl.value.trim();
      if (!txt) return showToast('请先输入你的英文仿写句子');
      global.NCE2Speech.speak(txt);
    });

    document.getElementById('btn-clear-input').addEventListener('click', () => {
      inputEl.value = '';
      inputEl.focus();
    });

    async function submitImitation() {
      const userSentence = inputEl.value.trim();
      if (!userSentence) {
        showToast('请先写一句英文仿写，再提交 AI 修改解析');
        inputEl.focus();
        return;
      }
      const cur = getActivePrompt();
      reviewBtn.disabled = true;
      reviewBtn.textContent = 'AI 批改解析中...';

      const result = await global.NCE2AI.reviewImitation({
        lessonTitle: `Lesson ${lesson.id}: ${lesson.title}`,
        sourceSentence: cur ? cur.sourceSentence : lesson.sentences[0],
        pattern: cur ? cur.pattern : '',
        userSentence
      });

      reviewBtn.disabled = false;
      reviewBtn.textContent = '✨ AI 修改与解析';

      renderFeedback(result);

      // Save to history
      lessonProgress.imitations.unshift({
        time: new Date().toLocaleString('zh-CN', { hour12: false }),
        source: cur ? cur.sourceSentence : '',
        user: userSentence,
        revised: result.revisedSentence,
        score: result.score
      });
      if (lessonProgress.imitations.length > 30) {
        lessonProgress.imitations = lessonProgress.imitations.slice(0, 30);
      }
      saveAllProgress(allProgress);
      refreshProgressUI();
      renderHistory();
    }

    function renderFeedback(fb) {
      feedbackEl.innerHTML = `
        <div class="feedback-card">
          <div class="feedback-header">
            <div>
              <strong>AI 名师修改与解析</strong>
              <span style="font-size:11.5px;opacity:0.85;margin-left:6px;">${fb.mode === 'online' ? '在线大模型精批' : '本地智能引擎'}</span>
            </div>
            <div class="feedback-score-big">${fb.score} 分</div>
          </div>
          <div class="feedback-body">
            ${fb.fallbackNotice ? `<div style="color:var(--gold);font-size:12px;margin-bottom:10px;">${escapeHtml(fb.fallbackNotice)}</div>` : ''}
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
              <span class="mini-badge">语法准确 ${fb.grammarScore}</span>
              <span class="mini-badge">句型贴合 ${fb.patternScore}</span>
              <span class="mini-badge">表达地道 ${fb.naturalnessScore}</span>
            </div>

            <div class="fb-section">
              <div class="fb-label" style="display:flex;justify-content:space-between;align-items:center;">
                <span>✅ 修改后的标准句子</span>
                <button class="btn btn-sm" id="btn-speak-revised">🔊 朗读修改句</button>
              </div>
              <div class="fb-revised">${escapeHtml(fb.revisedSentence)}</div>
            </div>

            ${fb.praise ? `
              <div class="fb-section">
                <div class="fb-label">🌟 亮点肯定</div>
                <div>${escapeHtml(fb.praise)}</div>
              </div>
            ` : ''}

            <div class="fb-section">
              <div class="fb-label">🔍 逐点纠错与教学解析</div>
              <ul class="fb-list">
                ${(fb.errors || []).map(err => `<li>${escapeHtml(err)}</li>`).join('')}
              </ul>
            </div>

            ${fb.patternAnalysis ? `
              <div class="fb-section">
                <div class="fb-label">📐 句型结构拆解</div>
                <div>${escapeHtml(fb.patternAnalysis)}</div>
              </div>
            ` : ''}

            ${fb.upgradedSentence ? `
              <div class="fb-section">
                <div class="fb-label" style="display:flex;justify-content:space-between;align-items:center;">
                  <span>🚀 地道升级版</span>
                  <button class="btn btn-sm" id="btn-speak-upgraded">🔊 朗读升级句</button>
                </div>
                <div class="fb-upgraded">${escapeHtml(fb.upgradedSentence)}</div>
              </div>
            ` : ''}

            ${fb.extraExample ? `
              <div class="fb-section">
                <div class="fb-label">💡 举一反三</div>
                <div>${escapeHtml(fb.extraExample)}</div>
              </div>
            ` : ''}
          </div>
        </div>
      `;

      const spRev = document.getElementById('btn-speak-revised');
      if (spRev) spRev.addEventListener('click', () => global.NCE2Speech.speak(fb.revisedSentence));
      const spUpg = document.getElementById('btn-speak-upgraded');
      if (spUpg) spUpg.addEventListener('click', () => global.NCE2Speech.speak(fb.upgradedSentence.replace(/（.*）/g, '')));
    }

    reviewBtn.addEventListener('click', submitImitation);
    inputEl.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        submitImitation();
      }
    });

    function renderHistory() {
      const histEl = document.getElementById('imitation-history');
      const items = lessonProgress.imitations || [];
      if (!items.length) {
        histEl.innerHTML = `<div style="font-size:13px;color:var(--ink-muted);text-align:center;padding:12px 0;">暂无仿写记录，写下你的第一句英文仿写吧！</div>`;
        return;
      }
      histEl.innerHTML = items.map(it => `
        <div class="history-item">
          <div class="history-meta">
            <span>${escapeHtml(it.time)}</span>
            <strong>${it.score} 分</strong>
          </div>
          <div class="history-user">我写：${escapeHtml(it.user)}</div>
          <div class="history-fix">建议：${escapeHtml(it.revised)}</div>
        </div>
      `).join('');
    }

    document.getElementById('btn-clear-history').addEventListener('click', () => {
      if (!lessonProgress.imitations.length) return;
      lessonProgress.imitations = [];
      saveAllProgress(allProgress);
      refreshProgressUI();
      renderHistory();
      showToast('已清空本课仿写记录');
    });

    // ---------------- 3. Official Teaching Guide Tabs ----------------
    function initGuideSection() {
      const tabsEl = document.getElementById('guide-tabs');
      const contentEl = document.getElementById('guide-content');
      const sections = (guide && guide.sections && guide.sections.length) ? guide.sections.slice() : [];

      const retellCn = (guide && guide.retellCn) ? guide.retellCn : (lesson.translation || []).join('\n');
      const retellEn = (guide && guide.retellEn) ? guide.retellEn : (lesson.paragraphs || []).join(' ');

      // Always include Oral Retell tab for all 96 lessons
      sections.push({
        key: 'retell',
        title: '🗣️ 口语复述训练',
        isRetell: true
      });

      let activeKey = sections[0].key;
      let retellBlurred = true;
      let retellFeedback = null;
      let retellVoiceRec = null;

      function renderRetellFeedback(fb) {
        const box = document.getElementById('retell-ai-feedback');
        if (!box || !fb) return;
        box.innerHTML = `
          <div class="feedback-card" style="margin-top:14px;">
            <div class="feedback-header">
              <div>
                <strong>AI 口语复述纠错与解析</strong>
                <span style="font-size:11.5px;opacity:0.85;margin-left:6px;">${fb.mode === 'online' ? '在线大模型精批' : '本地智能引擎'}</span>
              </div>
              <div class="feedback-score-big">${fb.score} 分</div>
            </div>
            <div class="feedback-body">
              ${fb.mode === 'local' ? `
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding:9px 12px;margin-bottom:12px;border-radius:8px;background:var(--gold-soft);border:1px solid #f0d7a7;font-size:12.5px;color:#7c4706;">
                  <span>💡 当前为<strong>本地离线引擎</strong>（已自动检测拼写与高频语法）。接入 DeepSeek / 通义千问 / OpenAI API Key 可解锁<strong>真 AI 名师逐句精批</strong>！</span>
                  <button class="btn btn-sm btn-primary" id="btn-open-ai-from-retell">⚙️ 配置在线 AI</button>
                </div>
              ` : ''}
              ${fb.fallbackNotice ? `<div style="color:var(--gold);font-size:12px;margin-bottom:10px;">${escapeHtml(fb.fallbackNotice)}</div>` : ''}
              <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
                <span class="mini-badge">情节完整 ${fb.coverageScore}</span>
                <span class="mini-badge">语法准确 ${fb.grammarScore}</span>
                <span class="mini-badge">表达流畅 ${fb.fluencyScore}</span>
              </div>

              <div class="fb-section">
                <div class="fb-label" style="display:flex;justify-content:space-between;align-items:center;">
                  <span>✅ 纠错修改后的复述</span>
                  <button class="btn btn-sm" id="btn-speak-retell-revised">🔊 朗读修改版</button>
                </div>
                <div class="fb-revised">${escapeHtml(fb.revisedText)}</div>
              </div>

              ${fb.praise ? `
                <div class="fb-section">
                  <div class="fb-label">🌟 亮点肯定</div>
                  <div>${escapeHtml(fb.praise)}</div>
                </div>
              ` : ''}

              <div class="fb-section">
                <div class="fb-label">🔍 语法与表达逐点纠错</div>
                <ul class="fb-list">${(fb.errors || []).map(err => `<li>${escapeHtml(err)}</li>`).join('')}</ul>
              </div>

              ${fb.missingPoints && fb.missingPoints.length ? `
                <div class="fb-section">
                  <div class="fb-label">🧩 情节完整度检查</div>
                  <ul class="fb-list">${fb.missingPoints.map(p => `<li>${escapeHtml(p)}</li>`).join('')}</ul>
                </div>
              ` : ''}

              ${fb.polishedText ? `
                <div class="fb-section">
                  <div class="fb-label" style="display:flex;justify-content:space-between;align-items:center;">
                    <span>🚀 地道口语复述升级版</span>
                    <button class="btn btn-sm" id="btn-speak-retell-polished">🔊 朗读升级版</button>
                  </div>
                  <div class="fb-upgraded">${escapeHtml(fb.polishedText)}</div>
                </div>
              ` : ''}

              ${fb.speakingTips ? `
                <div class="fb-section">
                  <div class="fb-label">💡 口语表达建议</div>
                  <div>${escapeHtml(fb.speakingTips)}</div>
                </div>
              ` : ''}
            </div>
          </div>
        `;
        const b1 = document.getElementById('btn-speak-retell-revised');
        if (b1) b1.addEventListener('click', () => global.NCE2Speech.speak(fb.revisedText));
        const b2 = document.getElementById('btn-speak-retell-polished');
        if (b2) b2.addEventListener('click', () => global.NCE2Speech.speak(fb.polishedText));
        const bAi = document.getElementById('btn-open-ai-from-retell');
        if (bAi) bAi.addEventListener('click', openAIModal);
      }

      function renderGuide() {
        tabsEl.innerHTML = sections.map(s => `
          <button class="guide-tab ${s.key === activeKey ? 'active' : ''}" data-gkey="${escapeHtml(s.key)}">${escapeHtml(s.title)}</button>
        `).join('');

        const cur = sections.find(s => s.key === activeKey) || sections[0];
        if (cur.isRetell) {
          const savedDraft = lessonProgress.retellDraft || '';
          contentEl.innerHTML = `
            <div class="retell-box">
              <div class="retell-card">
                <div style="font-weight:700;color:var(--primary);margin-bottom:6px;">中文情节提示（试着看中文用自己的英语复述本课故事）</div>
                <div style="font-size:14.5px;line-height:1.85;color:var(--ink-secondary);white-space:pre-line;">${escapeHtml(retellCn)}</div>
              </div>
              <div class="retell-card">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;flex-wrap:wrap;">
                  <strong style="color:var(--accent);">英文改写复述参考（换词表达，提升口语迁移能力）</strong>
                  <div style="display:flex;gap:6px;">
                    <button class="btn btn-sm" id="btn-toggle-retell">${retellBlurred ? '👁️ 显示英文参考' : '🙈 遮罩自测'}</button>
                    <button class="btn btn-sm btn-soft" id="btn-speak-retell">🔊 朗读复述范文</button>
                  </div>
                </div>
                <div class="retell-en ${retellBlurred ? 'blurred' : ''}" id="retell-en-text">${escapeHtml(retellEn)}</div>
              </div>

              <!-- Oral Retell Practice Input + AI Correction -->
              <div class="retell-card" style="background:#ffffff;border-color:var(--border-strong);">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;flex-wrap:wrap;">
                  <strong style="color:var(--primary);">✍️ 我的英文复述作答（支持打字或语音口述）</strong>
                  <button class="btn btn-sm btn-accent" id="btn-retell-voice">🎙️ 语音输入复述</button>
                </div>
                <textarea class="imitation-textarea" id="retell-input" style="min-height:120px;"
                  placeholder="看着上面的中文情节提示，用英文完整复述这篇故事...（也可以点右上角「语音输入复述」边说边转文字，按 Ctrl + Enter 快速提交 AI 纠错解析）">${escapeHtml(savedDraft)}</textarea>
                <div class="studio-actions">
                  <div style="display:flex;gap:6px;flex-wrap:wrap;">
                    <button class="btn btn-sm" id="btn-speak-my-retell">🔊 朗读我的复述</button>
                    <button class="btn btn-sm" id="btn-clear-retell">清空</button>
                  </div>
                  <button class="btn btn-primary" id="btn-retell-ai">✨ AI 复述纠错与解析</button>
                </div>
                <div id="retell-ai-feedback"></div>
              </div>
            </div>
          `;
          const toggleBtn = document.getElementById('btn-toggle-retell');
          const enText = document.getElementById('retell-en-text');
          if (toggleBtn && enText) {
            const doToggle = () => {
              retellBlurred = !retellBlurred;
              enText.classList.toggle('blurred', retellBlurred);
              toggleBtn.textContent = retellBlurred ? '👁️ 显示英文参考' : '🙈 遮罩自测';
            };
            toggleBtn.addEventListener('click', doToggle);
            enText.addEventListener('click', () => { if (retellBlurred) doToggle(); });
          }
          const speakRetell = document.getElementById('btn-speak-retell');
          if (speakRetell) {
            speakRetell.addEventListener('click', () => global.NCE2Speech.speak(retellEn));
          }

          const retellInput = document.getElementById('retell-input');
          const retellVoiceBtn = document.getElementById('btn-retell-voice');
          const retellAiBtn = document.getElementById('btn-retell-ai');

          retellInput.addEventListener('input', () => {
            lessonProgress.retellDraft = retellInput.value;
            saveAllProgress(allProgress);
          });

          document.getElementById('btn-speak-my-retell').addEventListener('click', () => {
            const txt = retellInput.value.trim();
            if (!txt) return showToast('请先输入或口述你的英文复述');
            global.NCE2Speech.speak(txt);
          });

          document.getElementById('btn-clear-retell').addEventListener('click', () => {
            retellInput.value = '';
            lessonProgress.retellDraft = '';
            saveAllProgress(allProgress);
            retellInput.focus();
          });

          // Voice dictation into retell textarea
          retellVoiceBtn.addEventListener('click', () => {
            const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
            if (!SR) {
              showToast('当前浏览器不支持语音输入，请使用 Chrome 或 Edge，或直接打字输入。');
              return;
            }
            if (retellVoiceRec) {
              try { retellVoiceRec.stop(); } catch (e) {}
              retellVoiceRec = null;
              retellVoiceBtn.textContent = '🎙️ 语音输入复述';
              retellVoiceBtn.classList.remove('btn-danger', 'rec-active');
              retellVoiceBtn.classList.add('btn-accent');
              return;
            }
            const rec = new SR();
            retellVoiceRec = rec;
            rec.lang = global.NCE2Speech.accent || 'en-GB';
            rec.continuous = true;
            rec.interimResults = false;
            retellVoiceBtn.textContent = '⏹ 停止语音输入';
            retellVoiceBtn.classList.remove('btn-accent');
            retellVoiceBtn.classList.add('btn-danger', 'rec-active');
            showToast('请用英语开始复述，说完点击「停止语音输入」...');

            rec.onresult = (ev) => {
              let chunk = '';
              for (let i = ev.resultIndex; i < ev.results.length; i++) {
                if (ev.results[i].isFinal) chunk += ev.results[i][0].transcript + ' ';
              }
              if (chunk.trim()) {
                retellInput.value = (retellInput.value.trim() ? retellInput.value.trim() + ' ' : '') + chunk.trim();
                lessonProgress.retellDraft = retellInput.value;
                saveAllProgress(allProgress);
              }
            };
            rec.onerror = () => {
              retellVoiceRec = null;
              retellVoiceBtn.textContent = '🎙️ 语音输入复述';
              retellVoiceBtn.classList.remove('btn-danger', 'rec-active');
              retellVoiceBtn.classList.add('btn-accent');
            };
            rec.onend = () => {
              retellVoiceRec = null;
              retellVoiceBtn.textContent = '🎙️ 语音输入复述';
              retellVoiceBtn.classList.remove('btn-danger', 'rec-active');
              retellVoiceBtn.classList.add('btn-accent');
            };
            rec.start();
          });

          const doRetellReview = async () => {
            const userRetell = retellInput.value.trim();
            if (!userRetell) {
              showToast('请先输入或口述你的英文复述，再提交 AI 纠错解析');
              retellInput.focus();
              return;
            }
            retellAiBtn.disabled = true;
            retellAiBtn.textContent = 'AI 批改解析中...';
            retellFeedback = await global.NCE2AI.reviewRetell({
              lessonTitle: `Lesson ${lesson.id}: ${lesson.title}`,
              originalText: (lesson.paragraphs || []).join(' '),
              retellCn,
              retellEn,
              userRetell
            });
            retellAiBtn.disabled = false;
            retellAiBtn.textContent = '✨ AI 复述纠错与解析';
            renderRetellFeedback(retellFeedback);
          };

          retellAiBtn.addEventListener('click', doRetellReview);
          retellInput.addEventListener('keydown', (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
              e.preventDefault();
              doRetellReview();
            }
          });

          if (retellFeedback) renderRetellFeedback(retellFeedback);
        } else {
          contentEl.innerHTML = cur.html;
        }
      }

      tabsEl.addEventListener('click', (e) => {
        const btn = e.target.closest('.guide-tab');
        if (!btn) return;
        activeKey = btn.getAttribute('data-gkey');
        renderGuide();
      });

      renderGuide();
    }

    // ---------------- 4. Official Post-Lesson Interactive Quiz ----------------
    function buildFallbackQuizzes() {
      // For lessons whose source note has no MCQ block, generate 4 vocabulary & context cloze questions
      const vocab = (lesson.vocabulary || []).filter(v => v.word && v.meaning);
      const pool = vocab.slice(0, 6);
      const out = [];
      const allPool = (allLessons || []).flatMap(l => l.vocabulary || []).filter(v => v.word && v.meaning);

      pool.slice(0, 4).forEach((v) => {
        // Try to find a sentence in this lesson containing this word
        const re = new RegExp(`\\b${v.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
        const hitSent = (lesson.sentences || []).find(s => re.test(s));
        const stem = hitSent
          ? '根据课文语境选词填空：' + hitSent.replace(re, ' ______ ')
          : `选出与中文释义「${v.meaning}」对应的本课核心单词：`;

        // Pick 3 distractors
        const distractors = [];
        for (let k = 0; k < allPool.length && distractors.length < 3; k++) {
          const cand = allPool[(lesson.id * 13 + k * 7 + out.length * 5) % allPool.length];
          if (cand && cand.word.toLowerCase() !== v.word.toLowerCase() && !distractors.some(d => d.word === cand.word)) {
            distractors.push(cand);
          }
        }
        const rawOpts = [
          { text: v.word, isCorrect: true },
          ...distractors.map(d => ({ text: d.word, isCorrect: false }))
        ];
        // Deterministic shuffle by lessonId + index
        rawOpts.sort((a, b) => ((a.text.charCodeAt(0) + lesson.id + out.length) % 7) - ((b.text.charCodeAt(0) + lesson.id + out.length) % 7));
        const labels = ['A', 'B', 'C', 'D'];
        out.push({
          question: stem,
          explanation: `正确答案：${v.word} ${v.phonetic || ''}（${v.meaning}）。` + (hitSent ? `\n课文原句：${hitSent}` : ''),
          options: rawOpts.map((o, idx) => ({ label: labels[idx], text: o.text, isCorrect: o.isCorrect }))
        });
      });
      return out;
    }

    function initQuizSection() {
      const listEl = document.getElementById('quiz-list');
      const scoreBadge = document.getElementById('quiz-score-badge');
      const progressText = document.getElementById('quiz-progress-text');
      const quizzes = (guide && guide.quizzes && guide.quizzes.length) ? guide.quizzes : buildFallbackQuizzes();

      if (!lessonProgress.quizAnswers) lessonProgress.quizAnswers = {};
      let showAllAnswers = false;

      function updateQuizScoreUI() {
        let answered = 0;
        let correct = 0;
        quizzes.forEach((q, qi) => {
          const chosen = lessonProgress.quizAnswers[qi];
          if (chosen !== undefined) {
            answered++;
            if (q.options[chosen] && q.options[chosen].isCorrect) correct++;
          }
        });
        scoreBadge.textContent = `已答 ${answered}/${quizzes.length} · 正确 ${correct} 题`;
        if (progressText) {
          progressText.textContent = answered > 0 ? `${correct} / ${quizzes.length} 正确` : `共 ${quizzes.length} 题`;
        }
      }

      function renderQuizzes() {
        listEl.innerHTML = quizzes.map((q, qi) => {
          const chosen = lessonProgress.quizAnswers[qi];
          const isAnswered = chosen !== undefined || showAllAnswers;
          const optsHtml = q.options.map((opt, oi) => {
            let cls = 'quiz-opt';
            if (isAnswered) {
              cls += ' locked';
              if (opt.isCorrect) cls += ' correct';
              else if (chosen === oi && !opt.isCorrect) cls += ' wrong';
            }
            return `
              <button class="${cls}" data-qi="${qi}" data-oi="${oi}">
                <span class="quiz-opt-label">${escapeHtml(opt.label)}</span>
                <span>${escapeHtml(opt.text)}</span>
              </button>
            `;
          }).join('');

          const expHtml = isAnswered ? `
            <div class="quiz-exp">
              <strong>💡 答案解析：</strong>${escapeHtml(q.explanation || '正确答案已用绿色标出，请结合本课课文与语法精讲巩固记忆。')}
            </div>
          ` : '';

          return `
            <div class="quiz-card">
              <p class="quiz-stem">${qi + 1}. ${escapeHtml(q.question)}</p>
              <div class="quiz-options">${optsHtml}</div>
              ${expHtml}
            </div>
          `;
        }).join('');
        updateQuizScoreUI();
      }

      listEl.addEventListener('click', (e) => {
        const btn = e.target.closest('.quiz-opt');
        if (!btn || btn.classList.contains('locked')) return;
        const qi = parseInt(btn.getAttribute('data-qi'), 10);
        const oi = parseInt(btn.getAttribute('data-oi'), 10);
        lessonProgress.quizAnswers[qi] = oi;
        saveAllProgress(allProgress);
        renderQuizzes();
      });

      document.getElementById('btn-quiz-show-all').addEventListener('click', () => {
        showAllAnswers = !showAllAnswers;
        document.getElementById('btn-quiz-show-all').textContent = showAllAnswers ? '收起未答解析' : '显示全部解析';
        renderQuizzes();
      });

      document.getElementById('btn-quiz-reset').addEventListener('click', () => {
        lessonProgress.quizAnswers = {};
        showAllAnswers = false;
        document.getElementById('btn-quiz-show-all').textContent = '显示全部解析';
        saveAllProgress(allProgress);
        renderQuizzes();
        showToast('已重置本课习题，可以重新作答');
      });

      renderQuizzes();
    }

    // Initial renders
    renderSentences();
    initGuideSection();
    initQuizSection();
    renderImitationStudio();
    renderHistory();
    refreshProgressUI();
  }

  /* ---------------- Catalog Index Page Boot ---------------- */
  function initCatalogPage() {
    const root = document.getElementById('catalog-root');
    const allLessons = global.NCE2_LESSONS || [];
    if (!root || !allLessons.length) return;

    const progress = loadAllProgress();
    let activeUnit = 0; // 0 = all
    let query = '';

    // Overall stats
    let startedLessons = 0;
    let totalImitations = 0;
    let totalShadowedSentences = 0;
    allLessons.forEach(l => {
      const p = progress[l.id];
      if (p) {
        const sCount = Object.keys(p.shadowScores || {}).length;
        const iCount = (p.imitations || []).length;
        if (sCount > 0 || iCount > 0) startedLessons++;
        totalShadowedSentences += sCount;
        totalImitations += iCount;
      }
    });

    const guide = (global.NCE2_GUIDE && global.NCE2_GUIDE.id === lessonId) ? global.NCE2_GUIDE : null;

    root.innerHTML = `
      <header class="topbar">
        <div class="topbar-inner">
          <div class="brand-group">
            <select class="section-switcher" id="section-switcher" aria-label="切换学习板块" title="切换单词、课程、音标或雅思板块">
              <option value="words">📚 单词板块</option>
              <option value="course" selected>📖 课程板块</option>
              <option value="phonetics">🔤 音标板块</option>
              <option value="ielts">🎯 雅思8分词汇</option>
              <option value="book">📘 原版电子书</option>
            </select>
            <span class="unit-pill">NCE BOOK 2</span>
            <span class="crumb-title">新概念英语第二册 · 互动口语与仿写网页课件</span>
          </div>
          <div class="topbar-actions">
            <button class="btn btn-sm btn-soft" id="open-ai-settings">
              <span class="ai-status-dot"></span>
              <span class="ai-mode-label">AI 导师设置</span>
            </button>
            <div class="online-pill" title="当前同时在线学习人数">
              <span class="online-dot"></span>
              <span>在线 <strong class="online-count-num">1</strong> 人</span>
            </div>
          </div>
        </div>
      </header>

      <section class="hero">
        <div class="hero-inner">
          <div>
            <div class="hero-badge">一页一课 · 96 课完整交互课件</div>
            <h1>新概念英语第二册 · 精读 / 跟读 / 仿写工作台</h1>
            <p class="hero-sub">
              专为突破「英语口语发音」与「句子写作」打造：每课独立一页，内置英/美音逐句点读、麦克风跟读发音打分、原声回放对比、核心句型仿写与 AI 名师修改解析。
            </p>
          </div>
          <div class="hero-stats">
            <div class="stat-card">
              <div class="stat-value">96</div>
              <div class="stat-label">完整独立课页</div>
            </div>
            <div class="stat-card">
              <div class="stat-value">${startedLessons}</div>
              <div class="stat-label">已学习课次</div>
            </div>
            <div class="stat-card">
              <div class="stat-value">${totalShadowedSentences}</div>
              <div class="stat-label">已跟读句子</div>
            </div>
            <div class="stat-card">
              <div class="stat-value">${totalImitations}</div>
              <div class="stat-label">已批改仿写</div>
            </div>
          </div>
        </div>
      </section>

      <main class="catalog-wrap">
        <div class="filter-bar">
          <div class="unit-tabs" id="unit-tabs">
            <button class="unit-tab active" data-unit="0">全部 96 课</button>
            <button class="unit-tab" data-unit="1">Unit 1 (L1–24)</button>
            <button class="unit-tab" data-unit="2">Unit 2 (L25–48)</button>
            <button class="unit-tab" data-unit="3">Unit 3 (L49–72)</button>
            <button class="unit-tab" data-unit="4">Unit 4 (L73–96)</button>
          </div>
          <div class="search-box">
            <span class="search-icon">🔍</span>
            <input type="text" id="catalog-search" placeholder="搜索课号、英文标题、中文标题或生词...">
          </div>
        </div>

        <div id="catalog-sections"></div>
      </main>
    `;

    mountAIModal(updateAIBadge);
    updateAIBadge();
    document.getElementById('open-ai-settings').addEventListener('click', openAIModal);

    const catalogSwitcher = document.getElementById('section-switcher');
    if (catalogSwitcher) {
      catalogSwitcher.addEventListener('change', () => {
        if (catalogSwitcher.value === 'words') {
          window.location.href = getWordsModuleUrl(false);
        } else if (catalogSwitcher.value === 'phonetics') {
          window.location.href = getPhoneticsModuleUrl(false);
        } else if (catalogSwitcher.value === 'ielts') {
          window.location.href = getIeltsModuleUrl(false);
        } else if (catalogSwitcher.value === 'book') {
          window.location.href = getBookModuleUrl(false);
        }
      });
    }
    initOnlineCounter();

    const unitMeta = {
      1: { title: 'Unit 1 · 夯实基础与简单句', desc: 'Lesson 1 – 24 · 掌握基本语序、基础时态与核心日常表达' },
      2: { title: 'Unit 2 · 时态进阶与并列句', desc: 'Lesson 25 – 48 · 熟练运用并列连接、被动语态与多时态切换' },
      3: { title: 'Unit 3 · 复合句与地道表达', desc: 'Lesson 49 – 72 · 突破定语/状语/宾语从句，提升口语连贯度' },
      4: { title: 'Unit 4 · 复杂句与综合精读', desc: 'Lesson 73 – 96 · 驾驭复杂句型与高级句式仿写' }
    };

    function renderCatalog() {
      const container = document.getElementById('catalog-sections');
      const q = query.trim().toLowerCase();
      const filtered = allLessons.filter(l => {
        if (activeUnit !== 0 && l.unit !== activeUnit) return false;
        if (!q) return true;
        const hitTitle = (l.title || '').toLowerCase().includes(q) || (l.cnTitle || '').toLowerCase().includes(q);
        const hitNum = ('lesson ' + l.id).includes(q) || String(l.id) === q;
        const hitVocab = (l.vocabulary || []).some(v => (v.word || '').toLowerCase().includes(q));
        return hitTitle || hitNum || hitVocab;
      });

      if (!filtered.length) {
        container.innerHTML = `<div class="panel-card" style="padding:36px;text-align:center;color:var(--ink-muted);">没有找到匹配的课程，请换一个关键词试试。</div>`;
        return;
      }

      const unitsToShow = activeUnit === 0 ? [1, 2, 3, 4] : [activeUnit];
      container.innerHTML = unitsToShow.map(u => {
        const items = filtered.filter(l => l.unit === u);
        if (!items.length) return '';
        const cards = items.map(l => {
          const p = progress[l.id] || { shadowScores: {}, imitations: [] };
          const sDone = Object.keys(p.shadowScores || {}).length;
          const iDone = (p.imitations || []).length;
          return `
            <a class="lesson-card" href="lessons/lesson-${pad2(l.id)}.html">
              <div>
                <div class="lesson-card-top">
                  <span class="lesson-num">LESSON ${pad2(l.id)}</span>
                  <div class="lesson-badges">
                    ${sDone > 0 ? `<span class="mini-badge done">跟读 ${sDone}/${l.sentences.length}</span>` : ''}
                    ${iDone > 0 ? `<span class="mini-badge done">仿写 ${iDone}</span>` : ''}
                  </div>
                </div>
                <h3 class="lesson-card-en">${escapeHtml(l.title)}</h3>
                <p class="lesson-card-cn">${escapeHtml(l.cnTitle)}</p>
              </div>
              <div class="lesson-card-meta">
                <span>${l.sentences.length} 句课文 · ${l.vocabulary.length} 生词</span>
                <span style="color:var(--accent);font-weight:600;">进入学习 →</span>
              </div>
            </a>
          `;
        }).join('');

        return `
          <section class="unit-section">
            <div class="unit-heading">
              <h2>${unitMeta[u].title}</h2>
              <span>${unitMeta[u].desc}</span>
            </div>
            <div class="lesson-grid">${cards}</div>
          </section>
        `;
      }).join('');
    }

    document.getElementById('unit-tabs').addEventListener('click', (e) => {
      const tab = e.target.closest('.unit-tab');
      if (!tab) return;
      activeUnit = parseInt(tab.getAttribute('data-unit'), 10);
      document.querySelectorAll('.unit-tab').forEach(t => t.classList.toggle('active', t === tab));
      renderCatalog();
    });

    document.getElementById('catalog-search').addEventListener('input', (e) => {
      query = e.target.value;
      renderCatalog();
    });

    renderCatalog();
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('lesson-root')) {
      initLessonPage();
    } else if (document.getElementById('catalog-root')) {
      initCatalogPage();
    }
  });
})(window);
