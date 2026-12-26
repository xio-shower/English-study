/* 《Business Thinking for Designers》在线电子书
   - 自动记录阅读位置（章节 + 精确段落）与书签
   - 鼠标划词选中段落 → 旁边悬浮出现翻译输入框 → AI 批改解析
   - 自动提取错词/短语并一键写入 Google 表格（Apps Script Webhook + 一键复制兜底）
*/
(function () {
  'use strict';

  const BOOK = window.BOOK_DATA || { title: 'Business Thinking for Designers', author: 'Ryan Rumsey', chapters: [] };
  const SHEET_URL = 'https://docs.google.com/spreadsheets/d/1Ho3WWDmm6kod9JoKVz87UOcsje7fBaWclRo2QbGO9-c/edit?gid=0#gid=0';
  const DEFAULT_WEBHOOK_URL = 'https://script.google.com/macros/s/AKfycbzgUxFP-AucU2KCqXqLTX_0CQSgQY_TgW85qmr7Dht8z_U-tn6FYDbYNTTKjjjBwmUTlQ/exec';
  function isValidWebhookUrl(u) { return /^https:\/\/script\.google\.com\/macros\/s\/[^/]+\/exec(?:\?.*)?$/i.test(String(u || '').trim()); }

  const $ = (s, el) => (el || document).querySelector(s);
  const esc = s => String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
  };

  let toastTimer = null;
  function toast(msg) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  }

  /* ---------------- Persistent Reader State ---------------- */
  const posSaved = store.get('btfd_reader_pos_v1', { chapIdx: 0, blockId: '' });
  const S = {
    chapIdx: Math.min(Math.max(0, posSaved.chapIdx || 0), Math.max(0, BOOK.chapters.length - 1)),
    lastBlockId: posSaved.blockId || '',
    bookmark: store.get('btfd_bookmark_v1', null), // { chapIdx, blockId, snippet }
    notes: store.get('btfd_block_notes_v1', {}),   // { blockId: { score, ref, draft } }
    pendingRows: store.get('btfd_pending_sheet_rows_v1', []), // [{ word, translation, sentence, tip, synced }]
    webhookUrl: isValidWebhookUrl(store.get('btfd_sheet_webhook_v1', '')) ? store.get('btfd_sheet_webhook_v1', '').trim() : DEFAULT_WEBHOOK_URL,
    theme: store.get('btfd_theme_v1', 'warm'), // 'warm' | 'light' | 'dark'
    fontSize: store.get('btfd_fs_v1', 17),
    accent: store.get('btfd_accent_v1', 'uk'),
    floatSize: store.get('btfd_float_size_v1', null), // { w, h }
    sidebarOpen: false,
    // Active floating popover state
    sel: { open: false, text: '', blockId: '', rect: null, draft: '', loading: false, ai: null, err: '', syncing: false }
  };

  function applyTheme() {
    document.body.classList.remove('theme-light', 'theme-dark');
    if (S.theme === 'light') document.body.classList.add('theme-light');
    if (S.theme === 'dark') document.body.classList.add('theme-dark');
    document.documentElement.style.setProperty('--fs', S.fontSize + 'px');
  }
  applyTheme();

  function savePos(chapIdx, blockId) {
    S.chapIdx = chapIdx;
    if (blockId) S.lastBlockId = blockId;
    store.set('btfd_reader_pos_v1', { chapIdx: S.chapIdx, blockId: S.lastBlockId, ts: Date.now() });
  }

  /* ---------------- Collected Mistake Words Highlighter (Theme Blue) ---------------- */
  const SHEET_CSV_URL = 'https://docs.google.com/spreadsheets/d/1Ho3WWDmm6kod9JoKVz87UOcsje7fBaWclRo2QbGO9-c/export?format=csv&gid=0';
  const COLLECTED_CACHE_KEY = 'btfd_collected_words_v1';
  const MASTERED_TERMS_KEY = 'btfd_mastered_terms_v1';
  const masteredTerms = new Set(store.get(MASTERED_TERMS_KEY, []));
  function saveMasteredTerms() {
    store.set(MASTERED_TERMS_KEY, Array.from(masteredTerms));
  }
  const STOP_WORDS = new Set(['a','an','the','of','to','in','on','at','by','or','and','for','is','are','was','were','be','as','it','if','no','so','do','up','we','he','she','my','our','your','this','that','with','from','into','than','then','over','just','more','some','such','very','also']);
  let collectedMap = new Map(); // lowerTerm -> translation
  let collectedRegex = null;

  function parseCsvRows(text) {
    const rows = [];
    let row = [], cell = '', inQ = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (inQ) {
        if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; }
        else if (ch === '"') inQ = false;
        else cell += ch;
      } else {
        if (ch === '"') inQ = true;
        else if (ch === ',') { row.push(cell); cell = ''; }
        else if (ch === '\n') { row.push(cell.replace(/\r$/, '')); rows.push(row); row = []; cell = ''; }
        else cell += ch;
      }
    }
    if (cell || row.length) { row.push(cell.replace(/\r$/, '')); rows.push(row); }
    return rows;
  }

  function cleanTermForMatch(raw) {
    return String(raw || '')
      .replace(/\[[^\]]*\]/g, ' ')
      .replace(/（[^）]*）/g, ' ')
      .replace(/\([^)]*\)/g, ' ')
      .replace(/\/[^/]*\//g, ' ')
      .replace(/\s*\.\.\.\s*/g, ' ')
      .replace(/[\u4e00-\u9fff]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9]+$/g, '');
  }

  function buildCollectedMatcher(items) {
    collectedMap = new Map();
    const terms = [];
    const seen = new Set();
    for (const it of (items || [])) {
      const rawW = String(it.w || '').trim();
      const trans = String(it.t || '').trim();
      // Split slash-separated alternatives like "for-profit / non-profit"
      const parts = rawW.split(/\s*\/\s*/);
      for (const p of parts) {
        const cleaned = cleanTermForMatch(p);
        if (!cleaned || cleaned.length < 3) continue;
        const low = cleaned.toLowerCase();
        if (STOP_WORDS.has(low)) continue;
        // Skip placeholder-only or too-long sentence entries
        if (!/[a-z]/.test(low) || cleaned.split(' ').length > 8) continue;
        if (!seen.has(low)) {
          seen.add(low);
          terms.push(cleaned);
          collectedMap.set(low, trans);
        }
      }
    }
    // Longest phrases first so multi-word matches win over partial single words
    terms.sort((a, b) => b.length - a.length);
    if (!terms.length) { collectedRegex = null; return; }
    const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+');
    collectedRegex = new RegExp('\\b(' + terms.map(escRe).join('|') + ')\\b', 'gi');
  }

  function highlightCollected(text) {
    if (!collectedRegex || !text) return esc(text);
    const src = String(text);
    let out = '', last = 0;
    collectedRegex.lastIndex = 0;
    let m;
    while ((m = collectedRegex.exec(src)) !== null) {
      if (m.index > last) out += esc(src.slice(last, m.index));
      const matched = m[0];
      const key = matched.replace(/\s+/g, ' ').toLowerCase();
      const trans = collectedMap.get(key) || '';
      const isMastered = masteredTerms.has(key);
      const tip = isMastered
        ? (trans ? `已掌握（双击恢复标记） · ${trans}` : '已掌握（双击恢复标记）')
        : (trans ? `已收录（双击标记已掌握） · ${trans}` : '错题本已收录（双击标记已掌握）');
      out += `<mark class="bk-collected${isMastered ? ' is-mastered' : ''}" data-term="${esc(key)}" title="${esc(tip)}">${esc(matched)}</mark>`;
      last = m.index + matched.length;
      if (m.index === collectedRegex.lastIndex) collectedRegex.lastIndex++;
    }
    if (last < src.length) out += esc(src.slice(last));
    return out;
  }

  function loadCollectedWords() {
    const cached = store.get(COLLECTED_CACHE_KEY, null);
    if (cached && Array.isArray(cached.items) && cached.items.length) {
      buildCollectedMatcher(cached.items);
    }
    fetch(SHEET_CSV_URL, { cache: 'no-store' })
      .then(r => r.ok ? r.text() : Promise.reject(new Error('CSV fetch failed')))
      .then(csv => {
        const rows = parseCsvRows(csv);
        const items = [];
        for (let i = 2; i < rows.length; i++) {
          const w = (rows[i][0] || '').trim();
          const t = (rows[i][1] || '').trim();
          if (w) items.push({ w, t });
        }
        if (items.length) {
          const prevLen = cached && Array.isArray(cached.items) ? cached.items.length : 0;
          store.set(COLLECTED_CACHE_KEY, { items, ts: Date.now() });
          buildCollectedMatcher(items);
          // Re-render paragraphs to show highlights (without resetting scroll position)
          if (!prevLen || prevLen !== items.length) {
            const y = window.scrollY;
            renderMain();
            window.scrollTo(0, y);
          }
        }
      })
      .catch(() => {});
  }

  /* ---------------- Audio ---------------- */
  function speak(text) {
    if (!text) return;
    if ('speechSynthesis' in window) {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      const lang = S.accent === 'uk' ? 'en-GB' : 'en-US';
      u.lang = lang; u.rate = 0.92;
      const vs = speechSynthesis.getVoices();
      const v = vs.find(x => x.lang === lang && /Natural|Online|Google/i.test(x.name)) || vs.find(x => x.lang === lang) || vs.find(x => /^en/.test(x.lang));
      if (v) u.voice = v;
      speechSynthesis.speak(u);
    }
  }
  if ('speechSynthesis' in window) speechSynthesis.getVoices();

  /* ---------------- Shared AI Caller (Vercel 60s Proxy) ---------------- */
  const CFG_KEY = 'nce2_ai_config_v1';
  const WORDS_CFG_KEY = 'danci_tts_config_v1';
  const DEFAULT_AI = { preset: 'bandao', baseUrl: 'https://sub.bandaoapi.com/v1', model: 'deepseek-v4.1-flash', apiKey: 'sk-6abe6f41c66a11f5260c52c5dfa24cbbe272f8b29938a3cef976146973255ce5' };
  function getAiCfg() {
    const c = store.get(CFG_KEY, null);
    if (c && c.apiKey && c.apiKey.trim()) return c;
    const w = store.get(WORDS_CFG_KEY, null);
    if (w && w.openaiApiKey && w.openaiApiKey.trim()) {
      return { baseUrl: (w.openaiBaseUrl || DEFAULT_AI.baseUrl).trim(), model: (w.openaiChatModel || DEFAULT_AI.model).trim(), apiKey: w.openaiApiKey.trim() };
    }
    return { ...DEFAULT_AI };
  }
  async function callLLM(messages) {
    const c = getAiCfg();
    const base = c.baseUrl.replace(/\/+$/, '');
    const body = JSON.stringify({ model: c.model, messages, temperature: 0.3 });
    const auth = 'Bearer ' + c.apiKey.trim();
    const endpoints = [];
    if (location.protocol === 'http:' || location.protocol === 'https:') {
      if (!/\.github\.io$/i.test(location.hostname)) endpoints.push('/api/ai/chat/completions');
      if (!/english-study-puce\.vercel\.app/i.test(location.hostname)) endpoints.push('https://english-study-puce.vercel.app/api/ai/chat/completions');
    }
    for (const ep of endpoints) {
      try {
        const r = await fetch(ep, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: auth, 'X-Target-Base': base }, body });
        if (r.ok) { const j = await r.json(); return j.choices[0].message.content; }
        if (r.status !== 404 && r.status !== 405) {
          throw new Error('API ' + r.status + ': ' + (await r.text()).slice(0, 180));
        }
      } catch (err) {
        if (/^API \d+/.test(err.message)) throw err;
      }
    }
    const r = await fetch(base + '/chat/completions', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: auth }, body });
    if (!r.ok) throw new Error('API ' + r.status + ': ' + (await r.text()).slice(0, 180));
    const j = await r.json();
    return j.choices[0].message.content;
  }
  function parseJson(raw) {
    if (!raw) return null;
    const s = String(raw).trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
    try { return JSON.parse(s); } catch {}
    const m = s.match(/\{[\s\S]*\}/);
    if (m) { try { return JSON.parse(m[0]); } catch {} }
    return null;
  }

  /* ---------------- Google Sheets Sync ---------------- */
  const APPS_SCRIPT_CODE = `function doPost(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  var raw = (e && e.postData && e.postData.contents) ? e.postData.contents : "{}";
  var data = JSON.parse(raw);
  if (data.action === "ping") {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: true, ping: true, sheet: sheet.getName(), lastRow: sheet.getLastRow() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
  var rows = data.rows || [];
  var added = 0;
  for (var i = 0; i < rows.length; i++) {
    var r = rows[i];
    if (!r.word) continue;
    sheet.appendRow([r.word || "", r.translation || "", r.sentence || "", r.tip || ""]);
    added++;
  }
  return ContentService
    .createTextOutput(JSON.stringify({ ok: true, added: added, lastRow: sheet.getLastRow() }))
    .setMimeType(ContentService.MimeType.JSON);
}`;

  async function pushRowsToGoogleSheet(rows, action) {
    if (!S.webhookUrl) throw new Error('NO_WEBHOOK');
    const endpoints = [];
    if (!/\.github\.io$/i.test(location.hostname)) endpoints.push('/api/sheets/append');
    if (!/english-study-puce\.vercel\.app/i.test(location.hostname)) endpoints.push('https://english-study-puce.vercel.app/api/sheets/append');
    const payload = JSON.stringify({ webhookUrl: S.webhookUrl, action: action || 'append', rows: rows || [] });
    for (const ep of endpoints) {
      let r;
      try {
        r = await fetch(ep, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: payload
        });
      } catch (e) {
        continue;
      }
      if (r.status === 404 || r.status === 405) continue;
      let data = null;
      try { data = await r.json(); } catch {}
      if (!r.ok || (data && data.ok === false)) {
        throw new Error((data && data.error) ? data.error : ('HTTP ' + r.status));
      }
      return data || { ok: true, added: (rows || []).length };
    }
    throw new Error('无法连接表格写入代理接口，请检查网络后重试');
  }

  function copyRowsAsTSV(rows) {
    const tsv = rows.map(r => [r.word, r.translation, r.sentence, r.tip].map(x => String(x || '').replace(/[\t\r\n]+/g, ' ').trim()).join('\t')).join('\n');
    navigator.clipboard.writeText(tsv).then(() => toast('已复制 ' + rows.length + ' 条错词，打开 Google 表格末尾 Ctrl+V 即可粘贴成 4 列！')).catch(() => prompt('请手动复制以下内容（制表符分隔，可直接粘贴到表格）：', tsv));
  }

  function addPendingRows(rows, markSynced) {
    const exist = new Set(S.pendingRows.map(r => (r.word || '').toLowerCase()));
    rows.forEach(r => {
      const k = (r.word || '').toLowerCase();
      if (!k) return;
      if (!exist.has(k)) {
        S.pendingRows.unshift({ ...r, synced: !!markSynced, ts: Date.now() });
        exist.add(k);
      } else if (markSynced) {
        const hit = S.pendingRows.find(x => (x.word || '').toLowerCase() === k);
        if (hit) hit.synced = true;
      }
    });
    store.set('btfd_pending_sheet_rows_v1', S.pendingRows);
  }

  /* ---------------- Floating Popover Positioning, Drag, Resize & Rendering ---------------- */
  const floatEl = $('#float-studio');
  let floatDragged = false;
  let dragState = null;
  let resizeState = null;

  function applySavedFloatSize() {
    if (S.floatSize && S.floatSize.h) {
      const vw = window.innerWidth, vh = window.innerHeight;
      const w = Math.max(320, Math.min(S.floatSize.w || 460, vw - 16));
      const h = Math.max(260, Math.min(S.floatSize.h, vh - 24));
      floatEl.style.width = Math.round(w) + 'px';
      floatEl.style.height = Math.round(h) + 'px';
    } else {
      floatEl.style.width = '';
      floatEl.style.height = '';
    }
  }

  function clampFloatToViewport() {
    if (!S.sel.open || floatEl.classList.contains('hidden')) return;
    const vw = window.innerWidth, vh = window.innerHeight;
    if (floatEl.style.height) {
      const ch = Math.max(260, Math.min(parseFloat(floatEl.style.height), vh - 24));
      floatEl.style.height = Math.round(ch) + 'px';
    }
    if (floatEl.style.width) {
      const cw = Math.max(320, Math.min(parseFloat(floatEl.style.width), vw - 16));
      floatEl.style.width = Math.round(cw) + 'px';
    }
    const r = floatEl.getBoundingClientRect();
    const w = r.width || Math.min(460, vw * 0.94);
    const h = Math.min(r.height || 360, vh - 24);
    const curLeft = parseFloat(floatEl.style.left);
    const curTop = parseFloat(floatEl.style.top);
    const left = Math.max(8, Math.min(Number.isFinite(curLeft) ? curLeft : (vw - w - 16), vw - w - 8));
    const top = Math.max(8, Math.min(Number.isFinite(curTop) ? curTop : 64, Math.max(8, vh - h - 8)));
    floatEl.style.left = Math.round(left) + 'px';
    floatEl.style.top = Math.round(top) + 'px';
  }

  function positionFloat(rect) {
    applySavedFloatSize();
    const vw = window.innerWidth, vh = window.innerHeight;
    const fw = (S.floatSize && S.floatSize.w) ? Math.min(S.floatSize.w, vw - 16) : Math.min(460, vw * 0.94);
    const estH = (S.floatSize && S.floatSize.h) ? Math.min(S.floatSize.h, vh - 24) : Math.min(580, vh - 40);
    let left, top;
    if (vw >= 1120 && rect) {
      const rightSpace = vw - rect.right;
      if (rightSpace >= fw + 20) {
        left = rect.right + 14;
        top = Math.max(64, Math.min(rect.top - 10, vh - estH - 16));
      } else {
        left = vw - fw - 16;
        top = Math.max(64, Math.min(rect.top - 10, vh - estH - 16));
      }
    } else if (rect) {
      left = Math.max(12, Math.min(rect.left, vw - fw - 12));
      top = Math.max(64, Math.min(rect.top, vh - estH - 16));
    } else {
      left = Math.max(12, vw - fw - 20);
      top = 68;
    }
    floatEl.style.left = Math.round(left) + 'px';
    floatEl.style.top = Math.round(Math.max(12, top)) + 'px';
    requestAnimationFrame(clampFloatToViewport);
  }

  // Drag floating popover by its blue header (.fs-head) OR resize from bottom-right corner (.fs-resizer)
  floatEl.addEventListener('pointerdown', e => {
    const resizer = e.target.closest('.fs-resizer');
    if (resizer) {
      e.preventDefault();
      e.stopPropagation();
      const rect = floatEl.getBoundingClientRect();
      resizeState = {
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        origW: rect.width,
        origH: rect.height,
        left: rect.left,
        top: rect.top
      };
      try { resizer.setPointerCapture(e.pointerId); } catch {}
      return;
    }
    const head = e.target.closest('.fs-head');
    if (!head || e.target.closest('button')) return;
    e.preventDefault();
    const rect = floatEl.getBoundingClientRect();
    dragState = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      origLeft: rect.left,
      origTop: rect.top
    };
    floatDragged = true;
    head.classList.add('dragging');
    try { head.setPointerCapture(e.pointerId); } catch {}
  });
  window.addEventListener('pointermove', e => {
    if (resizeState && e.pointerId === resizeState.pointerId) {
      const vw = window.innerWidth, vh = window.innerHeight;
      const maxW = Math.max(320, vw - resizeState.left - 8);
      const maxH = Math.max(260, vh - resizeState.top - 8);
      const newW = Math.max(320, Math.min(maxW, resizeState.origW + (e.clientX - resizeState.startX)));
      const newH = Math.max(260, Math.min(maxH, resizeState.origH + (e.clientY - resizeState.startY)));
      floatEl.style.width = Math.round(newW) + 'px';
      floatEl.style.height = Math.round(newH) + 'px';
      S.floatSize = { w: Math.round(newW), h: Math.round(newH) };
      return;
    }
    if (!dragState || e.pointerId !== dragState.pointerId) return;
    const vw = window.innerWidth, vh = window.innerHeight;
    const r = floatEl.getBoundingClientRect();
    const w = r.width || Math.min(460, vw * 0.94);
    const h = Math.min(r.height || 300, vh - 24);
    const nextLeft = Math.max(8, Math.min(dragState.origLeft + (e.clientX - dragState.startX), vw - w - 8));
    const nextTop = Math.max(8, Math.min(dragState.origTop + (e.clientY - dragState.startY), Math.max(8, vh - h - 8)));
    floatEl.style.left = Math.round(nextLeft) + 'px';
    floatEl.style.top = Math.round(nextTop) + 'px';
  });
  function endDrag(e) {
    if (resizeState && (!e || e.pointerId === undefined || e.pointerId === resizeState.pointerId)) {
      if (S.floatSize) store.set('btfd_float_size_v1', S.floatSize);
      resizeState = null;
    }
    if (!dragState) return;
    if (e && e.pointerId !== undefined && e.pointerId !== dragState.pointerId) return;
    const head = floatEl.querySelector('.fs-head');
    if (head) head.classList.remove('dragging');
    dragState = null;
  }
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);
  window.addEventListener('resize', clampFloatToViewport);

  function openFloatForSelection(text, blockId, rect) {
    floatDragged = false;
    S.sel = {
      open: true,
      text: text.trim(),
      blockId: blockId || '',
      rect: rect || null,
      draft: (blockId && S.notes[blockId] && S.notes[blockId].draft) ? S.notes[blockId].draft : '',
      loading: false,
      ai: (blockId && S.notes[blockId] && S.notes[blockId].ai) ? S.notes[blockId].ai : null,
      err: '',
      syncing: false
    };
    renderFloat();
    positionFloat(rect);
    const ta = $('#fs-ta');
    if (ta) setTimeout(() => ta.focus(), 50);
  }

  function closeFloat() {
    S.sel.open = false;
    floatDragged = false;
    floatEl.classList.add('hidden');
  }

  function renderFloat() {
    if (!S.sel.open) { floatEl.classList.add('hidden'); return; }
    floatEl.classList.remove('hidden');
    const st = S.sel;
    const mistakes = st.ai && Array.isArray(st.ai.mistakes) ? st.ai.mistakes : [];
    let h = `<div class="fs-head" title="按住此处可拖动浮层">
      <span class="fs-head-title">✍️ 划词翻译 · AI 批改 & 错词入表<span class="fs-head-hint">（按住可拖动）</span></span>
      <button type="button" data-fs="close">✕ 关闭</button>
    </div><div class="fs-body">`;
    h += `<div class="fs-src">${esc(st.text)}</div>`;
    h += `<div class="fs-btns"><button type="button" data-fs="speak" style="font-size:12px">🔊 朗读选中内容</button>
      ${st.blockId ? `<button type="button" data-fs="bookmark" style="font-size:12px">🔖 标记书签</button>` : ''}</div>`;
    h += `<textarea id="fs-ta" class="fs-ta" placeholder="输入你对上面这段英文的中文翻译（Ctrl+Enter 快速提交 AI 批改）...">${esc(st.draft)}</textarea>`;
    h += `<div class="fs-btns">
      <button type="button" class="pri" data-fs="grade" ${st.loading ? 'disabled' : ''}>${st.loading ? '🤖 AI 批改与提取错词中…' : '🤖 AI 批改并提取错词'}</button>
      <button type="button" data-fs="ref" ${st.loading ? 'disabled' : ''}>📖 直接解析参考译文</button>
    </div>`;

    if (st.err) h += `<div class="ai-fix">${esc(st.err)}</div>`;

    if (st.ai) {
      const a = st.ai;
      h += `<div class="ai-card">`;
      if (typeof a.score === 'number') {
        h += `<div class="ai-score"><span class="ai-sc-num">${a.score} 分</span><span style="font-size:12.5px;color:var(--mute)">${esc(a.summary || '')}</span></div>`;
      } else if (a.summary) {
        h += `<div style="font-size:13px;color:var(--mute);margin-bottom:6px">${esc(a.summary)}</div>`;
      }
      if (a.reference) {
        h += `<div class="ai-ref"><b>参考译文：</b>${esc(a.reference)}</div>`;
      }
      if (Array.isArray(a.fixes) && a.fixes.length) {
        h += a.fixes.map(f => `<div class="ai-fix">✘ ${esc(f.yours || f.source || '')} → <b>✔ ${esc(f.better || '')}</b><br><span style="color:#475569">${esc(f.reason || '')}</span></div>`).join('');
      }
      if (mistakes.length) {
        h += `<div style="margin-top:8px;font-weight:700;font-size:13px">📌 提取的错词 / 重点短语（勾选后点底部按钮写入表格）：</div><div class="mistake-list">` +
          mistakes.map((m, mi) => `<label class="m-row"><input type="checkbox" class="m-chk" data-mi="${mi}" checked><div>
            <div class="m-word">${esc(m.word)}</div>
            <div><b>释义：</b>${esc(m.translation)}</div>
            <div style="color:#475569;margin-top:2px"><b>雅思复用：</b>${esc(m.tip || '')}</div>
          </div></label>`).join('') + `</div>`;
      }
      h += `</div>`;
    }
    h += `</div>`;
    // Pinned footer with bottom-right resize handle
    h += `<div class="fs-foot">`;
    if (mistakes.length) {
      h += `<button type="button" class="pri" data-fs="push-sheet" ${st.syncing ? 'disabled' : ''}>${st.syncing ? '☁️ 写入中…' : (S.webhookUrl ? '📥 一键写入 Google 表格' : '📥 加入到 Google 表格')}</button>
        <button type="button" data-fs="copy-tsv">📋 复制为表格行</button>`;
    } else {
      h += `<span style="font-size:12px;color:var(--mute)">拖拽右下角可自由调整浮层宽高</span>`;
    }
    h += `<div class="fs-resizer" title="拖拽调整大小"></div></div>`;
    floatEl.innerHTML = h;
    const ta = $('#fs-ta');
    if (ta) ta.addEventListener('input', () => { S.sel.draft = ta.value; });
    requestAnimationFrame(clampFloatToViewport);
  }

  async function runFloatAI(refOnly) {
    const ta = $('#fs-ta');
    if (ta) S.sel.draft = ta.value;
    if (!refOnly && (!S.sel.draft || S.sel.draft.trim().length < 2)) {
      S.sel.err = '请先输入你的中文翻译，或点击「直接解析参考译文」。';
      renderFloat(); return;
    }
    S.sel.loading = true; S.sel.err = ''; renderFloat();
    try {
      const sys = refOnly
        ? '你是资深英语商业阅读与雅思名师。请严格返回合法 JSON：{"summary":"一句话点明核心句意","reference":"信达雅中文参考译文","mistakes":[{"word":"英文核心词或短语","translation":"精准中文释义","sentence":"该词所在的英文原句","tip":"【写作/口语·话题】一句雅思高分复用英文例句"}]}。mistakes 挑出 2-4 个最值得记入单词本的高价值词汇或搭配。'
        : '你是资深英语精读与雅思翻译名师。请批改学生对《Business Thinking for Designers》选段的中文翻译，并自动挑出学生译错、漏译或理解偏差的英文单词/短语。严格返回合法 JSON：{"score":82,"summary":"2句话总评","reference":"信达雅中文参考译文","fixes":[{"yours":"学生原译错处","better":"建议改译","reason":"原因解析"}],"mistakes":[{"word":"学生译错或漏译的英文词/短语","translation":"书中准确中文义（可括号注明非“误译”）","sentence":"该词所在的英文原句","tip":"【写作/口语·话题】一句雅思高分复用英文例句"}]}。';
      const user = refOnly
        ? `英文选段：\n${S.sel.text}`
        : `英文选段：\n${S.sel.text}\n\n学生中文翻译：\n${S.sel.draft}`;
      const raw = await callLLM([{ role: 'system', content: sys }, { role: 'user', content: user }]);
      const parsed = parseJson(raw);
      if (!parsed) throw new Error('AI 返回格式解析失败，请重试');
      S.sel.ai = parsed;
      if (S.sel.blockId) {
        S.notes[S.sel.blockId] = { score: parsed.score, ref: parsed.reference, draft: S.sel.draft, ai: parsed };
        store.set('btfd_block_notes_v1', S.notes);
        renderMain();
      }
    } catch (e) {
      S.sel.err = 'AI 请求失败：' + e.message;
    }
    S.sel.loading = false;
    renderFloat();
  }

  async function handlePushCheckedMistakes(copyOnly) {
    const a = S.sel.ai;
    if (!a || !Array.isArray(a.mistakes)) return;
    const chks = Array.from(floatEl.querySelectorAll('.m-chk:checked')).map(el => +el.dataset.mi);
    const rows = chks.map(i => a.mistakes[i]).filter(Boolean).map(m => ({
      word: String(m.word || '').trim(),
      translation: String(m.translation || '').trim(),
      sentence: String(m.sentence || S.sel.text).trim(),
      tip: String(m.tip || '').trim()
    }));
    if (!rows.length) { toast('请至少勾选 1 个错词'); return; }
    if (copyOnly) {
      addPendingRows(rows, false);
      copyRowsAsTSV(rows);
      renderTopOnly();
      return;
    }
    if (!S.webhookUrl) {
      addPendingRows(rows, false);
      copyRowsAsTSV(rows);
      openSheetModal(true);
      renderTopOnly();
      return;
    }
    S.sel.syncing = true; renderFloat();
    try {
      const res = await pushRowsToGoogleSheet(rows);
      addPendingRows(rows, true);
      toast(`✅ 已自动写入 ${res.added || rows.length} 条错词到 Google 表格！`);
      renderTopOnly();
    } catch (e) {
      addPendingRows(rows, false);
      S.sel.err = '写入 Google 表格失败：' + e.message + '（已暂存到本地错词队列，可点「复制为表格行」手动粘贴）';
    }
    S.sel.syncing = false; renderFloat();
  }

  /* ---------------- Modals: Google Sheets Sync & Pending Queue ---------------- */
  function openSheetModal(fromPush) {
    const unsynced = S.pendingRows.filter(r => !r.synced);
    const d = document.createElement('div');
    d.className = 'modal';
    d.innerHTML = `<div class="mbox">
      <h3>📊 Google 表格自动写入设置</h3>
      ${fromPush ? '<div class="blk-note" style="margin-bottom:10px">✔ 刚才的错词已暂存并复制到剪贴板！配好下面 1 次自动写入链接后，以后点按钮会直接追加到你的 Google 表格末尾。</div>' : ''}
      <p style="font-size:13.5px;color:var(--mute);margin:4px 0 10px">目标表格：<a href="${SHEET_URL}" target="_blank" rel="noopener">打开《Business Thinking for Designers》错题词汇表格 ↗</a></p>
      <label>Google Apps Script Web App URL（配置一次永久生效）
        <input id="wh-in" placeholder="https://script.google.com/macros/s/.../exec" value="${esc(S.webhookUrl)}">
      </label>
      <div class="fs-btns" style="margin-top:8px">
        <button class="pri" data-sm="save">保存链接</button>
        <button data-sm="test">🧪 测试连接</button>
        ${unsynced.length ? `<button class="ok" data-sm="flush">☁️ 立即写入待同步的 ${unsynced.length} 条错词</button>` : ''}
        ${S.pendingRows.length ? `<button data-sm="copy-all">📋 复制全部待同步 (${unsynced.length || S.pendingRows.length} 条)</button>` : ''}
        <button data-sm="close">关闭</button>
      </div>
      <div id="sm-st" style="margin-top:8px;font-size:13px"></div>
      <hr style="border:none;border-top:1px solid var(--line);margin:14px 0">
      <div style="font-size:13px;font-weight:700">30 秒开通自动写入步骤（只需操作一次）：</div>
      <ol style="font-size:12.5px;color:var(--mute);padding-left:18px;margin:6px 0">
        <li>打开上面的 Google 表格，点顶部菜单 <b>扩展程序 → Apps Script</b>。</li>
        <li>清空默认代码，粘贴下面这段脚本并保存：</li>
      </ol>
      <div class="codebox">${esc(APPS_SCRIPT_CODE)}</div>
      <button data-sm="copy-code" style="font-size:12px">📋 一键复制脚本代码</button>
      <ol start="3" style="font-size:12.5px;color:var(--mute);padding-left:18px;margin:6px 0">
        <li>点右上角 <b>部署 → 新建部署 → 类型选「Web 应用」→ 谁可以访问选「任何人」→ 部署</b>。</li>
        <li>复制生成的 <code>https://script.google.com/macros/s/.../exec</code> 粘贴到上面输入框保存即可！</li>
      </ol>
    </div>`;
    document.body.appendChild(d);
    d.onclick = async e => {
      const m = e.target.dataset.sm;
      if (e.target === d || m === 'close') { d.remove(); return; }
      if (m === 'copy-code') { navigator.clipboard.writeText(APPS_SCRIPT_CODE).then(() => toast('已复制 Apps Script 代码')); }
      if (m === 'save') {
        S.webhookUrl = ($('#wh-in', d).value || '').trim();
        store.set('btfd_sheet_webhook_v1', S.webhookUrl);
        $('#sm-st', d).textContent = '已保存 ✔';
        renderTopOnly();
      }
      if (m === 'test') {
        S.webhookUrl = ($('#wh-in', d).value || '').trim();
        store.set('btfd_sheet_webhook_v1', S.webhookUrl);
        $('#sm-st', d).textContent = '正在测试连接 Google Apps Script…';
        try {
          const res = await pushRowsToGoogleSheet([], 'ping');
          $('#sm-st', d).innerHTML = `<span style="color:#16a34a;font-weight:700">✅ 连接成功！${res.sheet ? `表格「${esc(res.sheet)}」当前共 ${res.lastRow} 行。` : ''}</span>`;
        } catch (err) {
          $('#sm-st', d).innerHTML = `<span style="color:#dc2626;font-weight:700">❌ 连接失败：${esc(err.message)}</span>`;
        }
      }
      if (m === 'copy-all') {
        const list = unsynced.length ? unsynced : S.pendingRows;
        copyRowsAsTSV(list);
      }
      if (m === 'flush') {
        S.webhookUrl = ($('#wh-in', d).value || '').trim();
        store.set('btfd_sheet_webhook_v1', S.webhookUrl);
        $('#sm-st', d).textContent = '正在写入 Google 表格…';
        try {
          const res = await pushRowsToGoogleSheet(unsynced);
          S.pendingRows.forEach(r => { r.synced = true; });
          store.set('btfd_pending_sheet_rows_v1', S.pendingRows);
          $('#sm-st', d).textContent = `✅ 成功写入 ${res.added || unsynced.length} 条错词到 Google 表格！`;
          renderTopOnly();
        } catch (err) {
          $('#sm-st', d).textContent = '❌ 失败：' + err.message;
        }
      }
    };
  }

  /* ---------------- Main Reader Render ---------------- */
  const app = $('#app');

  function topBarHTML() {
    const unsynced = S.pendingRows.filter(r => !r.synced).length;
    return `<header class="top">
      <div class="brand">
        <button data-act="toggle-toc" title="章节目录">☰ 目录</button>
        <select id="section-switcher" class="section-switcher" aria-label="切换学习板块">
          <option value="words">📚 单词板块</option>
          <option value="course">📖 课程板块</option>
          <option value="phonetics">🔤 音标板块</option>
          <option value="ielts">🎯 雅思8分词汇</option>
          <option value="book" selected>📘 原版电子书</option>
        </select>
        <span>Business Thinking for Designers</span>
      </div>
      <div class="tools">
        <button data-act="jump-bk" title="回到上次书签/阅读位置">📍 回到阅读位置</button>
        <button data-act="fs-down" title="缩小字号">A-</button>
        <button data-act="fs-up" title="放大字号">A+</button>
        <button data-act="theme" title="切换护眼/明亮/深色主题">${S.theme === 'dark' ? '🌙 深色' : S.theme === 'light' ? '☀️ 明亮' : '📜 护眼纸'}</button>
        <button data-act="sheet-cfg">📊 表格同步${unsynced ? `<span class="badge-cnt">${unsynced}</span>` : (S.webhookUrl ? ' ✓' : '')}</button>
        <a class="tbtn" href="${SHEET_URL}" target="_blank" rel="noopener">↗ Google 表格</a>
      </div>
    </header>`;
  }

  function renderTopOnly() {
    const hdr = $('header.top');
    if (hdr) hdr.outerHTML = topBarHTML();
  }

  function renderMain(scrollToBlockId) {
    const chap = BOOK.chapters[S.chapIdx] || BOOK.chapters[0];
    if (!chap) { app.innerHTML = '<p style="padding:40px">未加载到电子书数据</p>'; return; }
    const wc = (chap.blocks.map(b => b.text).join(' ').split(/\s+/).filter(Boolean)).length;
    let h = topBarHTML() + '<div class="layout">';

    // Sidebar TOC
    h += `<aside class="sidebar ${S.sidebarOpen ? 'open' : ''}"><h3>📑 全书目录（${BOOK.chapters.length} 节）</h3>` +
      BOOK.chapters.map((c, idx) => {
        const isBk = S.bookmark && S.bookmark.chapIdx === idx;
        return `<button class="toc-btn ${idx === S.chapIdx ? 'on' : ''}" data-chap="${idx}">
          <span class="toc-num">${esc(c.num)}${isBk ? ' 🔖' : ''}</span>
          <span class="toc-title">${esc(c.title)}</span>
          <span class="toc-meta">${c.blocks.length} 段</span>
        </button>`;
      }).join('') + '</aside>';

    // Center reader
    h += `<main class="reader-main"><article class="page-sheet">
      <div class="chap-header">
        <div class="chap-kicker">${esc(chap.num)} · 约 ${wc.toLocaleString()} 词</div>
        <h1 class="chap-h1">${esc(chap.title)}</h1>
        <div class="chap-tip">💡 <b>精读用法：</b>用鼠标拖选<b>一大段文字（5 词以上，支持跨段）</b>会弹出小按钮「✍️ 翻译选中段落」打开浮层；也可直接点击任意段落右侧的 ✍️ 按钮。</div>
      </div>`;

    h += chap.blocks.map(b => {
      const isBk = (S.bookmark && S.bookmark.blockId === b.id) || (!S.bookmark && S.lastBlockId === b.id);
      const note = S.notes[b.id];
      const cls = `blk blk-${b.type}${isBk ? ' is-bookmark' : ''}${note ? ' is-translated' : ''}`;
      return `<div class="${cls}" data-bid="${esc(b.id)}">
        <div class="blk-txt">${(b.type === 'p' || b.type === 'li' || b.type === 'quote') ? highlightCollected(b.text) : esc(b.text)}</div>
        <div class="blk-acts">
          <button data-trans-blk="${esc(b.id)}" title="翻译并 AI 批改本段">✍️</button>
          <button data-speak-blk="${esc(b.id)}" title="朗读本段">🔊</button>
          <button data-bk-blk="${esc(b.id)}" title="设为书签">🔖</button>
        </div>
        ${note && note.ref ? `<div class="blk-note"><b>译文笔记${typeof note.score === 'number' ? ` (${note.score}分)` : ''}：</b>${esc(note.ref)}</div>` : ''}
      </div>`;
    }).join('');

    h += `<div class="chap-nav">
      <button data-chap="${S.chapIdx - 1}" ${S.chapIdx <= 0 ? 'disabled' : ''}>← 上一章</button>
      <span style="font-size:13px;color:var(--mute)">第 ${S.chapIdx + 1} / ${BOOK.chapters.length} 节</span>
      <button class="pri" data-chap="${S.chapIdx + 1}" ${S.chapIdx >= BOOK.chapters.length - 1 ? 'disabled' : ''}>下一章 →</button>
    </div></article></main></div>`;

    app.innerHTML = h;
    observeReadingProgress();

    if (scrollToBlockId) {
      const el = document.querySelector(`[data-bid="${CSS.escape(scrollToBlockId)}"]`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el.classList.add('pulse');
        setTimeout(() => el.classList.remove('pulse'), 1700);
      }
    }
  }

  /* ---------------- Auto-track Reading Position ---------------- */
  let obs = null;
  function observeReadingProgress() {
    if (obs) obs.disconnect();
    if (!('IntersectionObserver' in window)) return;
    obs = new IntersectionObserver(entries => {
      const vis = entries.filter(e => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (vis.length) {
        const bid = vis[0].target.dataset.bid;
        if (bid) savePos(S.chapIdx, bid);
      }
    }, { rootMargin: '-15% 0px -65% 0px', threshold: 0.1 });
    document.querySelectorAll('.blk[data-bid]').forEach(el => obs.observe(el));
  }

  /* ---------------- Multi-Paragraph Selection Trigger Pill ---------------- */
  const selFab = $('#sel-fab');
  let pendingSel = null; // { text, blockId, rect, words }

  function hideSelFab() {
    pendingSel = null;
    if (selFab) selFab.classList.add('hidden');
  }

  function extractSelectedParagraphText(range) {
    // Preserve clean paragraph breaks when dragging across multiple .blk elements
    const frag = range.cloneContents();
    const blkTxts = frag.querySelectorAll ? frag.querySelectorAll('.blk-txt') : [];
    if (blkTxts.length >= 2) {
      return Array.from(blkTxts).map(el => (el.textContent || '').replace(/\s+/g, ' ').trim()).filter(Boolean).join('\n\n');
    }
    return range.toString().replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
  }

  function showSelFabForSelection() {
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || sel.rangeCount === 0) { hideSelFab(); return; }
    const range = sel.getRangeAt(0);
    const startEl = range.startContainer.nodeType === 1 ? range.startContainer : range.startContainer.parentElement;
    const endEl = range.endContainer.nodeType === 1 ? range.endContainer : range.endContainer.parentElement;
    if (!startEl || !startEl.closest('.page-sheet')) { hideSelFab(); return; }

    const text = extractSelectedParagraphText(range);
    const words = (text.match(/[A-Za-z]+(?:['’-][A-Za-z]+)*/g) || []).length;
    // Only appear for substantial selections (>= 5 English words or >= 35 chars)
    if (words < 5 && text.length < 35) { hideSelFab(); return; }

    const startBlk = startEl.closest('.blk[data-bid]');
    const endBlk = endEl ? endEl.closest('.blk[data-bid]') : null;
    const singleBlockId = (startBlk && endBlk && startBlk === endBlk) ? startBlk.dataset.bid : '';

    const rects = range.getClientRects();
    const rect = (rects && rects.length) ? rects[rects.length - 1] : range.getBoundingClientRect();
    pendingSel = { text, blockId: singleBlockId, rect, words };

    selFab.innerHTML = `<button type="button" data-sf="translate">✍️ 翻译选中段落 (${words} 词)</button><button type="button" class="sec" data-sf="speak">🔊</button>`;
    selFab.classList.remove('hidden');

    const vw = window.innerWidth, vh = window.innerHeight;
    const fw = selFab.offsetWidth || 220, fh = selFab.offsetHeight || 38;
    const left = Math.max(10, Math.min(rect.right - fw / 2, vw - fw - 10));
    let top = rect.bottom + 10;
    if (top + fh > vh - 12) top = Math.max(60, rect.top - fh - 10);
    selFab.style.left = Math.round(left) + 'px';
    selFab.style.top = Math.round(top) + 'px';
  }

  document.addEventListener('mouseup', e => {
    if (e.target.closest('#float-studio,#sel-fab,.modal,header.top,.sidebar,.blk-acts')) return;
    setTimeout(showSelFabForSelection, 25);
  });
  document.addEventListener('mousedown', e => {
    if (!e.target.closest('#sel-fab')) hideSelFab();
  });
  document.addEventListener('scroll', () => { if (pendingSel) hideSelFab(); }, { passive: true });
  selFab.addEventListener('click', e => {
    const btn = e.target.closest('[data-sf]');
    if (!btn || !pendingSel) return;
    const p = pendingSel;
    hideSelFab();
    if (btn.dataset.sf === 'speak') {
      speak(p.text);
    } else if (btn.dataset.sf === 'translate') {
      openFloatForSelection(p.text, p.blockId, p.rect);
      try { window.getSelection().removeAllRanges(); } catch {}
    }
  });

  /* ---------------- Global Click & Keyboard Handlers ---------------- */
  document.addEventListener('click', e => {
    // Floating popover clicks
    const fsBtn = e.target.closest('[data-fs]');
    if (fsBtn) {
      const act = fsBtn.dataset.fs;
      if (act === 'close') closeFloat();
      else if (act === 'speak') speak(S.sel.text);
      else if (act === 'grade') runFloatAI(false);
      else if (act === 'ref') runFloatAI(true);
      else if (act === 'push-sheet') handlePushCheckedMistakes(false);
      else if (act === 'copy-tsv') handlePushCheckedMistakes(true);
      else if (act === 'bookmark' && S.sel.blockId) {
        S.bookmark = { chapIdx: S.chapIdx, blockId: S.sel.blockId, snippet: S.sel.text.slice(0, 40) };
        store.set('btfd_bookmark_v1', S.bookmark);
        toast('🔖 已设为书签');
        renderMain();
      }
      return;
    }

    const t = e.target.closest('[data-chap],[data-trans-blk],[data-speak-blk],[data-bk-blk],[data-act]');
    if (!t) return;
    if (t.dataset.chap !== undefined) {
      const next = +t.dataset.chap;
      if (next >= 0 && next < BOOK.chapters.length) {
        closeFloat();
        S.sidebarOpen = false;
        savePos(next, '');
        renderMain();
        window.scrollTo(0, 0);
      }
      return;
    }
    if (t.dataset.transBlk) {
      const el = document.querySelector(`[data-bid="${CSS.escape(t.dataset.transBlk)}"]`);
      const txt = el ? ($('.blk-txt', el).textContent || '').trim() : '';
      if (txt) openFloatForSelection(txt, t.dataset.transBlk, el.getBoundingClientRect());
      return;
    }
    if (t.dataset.speakBlk) {
      const el = document.querySelector(`[data-bid="${CSS.escape(t.dataset.speakBlk)}"]`);
      if (el) speak($('.blk-txt', el).textContent || '');
      return;
    }
    if (t.dataset.bkBlk) {
      const el = document.querySelector(`[data-bid="${CSS.escape(t.dataset.bkBlk)}"]`);
      const txt = el ? ($('.blk-txt', el).textContent || '').trim() : '';
      S.bookmark = { chapIdx: S.chapIdx, blockId: t.dataset.bkBlk, snippet: txt.slice(0, 40) };
      store.set('btfd_bookmark_v1', S.bookmark);
      savePos(S.chapIdx, t.dataset.bkBlk);
      toast('🔖 已标记当前段落为书签');
      renderMain();
      return;
    }
    switch (t.dataset.act) {
      case 'toggle-toc': S.sidebarOpen = !S.sidebarOpen; renderMain(); break;
      case 'jump-bk': {
        const target = S.bookmark || { chapIdx: S.chapIdx, blockId: S.lastBlockId };
        S.chapIdx = target.chapIdx || 0;
        renderMain(target.blockId);
        toast('📍 已跳转到上次阅读位置');
        break;
      }
      case 'fs-up': S.fontSize = Math.min(24, S.fontSize + 1); store.set('btfd_fs_v1', S.fontSize); applyTheme(); break;
      case 'fs-down': S.fontSize = Math.max(13, S.fontSize - 1); store.set('btfd_fs_v1', S.fontSize); applyTheme(); break;
      case 'theme':
        S.theme = S.theme === 'warm' ? 'light' : S.theme === 'light' ? 'dark' : 'warm';
        store.set('btfd_theme_v1', S.theme); applyTheme(); renderTopOnly(); break;
      case 'sheet-cfg': openSheetModal(false); break;
    }
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && S.sel.open) closeFloat();
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && document.activeElement && document.activeElement.id === 'fs-ta') {
      runFloatAI(false);
    }
  });

  document.addEventListener('change', e => {
    if (e.target.id === 'section-switcher') {
      const v = e.target.value;
      if (v === 'phonetics') { location.href = '../phonetics/index.html'; return; }
      if (v === 'ielts') { location.href = '../ielts/index.html'; return; }
      if (v === 'words' || v === 'course') {
        fetch('../course/index.html', { method: 'HEAD' })
          .then(r => {
            if (r.ok) location.href = v === 'course' ? '../course/index.html' : '../index.html';
            else location.href = v === 'course' ? '../index.html' : '../words/index.html';
          })
          .catch(() => { location.href = v === 'course' ? '../index.html' : '../words/index.html'; });
      }
    }
  });

  document.addEventListener('dblclick', e => {
    const mk = e.target && e.target.closest ? e.target.closest('mark.bk-collected') : null;
    if (!mk) return;
    const key = (mk.dataset.term || mk.textContent || '').replace(/\s+/g, ' ').trim().toLowerCase();
    if (!key) return;
    try { const sel = window.getSelection && window.getSelection(); if (sel) sel.removeAllRanges(); } catch {}
    if (typeof hideSelFab === 'function') hideSelFab();
    const trans = collectedMap.get(key) || '';
    const nowMastered = !masteredTerms.has(key);
    if (nowMastered) masteredTerms.add(key);
    else masteredTerms.delete(key);
    saveMasteredTerms();
    document.querySelectorAll('mark.bk-collected').forEach(el => {
      const ek = (el.dataset.term || el.textContent || '').replace(/\s+/g, ' ').trim().toLowerCase();
      if (ek === key) {
        el.classList.toggle('is-mastered', nowMastered);
        el.title = nowMastered
          ? (trans ? `已掌握（双击恢复标记） · ${trans}` : '已掌握（双击恢复标记）')
          : (trans ? `已收录（双击标记已掌握） · ${trans}` : '错题本已收录（双击标记已掌握）');
      }
    });
    toast(nowMastered ? `✓ 已将「${mk.textContent}」标记为已掌握` : `已恢复「${mk.textContent}」的蓝色标记`);
  });

  // Boot & auto-restore last reading position!
  loadCollectedWords();
  const initTarget = (S.bookmark && S.bookmark.blockId) ? S.bookmark.blockId : S.lastBlockId;
  renderMain(initTarget);
  if (initTarget) toast('📍 已恢复上次阅读位置');
})();
