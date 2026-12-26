(() => {
  "use strict";

  const DEFAULT_SHEET_ID = "1Ho3WWDmm6kod9JoKVz87UOcsje7fBaWclRo2QbGO9-c";
  const DEFAULT_GID = "0";

  const PIN_ACCESS_CODE = "2020";

  const STORAGE_KEYS = {
    CONFIG: "danci_sheet_config_v1",
    CACHE: "danci_vocab_cache_v1",
    PROGRESS: "danci_learning_progress_v2",
    PREFS: "danci_user_prefs_v2",
    TTS_CONFIG: "danci_tts_config_v1",
    DAILY_SESSION: "danci_daily_session_v1",
    SENTENCE_TRANS_CACHE: "danci_sentence_trans_cache_v1",
    ETYMOLOGY_CACHE: "danci_etymology_cache_v1",
    CUSTOM_SENTENCES: "danci_custom_sentences_v1",
    PHONETICS_CACHE: "danci_phonetics_cache_v1",
    VARIANTS_CACHE: "danci_variants_cache_v1",
    PIN_UNLOCKED: "danci_pin_unlocked_v1",
  };

  // --- SVG Icons ---
  const ICONS = {
    speaker: `<svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M19.114 5.636a9 9 0 010 12.728M16.463 8.288a5.25 5.25 0 010 7.424M6.75 8.25l4.72-4.72a.75.75 0 011.28.53v15.88a.75.75 0 01-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.01 9.01 0 012.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75z"/></svg>`,
    mic: `<svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z"/></svg>`,
    checkCircle: `<svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>`,
    eyeOff: `<path stroke-linecap="round" stroke-linejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88"/>`,
    eyeOn: `<path stroke-linecap="round" stroke-linejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z"/><path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>`,
    sparkles: `<svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456z"/></svg>`,
    pen: `<svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931z"/></svg>`,
  };

  const DEFAULT_AI_CONFIG = {
    openaiBaseUrl: "https://sub.bandaoapi.com/v1",
    openaiApiKey: "sk-6abe6f41c66a11f5260c52c5dfa24cbbe272f8b29938a3cef976146973255ce5",
    openaiChatModel: "deepseek-v4.1-flash",
  };

  function loadInitialTtsConfig() {
    const saved = loadJSON(STORAGE_KEYS.TTS_CONFIG, null);
    const base = {
      engine: "online", // 'online' | 'openai' | 'browser'
      openaiBaseUrl: DEFAULT_AI_CONFIG.openaiBaseUrl,
      openaiApiKey: DEFAULT_AI_CONFIG.openaiApiKey,
      openaiModel: "gpt-4o-mini-tts",
      openaiVoice: "nova",
      openaiChatModel: DEFAULT_AI_CONFIG.openaiChatModel,
    };
    if (!saved || typeof saved !== "object") return base;
    const hasSavedKey = Boolean((saved.openaiApiKey || "").trim());
    return {
      ...base,
      ...saved,
      openaiBaseUrl: hasSavedKey
        ? (saved.openaiBaseUrl || DEFAULT_AI_CONFIG.openaiBaseUrl).trim()
        : DEFAULT_AI_CONFIG.openaiBaseUrl,
      openaiApiKey: hasSavedKey ? saved.openaiApiKey.trim() : DEFAULT_AI_CONFIG.openaiApiKey,
      openaiChatModel: hasSavedKey
        ? (saved.openaiChatModel || DEFAULT_AI_CONFIG.openaiChatModel).trim()
        : DEFAULT_AI_CONFIG.openaiChatModel,
    };
  }

  // --- State ---
  const state = {
    config: loadJSON(STORAGE_KEYS.CONFIG, {
      sheetId: DEFAULT_SHEET_ID,
      gid: DEFAULT_GID,
      url: `https://docs.google.com/spreadsheets/d/${DEFAULT_SHEET_ID}/edit?gid=${DEFAULT_GID}#gid=${DEFAULT_GID}`,
    }),
    ttsConfig: loadInitialTtsConfig(),
    title: window.FALLBACK_SHEET_TITLE || "《Business Thinking for Designers》错题词汇与搭配记忆本",
    words: [],
    progress: loadJSON(STORAGE_KEYS.PROGRESS, {
      items: {}, // { [key]: { mastered, review, wrongCount, correctCount, lastResult } }
      testedCount: 0,
      correctCount: 0,
    }),
    prefs: {
      viewMode: "card", // 'card' | 'list'
      globalHideTranslation: true,
      globalImitateMode: true,
      accent: "en-US", // 'en-US' | 'en-GB'
      rate: 1.0, // 1.0 | 0.7
      filter: "all",
      ...loadJSON(STORAGE_KEYS.PREFS, {}),
    },
    searchQuery: "",
    orderMode: "default", // 'default' | 'shuffle' | 'weighted'
    shuffledOrder: null, // array of keys when orderMode is 'shuffle' or 'weighted'
    currentIndex: 0,
    currentKey: null,
    locatorStart: 0,
    sessionDate: "",
    newWordKeys: new Set(),
    lastSyncAt: null,
    lastSyncSummary: "",
    // Daily remembered UI states (persisted for today, auto-reset next day)
    itemRevealOverrides: {}, // { [key]: boolean }
    sentenceRevealOverrides: {}, // { [`${key}:src`|`${key}:ielts`]: boolean }
    sentenceImitateOverrides: {}, // { [`${key}:src`|`${key}:ielts`]: boolean }
    sentenceImitateInputs: {}, // { [`${key}:src`|`${key}:ielts`]: string }
    sentenceImitateResults: {}, // { [`${key}:src`|`${key}:ielts`]: { usedTarget, similarityPct, userInput } }
    itemInputs: {}, // { [key]: string }
    itemCheckResults: {}, // { [key]: { isCorrect, userInput, overridden } }
    itemExpandedListContext: {}, // { [key]: boolean }
    shadowResults: {}, // { [key]: { status, message, passed } }
    etymologyCollapsed: {}, // { [key]: boolean }
    etymologyLoading: {}, // { [key]: boolean }
    etymologyCache: {
      ...(window.WORD_ETYMOLOGY || {}),
      ...loadJSON(STORAGE_KEYS.ETYMOLOGY_CACHE, {}),
    },
    phoneticsCache: {
      ...loadJSON(STORAGE_KEYS.PHONETICS_CACHE, {}),
      ...(window.WORD_PHONETICS_DICT || {}),
    },
    variantsCache: loadJSON(STORAGE_KEYS.VARIANTS_CACHE, {}),
    posTenseLoading: {},
    posTenseError: {},
    synonymsLoading: {},
    synonymsError: {},
    customSentences: loadJSON(STORAGE_KEYS.CUSTOM_SENTENCES, {}), // { [key]: Array<{ id, text, createdAt, analysis, aiCritique, aiLoading }> }
    customSentenceDrafts: {}, // { [key]: string }
    customSentenceHints: {}, // { [key]: string }
    sentenceTransCache: {
      ...(window.SENTENCE_TRANSLATIONS || {}),
      ...loadJSON(STORAGE_KEYS.SENTENCE_TRANS_CACHE, {}),
    },
  };

  // --- TTS Session State ---
  const ttsSession = {
    isSpeaking: false,
    activeToken: 0,
    activeKey: null,
    activeTriggerEl: null,
    activeAudio: null,
    watchdogTimer: null,
    resumeKeepAliveTimer: null,
  };

  const openaiAudioCache = new Map();
  const pendingSentenceTrans = new Set();
  const etymologyAutoAttempted = new Set();
  const phoneticPending = new Set();
  let availableVoices = [];
  let activeRecognition = null;
  let toastTimer = null;
  let lastAutoCheckTs = 0;

  // --- DOM Elements ---
  const els = {
    title: document.getElementById("notebook-title"),
    statTested: document.getElementById("stat-tested"),
    statAccuracy: document.getElementById("stat-accuracy"),
    statMastered: document.getElementById("stat-mastered"),
    statTotal: document.getElementById("stat-total"),
    syncPill: document.getElementById("sync-status-pill"),
    syncText: document.getElementById("sync-status-text"),
    linkSourceSheet: document.getElementById("link-source-sheet"),
    btnOpenSettings: document.getElementById("btn-open-settings"),
    btnModeCard: document.getElementById("btn-mode-card"),
    btnModeList: document.getElementById("btn-mode-list"),
    btnGlobalTrans: document.getElementById("btn-global-trans"),
    iconGlobalEye: document.getElementById("icon-global-eye"),
    textGlobalTrans: document.getElementById("text-global-trans"),
    btnGlobalImitate: document.getElementById("btn-global-imitate"),
    textGlobalImitate: document.getElementById("text-global-imitate"),
    btnAccentUS: document.getElementById("btn-accent-us"),
    btnAccentUK: document.getElementById("btn-accent-uk"),
    btnRateNormal: document.getElementById("btn-rate-normal"),
    btnRateSlow: document.getElementById("btn-rate-slow"),
    filterSelect: document.getElementById("filter-select"),
    btnOrderWeighted: document.getElementById("btn-order-weighted"),
    btnOrderShuffle: document.getElementById("btn-order-shuffle"),
    btnOrderDefault: document.getElementById("btn-order-default"),
    searchInput: document.getElementById("search-input"),
    updateBanner: document.getElementById("update-banner"),
    updateBannerMsg: document.getElementById("update-banner-message"),
    btnViewNewWords: document.getElementById("btn-view-new-words"),
    btnDismissBanner: document.getElementById("btn-dismiss-banner"),
    cardModeSection: document.getElementById("card-mode-section"),
    cardCounter: document.getElementById("card-counter"),
    cardProgressFill: document.getElementById("card-progress-fill"),
    cardModeSlot: document.getElementById("card-mode-slot"),
    wordLocator: document.getElementById("word-locator"),
    cardBottomNav: document.getElementById("card-bottom-nav"),
    btnPrevCard: document.getElementById("btn-prev-card"),
    btnSpeakCurrent: document.getElementById("btn-speak-current"),
    btnNextCard: document.getElementById("btn-next-card"),
    listModeSection: document.getElementById("list-mode-section"),
    footerTotalText: document.getElementById("footer-total-text"),
    ttsStatusBadge: document.getElementById("tts-status-badge"),
    ttsStatusText: document.getElementById("tts-status-text"),
    btnResetFooter: document.getElementById("btn-reset-footer"),
    settingsModal: document.getElementById("settings-modal"),
    settingsForm: document.getElementById("settings-form"),
    selectTtsEngine: document.getElementById("select-tts-engine"),
    ttsEngineDesc: document.getElementById("tts-engine-desc"),
    openaiTtsBox: document.getElementById("openai-tts-box"),
    inputOpenaiBase: document.getElementById("input-openai-base"),
    inputOpenaiKey: document.getElementById("input-openai-key"),
    inputOpenaiChatModel: document.getElementById("input-openai-chat-model"),
    selectOpenaiModel: document.getElementById("select-openai-model"),
    selectOpenaiVoice: document.getElementById("select-openai-voice"),
    btnTestVoice: document.getElementById("btn-test-voice"),
    inputSheetUrl: document.getElementById("input-sheet-url"),
    settingsSyncMeta: document.getElementById("settings-sync-meta"),
    btnCloseSettings: document.getElementById("btn-close-settings"),
    btnCancelSettings: document.getElementById("btn-cancel-settings"),
    toast: document.getElementById("toast"),
  };

  // --- Utilities ---
  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // ignore storage quota errors
    }
  }

  function wordKey(word) {
    return String(word || "")
      .trim()
      .toLowerCase()
      .replace(/\s+/g, " ");
  }

  function escapeHTML(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.toast.classList.remove("show");
    }, 2400);
  }

  function formatTime(ts) {
    if (!ts) return "尚未同步";
    const d = new Date(ts);
    const pad = (n) => String(n).padStart(2, "0");
    return `${d.getMonth() + 1}/${d.getDate()} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  }

  // --- Highlight term in sentence / IELTS example ---
  function stripTermAnnotations(term) {
    return String(term || "")
      .replace(/（[^）]*）/g, "")
      .replace(/\([^)]*\)/g, "")
      .trim();
  }

  function highlightTerm(text, term) {
    if (!text) return "";
    const safe = escapeHTML(text);
    const bareTerm = stripTermAnnotations(term);
    if (!bareTerm) return safe;

    const cleaned = bareTerm.replace(/\[[^\]]+\]/g, "___WILD___").trim();
    const parts = cleaned
      .split("___WILD___")
      .map((p) => p.trim())
      .filter(Boolean);
    if (parts.length === 0) return safe;

    try {
      const pattern =
        parts.length === 1
          ? escapeRegex(escapeHTML(parts[0]))
          : parts.map((p) => escapeRegex(escapeHTML(p))).join("\\s+(?:\\S+\\s+){0,4}?");
      const re = new RegExp(`(${pattern})`, "gi");
      if (re.test(safe)) {
        return safe.replace(re, '<mark class="term-mark">$1</mark>');
      }
    } catch {
      // fallback
    }
    return safe;
  }

  function parseIeltsTip(tip) {
    if (!tip) return { tag: "", body: "", speakable: "" };
    const m = tip.match(/^(【[^】]+】)\s*(.*)$/);
    const tag = m ? m[1] : "雅思写作 / 口语复用提示";
    const body = m ? m[2] : tip;

    let speakable = body;
    const exMatch = speakable.match(/例[：:]\s*(.+)$/);
    if (exMatch) speakable = exMatch[1];
    speakable = speakable.replace(/[（(]注[：:][^）)]*[）)]/g, "").trim();
    const enCount = (speakable.match(/[A-Za-z]/g) || []).length;
    const zhCount = (speakable.match(/[\u4e00-\u9fff]/g) || []).length;
    return { tag, body, speakable: enCount >= 12 && enCount > zhCount * 2 ? speakable : "" };
  }

  // --- Sentence Translation (Built-in + Local Cache + Online Auto-Translate) ---
  function getSentenceTranslation(enText) {
    const clean = String(enText || "").trim();
    if (!clean) return "";
    return state.sentenceTransCache[clean] || null;
  }

  async function fetchSentenceTranslation(enText) {
    const clean = String(enText || "").trim();
    if (!clean || state.sentenceTransCache[clean] || pendingSentenceTrans.has(clean)) return;
    pendingSentenceTrans.add(clean);

    let translated = "";
    try {
      // Primary: Google Translate public endpoint
      const gUrl = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=zh-CN&dt=t&q=${encodeURIComponent(
        clean
      )}`;
      const res = await fetch(gUrl);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && Array.isArray(data[0])) {
          translated = data[0].map((seg) => (Array.isArray(seg) ? seg[0] : "")).join("").trim();
        }
      }
    } catch {
      // Fallback below
    }

    if (!translated) {
      try {
        // Fallback: MyMemory public CORS API
        const mUrl = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
          clean
        )}&langpair=en|zh-CN`;
        const res = await fetch(mUrl);
        if (res.ok) {
          const data = await res.json();
          if (data && data.responseData && data.responseData.translatedText) {
            translated = String(data.responseData.translatedText).trim();
          }
        }
      } catch {
        // ignore
      }
    }

    pendingSentenceTrans.delete(clean);
    if (translated) {
      state.sentenceTransCache[clean] = translated;
      const customCache = loadJSON(STORAGE_KEYS.SENTENCE_TRANS_CACHE, {});
      customCache[clean] = translated;
      saveJSON(STORAGE_KEYS.SENTENCE_TRANS_CACHE, customCache);
      renderCurrentView();
    } else {
      state.sentenceTransCache[clean] = "（暂未能自动获取译文，请检查网络后重试）";
      renderCurrentView();
      delete state.sentenceTransCache[clean];
    }
  }

  // --- Smart Chinese Translation Matcher ---
  function normalizeZh(str) {
    return String(str || "")
      .toLowerCase()
      .replace(/[\s\u3000]/g, "")
      .replace(/[。，、；：！？“”‘’'".,;:!?…\-—~·()（）【】\[\]]/g, "")
      .replace(/[的地得]/g, "");
  }

  function diceCoefficient(a, b) {
    if (!a || !b) return 0;
    if (a === b) return 1;
    if (a.length < 2 || b.length < 2) return a.includes(b) || b.includes(a) ? 1 : 0;
    const mapA = new Map();
    for (let i = 0; i < a.length - 1; i++) {
      const bg = a.slice(i, i + 2);
      mapA.set(bg, (mapA.get(bg) || 0) + 1);
    }
    let inter = 0;
    for (let i = 0; i < b.length - 1; i++) {
      const bg = b.slice(i, i + 2);
      const c = mapA.get(bg) || 0;
      if (c > 0) {
        inter++;
        mapA.set(bg, c - 1);
      }
    }
    return (2 * inter) / (a.length - 1 + (b.length - 1));
  }

  function charRecall(u, ref) {
    if (!u || !ref) return 0;
    const set = new Set(ref.split(""));
    let hit = 0;
    for (const ch of u) if (set.has(ch)) hit++;
    return hit / u.length;
  }

  function checkTranslation(userInput, standardTranslation) {
    const rawUser = String(userInput || "").trim();
    if (!rawUser) return false;
    const userNorm = normalizeZh(rawUser);
    if (!userNorm) return false;

    const coreOnly = String(standardTranslation || "")
      .replace(/（[^）]*）/g, "")
      .replace(/\([^)]*\)/g, "")
      .trim();

    const expanded = String(standardTranslation || "")
      .replace(/[（()）]/g, "")
      .trim();

    const segments = coreOnly
      .split(/[；;、/，,]+/)
      .map((s) => normalizeZh(s))
      .filter(Boolean);

    const userSegments = rawUser
      .split(/[；;、/，,\s]+/)
      .map((s) => normalizeZh(s))
      .filter(Boolean);

    const candidates = [userNorm, ...userSegments];

    for (const u of candidates) {
      if (!u) continue;
      for (const seg of segments) {
        if (u === seg) return true;
        if (u.length >= 2 && seg.includes(u)) return true;
        if (seg.length >= 2 && u.includes(seg)) return true;
        if (diceCoefficient(u, seg) >= 0.6) return true;
        if (u.length >= 2 && seg.length >= 2) {
          if (charRecall(u, seg) >= 0.75 && charRecall(seg, u) >= 0.5) return true;
        }
      }
      const expNorm = normalizeZh(expanded);
      if (u.length >= 2 && expNorm.includes(u)) {
        const negMatches = [...String(standardTranslation || "").matchAll(/非[“"'「]?([^”"'」)）]+)/g)];
        const isNegativeTrap = negMatches.some(
          (m) => normalizeZh(m[1]).includes(u) || u.includes(normalizeZh(m[1]))
        );
        if (!isNegativeTrap) return true;
      }
    }
    return false;
  }

  // --- Robust Chunked TTS Engine ---
  function loadVoices() {
    if ("speechSynthesis" in window) {
      availableVoices = window.speechSynthesis.getVoices() || [];
    }
  }

  function updateTtsStatus(text, status = "ready") {
    els.ttsStatusText.textContent = text;
    els.ttsStatusBadge.dataset.state = status;
  }

  function clearTtsTimers() {
    if (ttsSession.watchdogTimer) {
      clearTimeout(ttsSession.watchdogTimer);
      ttsSession.watchdogTimer = null;
    }
    if (ttsSession.resumeKeepAliveTimer) {
      clearInterval(ttsSession.resumeKeepAliveTimer);
      ttsSession.resumeKeepAliveTimer = null;
    }
  }

  function getReadyTtsLabel() {
    const eng = (state.ttsConfig && state.ttsConfig.engine) || "online";
    if (eng === "openai") return `OpenAI AI 真人语音 (${state.ttsConfig.openaiVoice || "nova"})`;
    if (eng === "browser") return "浏览器内置语音就绪";
    return "在线自然语音就绪";
  }

  function stopSpeaking(resetBadge = true) {
    ttsSession.activeToken++;
    clearTtsTimers();
    ttsSession.isSpeaking = false;
    ttsSession.activeKey = null;
    if (ttsSession.activeAudio) {
      try {
        ttsSession.activeAudio.onended = null;
        ttsSession.activeAudio.onerror = null;
        ttsSession.activeAudio.pause();
        ttsSession.activeAudio.src = "";
      } catch {
        // ignore
      }
      ttsSession.activeAudio = null;
    }
    if (ttsSession.activeTriggerEl) {
      ttsSession.activeTriggerEl.classList.remove("speaking-active");
      ttsSession.activeTriggerEl = null;
    }
    if ("speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
    if (resetBadge) updateTtsStatus(getReadyTtsLabel(), "ready");
  }

  function normalizeSpeechText(raw) {
    return String(raw || "")
      .replace(/\[sth\]/gi, "something")
      .replace(/\[sb\]/gi, "somebody")
      .replace(/\[doing sth\]/gi, "doing something")
      .replace(/\[[^\]]+\]/g, "")
      .replace(/[\u201C\u201D\u201E\u201F\u00AB\u00BB]/g, '"')
      .replace(/[\u2018\u2019\u201A\u201B]/g, "'")
      .replace(/[\u2013\u2014\u2015]/g, ", ")
      .replace(/\u2026/g, "... ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function splitTextIntoChunks(text, maxLen = 150) {
    if (!text) return [];
    if (text.length <= maxLen) return [text];
    const parts = text.match(/[^.!?:;]+[.!?:;]+(?=\s|$)|[^.!?:;]+$/g) || [text];
    const chunks = [];
    for (const p of parts) {
      const part = p.trim();
      if (!part) continue;
      if (part.length <= maxLen) {
        chunks.push(part);
        continue;
      }
      const clauses = part.match(/[^,]+,?(?=\s|$)|[^,]+$/g) || [part];
      let cur = "";
      for (const c of clauses) {
        const cl = c.trim();
        if (!cl) continue;
        if (!cur) cur = cl;
        else if ((cur + " " + cl).length <= maxLen) cur += " " + cl;
        else {
          chunks.push(cur);
          cur = cl;
        }
      }
      if (cur) chunks.push(cur);
    }
    return chunks.length ? chunks : [text];
  }

  function pickVoiceForAccent(targetLang) {
    if (!availableVoices.length) loadVoices();
    if (!availableVoices.length) return null;
    const langLower = (targetLang || "en-US").toLowerCase();
    const exact = availableVoices.filter((v) => (v.lang || "").toLowerCase() === langLower);
    const region = availableVoices.filter((v) =>
      (v.lang || "").toLowerCase().replace("_", "-").startsWith(langLower)
    );
    const anyEn = availableVoices.filter((v) => (v.lang || "").toLowerCase().startsWith("en"));

    const score = (v) => {
      let s = 0;
      const n = (v.name || "").toLowerCase();
      if (/natural|online|neural/.test(n)) s += 30;
      if (/google|samantha|daniel|aria|jenny|libby|guy/.test(n)) s += 20;
      if (v.localService) s += 10;
      return s;
    };
    const pool = exact.length ? exact : region.length ? region : anyEn.length ? anyEn : availableVoices;
    return [...pool].sort((a, b) => score(b) - score(a))[0] || null;
  }

  function finishTtsSession(token, hadError = false) {
    if (token !== ttsSession.activeToken) return;
    clearTtsTimers();
    ttsSession.isSpeaking = false;
    ttsSession.activeKey = null;
    ttsSession.activeAudio = null;
    if (ttsSession.activeTriggerEl) {
      ttsSession.activeTriggerEl.classList.remove("speaking-active");
      ttsSession.activeTriggerEl = null;
    }
    updateTtsStatus(hadError ? "朗读受阻，请重试" : getReadyTtsLabel(), hadError ? "error" : "ready");
  }

  function playAudioUrlQueue(urls, token, rate, onDone, onError) {
    const playIdx = (idx) => {
      if (token !== ttsSession.activeToken) return;
      if (idx >= urls.length) {
        onDone();
        return;
      }

      const audio = new Audio();
      audio.preload = "auto";
      audio.playbackRate = rate;
      audio.src = urls[idx];
      ttsSession.activeAudio = audio;

      let settled = false;
      const doneOne = () => {
        if (settled || token !== ttsSession.activeToken) return;
        settled = true;
        playIdx(idx + 1);
      };
      const failOne = (err) => {
        if (settled || token !== ttsSession.activeToken) return;
        settled = true;
        onError(err);
      };

      audio.onended = doneOne;
      audio.onerror = () => failOne(new Error("音频加载失败"));

      const p = audio.play();
      if (p && typeof p.catch === "function") {
        p.catch(failOne);
      }
    };

    playIdx(0);
  }

  function speakViaBrowserTTS(cleaned, token, targetLang, targetRate, label) {
    if (!("speechSynthesis" in window) || typeof SpeechSynthesisUtterance === "undefined") {
      finishTtsSession(token, true);
      showToast("当前浏览器不支持语音朗读");
      return;
    }

    const chunks = splitTextIntoChunks(cleaned, 115);
    const voice = pickVoiceForAccent(targetLang);
    updateTtsStatus(`${label}（本地语音）· ${targetLang}`, "speaking");

    ttsSession.resumeKeepAliveTimer = setInterval(() => {
      if (token !== ttsSession.activeToken || !ttsSession.isSpeaking) {
        clearInterval(ttsSession.resumeKeepAliveTimer);
        return;
      }
      try {
        if (window.speechSynthesis.paused) window.speechSynthesis.resume();
      } catch {
        // ignore
      }
    }, 4000);

    const speakChunk = (idx) => {
      if (token !== ttsSession.activeToken) return;
      if (idx >= chunks.length) {
        finishTtsSession(token, false);
        return;
      }

      let settled = false;
      const next = (err = false) => {
        if (settled || token !== ttsSession.activeToken) return;
        settled = true;
        if (ttsSession.watchdogTimer) {
          clearTimeout(ttsSession.watchdogTimer);
          ttsSession.watchdogTimer = null;
        }
        if (err && idx === chunks.length - 1) {
          finishTtsSession(token, true);
        } else {
          setTimeout(() => speakChunk(idx + 1), 35);
        }
      };

      try {
        const utter = new SpeechSynthesisUtterance(chunks[idx]);
        utter.lang = targetLang;
        utter.rate = targetRate;
        if (voice) utter.voice = voice;
        utter.onend = () => next(false);
        utter.onerror = (ev) => {
          const code = ev && ev.error;
          if (code === "interrupted" || code === "canceled") return;
          next(true);
        };
        ttsSession.watchdogTimer = setTimeout(() => next(false), Math.max(7000, chunks[idx].length * 140));
        window.speechSynthesis.speak(utter);
      } catch {
        next(true);
      }
    };

    speakChunk(0);
  }

  function speakViaOnlineNatural(cleaned, token, targetLang, targetRate, label) {
    const isShortPhrase =
      cleaned.length <= 36 && !/[.!?:;,]/.test(cleaned) && cleaned.split(/\s+/).length <= 4;

    const googleUrls = splitTextIntoChunks(cleaned, 160).map(
      (chunk) =>
        `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${encodeURIComponent(
          targetLang
        )}&q=${encodeURIComponent(chunk)}`
    );

    if (isShortPhrase) {
      const youdaoType = targetLang === "en-GB" ? 1 : 2;
      const youdaoUrl = `https://dict.youdao.com/dictvoice?audio=${encodeURIComponent(
        cleaned
      )}&type=${youdaoType}`;
      updateTtsStatus(`${label}（真人词典音）· ${targetLang}`, "speaking");
      playAudioUrlQueue(
        [youdaoUrl],
        token,
        targetRate,
        () => finishTtsSession(token, false),
        () => {
          if (token !== ttsSession.activeToken) return;
          updateTtsStatus(`${label}（在线自然音）· ${targetLang}`, "speaking");
          playAudioUrlQueue(
            googleUrls,
            token,
            targetRate,
            () => finishTtsSession(token, false),
            () => speakViaBrowserTTS(cleaned, token, targetLang, targetRate, label)
          );
        }
      );
    } else {
      updateTtsStatus(`${label}（在线自然音）· ${targetLang}`, "speaking");
      playAudioUrlQueue(
        googleUrls,
        token,
        targetRate,
        () => finishTtsSession(token, false),
        () => speakViaBrowserTTS(cleaned, token, targetLang, targetRate, label)
      );
    }
  }

  async function speakViaOpenAI(cleaned, token, targetLang, targetRate, label, cfg) {
    const apiKey = (cfg.openaiApiKey || "").trim();
    const baseUrl = (cfg.openaiBaseUrl || "https://api.openai.com/v1").trim().replace(/\/+$/, "");
    const model = cfg.openaiModel || "gpt-4o-mini-tts";
    const voice = cfg.openaiVoice || "nova";

    if (!apiKey) {
      showToast("尚未填写 OpenAI API Key，已自动切回在线自然语音");
      speakViaOnlineNatural(cleaned, token, targetLang, targetRate, label);
      return;
    }

    const cacheKey = `${baseUrl}|${model}|${voice}|${cleaned}`;
    if (openaiAudioCache.has(cacheKey)) {
      updateTtsStatus(`${label}（AI 真人 · ${voice}）`, "speaking");
      playAudioUrlQueue(
        [openaiAudioCache.get(cacheKey)],
        token,
        targetRate,
        () => finishTtsSession(token, false),
        () => speakViaOnlineNatural(cleaned, token, targetLang, targetRate, label)
      );
      return;
    }

    updateTtsStatus(`AI 语音生成中 (${voice})…`, "speaking");
    try {
      const res = await fetch(`${baseUrl}/audio/speech`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          voice,
          input: cleaned,
          response_format: "mp3",
        }),
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const blob = await res.blob();
      if (token !== ttsSession.activeToken) return;
      const blobUrl = URL.createObjectURL(blob);
      openaiAudioCache.set(cacheKey, blobUrl);

      updateTtsStatus(`${label}（AI 真人 · ${voice}）`, "speaking");
      playAudioUrlQueue(
        [blobUrl],
        token,
        targetRate,
        () => finishTtsSession(token, false),
        () => speakViaOnlineNatural(cleaned, token, targetLang, targetRate, label)
      );
    } catch (err) {
      if (token !== ttsSession.activeToken) return;
      console.error("OpenAI TTS failed:", err);
      showToast(`AI 接口请求失败（${err.message}），已自动回退在线语音`);
      speakViaOnlineNatural(cleaned, token, targetLang, targetRate, label);
    }
  }

  function speakText(rawText, triggerEl = null, label = "正在朗读", overrideTtsCfg = null) {
    const cleaned = normalizeSpeechText(rawText);
    if (!cleaned) {
      showToast("没有可朗读的英文内容");
      return;
    }

    const cfg = overrideTtsCfg || state.ttsConfig || { engine: "online" };
    const targetLang = state.prefs.accent || "en-US";
    const targetRate = state.prefs.rate || 1.0;
    const sessionKey = `${cfg.engine}|${cfg.openaiVoice || ""}|${targetLang}|${targetRate}|${cleaned}`;

    // Click again to stop
    if (ttsSession.isSpeaking && ttsSession.activeKey === sessionKey) {
      stopSpeaking(true);
      return;
    }

    stopSpeaking(false);
    const token = ttsSession.activeToken;
    ttsSession.isSpeaking = true;
    ttsSession.activeKey = sessionKey;
    ttsSession.activeTriggerEl = triggerEl;
    if (triggerEl) triggerEl.classList.add("speaking-active");

    if (cfg.engine === "openai") {
      speakViaOpenAI(cleaned, token, targetLang, targetRate, label, cfg);
    } else if (cfg.engine === "browser") {
      speakViaBrowserTTS(cleaned, token, targetLang, targetRate, label);
    } else {
      speakViaOnlineNatural(cleaned, token, targetLang, targetRate, label);
    }
  }

  // --- Speech Recognition (Voice Shadowing / 跟读检测) ---
  function normalizeEn(str) {
    return String(str || "")
      .toLowerCase()
      .replace(/\[sth\]/g, "something")
      .replace(/\[sb\]/g, "somebody")
      .replace(/[^a-z0-9\s']/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function compareSpeech(spoken, target) {
    const s = normalizeEn(spoken);
    const t = normalizeEn(target);
    if (!s || !t) return false;
    if (s === t || s.includes(t) || t.includes(s)) return true;
    const sWords = new Set(s.split(" "));
    const tWords = t.split(" ").filter(Boolean);
    let hits = 0;
    for (const tw of tWords) if (sWords.has(tw)) hits++;
    return hits / tWords.length >= 0.65;
  }

  function startShadowing(wordObj) {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      showToast("当前浏览器不支持语音识别，已为你朗读供跟读");
      speakText(wordObj.word, null, "跟读发音");
      return;
    }

    if (activeRecognition) {
      try {
        activeRecognition.stop();
      } catch {
        // ignore
      }
      activeRecognition = null;
    }
    stopSpeaking(true);

    const rec = new SpeechRec();
    rec.lang = state.prefs.accent || "en-US";
    rec.interimResults = false;
    rec.maxAlternatives = 3;
    activeRecognition = rec;

    state.shadowResults[wordObj.key] = {
      status: "listening",
      message: "正在聆听，请清晰跟读该单词/短语…",
    };
    renderCurrentView();

    rec.onresult = (ev) => {
      const alts = [];
      for (let i = 0; i < ev.results[0].length; i++) alts.push(ev.results[0][i].transcript);
      const best = alts[0] || "";
      const passed = alts.some((tr) => compareSpeech(tr, wordObj.word));
      state.shadowResults[wordObj.key] = {
        status: "done",
        passed,
        spoken: best,
        alternatives: alts,
        aiCritique: "",
        aiLoading: false,
        message: passed
          ? `跟读识别：“${best}” — 发音很棒！`
          : `跟读识别：“${best}” — 可以再听一遍跟读`,
      };
      activeRecognition = null;
      renderCurrentView();
      if (!passed && (state.ttsConfig.openaiApiKey || "").trim()) {
        requestAiShadowingCritique(wordObj);
      }
    };

    rec.onerror = (ev) => {
      const msg =
        ev.error === "not-allowed"
          ? "未获得麦克风权限，请在浏览器地址栏允许麦克风访问"
          : ev.error === "no-speech"
          ? "没有听到声音，请靠近麦克风再试"
          : `跟读识别中断（${ev.error}）`;
      state.shadowResults[wordObj.key] = { status: "error", message: msg };
      activeRecognition = null;
      renderCurrentView();
    };

    rec.onend = () => {
      if (activeRecognition === rec) activeRecognition = null;
    };

    try {
      rec.start();
    } catch {
      showToast("无法启动麦克风，请重试");
    }
  }

  function shouldUseSameOriginProxy() {
    if (!window.location) return false;
    const proto = window.location.protocol || "";
    const host = (window.location.hostname || "").toLowerCase();
    if (proto !== "http:" && proto !== "https:") return false;
    if (host.endsWith(".github.io")) return false;
    return true;
  }

  async function callAiChat(messages, temperature = 0.3) {
    const cfg = state.ttsConfig || {};
    // Strip any stray whitespace or non-ASCII chars that would cause fetch() header TypeError
    let apiKey = String(cfg.openaiApiKey || "").replace(/[^\x21-\x7E]/g, "").trim();
    if (!apiKey) apiKey = DEFAULT_AI_CONFIG.openaiApiKey;
    let baseUrl = String(cfg.openaiBaseUrl || DEFAULT_AI_CONFIG.openaiBaseUrl)
      .replace(/[^\x21-\x7E]/g, "")
      .trim()
      .replace(/\/+$/, "");
    if (!/^https?:\/\//i.test(baseUrl)) baseUrl = DEFAULT_AI_CONFIG.openaiBaseUrl;
    const chatModel =
      String(cfg.openaiChatModel || DEFAULT_AI_CONFIG.openaiChatModel).trim() || DEFAULT_AI_CONFIG.openaiChatModel;

    const payload = JSON.stringify({
      model: chatModel,
      temperature,
      messages,
    });

    const VERCEL_AI_PROXY = "https://english-study-puce.vercel.app/api/ai/chat/completions";
    const useProxy = shouldUseSameOriginProxy();
    const buildHeaders = (withTarget) => ({
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
      ...(withTarget ? { "X-Target-Base": baseUrl } : {}),
    });

    const proxyUrls = [];
    if (useProxy) proxyUrls.push("/api/ai/chat/completions");
    if (!/english-study-puce\.vercel\.app/i.test((window.location && window.location.hostname) || "")) {
      proxyUrls.push(VERCEL_AI_PROXY);
    }

    let resp = null;
    const errors = [];
    for (const pUrl of proxyUrls) {
      try {
        const r = await fetch(pUrl, {
          method: "POST",
          headers: buildHeaders(true),
          body: payload,
        });
        if (r && r.status !== 404 && r.status !== 405) {
          resp = r;
          break;
        }
        errors.push(`${pUrl} -> HTTP ${r ? r.status : "null"}`);
      } catch (e) {
        errors.push(`${pUrl} -> ${e && e.message ? e.message : String(e)}`);
      }
    }

    if (!resp) {
      try {
        resp = await fetch(`${baseUrl}/chat/completions`, {
          method: "POST",
          headers: buildHeaders(false),
          body: payload,
        });
      } catch (e) {
        errors.push(`direct -> ${e && e.message ? e.message : String(e)}`);
        throw new Error(`AI 请求失败（${errors.join(" | ")}）`);
      }
    }

    if (!resp.ok) {
      let detail = `HTTP ${resp.status}`;
      try {
        const errData = await resp.json();
        if (errData && errData.error && errData.error.message) {
          detail = `${detail}: ${errData.error.message}`;
        }
      } catch {
        // ignore
      }
      throw new Error(detail);
    }

    const data = await resp.json();
    const content =
      data &&
      data.choices &&
      data.choices[0] &&
      data.choices[0].message &&
      data.choices[0].message.content;
    return content ? String(content).trim() : "";
  }

  async function requestAiShadowingCritique(wordObj) {
    const res = state.shadowResults[wordObj.key];
    if (!res || res.status !== "done" || res.aiLoading) return;

    if (!((state.ttsConfig && state.ttsConfig.openaiApiKey) || "").trim()) {
      showToast("如需 AI 跟读纠错，请先在右上角设置中填写 API Key");
      return;
    }

    res.aiLoading = true;
    renderCurrentView();

    try {
      const accentLabel = state.prefs.accent === "en-GB" ? "英音 (en-GB)" : "美音 (en-US)";
      const content = await callAiChat(
        [
          {
            role: "system",
            content:
              "你是一位实用、耐心的英语口语发音纠错教练。请用中文在 4 行以内点评学生的跟读结果：1) 对比语音识别文本与目标词/短语，指出最可能读偏的音节、重音、元音/辅音或连读问题（若识别已准确则肯定亮点并给1条进阶连读/重弱读建议）；2) 标出目标词的音标与重音位置，并给1个通俗易懂的口型/舌位练习技巧；3) 简短鼓励。",
          },
          {
            role: "user",
            content: `目标词汇/短语：${wordObj.word}（释义：${wordObj.translation}）\n目标口音：${accentLabel}\n语音识别听到的内容：${res.spoken || "（空）"}\n候选识别：${(res.alternatives || []).join(" / ") || "无"}\n基础匹配结果：${res.passed ? "通过" : "有偏差"}`,
          },
        ],
        0.3
      );
      res.aiCritique = content || "未获取到发音纠错内容";
    } catch (err) {
      console.error("AI shadowing critique failed:", err);
      showToast(`AI 跟读纠错失败：${err.message}`);
    } finally {
      res.aiLoading = false;
      renderCurrentView();
    }
  }

  // --- RFC-4180 CSV Parser & Google Sheets Auto-Sync ---
  function parseCSV(text) {
    const rows = [];
    let row = [];
    let field = "";
    let inQuotes = false;
    const clean = text.replace(/^\uFEFF/, "");

    for (let i = 0; i < clean.length; i++) {
      const ch = clean[i];
      if (inQuotes) {
        if (ch === '"') {
          if (clean[i + 1] === '"') {
            field += '"';
            i++;
          } else {
            inQuotes = false;
          }
        } else {
          field += ch;
        }
      } else {
        if (ch === '"') inQuotes = true;
        else if (ch === ",") {
          row.push(field);
          field = "";
        } else if (ch === "\r") {
          if (clean[i + 1] === "\n") i++;
          row.push(field);
          rows.push(row);
          row = [];
          field = "";
        } else if (ch === "\n") {
          row.push(field);
          rows.push(row);
          row = [];
          field = "";
        } else {
          field += ch;
        }
      }
    }
    if (field.length > 0 || row.length > 0) {
      row.push(field);
      rows.push(row);
    }
    return rows;
  }

  function extractVocabFromRows(rows) {
    let sheetTitle = "";
    const words = [];
    const seen = new Set();

    for (let i = 0; i < rows.length; i++) {
      const r = rows[i].map((c) => String(c || "").trim());
      if (!r.some(Boolean)) continue;

      if (i === 0 && r[0] && !r[1]) {
        sheetTitle = r[0];
        continue;
      }

      if (
        /^(单词|词汇|word|term|phrase)/i.test(r[0]) &&
        r[1] &&
        /^(翻译|释义|中文|meaning|translation)/i.test(r[1])
      ) {
        continue;
      }

      const word = r[0] || "";
      const translation = r[1] || "";
      const sentence = r[2] || "";
      const tip = r[3] || "";
      const etymologyNote = r[4] || "";

      if (word && translation) {
        const key = wordKey(word);
        if (!seen.has(key)) {
          seen.add(key);
          words.push({
            id: words.length + 1,
            key,
            word,
            translation,
            sentence,
            tip,
            etymologyNote,
          });
        }
      }
    }
    return { sheetTitle, words };
  }

  function parseSheetUrl(url) {
    const idMatch = String(url || "").match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
    if (!idMatch) return null;
    const gidMatch = String(url || "").match(/[?#&]gid=(\d+)/);
    return { sheetId: idMatch[1], gid: gidMatch ? gidMatch[1] : "0" };
  }

  async function fetchSheetViaCSV(sheetId, gid) {
    const url = `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?tqx=out:csv&gid=${gid}&_t=${Date.now()}`;
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const text = await res.text();
    if (/^\s*<!doctype html|^\s*<html/i.test(text)) {
      throw new Error("表格未开启公开可读权限（需设为「知道链接的任何人可查看」）");
    }
    return extractVocabFromRows(parseCSV(text));
  }

  function fetchSheetViaJSONP(sheetId, gid) {
    return new Promise((resolve, reject) => {
      const cbName = `__danciGviz_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
      const script = document.createElement("script");
      const timer = setTimeout(() => {
        cleanup();
        reject(new Error("JSONP 请求超时"));
      }, 10000);

      function cleanup() {
        clearTimeout(timer);
        delete window[cbName];
        if (script.parentNode) script.parentNode.removeChild(script);
      }

      window[cbName] = (resp) => {
        cleanup();
        try {
          if (!resp || resp.status === "error" || !resp.table) {
            reject(new Error("Google 表格返回异常"));
            return;
          }
          const rows = [];
          const colLabels = (resp.table.cols || []).map((c) => (c && c.label ? String(c.label).trim() : ""));
          if (colLabels.some(Boolean)) rows.push(colLabels);
          for (const tr of resp.table.rows || []) {
            rows.push(
              (tr.c || []).map((cell) => {
                if (!cell || cell.v == null) return "";
                return String(cell.f != null ? cell.f : cell.v);
              })
            );
          }
          resolve(extractVocabFromRows(rows));
        } catch (err) {
          reject(err);
        }
      };

      script.onerror = () => {
        cleanup();
        reject(new Error("无法连接 Google 表格"));
      };

      script.src = `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?tqx=out:json;responseHandler:${cbName}&gid=${gid}&_t=${Date.now()}`;
      document.head.appendChild(script);
    });
  }

  function setSyncUI(status, text) {
    els.syncPill.dataset.state = status;
    els.syncText.textContent = text;
  }

  async function syncFromGoogleSheet(isManual = false) {
    setSyncUI("syncing", "检查更新中…");
    els.syncPill.disabled = true;
    lastAutoCheckTs = Date.now();

    try {
      let data;
      try {
        data = await fetchSheetViaCSV(state.config.sheetId, state.config.gid);
      } catch {
        data = await fetchSheetViaJSONP(state.config.sheetId, state.config.gid);
      }

      if (!data.words || data.words.length === 0) {
        throw new Error("未解析到有效词汇行");
      }

      const oldMap = new Map(state.words.map((w) => [w.key, w]));
      const newMap = new Map(data.words.map((w) => [w.key, w]));

      const added = [];
      let updatedCount = 0;
      let removedCount = 0;

      for (const w of data.words) {
        const prev = oldMap.get(w.key);
        if (!prev) added.push(w.key);
        else if (
          prev.translation !== w.translation ||
          prev.sentence !== w.sentence ||
          prev.tip !== w.tip ||
          prev.word !== w.word ||
          (prev.etymologyNote || "") !== (w.etymologyNote || "")
        ) {
          updatedCount++;
        }
      }
      for (const k of oldMap.keys()) {
        if (!newMap.has(k)) removedCount++;
      }

      const hadExistingCache = Boolean(loadJSON(STORAGE_KEYS.CACHE, null));
      state.words = data.words;
      if (data.sheetTitle) state.title = data.sheetTitle;
      state.lastSyncAt = Date.now();

      saveJSON(STORAGE_KEYS.CACHE, {
        sheetId: state.config.sheetId,
        gid: state.config.gid,
        title: state.title,
        words: state.words,
        syncedAt: state.lastSyncAt,
      });

      const hasChanges = added.length > 0 || updatedCount > 0 || removedCount > 0;
      if (hasChanges && hadExistingCache) {
        state.newWordKeys = new Set(added);
        const parts = [];
        if (added.length) parts.push(`新增 ${added.length} 词`);
        if (updatedCount) parts.push(`更新 ${updatedCount} 词`);
        if (removedCount) parts.push(`移除 ${removedCount} 词`);
        const summary = parts.join("，");
        state.lastSyncSummary = summary;
        setSyncUI("updated", `已更新：${summary}`);
        els.updateBannerMsg.textContent = `检测到 Google 表格词库变动，已自动同步：${summary}。`;
        els.btnViewNewWords.hidden = added.length === 0;
        els.updateBanner.hidden = false;
        if (isManual) showToast(`同步完成：${summary}`);
      } else {
        state.lastSyncSummary = `共 ${state.words.length} 词，已是最新`;
        setSyncUI("ok", `已同步 · ${state.words.length} 词`);
        if (isManual) showToast(`已是最新词库（共 ${state.words.length} 词）`);
      }

      restorePositionFromKey();
      renderAll();
    } catch (err) {
      console.error("Sync failed:", err);
      setSyncUI("error", "同步失败 · 点此重试");
      if (isManual) showToast(`同步失败：${err.message}`);
    } finally {
      els.syncPill.disabled = false;
    }
  }

  // --- Daily Session Memory (auto-resets every day) & Adaptive Weights ---
  function getTodayStr() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function getItemProgress(key) {
    const raw = state.progress.items[key] || {};
    return {
      mastered: Boolean(raw.mastered),
      review: Boolean(raw.review),
      wrongCount: Number(raw.wrongCount || 0),
      correctCount: Number(raw.correctCount || 0),
      lastResult: raw.lastResult || null,
    };
  }

  function getWordWeight(key) {
    const p = getItemProgress(key);
    let weight = 10;
    if (p.wrongCount > 0) {
      weight *= Math.pow(1.9, Math.min(p.wrongCount, 5));
    }
    if (p.lastResult === "wrong" || p.review) {
      weight *= 1.5;
    }
    if (p.correctCount > 0) {
      weight *= Math.pow(0.62, Math.min(p.correctCount, 6));
    }
    if (p.mastered) {
      weight *= 0.25;
    }
    return Math.max(0.4, Math.min(200, weight));
  }

  function generateWeightedOrder() {
    // Efraimidis-Spirakis weighted random permutation:
    // higher weight (more mistakes) => much higher chance to appear early;
    // lower weight (answered correctly / mastered) => much lower frequency early on.
    return [...state.words]
      .map((w) => {
        const weight = getWordWeight(w.key);
        const u = Math.max(1e-9, Math.random());
        return { key: w.key, score: Math.pow(u, 1 / weight) };
      })
      .sort((a, b) => b.score - a.score)
      .map((item) => item.key);
  }

  function saveDailySession() {
    const today = getTodayStr();
    state.sessionDate = today;
    saveJSON(STORAGE_KEYS.DAILY_SESSION, {
      date: today,
      currentIndex: state.currentIndex,
      currentKey: state.currentKey,
      orderMode: state.orderMode,
      shuffledOrder: state.shuffledOrder,
      itemInputs: state.itemInputs,
      itemCheckResults: state.itemCheckResults,
      itemRevealOverrides: state.itemRevealOverrides,
      sentenceRevealOverrides: state.sentenceRevealOverrides,
      sentenceImitateOverrides: state.sentenceImitateOverrides,
      sentenceImitateInputs: state.sentenceImitateInputs,
      sentenceImitateResults: state.sentenceImitateResults,
      etymologyCollapsed: state.etymologyCollapsed,
      customSentenceDrafts: state.customSentenceDrafts,
    });
  }

  function restorePositionFromKey() {
    if (!state.currentKey) return;
    const words = getFilteredWords();
    const idx = words.findIndex((w) => w.key === state.currentKey);
    if (idx !== -1) {
      state.currentIndex = idx;
    }
  }

  function loadOrResetDailySession(showResetNotice = false) {
    const today = getTodayStr();
    const saved = loadJSON(STORAGE_KEYS.DAILY_SESSION, null);

    if (saved && saved.date === today) {
      state.sessionDate = today;
      state.currentIndex = Number.isInteger(saved.currentIndex) ? saved.currentIndex : 0;
      state.currentKey = saved.currentKey || null;
      state.orderMode = saved.orderMode || "default";
      state.shuffledOrder = Array.isArray(saved.shuffledOrder) ? saved.shuffledOrder : null;
      state.itemInputs = saved.itemInputs && typeof saved.itemInputs === "object" ? saved.itemInputs : {};
      state.itemCheckResults =
        saved.itemCheckResults && typeof saved.itemCheckResults === "object" ? saved.itemCheckResults : {};
      state.itemRevealOverrides =
        saved.itemRevealOverrides && typeof saved.itemRevealOverrides === "object"
          ? saved.itemRevealOverrides
          : {};
      state.sentenceRevealOverrides =
        saved.sentenceRevealOverrides && typeof saved.sentenceRevealOverrides === "object"
          ? saved.sentenceRevealOverrides
          : {};
      state.sentenceImitateOverrides =
        saved.sentenceImitateOverrides && typeof saved.sentenceImitateOverrides === "object"
          ? saved.sentenceImitateOverrides
          : {};
      state.sentenceImitateInputs =
        saved.sentenceImitateInputs && typeof saved.sentenceImitateInputs === "object"
          ? saved.sentenceImitateInputs
          : {};
      state.sentenceImitateResults =
        saved.sentenceImitateResults && typeof saved.sentenceImitateResults === "object"
          ? saved.sentenceImitateResults
          : {};
      state.etymologyCollapsed =
        saved.etymologyCollapsed && typeof saved.etymologyCollapsed === "object"
          ? saved.etymologyCollapsed
          : {};
      state.customSentenceDrafts =
        saved.customSentenceDrafts && typeof saved.customSentenceDrafts === "object"
          ? saved.customSentenceDrafts
          : {};
      restorePositionFromKey();
      return false;
    }

    // New day (or first visit): reset today's inputs, checks, reveals, and card position
    const hadPreviousDay = Boolean(saved && saved.date && saved.date !== today);
    const prevMode = (saved && saved.orderMode) || state.orderMode || "default";
    state.sessionDate = today;
    state.currentIndex = 0;
    state.currentKey = null;
    state.itemInputs = {};
    state.itemCheckResults = {};
    state.itemRevealOverrides = {};
    state.sentenceRevealOverrides = {};
    state.sentenceImitateOverrides = {};
    state.sentenceImitateInputs = {};
    state.sentenceImitateResults = {};
    state.etymologyCollapsed = {};
    state.customSentenceDrafts = {};
    state.orderMode = prevMode;

    if (prevMode === "weighted" && state.words.length > 0) {
      state.shuffledOrder = generateWeightedOrder();
    } else if (prevMode === "shuffle" && state.words.length > 0) {
      const keys = state.words.map((w) => w.key);
      for (let i = keys.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [keys[i], keys[j]] = [keys[j], keys[i]];
      }
      state.shuffledOrder = keys;
    } else {
      state.shuffledOrder = null;
    }

    saveDailySession();
    if (showResetNotice && hadPreviousDay) {
      showToast("新的一天开始啦，已自动重置今日默写与位置记录");
    }
    return hadPreviousDay;
  }

  function saveProgress() {
    saveJSON(STORAGE_KEYS.PROGRESS, state.progress);
  }

  function toggleMastered(key) {
    const cur = getItemProgress(key);
    state.progress.items[key] = {
      ...cur,
      mastered: !cur.mastered,
      review: !cur.mastered ? false : cur.review,
    };
    saveProgress();
    updateHeaderStats();
    renderCurrentView();
  }

  function getSheetProxyUrl() {
    const host = (window.location && window.location.hostname) || "";
    if (/\.vercel\.app$/i.test(host)) return "/api/sheets/append";
    return "https://english-study-puce.vercel.app/api/sheets/append";
  }

  async function deleteWordAndSheetRow(w, btnEl) {
    if (!w) return;
    const confirmed = window.confirm(
      `确定要删除「${w.word}」吗？\n\n点击「确定」将从网页词库移除，并同步删除 Google 表格中的对应行。`
    );
    if (!confirmed) return;

    if (btnEl) {
      btnEl.disabled = true;
      btnEl.style.opacity = "0.6";
    }

    // Remove locally first for instant feedback
    const key = w.key;
    state.words = state.words.filter((item) => item.key !== key);
    if (Array.isArray(state.dailyQueue)) {
      state.dailyQueue = state.dailyQueue.filter((k) => k !== key);
    }
    if (state.newWordKeys && state.newWordKeys.has) {
      state.newWordKeys.delete(key);
    }
    saveJSON(STORAGE_KEYS.CACHE, {
      sheetId: state.config.sheetId,
      gid: state.config.gid,
      title: state.title,
      words: state.words,
      syncedAt: state.lastSyncAt || Date.now(),
    });
    saveDailySession();
    updateHeaderStats();
    renderCurrentView();

    // Sync deletion to Google Sheet via Vercel proxy -> Apps Script
    try {
      const resp = await fetch(getSheetProxyUrl(), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "delete",
          word: w.word,
          translation: w.translation || "",
          sentence: w.sentence || "",
        }),
      });
      let data = {};
      try {
        data = await resp.json();
      } catch {}

      if (resp.ok && data && data.ok && typeof data.deleted === "number") {
        if (data.deleted > 0) {
          showToast(`已删除「${w.word}」，并从 Google 表格移除 ${data.deleted} 行`);
        } else {
          showToast(`已从网页移除「${w.word}」（表格中未找到匹配行）`);
        }
      } else if (data && data.needsUpgrade) {
        showToast(`已从网页移除「${w.word}」；表格端需更新 Apps Script 删除接口并重新部署新版本`);
      } else {
        const msg = (data && data.error) || `HTTP ${resp.status}`;
        showToast(`已从网页移除「${w.word}」；表格同步删除失败：${msg}`);
      }
    } catch (err) {
      showToast(`已从网页移除「${w.word}」；表格同步请求失败：${err && err.message ? err.message : "网络错误"}`);
    }
  }

  function isTranslationVisible(key) {
    if (key in state.itemRevealOverrides) {
      return Boolean(state.itemRevealOverrides[key]);
    }
    return !state.prefs.globalHideTranslation;
  }

  function isSentenceTransVisible(key, kind) {
    const id = `${key}:${kind}`;
    if (id in state.sentenceRevealOverrides) {
      return Boolean(state.sentenceRevealOverrides[id]);
    }
    return !state.prefs.globalHideTranslation;
  }

  function isSentenceImitateMode(key, kind) {
    const id = `${key}:${kind}`;
    if (id in state.sentenceImitateOverrides) {
      return Boolean(state.sentenceImitateOverrides[id]);
    }
    return Boolean(state.prefs.globalImitateMode);
  }

  const EN_STOPWORDS = new Set([
    "a", "an", "the", "and", "or", "but", "of", "to", "in", "on", "at", "for", "with", "by", "from",
    "as", "is", "are", "was", "were", "be", "been", "being", "it", "its", "this", "that", "these",
    "those", "i", "my", "me", "we", "our", "you", "your", "they", "their", "he", "his", "she", "her",
    "can", "may", "might", "will", "would", "could", "do", "does", "did", "not", "so", "than", "into",
  ]);

  function tokenizeDisplayWords(str) {
    return String(str || "")
      .trim()
      .split(/\s+/)
      .filter(Boolean);
  }

  function cleanWordToken(tok) {
    return String(tok || "")
      .toLowerCase()
      .replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, "");
  }

  function computeLcsMatchedUserIndices(uClean, rClean) {
    const m = uClean.length;
    const n = rClean.length;
    const dp = Array.from({ length: m + 1 }, () => new Uint16Array(n + 1));
    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        if (uClean[i - 1] && uClean[i - 1] === rClean[j - 1]) {
          dp[i][j] = dp[i - 1][j - 1] + 1;
        } else {
          dp[i][j] = dp[i - 1][j] >= dp[i][j - 1] ? dp[i - 1][j] : dp[i][j - 1];
        }
      }
    }
    const matchedUserIdx = new Set();
    let i = m;
    let j = n;
    while (i > 0 && j > 0) {
      if (uClean[i - 1] && uClean[i - 1] === rClean[j - 1]) {
        matchedUserIdx.add(i - 1);
        i--;
        j--;
      } else if (dp[i - 1][j] >= dp[i][j - 1]) {
        i--;
      } else {
        j--;
      }
    }
    return matchedUserIdx;
  }

  function checkEnglishImitation(userEn, refEn, targetTerm, extraTip = "") {
    const rawUser = String(userEn || "").trim();
    const rawRef = String(refEn || "").trim();
    const uNorm = normalizeEn(rawUser);
    const rNorm = normalizeEn(rawRef);

    // 1. Target phrase / collocation check (exact & partial)
    let usedTarget = false;
    let partialTarget = false;
    const cleanedTerm = String(targetTerm || "")
      .replace(/\[[^\]]+\]/g, "___WILD___")
      .trim();
    const parts = cleanedTerm
      .split("___WILD___")
      .map((p) => normalizeEn(p))
      .filter(Boolean);
    if (parts.length === 1) {
      usedTarget = uNorm.includes(parts[0]);
      if (!usedTarget) {
        const termWords = parts[0].split(" ").filter((t) => t.length >= 3);
        partialTarget = termWords.some((tw) => uNorm.includes(tw.slice(0, Math.max(3, tw.length - 1))));
      }
    } else if (parts.length > 1) {
      const re = new RegExp(parts.map((p) => escapeRegex(p)).join("\\s+(?:\\S+\\s+){0,5}?"), "i");
      usedTarget = re.test(uNorm);
      if (!usedTarget) {
        partialTarget = parts.some((p) => uNorm.includes(p));
      }
    }

    // 2. Word-level LCS diff & similarity
    const uDisplay = tokenizeDisplayWords(rawUser);
    const rDisplay = tokenizeDisplayWords(rawRef);
    const uClean = uDisplay.map(cleanWordToken);
    const rClean = rDisplay.map(cleanWordToken);

    const matchedIdx = computeLcsMatchedUserIndices(uClean, rClean);
    const userAnnotated = uDisplay.map((word, idx) => ({
      word,
      matched: matchedIdx.has(idx) || !uClean[idx],
    }));

    const uSet = new Set(uClean.filter(Boolean));
    const rSet = new Set(rClean.filter(Boolean));
    let similarityPct = 0;
    if (uSet.size > 0 && rSet.size > 0) {
      let hits = 0;
      for (const tok of uSet) {
        if (rSet.has(tok)) hits++;
      }
      const precision = hits / uSet.size;
      const recall = hits / rSet.size;
      const f1 = precision + recall > 0 ? (2 * precision * recall) / (precision + recall) : 0;
      similarityPct = Math.round(f1 * 100);
    }

    // 3. High-value reference keywords missing from user's imitation
    const missingKeywords = [];
    const seenMiss = new Set();
    for (let k = 0; k < rClean.length; k++) {
      const tok = rClean[k];
      if (!tok || tok.length < 3 || EN_STOPWORDS.has(tok) || uSet.has(tok) || seenMiss.has(tok)) continue;
      seenMiss.add(tok);
      missingKeywords.push(rDisplay[k].replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9]+$/g, ""));
    }

    // 4. Structured grammar, pattern & collocation tips
    const tips = [];

    if (usedTarget) {
      tips.push(`核心搭配：已准确嵌入目标表达「${targetTerm}」，位置与形式完整。`);
    } else if (partialTarget) {
      tips.push(`核心搭配：写出了部分词干，但注意完整地道搭配应为「${targetTerm}」（留意单复数、介词或固定语序）。`);
    } else {
      tips.push(`核心搭配：句中尚未出现目标表达「${targetTerm}」，建议改写并刻意套用该搭配。`);
    }

    // Detect key rhetorical / grammatical patterns in reference sentence
    const patternChecks = [
      {
        re: /\bwhile\b/i,
        uRe: /\b(while|whereas|although|though)\b/i,
        msg: "句型结构：参考句用「While ..., ...」引导让步/对比从句，这是雅思写作提升句式多样性的高频高分结构。",
      },
      {
        re: /\balthough\b|\bdespite\b/i,
        uRe: /\b(although|though|despite|in spite of)\b/i,
        msg: "句型结构：参考句使用了让步状语结构（Although + 从句 / Despite + 名词短语），注意两者后接成分的区别。",
      },
      {
        re: /\bin an effort to\b/i,
        uRe: /\bin an effort to\b/i,
        msg: "句型结构：参考句以「In an effort to + 动词原形」作目的状语，比普通 to / in order to 更书面地道。",
      },
      {
        re: /\bbe it\b/i,
        uRe: /\bbe it\b/i,
        msg: "句型结构：参考句使用了倒装让步结构「Be it A, B, or C（无论是……）」，非常适合雅思大作文开头或论证段。",
      },
      {
        re: /\bnot only\b[\s\S]+\bbut also\b/i,
        uRe: /\bnot only\b/i,
        msg: "句型结构：参考句使用了「not only ... but also ...」递进并列结构来强调双重因素。",
      },
      {
        re: /\btherefore\b/i,
        uRe: /\b(therefore|thus|consequently|hence)\b/i,
        msg: "逻辑衔接：参考句用「therefore」明确引出因果结论（注意连接两个完整分句时前面需用分号或句号）。",
      },
      {
        re: /\b(has|have)\s+(become|witnessed|worked|been)\b/i,
        uRe: /\b(has|have)\s+[a-z]+/i,
        msg: "时态提示：参考句使用了现在完成时（has/have + 过去分词），用来描述从过去持续至今的趋势或已发生的变化。",
      },
      {
        re: /\b(should|must)\b/i,
        uRe: /\b(should|must|ought to|need to)\b/i,
        msg: "语气与情态：参考句用情态动词 should / must 提出明确建议或责任主张，贴合雅思议论文语域。",
      },
    ];

    for (const chk of patternChecks) {
      if (chk.re.test(rawRef) && !chk.uRe.test(rawUser)) {
        tips.push(chk.msg);
        if (tips.length >= 3) break;
      }
    }

    // Basic writing mechanics
    const mechIssues = [];
    if (rawUser && /^[a-z]/.test(rawUser)) {
      mechIssues.push("句首字母建议大写");
    }
    if (rawUser && !/[.!?]$/.test(rawUser)) {
      mechIssues.push(rawRef.endsWith("?") ? "这是疑问句，句末记得加问号 ?" : "句末建议加上标点句号 .");
    }
    if (uDisplay.length > 0 && rDisplay.length > 0 && uDisplay.length < Math.ceil(rDisplay.length * 0.55)) {
      mechIssues.push(`当前句长偏短（你写了 ${uDisplay.length} 词，参考句 ${rDisplay.length} 词），可能漏译了修饰成分`);
    }
    if (mechIssues.length > 0) {
      tips.push(`书写细节：${mechIssues.join("；")}。`);
    }

    // Extract any usage note from IELTS tip column (e.g. (注：...))
    const noteMatch = String(extraTip || "").match(/[（(](注[：:][^）)]+)[）)]/);
    if (noteMatch) {
      tips.push(`语域提醒：${noteMatch[1]}。`);
    }

    if (similarityPct >= 80 && usedTarget) {
      tips.push("整体评价：表达非常贴近地道参考句，用词精准、句式完整！");
    } else if (usedTarget && similarityPct >= 45) {
      tips.push("整体评价：核心搭配已掌握！英文表达可以有多种同义改写，重点对照上方漏词与参考句的动词/介词搭配即可。");
    }

    return {
      usedTarget,
      partialTarget,
      similarityPct,
      userInput: rawUser,
      userAnnotated,
      missingKeywords: missingKeywords.slice(0, 8),
      tips,
      aiCritique: "",
      aiLoading: false,
    };
  }

  async function requestAiImitationCritique(id, userEn, refEn, zhText, targetTerm) {
    const resObj = state.sentenceImitateResults[id];
    if (!resObj || resObj.aiLoading) return;

    if (!((state.ttsConfig && state.ttsConfig.openaiApiKey) || "").trim()) {
      showToast("如需 AI 深度批改，请先在右上角设置中填写 API Key");
      return;
    }

    resObj.aiLoading = true;
    renderCurrentView();

    try {
      const content = await callAiChat(
        [
          {
            role: "system",
            content:
              "你是一位严谨简练的雅思写作与口语导师。请用中文在 4 行以内点评学生的英文仿写：1) 指出语法或搭配错误（若无则肯定）；2) 给出 1 个更地道的修改建议或升级表达；3) 给出简短鼓励。",
          },
          {
            role: "user",
            content: `目标词汇/搭配：${targetTerm}\n中文句意：${zhText}\n参考英文：${refEn}\n我的仿写：${userEn}`,
          },
        ],
        0.3
      );
      resObj.aiCritique = content || "未获取到批改内容";
    } catch (err) {
      console.error("AI critique failed:", err);
      resObj.aiCritique = `⚠️ AI 批改失败：${err.message}（可点击右上角设置恢复默认 AI 配置，或稍后点「重新 AI 批改」）`;
      showToast(`AI 批改请求失败：${err.message}`);
    } finally {
      resObj.aiLoading = false;
      saveDailySession();
      renderCurrentView();
    }
  }

  // --- Etymology, Core Domain, Native Intuition & Memory Helpers ---
  function normalizeEtymologyKey(rawKey) {
    return String(rawKey || "")
      .trim()
      .toLowerCase()
      .replace(/[\u2018\u2019\u201A\u201B]/g, "'")
      .replace(/\s+/g, " ");
  }

  function getWordEtymology(w) {
    const k1 = w.key;
    const k2 = normalizeEtymologyKey(w.word);
    const k3 = normalizeEtymologyKey(stripTermAnnotations(w.word));
    const builtIn = window.WORD_ETYMOLOGY || {};
    const entry =
      state.etymologyCache[k1] ||
      state.etymologyCache[k2] ||
      state.etymologyCache[k3] ||
      builtIn[k1] ||
      builtIn[k2] ||
      builtIn[k3] ||
      null;

    if (entry) {
      return { ...entry, source: entry.source || "built-in" };
    }
    if (w.etymologyNote) {
      return {
        etymology: w.etymologyNote,
        originIndustry: "来自 Google 表格自定义词源/助记备注。",
        nativeIntuition: "结合上方语境例句体会在真实句子中的用法。",
        memoryHook: w.etymologyNote,
        source: "sheet",
      };
    }
    return null;
  }

  function analyzeWordRootsLocal(wordText) {
    const bare = stripTermAnnotations(wordText);
    const prefixes = [
      ["over-", /^over/i, "在上方/过度/压倒"],
      ["under-", /^under/i, "在下方/不足"],
      ["re-", /^re/i, "回/再一次"],
      ["in-/im-", /^(in|im)/i, "向内/融入/否定"],
      ["ex-/ef-", /^(ex|ef)/i, "向外/超出"],
      ["pro-", /^pro/i, "向前/提前"],
      ["sub-", /^sub/i, "在下面/次级"],
      ["trans-", /^trans/i, "跨越/转变"],
      ["multi-", /^multi/i, "多/跨多方"],
      ["en-", /^en/i, "使成为/置于……中"],
    ];
    const hits = [];
    for (const tok of bare.replace(/\[[^\]]+\]/g, "").split(/[\s-]+/)) {
      if (tok.length < 4) continue;
      for (const [label, re, meaning] of prefixes) {
        if (re.test(tok)) {
          hits.push(`${tok} 含前缀 ${label}（${meaning}）`);
          break;
        }
      }
    }
    return hits.length
      ? `结构线索：${hits.slice(0, 2).join("；")}。`
      : "这是表格同步的新词条，可点击右上角「AI 生成词源助记」或「词典溯源」自动补充完整词源、最初行业与母语者用法。";
  }

  async function requestWordEtymology(w) {
    if (!w || state.etymologyLoading[w.key]) return;
    const cfg = state.ttsConfig || {};
    const apiKey = (cfg.openaiApiKey || "").trim();

    state.etymologyLoading[w.key] = true;
    renderCurrentView();

    try {
      if (apiKey) {
        const raw = await callAiChat(
          [
            {
              role: "system",
              content:
                '你是一位精通英语词源学与二语习得的双语导师。请严格只输出一个合法 JSON 对象（不要 markdown 代码块或多余文字），包含 4 个中文字符串字段：{"originIndustry":"最初最核心的行业或物理起源场景（准确、通俗易懂，1-2句）","etymology":"词源与词根词缀拆解（准确、易懂，1-2句）","nativeIntuition":"英语母语者看到这个词时的第一脑海画面、语域与真实用法习惯（2句内）","memoryHook":"一眼记住的画面联想或拆词记忆法（1句）"}。',
            },
            {
              role: "user",
              content: `词汇/搭配：${w.word}\n参考释义：${w.translation}\n原句：${w.sentence || "无"}`,
            },
          ],
          0.3
        );
        if (!raw) throw new Error("未返回词源内容");
        const cleanedRaw = raw.replace(/^```(?:json)?\s*|\s*```$/g, "").trim();
        const jsonMatch = cleanedRaw.match(/\{[\s\S]*\}/);
        const parsed = JSON.parse(jsonMatch ? jsonMatch[0] : cleanedRaw);
        const entry = {
          originIndustry: String(parsed.originIndustry || "").trim(),
          etymology: String(parsed.etymology || "").trim(),
          nativeIntuition: String(parsed.nativeIntuition || "").trim(),
          memoryHook: String(parsed.memoryHook || "").trim(),
          source: "ai",
        };
        state.etymologyCache[w.key] = entry;
        const customCache = loadJSON(STORAGE_KEYS.ETYMOLOGY_CACHE, {});
        customCache[w.key] = entry;
        saveJSON(STORAGE_KEYS.ETYMOLOGY_CACHE, customCache);
        showToast("已生成并缓存词源与母语思维解析");
      } else {
        // Free fallback: query DictionaryAPI for headword definition/origin
        const headWord = stripTermAnnotations(w.word)
          .replace(/\[[^\]]+\]/g, "")
          .trim()
          .split(/\s+/)[0]
          .replace(/[^a-zA-Z-]/g, "");
        if (!headWord) {
          showToast("请先在右上角设置中填写 API Key 以使用 AI 生成词源");
          return;
        }
        const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(headWord)}`);
        if (!res.ok) {
          showToast("未查到免费词典溯源，建议在设置中填写 API Key 使用 AI 深度解析");
          return;
        }
        const dictData = await res.json();
        const first = Array.isArray(dictData) ? dictData[0] : null;
        const defs = [];
        if (first && Array.isArray(first.meanings)) {
          for (const m of first.meanings.slice(0, 2)) {
            const d = m.definitions && m.definitions[0] && m.definitions[0].definition;
            if (d) defs.push(`[${m.partOfSpeech}] ${d}`);
          }
        }
        const entry = {
          originIndustry: first && first.origin ? first.origin : `词典核心词元「${headWord}」的本义延展（可填 API Key 获取中文行业故事）。`,
          etymology: analyzeWordRootsLocal(w.word),
          nativeIntuition: defs.length ? `英英释义参考：${defs.join(" | ")}` : "请结合上方英文例句观察母语者语境。",
          memoryHook: `先记住核心英文意象，再对应中文「${w.translation}」。`,
          source: "dict",
        };
        state.etymologyCache[w.key] = entry;
        const customCache = loadJSON(STORAGE_KEYS.ETYMOLOGY_CACHE, {});
        customCache[w.key] = entry;
        saveJSON(STORAGE_KEYS.ETYMOLOGY_CACHE, customCache);
        showToast("已获取在线词典释义与词根提示");
      }
    } catch (err) {
      console.error("Etymology fetch failed:", err);
      showToast(`生成词源失败：${err.message}`);
    } finally {
      state.etymologyLoading[w.key] = false;
      renderCurrentView();
    }
  }

  // --- Custom Sentence Making (自主造句练习) ---
  const SENTENCE_SCENE_HINTS = {
    work: {
      label: "职场 / 商业",
      hint: "试着把该词用在「项目推进、团队沟通、产品决策或商业价值」的句子里。",
    },
    ielts: {
      label: "雅思写作",
      hint: "试着围绕「教育、环保、科技影响、政府政策或工作生活」写一句论证句。",
    },
    daily: {
      label: "日常口语",
      hint: "试着聊聊「你自己的学习经历、朋友对话或一次真实决定」。",
    },
  };

  function buildTargetPatternHint(wordText) {
    const raw = String(wordText || "").trim();
    if (/\[sb\]|\[sth\]|\[doing sth\]|\[A\]|\[B\]/i.test(raw)) {
      return raw
        .replace(/\[sb\]/gi, "某人")
        .replace(/\[doing sth\]/gi, "做某事(doing)")
        .replace(/\[sth\]/gi, "某事/物")
        .replace(/\[A\]/g, "A")
        .replace(/\[B\]/g, "B");
    }
    return stripTermAnnotations(raw);
  }

  function buildInflectionVariants(token) {
    const t = token.toLowerCase();
    const forms = new Set([t]);
    const addAll = (...items) => items.forEach((item) => forms.add(item));

    if (t.endsWith("s") && t.length > 3) forms.add(t.slice(0, -1));
    if (t.endsWith("es") && t.length > 4) forms.add(t.slice(0, -2));
    if (t.endsWith("ed") && t.length > 4) {
      addAll(t.slice(0, -2), t.slice(0, -1));
    }
    if (t.endsWith("ing") && t.length > 5) {
      const stem = t.slice(0, -3);
      addAll(stem, stem + "e");
      if (stem.length >= 2 && stem[stem.length - 1] === stem[stem.length - 2]) {
        forms.add(stem.slice(0, -1));
      }
    }
    if (!t.endsWith("s")) addAll(t + "s", t + "es");
    if (!t.endsWith("ed")) addAll(t + "ed", t + "d");
    if (!t.endsWith("ing")) {
      forms.add(t + "ing");
      if (t.endsWith("e") && t.length > 2) forms.add(t.slice(0, -1) + "ing");
    }
    if (t === "has") addAll("have", "had", "'ve");
    if (t === "is" || t === "are" || t === "be") addAll("be", "is", "are", "was", "were", "been", "'m", "'re", "'s");
    if (t === "make" || t === "made") addAll("make", "makes", "making", "made");
    if (t === "stick") addAll("stick", "sticks", "sticking", "stuck");
    if (t === "show") addAll("show", "shows", "showing", "showed", "shown");
    if (t === "take") addAll("take", "takes", "taking", "took", "taken");
    if (t === "give") addAll("give", "gives", "giving", "gave", "given");
    if (t === "their") addAll("my", "your", "his", "her", "our", "its", "their");
    return [...forms].map((f) => escapeRegex(f));
  }

  function matchTargetTermInSentence(userEn, targetTerm) {
    const bare = stripTermAnnotations(targetTerm)
      .replace(/[\u2018\u2019]/g, "'")
      .trim();
    const uClean = String(userEn || "").replace(/[\u2018\u2019]/g, "'");
    if (!bare || !uClean) return false;

    if (/^be it a,\s*b,\s*or c$/i.test(bare)) {
      return /\bbe\s+it\b[\s\S]+\bor\b/i.test(uClean);
    }

    const segments = bare
      .replace(/\[[^\]]+\]/g, "___WILD___")
      .split("___WILD___")
      .map((s) => s.trim())
      .filter(Boolean);

    if (segments.length === 0) return false;

    const segToRegex = (seg) => {
      const words = seg.split(/\s+/).filter(Boolean);
      return words
        .map((w) => {
          if (w.includes("/")) {
            const alts = w.split("/").map((a) => escapeRegex(a.toLowerCase()));
            return `(?:${alts.join("|")})`;
          }
          const forms = buildInflectionVariants(w);
          return `(?:${forms.join("|")})`;
        })
        .join("\\s+");
    };

    try {
      const fullPattern =
        segments.length === 1
          ? `\\b${segToRegex(segments[0])}\\b`
          : segments.map((s) => `\\b${segToRegex(s)}\\b`).join("\\s+(?:\\S+\\s+){0,6}?");
      return new RegExp(fullPattern, "i").test(uClean);
    } catch {
      return uClean.toLowerCase().includes(bare.toLowerCase());
    }
  }

  function evaluateCustomSentence(userEn, w) {
    const raw = String(userEn || "").trim();
    const words = tokenizeDisplayWords(raw);
    const wordCount = words.length;
    const usedTarget = matchTargetTermInSentence(raw, w.word);
    const tips = [];

    if (usedTarget) {
      tips.push(`目标搭配：已成功在句子中使用「${w.word}」。`);
    } else {
      tips.push(`目标搭配：暂未检测到「${buildTargetPatternHint(w.word)}」，请检查拼写或搭配结构是否完整。`);
    }

    if (wordCount < 5) {
      tips.push(`句子完整性：当前仅 ${wordCount} 个词，建议补充主谓宾或场景语境（5 词以上更有助于记忆）。`);
    }
    if (raw && /^[a-z]/.test(raw)) {
      tips.push("书写规范：英文句子首字母建议大写。");
    }
    if (raw && !/[.!?]$/.test(raw)) {
      tips.push("标点规范：句末记得加上句号 .、问号 ? 或感叹号 !。");
    }
    if (/\[doing sth\]/i.test(w.word) && /\bwith\s+(to\s+)?[a-z]+\b/i.test(raw)) {
      const m = raw.match(/\bwith\s+([a-z]+)/i);
      if (m && m[1] && !m[1].endsWith("ing") && !/^(the|a|an|my|our|their|this|that|some)$/i.test(m[1])) {
        tips.push(`搭配提醒：该结构通常接动名词（with + doing）或名词短语，核对一下「with ${m[1]}」的词性。`);
      }
    }
    if (/\benable\b/i.test(w.word) && /\benable\b/i.test(raw) && !/\benable\b[\s\S]{1,35}\bto\b/i.test(raw)) {
      tips.push("搭配提醒：enable 常见句型为 enable somebody to do something，注意不要漏掉不定式 to。");
    }
    if (usedTarget && wordCount >= 6 && /^[A-Z]/.test(raw) && /[.!?]$/.test(raw)) {
      tips.push("整体表现：句子结构完整、拼写规范！可以点「朗读」听一遍语感，或点「AI 润色批改」进一步升级地道度。");
    }

    return { usedTarget, wordCount, tips };
  }

  function saveCustomSentences() {
    saveJSON(STORAGE_KEYS.CUSTOM_SENTENCES, state.customSentences);
  }

  function formatSentenceDate(ts) {
    if (!ts) return "";
    const d = new Date(ts);
    const pad = (n) => String(n).padStart(2, "0");
    return `${d.getMonth() + 1}/${d.getDate()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  async function requestAiCustomSentenceCritique(w, sentenceId) {
    const list = state.customSentences[w.key] || [];
    const item = list.find((s) => s.id === sentenceId);
    if (!item || item.aiLoading) return;

    if (!((state.ttsConfig && state.ttsConfig.openaiApiKey) || "").trim()) {
      showToast("如需 AI 润色批改，请先在右上角设置中填写 API Key");
      return;
    }

    item.aiLoading = true;
    renderCurrentView();

    try {
      const content = await callAiChat(
        [
          {
            role: "system",
            content:
              "你是一位耐心的英语母语写作教练。请用中文在 4 行内点评学生用目标词汇自造的句子：1) 语法与搭配是否正确、用词是否符合母语者语域；2) 给出 1 个更自然地道的母语者升级改写句；3) 简短鼓励。",
          },
          {
            role: "user",
            content: `目标词汇/搭配：${w.word}（释义：${w.translation}）\n学生造句：${item.text}`,
          },
        ],
        0.3
      );
      item.aiCritique = content || "未获取到 AI 润色内容";
      saveCustomSentences();
    } catch (err) {
      console.error("AI sentence critique failed:", err);
      item.aiCritique = `⚠️ AI 润色失败：${err.message}（可稍后点「重新润色」）`;
      saveCustomSentences();
      showToast(`AI 润色失败：${err.message}`);
    } finally {
      item.aiLoading = false;
      saveCustomSentences();
      renderCurrentView();
    }
  }

  // --- Filtering & Ordering ---
  function getFilteredWords() {
    let list = [...state.words];

    if (state.orderMode !== "default" && state.shuffledOrder && state.shuffledOrder.length > 0) {
      const idxMap = new Map(state.shuffledOrder.map((k, i) => [k, i]));
      list.sort((a, b) => (idxMap.get(a.key) ?? 999999) - (idxMap.get(b.key) ?? 999999));
    }

    const f = state.prefs.filter;
    if (f === "unmastered") {
      list = list.filter((w) => !getItemProgress(w.key).mastered);
    } else if (f === "review") {
      list = list.filter((w) => getItemProgress(w.key).review);
    } else if (f === "mastered") {
      list = list.filter((w) => getItemProgress(w.key).mastered);
    } else if (f === "new") {
      list = list.filter((w) => state.newWordKeys.has(w.key));
    }

    const q = state.searchQuery.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (w) =>
          w.word.toLowerCase().includes(q) ||
          w.translation.toLowerCase().includes(q) ||
          w.sentence.toLowerCase().includes(q) ||
          w.tip.toLowerCase().includes(q)
      );
    }
    return list;
  }

  function updateHeaderStats() {
    const total = state.words.length;
    let mastered = 0;
    let review = 0;
    for (const w of state.words) {
      const p = getItemProgress(w.key);
      if (p.mastered) mastered++;
      if (p.review) review++;
    }
    const unmastered = total - mastered;

    els.statTotal.textContent = total;
    els.statMastered.textContent = mastered;
    els.statTested.textContent = state.progress.testedCount || 0;
    els.statAccuracy.textContent =
      state.progress.testedCount > 0
        ? `${Math.round((state.progress.correctCount / state.progress.testedCount) * 100)}%`
        : "--";

    els.footerTotalText.textContent = `共收录 ${total} 条《Business Thinking for Designers》核心错题词汇与搭配（自动同步 Google 表格）`;

    // Update filter dropdown options
    const curVal = state.prefs.filter;
    const opts = [
      { value: "all", label: `全部词汇 (${total})` },
      { value: "unmastered", label: `未掌握 (${unmastered})` },
      { value: "review", label: `错题需复习 (${review})` },
      { value: "mastered", label: `已掌握 (${mastered})` },
    ];
    if (state.newWordKeys.size > 0) {
      opts.push({ value: "new", label: `本次新增 (${state.newWordKeys.size})` });
    }
    els.filterSelect.innerHTML = opts
      .map((o) => `<option value="${o.value}">${escapeHTML(o.label)}</option>`)
      .join("");
    els.filterSelect.value = opts.some((o) => o.value === curVal) ? curVal : "all";
  }

  // --- Shared Card HTML Builder ---
  function buildVocabCardHTML(w, isCardMode) {
    const prog = getItemProgress(w.key);
    const showTrans = isTranslationVisible(w.key);
    const userVal = state.itemInputs[w.key] || "";
    const checkRes = state.itemCheckResults[w.key];
    const shadowRes = state.shadowResults[w.key];
    const isNew = state.newWordKeys.has(w.key);
    const ielts = parseIeltsTip(w.tip);
    const showContext = isCardMode || Boolean(state.itemExpandedListContext[w.key]);

    const feedbackHTML = checkRes
      ? `
        <div class="check-feedback ${checkRes.isCorrect || checkRes.overridden ? "is-correct" : "is-wrong"}">
          <span>${
            checkRes.isCorrect
              ? "✓ 回答正确！释义准确。"
              : checkRes.overridden
              ? "✓ 已手动判定为答对"
              : `✕ 略有偏差（你填写了：${escapeHTML(checkRes.userInput)}），请对照下方参考释义`
          }</span>
          ${
            !checkRes.isCorrect && !checkRes.overridden
              ? `<button type="button" class="btn-override" data-action="override-check">意思相近，算我答对</button>`
              : ""
          }
        </div>
      `
      : "";

    const shadowHTML = shadowRes
      ? `
        <div class="shadow-feedback-wrap">
          <div class="shadow-feedback ${
            shadowRes.status === "done" ? (shadowRes.passed ? "pass" : "retry") : ""
          }">
            <span>${escapeHTML(shadowRes.message)}</span>
            <div class="shadow-feedback-actions">
              ${
                shadowRes.status === "done" && (state.ttsConfig.openaiApiKey || "").trim()
                  ? `<button type="button" class="btn-speak-mini btn-speak-mini-indigo" data-action="ai-shadow-critique" ${
                      shadowRes.aiLoading ? "disabled" : ""
                    }>${ICONS.sparkles}<span>${
                      shadowRes.aiLoading
                        ? "AI 纠错中…"
                        : shadowRes.aiCritique
                        ? "重新 AI 纠错"
                        : shadowRes.passed
                        ? "AI 发音点评"
                        : "AI 发音纠错"
                    }</span></button>`
                  : ""
              }
              <button type="button" class="btn-secondary btn-sm" data-action="clear-shadow">关闭</button>
            </div>
          </div>
          ${
            shadowRes.aiCritique
              ? `<div class="analysis-ai-box shadow-ai-box"><strong>AI 跟读发音纠错：</strong>\n${escapeHTML(
                  shadowRes.aiCritique
                )}</div>`
              : shadowRes.aiLoading
              ? `<div class="analysis-ai-box shadow-ai-box">正在使用 DeepSeek 分析你的发音与重音…</div>`
              : ""
          }
        </div>
      `
      : "";

    const translationBlockHTML = showTrans
      ? `
        <div class="translation-revealed-box">
          <div>
            <span class="translation-label">参考释义与易错点</span>
            <p class="translation-value">${escapeHTML(w.translation)}</p>
          </div>
          <button type="button" class="btn-secondary btn-sm" data-action="toggle-trans">隐藏</button>
        </div>
      `
      : `
        <button type="button" class="translation-hidden-bar" data-action="toggle-trans">
          <span>参考中文释义已隐藏（先默写测试，或点击此处偷看答案）</span>
          <span class="reveal-link">揭晓</span>
        </button>
      `;

    const imitateSrc = w.sentence ? isSentenceImitateMode(w.key, "src") : false;
    const imitateIelts = ielts.speakable ? isSentenceImitateMode(w.key, "ielts") : false;
    const showSrcTrans = w.sentence ? imitateSrc || isSentenceTransVisible(w.key, "src") : false;
    const showIeltsTrans = ielts.speakable ? imitateIelts || isSentenceTransVisible(w.key, "ielts") : false;

    let srcTransText = "";
    if (showSrcTrans && w.sentence) {
      srcTransText = getSentenceTranslation(w.sentence);
      if (srcTransText === null) {
        fetchSentenceTranslation(w.sentence);
      }
    }

    let ieltsTransText = "";
    if (showIeltsTrans && ielts.speakable) {
      ieltsTransText = getSentenceTranslation(ielts.speakable);
      if (ieltsTransText === null) {
        fetchSentenceTranslation(ielts.speakable);
      }
    }

    const buildImitateBody = (kind, zhText, refEn, loadingLabel) => {
      const id = `${w.key}:${kind}`;
      const draft = state.sentenceImitateInputs[id] || "";
      const res = state.sentenceImitateResults[id];

      let feedbackBlock = "";
      if (res) {
        const diffHTML =
          Array.isArray(res.userAnnotated) && res.userAnnotated.length > 0
            ? res.userAnnotated
                .map((item) =>
                  item.matched
                    ? `<span class="diff-hit">${escapeHTML(item.word)}</span>`
                    : `<span class="diff-alt" title="与参考句用词不同（可能是同义替换或拼写/语法差异）">${escapeHTML(
                        item.word
                      )}</span>`
                )
                .join(" ")
            : escapeHTML(res.userInput || "");

        const missHTML =
          Array.isArray(res.missingKeywords) && res.missingKeywords.length > 0
            ? `
              <div class="miss-chips">
                <span><strong>参考句高分实词：</strong></span>
                ${res.missingKeywords.map((kw) => `<span class="miss-chip">${escapeHTML(kw)}</span>`).join("")}
              </div>
            `
            : "";

        const tipsHTML =
          Array.isArray(res.tips) && res.tips.length > 0
            ? `<ul class="analysis-list">${res.tips.map((t) => `<li>${escapeHTML(t)}</li>`).join("")}</ul>`
            : "";

        const hasOpenaiKey = Boolean(state.ttsConfig && (state.ttsConfig.openaiApiKey || "").trim());
        const aiBtnHTML = hasOpenaiKey
          ? `<button type="button" class="btn-speak-mini btn-speak-mini-indigo" data-action="ai-critique" data-imitate-kind="${kind}" ${
              res.aiLoading ? "disabled" : ""
            }>${res.aiLoading ? "AI 批改中…" : res.aiCritique ? "重新 AI 批改" : "AI 深度批改"}</button>`
          : "";

        const aiBoxHTML = res.aiCritique
          ? `<div class="analysis-ai-box"><strong>AI 导师点评：</strong>\n${escapeHTML(res.aiCritique)}</div>`
          : "";

        feedbackBlock = `
          <div class="imitate-feedback ${res.usedTarget ? "good" : "warn"}">
            <div class="imitate-meta">
              <span>${
                res.usedTarget
                  ? `✓ 已用上目标搭配「${escapeHTML(w.word)}」`
                  : `提醒：暂未检测到目标搭配「${escapeHTML(w.word)}」`
              }</span>
              <span>参考句词面匹配度：${res.similarityPct}%</span>
            </div>
            <p class="imitate-ref-en"><strong>参考英文：</strong>${highlightTerm(refEn, w.word)}</p>
            <div class="imitate-analysis">
              <div class="imitate-analysis-title">
                <span>仿写解析（绿色为命中参考词，黄底为不同表达/待核查）</span>
                ${aiBtnHTML}
              </div>
              <div class="imitate-diff-line"><strong>你的句子：</strong>${diffHTML}</div>
              ${missHTML}
              ${tipsHTML}
              ${aiBoxHTML}
            </div>
          </div>
        `;
      }

      return `
        <p class="imitate-prompt-zh ${zhText ? "" : "sentence-trans-loading"}">${
          zhText ? escapeHTML(zhText) : loadingLabel
        }</p>
        <form class="imitate-form" data-action="imitate-form" data-imitate-kind="${kind}">
          <textarea
            class="imitate-textarea"
            name="imitation"
            data-imitate-kind="${kind}"
            placeholder="请根据上面的中文意思，尝试用「${escapeHTML(w.word)}」仿写英文句子…"
          >${escapeHTML(draft)}</textarea>
          <div class="imitate-actions">
            <span class="imitate-tip-hint">Ctrl+Enter 快速核对</span>
            <div class="imitate-btns">
              <button type="button" class="btn-secondary btn-sm" data-action="toggle-${kind}-imitate">显示英文</button>
              <button type="submit" class="btn-primary btn-sm">核对仿写</button>
            </div>
          </div>
        </form>
        ${feedbackBlock}
      `;
    };

    const etymologyEntry = getWordEtymology(w);
    const etymologyCollapsed = Boolean(state.etymologyCollapsed[w.key]);
    const etymologyLoading = Boolean(state.etymologyLoading[w.key]);
    const hasOpenaiKey = Boolean(state.ttsConfig && (state.ttsConfig.openaiApiKey || "").trim());
    if (
      isCardMode &&
      !etymologyEntry &&
      !etymologyCollapsed &&
      hasOpenaiKey &&
      !etymologyLoading &&
      !etymologyAutoAttempted.has(w.key)
    ) {
      etymologyAutoAttempted.add(w.key);
      setTimeout(() => requestWordEtymology(w), 0);
    }
    const etySourceLabel = etymologyEntry
      ? etymologyEntry.source === "built-in"
        ? "精编词源"
        : etymologyEntry.source === "ai"
        ? "AI 解析"
        : etymologyEntry.source === "sheet"
        ? "表格备注"
        : "词典溯源"
      : etymologyLoading
      ? "AI 解析中…"
      : "结构速析";

    const buildEtymologyHTML = () => {
      const genBtnHTML =
        hasOpenaiKey || !etymologyEntry || etymologyEntry.source === "dict"
          ? `<button type="button" class="btn-speak-mini btn-speak-mini-amber" data-action="generate-etymology" ${
              etymologyLoading ? "disabled" : ""
            }>${ICONS.sparkles}<span>${
              etymologyLoading
                ? "AI 解析中…"
                : hasOpenaiKey
                ? etymologyEntry
                  ? "AI 深化解析"
                  : "AI 生成词源"
                : "词典溯源"
            }</span></button>`
          : "";

      const bodyHTML = etymologyCollapsed
        ? ""
        : etymologyEntry
        ? `
          <div class="etymology-grid">
            <div class="ety-item">
              <span class="ety-tag ety-tag-domain">最初核心行业</span>
              <p class="ety-text">${escapeHTML(etymologyEntry.originIndustry)}</p>
            </div>
            <div class="ety-item">
              <span class="ety-tag ety-tag-root">词源拆解</span>
              <p class="ety-text">${escapeHTML(etymologyEntry.etymology)}</p>
            </div>
            <div class="ety-item">
              <span class="ety-tag ety-tag-native">母语者理解与用法</span>
              <p class="ety-text">${escapeHTML(etymologyEntry.nativeIntuition)}</p>
            </div>
            <div class="ety-item ety-item-hook">
              <span class="ety-tag ety-tag-hook">记忆方法</span>
              <p class="ety-text">${escapeHTML(etymologyEntry.memoryHook)}</p>
            </div>
          </div>
        `
        : `
          <div class="etymology-fallback">
            <p class="ety-text">${escapeHTML(analyzeWordRootsLocal(w.word))}</p>
          </div>
        `;

      const ptLoading = !!state.posTenseLoading[w.key];
      const synLoading = !!state.synonymsLoading[w.key];
      const cachedV = state.variantsCache[w.key] || {};
      const hasPosTense = (Array.isArray(cachedV.posVariants) && cachedV.posVariants.length > 0) ||
        (Array.isArray(cachedV.tenseForms) && cachedV.tenseForms.length > 0);
      const hasSyn = Array.isArray(cachedV.synonyms) && cachedV.synonyms.length > 0;

      const variantsSectionHTML = etymologyCollapsed
        ? ""
        : `
          <div class="ety-variants-box">
            <div class="ety-variants-head">
              <span class="wv-title">🧬 词性与时态变体</span>
              <button type="button" class="wv-refresh-btn" data-action="refresh-pos-tense" ${ptLoading ? "disabled" : ""}>
                ${ptLoading ? "AI 获取中…" : hasPosTense ? "🔄 AI 刷新变体" : "✨ AI 获取词性/时态变体"}
              </button>
            </div>
            ${buildPosTenseSectionHTML(w)}
          </div>
          <div class="ety-variants-box">
            <div class="ety-variants-head">
              <span class="wv-title">⚖️ 近义词辨析（意思区别 & 用法区别）</span>
              <button type="button" class="wv-refresh-btn" data-action="refresh-synonyms" ${synLoading ? "disabled" : ""}>
                ${synLoading ? "AI 获取中…" : hasSyn ? "🔄 AI 刷新近义词" : "✨ AI 获取近义词辨析"}
              </button>
            </div>
            ${buildSynonymsSectionHTML(w)}
          </div>
        `;

      return `
        <div class="context-box context-box-etymology">
          <div class="context-box-head">
            <div class="ety-title-wrap">
              <span class="context-label-etymology">词源与母语者思维记忆</span>
              <span class="ety-source-badge">${etySourceLabel}</span>
            </div>
            <div class="context-head-actions">
              ${genBtnHTML}
              <button type="button" class="btn-speak-mini" data-action="toggle-etymology">
                <span>${etymologyCollapsed ? "展开" : "收起"}</span>
              </button>
            </div>
          </div>
          ${bodyHTML}
          ${variantsSectionHTML}
        </div>
      `;
    };

    const buildSentenceMakerHTML = () => {
      const savedList = Array.isArray(state.customSentences[w.key]) ? state.customSentences[w.key] : [];
      const draft = state.customSentenceDrafts[w.key] || "";
      const activeScene = state.customSentenceHints[w.key] || "";
      const sceneObj = activeScene ? SENTENCE_SCENE_HINTS[activeScene] : null;
      const patternHint = buildTargetPatternHint(w.word);

      const sceneChipsHTML = Object.entries(SENTENCE_SCENE_HINTS)
        .map(
          ([sceneKey, cfg]) => `
          <button type="button" class="scene-chip ${activeScene === sceneKey ? "is-active" : ""}" data-action="toggle-scene-hint" data-scene="${sceneKey}">
            ${escapeHTML(cfg.label)}
          </button>
        `
        )
        .join("");

      const savedHTML = savedList.length
        ? `
          <div class="saved-sentences-list">
            ${savedList
              .map((item) => {
                const a = item.analysis || { usedTarget: false, wordCount: 0, tips: [] };
                return `
                  <div class="saved-sentence-item ${a.usedTarget ? "is-valid" : "is-warn"}">
                    <div class="saved-sentence-top">
                      <span class="saved-status-pill ${a.usedTarget ? "ok" : "warn"}">
                        ${a.usedTarget ? "✓ 已用上目标表达" : "⚠ 建议补充完整目标搭配"} · ${a.wordCount} 词
                      </span>
                      <div class="saved-sentence-actions">
                        <span class="saved-time">${escapeHTML(formatSentenceDate(item.createdAt))}</span>
                        <button type="button" class="btn-speak-mini" data-action="speak-saved-sentence" data-sentence-id="${escapeHTML(item.id)}" title="朗读你的造句">
                          ${ICONS.speaker}
                          <span>朗读</span>
                        </button>
                        <button type="button" class="btn-speak-mini btn-speak-mini-indigo" data-action="ai-critique-custom" data-sentence-id="${escapeHTML(item.id)}" ${
                          item.aiLoading ? "disabled" : ""
                        }>
                          ${ICONS.sparkles}
                          <span>${item.aiLoading ? "批改中…" : item.aiCritique ? "重新润色" : "AI 润色"}</span>
                        </button>
                        <button type="button" class="btn-speak-mini btn-speak-mini-danger" data-action="delete-saved-sentence" data-sentence-id="${escapeHTML(item.id)}">
                          <span>删除</span>
                        </button>
                      </div>
                    </div>
                    <p class="saved-sentence-text">${highlightTerm(item.text, w.word)}</p>
                    ${
                      Array.isArray(a.tips) && a.tips.length > 0
                        ? `<ul class="analysis-list saved-tips-list">${a.tips.map((t) => `<li>${escapeHTML(t)}</li>`).join("")}</ul>`
                        : ""
                    }
                    ${
                      item.aiCritique
                        ? `<div class="analysis-ai-box"><strong>AI 母语教练点评：</strong>\n${escapeHTML(item.aiCritique)}</div>`
                        : ""
                    }
                  </div>
                `;
              })
              .join("")}
          </div>
        `
        : "";

      return `
        <div class="context-box context-box-maker">
          <div class="context-box-head">
            <div class="ety-title-wrap">
              <span class="context-label-maker">${ICONS.pen}<span>自主造句练习</span></span>
              ${savedList.length > 0 ? `<span class="maker-count-badge">已造 ${savedList.length} 句</span>` : ""}
            </div>
            <div class="scene-chips-row">
              <span class="scene-label">灵感场景:</span>
              ${sceneChipsHTML}
            </div>
          </div>
          <p class="maker-pattern-hint">
            目标搭配：<code>${escapeHTML(patternHint)}</code>
            ${sceneObj ? ` · <span class="maker-scene-tip">${escapeHTML(sceneObj.hint)}</span>` : ""}
          </p>
          <form class="imitate-form" data-action="make-sentence-form">
            <textarea
              class="imitate-textarea make-sentence-textarea"
              name="customSentence"
              placeholder="用「${escapeHTML(w.word)}」写一句属于你自己的英文句子（例如结合工作、生活或雅思话题）…"
            >${escapeHTML(draft)}</textarea>
            <div class="imitate-actions">
              <span class="imitate-tip-hint">Ctrl+Enter 检查并保存（长期保留在本地）</span>
              <div class="imitate-btns">
                <button type="button" class="btn-secondary btn-sm" data-action="speak-custom-draft">试听这句</button>
                <button type="submit" class="btn-primary btn-sm">检查并保存造句</button>
              </div>
            </div>
          </form>
          ${savedHTML}
        </div>
      `;
    };

    const savedSentenceCount = Array.isArray(state.customSentences[w.key])
      ? state.customSentences[w.key].length
      : 0;

    const contextHTML = `
      ${
        !isCardMode
          ? `<button type="button" class="list-context-toggle" data-action="toggle-list-context">${
              showContext
                ? "▾ 收起词源助记、例句与造句"
                : `▸ 展开词源助记、例句与造句${savedSentenceCount > 0 ? `（已造 ${savedSentenceCount} 句）` : ""}`
            }</button>`
          : ""
      }
      ${
        showContext
          ? `
        <div class="context-section">
          ${buildEtymologyHTML()}
          ${
            w.sentence
              ? `
            <div class="context-box context-box-source">
              <div class="context-box-head">
                <span class="context-label-source">原书语境例句</span>
                <div class="context-head-actions">
                  <button type="button" class="btn-speak-mini ${imitateSrc ? "is-on" : ""}" data-action="toggle-src-imitate" title="隐藏英文，看中文仿写英文句子">
                    <span>${imitateSrc ? "显示英文" : "仿写英文"}</span>
                  </button>
                  ${
                    !imitateSrc
                      ? `<button type="button" class="btn-speak-mini" data-action="toggle-src-trans" title="切换显示或隐藏原句中文翻译">
                          <span>${showSrcTrans ? "隐藏句意" : "显示句意"}</span>
                        </button>`
                      : ""
                  }
                  <button type="button" class="btn-speak-mini" data-action="speak-sentence" title="朗读整句跟读（再点一次可停止）">
                    ${ICONS.speaker}
                    <span>朗读原句</span>
                  </button>
                </div>
              </div>
              ${
                imitateSrc
                  ? buildImitateBody("src", srcTransText, w.sentence, "正在自动翻译原句…")
                  : `
                    <p class="context-text">${highlightTerm(w.sentence, w.word)}</p>
                    ${
                      showSrcTrans
                        ? `<p class="sentence-trans ${srcTransText ? "" : "sentence-trans-loading"}">${
                            srcTransText ? escapeHTML(srcTransText) : "正在自动翻译原句…"
                          }</p>`
                        : ""
                    }
                  `
              }
            </div>
          `
              : ""
          }
          ${
            w.tip
              ? `
            <div class="context-box context-box-ielts">
              <div class="context-box-head">
                <span class="context-label-ielts">${escapeHTML(ielts.tag)}</span>
                ${
                  ielts.speakable
                    ? `
                  <div class="context-head-actions">
                    <button type="button" class="btn-speak-mini btn-speak-mini-indigo ${imitateIelts ? "is-on" : ""}" data-action="toggle-ielts-imitate" title="隐藏英文，看中文仿写雅思例句">
                      <span>${imitateIelts ? "显示英文" : "仿写英文"}</span>
                    </button>
                    ${
                      !imitateIelts
                        ? `<button type="button" class="btn-speak-mini btn-speak-mini-indigo" data-action="toggle-ielts-trans" title="切换显示或隐藏例句中文翻译">
                            <span>${showIeltsTrans ? "隐藏句意" : "显示句意"}</span>
                          </button>`
                        : ""
                    }
                    <button type="button" class="btn-speak-mini btn-speak-mini-indigo" data-action="speak-ielts" title="朗读雅思仿写例句（再点一次可停止）">
                      ${ICONS.speaker}
                      <span>朗读例句</span>
                    </button>
                  </div>
                `
                    : ""
                }
              </div>
              ${
                ielts.speakable && imitateIelts
                  ? buildImitateBody("ielts", ieltsTransText, ielts.speakable, "正在自动翻译例句…")
                  : `
                    <p class="context-text">${highlightTerm(ielts.body, w.word)}</p>
                    ${
                      ielts.speakable && showIeltsTrans
                        ? `<p class="sentence-trans ${ieltsTransText ? "" : "sentence-trans-loading"}">${
                            ieltsTransText ? escapeHTML(ieltsTransText) : "正在自动翻译例句…"
                          }</p>`
                        : ""
                    }
                  `
              }
            </div>
          `
              : ""
          }
          ${buildSentenceMakerHTML()}
        </div>
      `
          : ""
      }
    `;

    let freqBadgeHTML = "";
    if (state.orderMode === "weighted") {
      const wScore = getWordWeight(w.key);
      if (prog.wrongCount > 0 && wScore >= 14) {
        freqBadgeHTML = `<span class="badge-freq-high" title="历史答错 ${prog.wrongCount} 次，抽查出现几率已提高">高频抽查 · 错${prog.wrongCount}次</span>`;
      } else if (prog.mastered || (prog.correctCount >= 2 && wScore <= 5)) {
        freqBadgeHTML = `<span class="badge-freq-low" title="已答对 ${prog.correctCount} 次，抽查出现频率已降低">低频 · 对${prog.correctCount}次</span>`;
      }
    }

    function fetchTokenPhonetic(tok) {
      if (!tok || phoneticPending.has(tok) || state.phoneticsCache[tok]) return;
      phoneticPending.add(tok);
      fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(tok)}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (!Array.isArray(data) || !data[0]) return;
          const phs = Array.isArray(data[0].phonetics) ? data[0].phonetics : [];
          let uk = "";
          let us = "";
          for (const p of phs) {
            if (!p || !p.text) continue;
            const clean = String(p.text).trim().replace(/^\/|\/$/g, "");
            if (!clean) continue;
            if (p.audio && /-uk\b/i.test(p.audio)) uk = clean;
            else if (p.audio && /-us\b/i.test(p.audio)) us = clean;
            else if (!uk) uk = clean;
          }
          if (!uk && !us && data[0].phonetic) {
            uk = String(data[0].phonetic).trim().replace(/^\/|\/$/g, "");
          }
          if (uk || us) {
            const vUk = uk || us;
            const vUs = us || uk;
            const val = vUk === vUs ? vUk : [vUk, vUs];
            state.phoneticsCache[tok] = val;
            const saved = loadJSON(STORAGE_KEYS.PHONETICS_CACHE, {});
            saved[tok] = val;
            saveJSON(STORAGE_KEYS.PHONETICS_CACHE, saved);
            renderCurrentView();
          }
        })
        .catch(() => {});
    }

    function lookupTokenIPA(tok, isUK) {
      const entry = state.phoneticsCache[tok];
      if (!entry) return "";
      if (Array.isArray(entry)) return isUK ? entry[0] || entry[1] || "" : entry[1] || entry[0] || "";
      return String(entry);
    }

    function buildWordPhoneticHTML(rawWord) {
      if (!rawWord) return "";
      const isUK = state.prefs.accent === "en-GB";
      const cleaned = String(rawWord)
        .replace(/\[[^\]]*\]/g, " ")
        .replace(/（[^）]*）/g, " ")
        .replace(/[\u4e00-\u9fff]+/g, " ")
        .trim();
      // Only show phonetic badge for single words (hyphenated compounds allowed); skip phrases & sentences
      const matches = cleaned.match(/[A-Za-z]+(?:['’\-][A-Za-z]+)*/g) || [];
      if (matches.length !== 1) return "";
      const tok = matches[0].replace(/’/g, "'").toLowerCase();
      let ipa = lookupTokenIPA(tok, isUK);
      if (!ipa && tok.includes("-")) {
        const subs = tok.split("-").map((s) => lookupTokenIPA(s, isUK)).filter(Boolean);
        if (subs.length) ipa = subs.join(" ");
      }
      if (!ipa) {
        fetchTokenPhonetic(tok);
        return "";
      }
      const label = isUK ? "英" : "美";
      return `<button type="button" class="word-phonetic-badge" data-action="speak-word" title="点击听${isUK ? "英式" : "美式"}发音"><span class="word-phonetic-accent">${label}</span><span>/${escapeHTML(ipa)}/</span></button>`;
    }

    const phoneticHTML = buildWordPhoneticHTML(w.word);

    return `
      <article class="vocab-card" data-key="${escapeHTML(w.key)}">
        <div class="vocab-card-header">
          <div class="vocab-head-left">
            <span class="index-badge">#${String(w.id).padStart(2, "0")}</span>
            <button type="button" class="term-speak-btn" data-action="speak-word" title="点击发声（再点一次可停止）">
              <span>${escapeHTML(w.word)}</span>
              ${ICONS.speaker}
            </button>
            ${phoneticHTML}
            ${isNew ? `<span class="badge-new">新增</span>` : ""}
            ${freqBadgeHTML}
          </div>
          <div class="vocab-head-right">
            <button type="button" class="btn-mic ${
              shadowRes && shadowRes.status === "listening" ? "is-recording" : ""
            }" data-action="shadow-word" title="点击语音跟读检测">
              ${ICONS.mic}
              <span>${shadowRes && shadowRes.status === "listening" ? "聆听中" : "跟读"}</span>
            </button>
            <button type="button" class="btn-master ${prog.mastered ? "is-mastered" : ""}" data-action="toggle-master">
              ${ICONS.checkCircle}
              <span>${prog.mastered ? "已掌握" : "标记掌握"}</span>
            </button>
            <button type="button" class="btn-delete-word" data-action="delete-word" title="删除此单词（同时删除 Google 表格中的对应行）">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
              <span>删除</span>
            </button>
          </div>
        </div>

        ${shadowHTML}

        <form class="test-form-row" data-action="check-form">
          <input
            type="text"
            class="test-input"
            name="answer"
            value="${escapeHTML(userVal)}"
            placeholder="输入该词在书中的中文释义，按回车或点击检查..."
            autocomplete="off"
          />
          <button type="submit" class="btn-primary">检查</button>
          <button type="button" class="btn-secondary" data-action="toggle-trans">
            ${showTrans ? "隐藏译文" : "显示译文"}
          </button>
        </form>

        ${feedbackHTML}

        <div class="translation-box-wrap">
          ${translationBlockHTML}
        </div>

        ${contextHTML}
      </article>
    `;
  }

  // --- Left-Side Word Variants Panel (POS & Tense Inflections, Manual Refresh) ---
  function parseVariantsJson(raw) {
    if (!raw) return null;
    const cleaned = String(raw)
      .trim()
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();
    try {
      return JSON.parse(cleaned);
    } catch {
      const m = cleaned.match(/\{[\s\S]*\}/);
      if (m) {
        try {
          return JSON.parse(m[0]);
        } catch {
          return null;
        }
      }
      return null;
    }
  }

  async function requestWordPosTense(wordObj) {
    if (!wordObj || !wordObj.key) return;
    const k = wordObj.key;
    if (state.posTenseLoading[k]) return;
    state.posTenseLoading[k] = true;
    state.posTenseError[k] = "";
    renderCurrentView();

    try {
      const sys =
        '你是专业英语词汇形态学老师。请针对给定英语单词或短语的核心实词，给出“不同词性下的变体（同族词）”和“时态与词形变化”，严格返回合法 JSON（不要输出多余文字）：' +
        '{"coreWord":"核心词",' +
        '"posVariants":[{"pos":"n.","word":"intensity","ipa":"ɪnˈtensəti","zh":"强度；强烈"},{"pos":"adj.","word":"intense","ipa":"ɪnˈtens","zh":"强烈的"},{"pos":"v.","word":"intensify","ipa":"ɪnˈtensɪfaɪ","zh":"加强，加剧"},{"pos":"adv.","word":"intensely","ipa":"ɪnˈtensli","zh":"强烈地"}],' +
        '"tenseForms":[{"label":"原形","word":"intensify","note":"动词原形"},{"label":"三单","word":"intensifies","note":""},{"label":"过去式","word":"intensified","note":""},{"label":"过去分词","word":"intensified","note":""},{"label":"现在分词","word":"intensifying","note":""}]}。' +
        'posVariants 给 3-6 条，tenseForms 给 4-6 条（名词/形容词可同时给复数/比较级和对应动词的时态变化），简明精准。';
      const user = `目标词条：${wordObj.word}\n书中释义：${wordObj.translation || ""}`;
      const raw = await callAiChat(
        [
          { role: "system", content: sys },
          { role: "user", content: user },
        ],
        0.2
      );
      const parsed = parseVariantsJson(raw);
      if (!parsed || (!Array.isArray(parsed.posVariants) && !Array.isArray(parsed.tenseForms))) {
        throw new Error("返回格式异常，请点刷新重试");
      }
      const prev = state.variantsCache[k] || {};
      state.variantsCache[k] = {
        ...prev,
        coreWord: parsed.coreWord || prev.coreWord || wordObj.word,
        posVariants: Array.isArray(parsed.posVariants) ? parsed.posVariants : [],
        tenseForms: Array.isArray(parsed.tenseForms) ? parsed.tenseForms : [],
        ts: Date.now(),
      };
      saveJSON(STORAGE_KEYS.VARIANTS_CACHE, state.variantsCache);
      showToast(`已更新「${wordObj.word}」的词性与时态变体`);
    } catch (err) {
      state.posTenseError[k] = err && err.message ? err.message : "生成失败";
      showToast(`获取变体失败：${state.posTenseError[k]}`);
    } finally {
      state.posTenseLoading[k] = false;
      renderCurrentView();
    }
  }

  async function requestWordSynonyms(wordObj) {
    if (!wordObj || !wordObj.key) return;
    const k = wordObj.key;
    if (state.synonymsLoading[k]) return;
    state.synonymsLoading[k] = true;
    state.synonymsError[k] = "";
    renderCurrentView();

    try {
      const sys =
        '你是专业英语母语者词汇辨析老师。请针对给定英语单词或短语，挑出 3-4 个最常用、最容易混淆的近义词，清晰对比每个近义词与当前词的“意思区别”和“用法区别”，严格返回合法 JSON（不要输出多余文字）：' +
        '{"synonyms":[{"word":"predict","ipa":"prɪˈdɪkt","meaningDiff":"侧重基于经验或知识断言某事会发生，语气更直接确定；而 project 侧重依据现有数据推算未来趋势","usageDiff":"predict 后常接 that 从句或名词（predict a rise）；project 常用于统计预测与被动语态（be projected to reach）"}]}。' +
        '意思区别和用法区别必须具体、贴近母语者真实语感与搭配。';
      const user = `目标词条：${wordObj.word}\n书中释义：${wordObj.translation || ""}`;
      const raw = await callAiChat(
        [
          { role: "system", content: sys },
          { role: "user", content: user },
        ],
        0.25
      );
      const parsed = parseVariantsJson(raw);
      if (!parsed || !Array.isArray(parsed.synonyms)) {
        throw new Error("返回格式异常，请点刷新重试");
      }
      const prev = state.variantsCache[k] || {};
      state.variantsCache[k] = {
        ...prev,
        synonyms: parsed.synonyms,
        ts: Date.now(),
      };
      saveJSON(STORAGE_KEYS.VARIANTS_CACHE, state.variantsCache);
      showToast(`已更新「${wordObj.word}」的近义词辨析`);
    } catch (err) {
      state.synonymsError[k] = err && err.message ? err.message : "生成失败";
      showToast(`获取近义词辨析失败：${state.synonymsError[k]}`);
    } finally {
      state.synonymsLoading[k] = false;
      renderCurrentView();
    }
  }

  function buildPosTenseSectionHTML(wordObj) {
    const k = wordObj.key;
    if (state.posTenseLoading[k]) {
      return `<div class="wv-empty">✨ 正在用 AI 获取 <b>${escapeHTML(wordObj.word)}</b> 的词性变体与时态变化…</div>`;
    }
    if (state.posTenseError[k]) {
      return `<div class="wv-err">⚠️ ${escapeHTML(state.posTenseError[k])}</div>`;
    }
    const data = state.variantsCache[k] || {};
    const posList = Array.isArray(data.posVariants) ? data.posVariants : [];
    const tenseList = Array.isArray(data.tenseForms) ? data.tenseForms : [];
    if (!posList.length && !tenseList.length) {
      return `<div class="wv-empty" style="padding:10px 6px;">点击右上角按钮，单独由 AI 获取该词在不同<b>词性</b>与<b>时态</b>下的变体。</div>`;
    }
    const posHTML = posList.length
      ? `<div class="wv-sec">
          <div class="wv-sec-label">🏷️ 词性变体（点击发音）</div>
          <div class="wv-list">
            ${posList
              .map(
                (it) => `
              <div class="wv-row">
                <div class="wv-row-top">
                  <span class="wv-pos">${escapeHTML(it.pos || "")}</span>
                  <button type="button" class="wv-word-btn" data-action="speak-variant" data-wv-speak="${escapeHTML(it.word || "")}" title="点击朗读">${escapeHTML(it.word || "")}</button>
                  ${it.ipa ? `<span class="wv-ipa">/${escapeHTML(String(it.ipa).replace(/^\/|\/$/g, ""))}/</span>` : ""}
                </div>
                ${it.zh ? `<div class="wv-zh">${escapeHTML(it.zh)}</div>` : ""}
              </div>`
              )
              .join("")}
          </div>
        </div>`
      : "";
    const tenseHTML = tenseList.length
      ? `<div class="wv-sec">
          <div class="wv-sec-label">⏱️ 时态与词形变化</div>
          <div class="wv-list">
            ${tenseList
              .map(
                (it) => `
              <div class="wv-row">
                <div class="wv-row-top">
                  <span class="wv-pos tense">${escapeHTML(it.label || "")}</span>
                  <button type="button" class="wv-word-btn" data-action="speak-variant" data-wv-speak="${escapeHTML(it.word || "")}" title="点击朗读">${escapeHTML(it.word || "")}</button>
                </div>
                ${it.note ? `<div class="wv-zh">${escapeHTML(it.note)}</div>` : ""}
              </div>`
              )
              .join("")}
          </div>
        </div>`
      : "";
    return `<div class="ety-variants-grid">${posHTML}${tenseHTML}</div>`;
  }

  function buildSynonymsSectionHTML(wordObj) {
    const k = wordObj.key;
    if (state.synonymsLoading[k]) {
      return `<div class="wv-empty">✨ 正在用 AI 生成 <b>${escapeHTML(wordObj.word)}</b> 的近义词意思与用法辨析…</div>`;
    }
    if (state.synonymsError[k]) {
      return `<div class="wv-err">⚠️ ${escapeHTML(state.synonymsError[k])}</div>`;
    }
    const data = state.variantsCache[k] || {};
    const synList = Array.isArray(data.synonyms) ? data.synonyms : [];
    if (!synList.length) {
      return `<div class="wv-empty" style="padding:10px 6px;">点击右上角按钮，单独由 AI 获取该词的核心<b>近义词</b>及<b>意思区别 / 用法区别</b>。</div>`;
    }
    return `<div class="wv-list">
      ${synList
        .map(
          (it) => `
        <div class="wv-syn-row">
          <div class="wv-row-top">
            <button type="button" class="wv-word-btn" data-action="speak-variant" data-wv-speak="${escapeHTML(it.word || "")}" title="点击朗读">🔊 ${escapeHTML(it.word || "")}</button>
            ${it.ipa ? `<span class="wv-ipa">/${escapeHTML(String(it.ipa).replace(/^\/|\/$/g, ""))}/</span>` : ""}
          </div>
          ${it.meaningDiff ? `<div class="wv-diff-line"><span class="wv-diff-tag meaning">意思区别</span>${escapeHTML(it.meaningDiff)}</div>` : ""}
          ${it.usageDiff ? `<div class="wv-diff-line"><span class="wv-diff-tag usage">用法区别</span>${escapeHTML(it.usageDiff)}</div>` : ""}
        </div>`
        )
        .join("")}
    </div>`;
  }

  // --- Right-Side 15-Word Quick Locator ---
  const LOCATOR_SIZE = 15;

  function syncLocatorWindow(activeIdx, total) {
    if (total <= LOCATOR_SIZE) {
      state.locatorStart = 0;
      return;
    }
    const maxStart = total - LOCATOR_SIZE;
    // Keep active word comfortably centered in the 15-word window
    const ideal = activeIdx - Math.floor(LOCATOR_SIZE / 2);
    state.locatorStart = Math.max(0, Math.min(maxStart, ideal));
  }

  function renderWordLocator(words) {
    const el = els.wordLocator;
    if (!el) return;
    if (!words || words.length === 0) {
      el.innerHTML = "";
      el.style.display = "none";
      return;
    }
    el.style.display = "";
    const total = words.length;
    const maxStart = Math.max(0, total - LOCATOR_SIZE);
    if (state.locatorStart > maxStart) state.locatorStart = maxStart;
    if (state.locatorStart < 0) state.locatorStart = 0;

    const start = state.locatorStart;
    const end = Math.min(total, start + LOCATOR_SIZE);
    const slice = words.slice(start, end);

    const itemsHTML = slice
      .map((w, offset) => {
        const idx = start + offset;
        const isCurrent = idx === state.currentIndex;
        const prog = getItemProgress(w.key);
        const cls = [
          "wl-item",
          isCurrent ? "is-current" : "",
          prog.mastered ? "is-mastered" : prog.review ? "is-review" : "",
        ]
          .filter(Boolean)
          .join(" ");
        return `
          <button type="button" class="${cls}" data-locator-idx="${idx}" title="#${idx + 1} ${escapeHTML(w.word)}">
            <span class="wl-dot" aria-hidden="true"></span>
            <span class="wl-num">${idx + 1}</span>
            <span class="wl-word">${escapeHTML(w.word)}</span>
          </button>
        `;
      })
      .join("");

    el.innerHTML = `
      <div class="wl-head">
        <span>定位 ${start + 1}-${end} / ${total}</span>
        <span class="wl-head-btns">
          <button type="button" class="wl-nav-btn" data-locator-step="-5" ${start <= 0 ? "disabled" : ""} title="向上翻 5 词">▲</button>
          <button type="button" class="wl-nav-btn" data-locator-step="5" ${end >= total ? "disabled" : ""} title="向下翻 5 词">▼</button>
        </span>
      </div>
      <div class="wl-list">${itemsHTML}</div>
      <div class="wl-foot">滚轮快速翻动 · 点击直达</div>
    `;
  }

  // --- Render Views ---
  function renderCardMode() {
    const words = getFilteredWords();
    if (words.length === 0) {
      els.cardCounter.textContent = "第 0 / 0 题";
      els.cardProgressFill.style.width = "0%";
      els.cardModeSlot.innerHTML = `
        <div class="empty-state">
          <p>当前筛选或搜索条件下没有匹配的词汇。</p>
          <button type="button" class="btn-secondary btn-sm" id="btn-clear-card-empty">显示全部词汇</button>
        </div>
      `;
      els.cardBottomNav.style.display = "none";
      renderWordLocator([]);
      const btn = document.getElementById("btn-clear-card-empty");
      if (btn) btn.addEventListener("click", clearFilters);
      return;
    }

    if (state.currentIndex >= words.length) state.currentIndex = words.length - 1;
    if (state.currentIndex < 0) state.currentIndex = 0;

    const current = words[state.currentIndex];
    state.currentKey = current.key;
    saveDailySession();

    els.cardCounter.textContent = `第 ${state.currentIndex + 1} / ${words.length} 题`;
    els.cardProgressFill.style.width = `${Math.round(((state.currentIndex + 1) / words.length) * 100)}%`;
    els.cardModeSlot.innerHTML = buildVocabCardHTML(current, true);
    syncLocatorWindow(state.currentIndex, words.length);
    renderWordLocator(words);

    els.cardBottomNav.style.display = "flex";
    els.btnPrevCard.disabled = state.currentIndex === 0;
    els.btnNextCard.disabled = state.currentIndex >= words.length - 1;
  }

  function renderListMode() {
    const words = getFilteredWords();
    if (words.length === 0) {
      els.listModeSection.innerHTML = `
        <div class="empty-state">
          <p>当前筛选或搜索条件下没有匹配的词汇。</p>
          <button type="button" class="btn-secondary btn-sm" id="btn-clear-list-empty">显示全部词汇</button>
        </div>
      `;
      const btn = document.getElementById("btn-clear-list-empty");
      if (btn) btn.addEventListener("click", clearFilters);
      return;
    }

    els.listModeSection.innerHTML = words.map((w) => buildVocabCardHTML(w, false)).join("");
  }

  function clearFilters() {
    state.prefs.filter = "all";
    state.searchQuery = "";
    els.searchInput.value = "";
    state.currentIndex = 0;
    state.currentKey = null;
    saveJSON(STORAGE_KEYS.PREFS, state.prefs);
    saveDailySession();
    renderAll();
  }

  function renderCurrentView() {
    if (state.prefs.viewMode === "card") {
      els.cardModeSection.hidden = false;
      els.listModeSection.hidden = true;
      renderCardMode();
    } else {
      els.cardModeSection.hidden = true;
      els.listModeSection.hidden = false;
      renderListMode();
    }
  }

  function updateToolbarControls() {
    // View mode buttons
    const isCard = state.prefs.viewMode === "card";
    els.btnModeCard.classList.toggle("active", isCard);
    els.btnModeCard.setAttribute("aria-selected", String(isCard));
    els.btnModeList.classList.toggle("active", !isCard);
    els.btnModeList.setAttribute("aria-selected", String(!isCard));

    // Global translation toggle
    const hidden = state.prefs.globalHideTranslation;
    els.btnGlobalTrans.classList.toggle("is-shown", !hidden);
    els.iconGlobalEye.innerHTML = hidden ? ICONS.eyeOff : ICONS.eyeOn;
    els.textGlobalTrans.textContent = hidden
      ? "翻译已隐藏 (点击显示全部)"
      : "翻译已显示 (点击全部隐藏)";

    // Global imitate mode toggle
    const imitateOn = Boolean(state.prefs.globalImitateMode);
    els.btnGlobalImitate.classList.toggle("is-on", imitateOn);
    els.textGlobalImitate.textContent = imitateOn ? "例句仿写: 开" : "例句仿写: 关";

    // Accent & rate
    els.btnAccentUS.classList.toggle("active", state.prefs.accent === "en-US");
    els.btnAccentUK.classList.toggle("active", state.prefs.accent === "en-GB");
    els.btnRateNormal.classList.toggle("active", state.prefs.rate >= 1.0);
    els.btnRateSlow.classList.toggle("active", state.prefs.rate < 1.0);

    // Order
    els.btnOrderWeighted.classList.toggle("active", state.orderMode === "weighted");
    els.btnOrderShuffle.classList.toggle("active", state.orderMode === "shuffle");
    els.btnOrderDefault.classList.toggle("active", state.orderMode === "default");
  }

  function renderAll() {
    els.title.textContent = state.title;
    document.title = state.title;
    els.linkSourceSheet.href = state.config.url;
    updateHeaderStats();
    updateToolbarControls();
    renderCurrentView();
  }

  // --- Shared Card Action Handler ---
  function handleCardClick(e) {
    const actionEl = e.target.closest("[data-action]");
    if (!actionEl) return;
    const card = actionEl.closest(".vocab-card");
    if (!card) return;
    const key = card.dataset.key;
    const w = state.words.find((item) => item.key === key);
    if (!w) return;

    const action = actionEl.dataset.action;
    if (action === "speak-word") {
      speakText(w.word, actionEl, "朗读词汇");
    } else if (action === "refresh-pos-tense") {
      requestWordPosTense(w);
    } else if (action === "refresh-synonyms") {
      requestWordSynonyms(w);
    } else if (action === "speak-variant") {
      const vWord = actionEl.dataset.wvSpeak || "";
      if (vWord) speakText(vWord, actionEl, "朗读变体");
    } else if (action === "speak-sentence") {
      speakText(w.sentence, actionEl, "朗读原句");
    } else if (action === "speak-ielts") {
      const ielts = parseIeltsTip(w.tip);
      speakText(ielts.speakable, actionEl, "朗读例句");
    } else if (action === "shadow-word") {
      startShadowing(w);
    } else if (action === "toggle-master") {
      toggleMastered(key);
    } else if (action === "delete-word") {
      deleteWordAndSheetRow(w, actionEl);
    } else if (action === "toggle-trans") {
      state.itemRevealOverrides[key] = !isTranslationVisible(key);
      saveDailySession();
      renderCurrentView();
    } else if (action === "toggle-src-trans") {
      state.sentenceRevealOverrides[`${key}:src`] = !isSentenceTransVisible(key, "src");
      saveDailySession();
      renderCurrentView();
    } else if (action === "toggle-ielts-trans") {
      state.sentenceRevealOverrides[`${key}:ielts`] = !isSentenceTransVisible(key, "ielts");
      saveDailySession();
      renderCurrentView();
    } else if (action === "toggle-src-imitate") {
      state.sentenceImitateOverrides[`${key}:src`] = !isSentenceImitateMode(key, "src");
      saveDailySession();
      renderCurrentView();
    } else if (action === "toggle-ielts-imitate") {
      state.sentenceImitateOverrides[`${key}:ielts`] = !isSentenceImitateMode(key, "ielts");
      saveDailySession();
      renderCurrentView();
    } else if (action === "ai-critique") {
      const kind = actionEl.dataset.imitateKind;
      if (kind) {
        const id = `${key}:${kind}`;
        const res = state.sentenceImitateResults[id];
        const refEn = kind === "src" ? w.sentence : parseIeltsTip(w.tip).speakable;
        const zhText = getSentenceTranslation(refEn) || "";
        if (res && res.userInput) {
          requestAiImitationCritique(id, res.userInput, refEn, zhText, w.word);
        }
      }
    } else if (action === "override-check") {
      const res = state.itemCheckResults[key];
      if (res && !res.isCorrect && !res.overridden) {
        res.overridden = true;
        state.progress.correctCount = (state.progress.correctCount || 0) + 1;
        const cur = getItemProgress(key);
        state.progress.items[key] = {
          ...cur,
          review: false,
          wrongCount: Math.max(0, cur.wrongCount - 1),
          correctCount: cur.correctCount + 1,
          lastResult: "correct",
        };
        saveProgress();
        saveDailySession();
        updateHeaderStats();
        renderCurrentView();
      }
    } else if (action === "toggle-list-context") {
      state.itemExpandedListContext[key] = !state.itemExpandedListContext[key];
      renderCurrentView();
    } else if (action === "clear-shadow") {
      delete state.shadowResults[key];
      renderCurrentView();
    } else if (action === "ai-shadow-critique") {
      requestAiShadowingCritique(w);
    } else if (action === "toggle-etymology") {
      state.etymologyCollapsed[key] = !state.etymologyCollapsed[key];
      saveDailySession();
      renderCurrentView();
    } else if (action === "generate-etymology") {
      requestWordEtymology(w);
    } else if (action === "toggle-scene-hint") {
      const scene = actionEl.dataset.scene || "";
      state.customSentenceHints[key] = state.customSentenceHints[key] === scene ? "" : scene;
      renderCurrentView();
    } else if (action === "speak-custom-draft") {
      const draft = (state.customSentenceDrafts[key] || "").trim();
      if (!draft) {
        showToast("请先在造句框里输入英文句子");
        return;
      }
      speakText(draft, actionEl, "朗读造句");
    } else if (action === "speak-saved-sentence") {
      const sid = actionEl.dataset.sentenceId;
      const item = (state.customSentences[key] || []).find((s) => s.id === sid);
      if (item && item.text) {
        speakText(item.text, actionEl, "朗读造句");
      }
    } else if (action === "ai-critique-custom") {
      const sid = actionEl.dataset.sentenceId;
      if (sid) requestAiCustomSentenceCritique(w, sid);
    } else if (action === "delete-saved-sentence") {
      const sid = actionEl.dataset.sentenceId;
      const list = state.customSentences[key] || [];
      state.customSentences[key] = list.filter((s) => s.id !== sid);
      if (state.customSentences[key].length === 0) delete state.customSentences[key];
      saveCustomSentences();
      renderCurrentView();
      showToast("已删除该造句");
    }
  }

  function handleCardInput(e) {
    const card = e.target.closest(".vocab-card");
    if (!card) return;
    if (e.target.classList.contains("test-input")) {
      state.itemInputs[card.dataset.key] = e.target.value;
      saveDailySession();
    } else if (e.target.classList.contains("make-sentence-textarea")) {
      state.customSentenceDrafts[card.dataset.key] = e.target.value;
      saveDailySession();
    } else if (e.target.classList.contains("imitate-textarea")) {
      const kind = e.target.dataset.imitateKind;
      if (kind) {
        state.sentenceImitateInputs[`${card.dataset.key}:${kind}`] = e.target.value;
        saveDailySession();
      }
    }
  }

  function handleCardSubmit(e) {
    const makeSentenceForm = e.target.closest('[data-action="make-sentence-form"]');
    if (makeSentenceForm) {
      e.preventDefault();
      const card = makeSentenceForm.closest(".vocab-card");
      if (!card) return;
      const key = card.dataset.key;
      const w = state.words.find((item) => item.key === key);
      if (!w) return;

      const textarea = makeSentenceForm.querySelector('textarea[name="customSentence"]');
      const userEn = (textarea ? textarea.value : "").trim();
      if (!userEn) {
        showToast("请先写一句包含该词汇或搭配的英文句子");
        if (textarea) textarea.focus();
        return;
      }

      const analysis = evaluateCustomSentence(userEn, w);
      const entry = {
        id: `cs_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        text: userEn,
        createdAt: Date.now(),
        analysis,
        aiCritique: "",
        aiLoading: false,
      };
      if (!Array.isArray(state.customSentences[key])) {
        state.customSentences[key] = [];
      }
      state.customSentences[key].unshift(entry);
      state.customSentenceDrafts[key] = "";
      saveCustomSentences();
      saveDailySession();
      renderCurrentView();
      showToast(analysis.usedTarget ? "造句已检查并保存！" : "造句已保存，可对照上方搭配提示微调");
      if ((state.ttsConfig.openaiApiKey || "").trim()) {
        requestAiCustomSentenceCritique(w, entry.id);
      }
      return;
    }
    const imitateForm = e.target.closest('[data-action="imitate-form"]');
    if (imitateForm) {
      e.preventDefault();
      const card = imitateForm.closest(".vocab-card");
      if (!card) return;
      const key = card.dataset.key;
      const kind = imitateForm.dataset.imitateKind;
      const w = state.words.find((item) => item.key === key);
      if (!w || !kind) return;

      const textarea = imitateForm.querySelector('textarea[name="imitation"]');
      const userEn = (textarea ? textarea.value : "").trim();
      if (!userEn) {
        showToast("请先根据中文意思输入你的英文仿写");
        if (textarea) textarea.focus();
        return;
      }

      const id = `${key}:${kind}`;
      const refEn = kind === "src" ? w.sentence : parseIeltsTip(w.tip).speakable;
      const extraTip = kind === "ielts" ? w.tip : "";
      state.sentenceImitateInputs[id] = userEn;
      state.sentenceImitateResults[id] = checkEnglishImitation(userEn, refEn, w.word, extraTip);
      saveDailySession();
      renderCurrentView();
      if ((state.ttsConfig.openaiApiKey || "").trim()) {
        const zhText = getSentenceTranslation(refEn) || "";
        requestAiImitationCritique(id, userEn, refEn, zhText, w.word);
      }
      return;
    }

    const form = e.target.closest('[data-action="check-form"]');
    if (!form) return;
    e.preventDefault();
    const card = form.closest(".vocab-card");
    if (!card) return;
    const key = card.dataset.key;
    const w = state.words.find((item) => item.key === key);
    if (!w) return;

    const input = form.querySelector('input[name="answer"]');
    const userInput = (input ? input.value : "").trim();
    if (!userInput) {
      showToast("请先输入你的中文释义");
      if (input) input.focus();
      return;
    }

    state.itemInputs[key] = userInput;
    const isCorrect = checkTranslation(userInput, w.translation);
    state.itemCheckResults[key] = { isCorrect, userInput, overridden: false };
    // Auto-reveal translation after checking so user can compare immediately
    state.itemRevealOverrides[key] = true;

    const cur = getItemProgress(key);
    state.progress.testedCount = (state.progress.testedCount || 0) + 1;
    if (isCorrect) {
      state.progress.correctCount = (state.progress.correctCount || 0) + 1;
      state.progress.items[key] = {
        ...cur,
        review: false,
        correctCount: cur.correctCount + 1,
        lastResult: "correct",
      };
    } else {
      state.progress.items[key] = {
        ...cur,
        review: true,
        wrongCount: cur.wrongCount + 1,
        lastResult: "wrong",
      };
    }
    saveProgress();
    saveDailySession();
    updateHeaderStats();
    renderCurrentView();
  }

  // --- Event Binding ---
  function bindEvents() {
    els.syncPill.addEventListener("click", () => syncFromGoogleSheet(true));

    els.btnDismissBanner.addEventListener("click", () => {
      els.updateBanner.hidden = true;
    });
    els.btnViewNewWords.addEventListener("click", () => {
      state.prefs.filter = "new";
      state.currentIndex = 0;
      state.currentKey = null;
      els.updateBanner.hidden = true;
      saveJSON(STORAGE_KEYS.PREFS, state.prefs);
      saveDailySession();
      renderAll();
    });

    // View mode
    els.btnModeCard.addEventListener("click", () => {
      state.prefs.viewMode = "card";
      saveJSON(STORAGE_KEYS.PREFS, state.prefs);
      renderAll();
    });
    els.btnModeList.addEventListener("click", () => {
      state.prefs.viewMode = "list";
      saveJSON(STORAGE_KEYS.PREFS, state.prefs);
      renderAll();
    });

    // Global translation toggle
    els.btnGlobalTrans.addEventListener("click", () => {
      state.prefs.globalHideTranslation = !state.prefs.globalHideTranslation;
      state.itemRevealOverrides = {};
      state.sentenceRevealOverrides = {};
      saveJSON(STORAGE_KEYS.PREFS, state.prefs);
      saveDailySession();
      updateToolbarControls();
      renderCurrentView();
    });

    // Global imitate mode toggle
    els.btnGlobalImitate.addEventListener("click", () => {
      state.prefs.globalImitateMode = !state.prefs.globalImitateMode;
      state.sentenceImitateOverrides = {};
      saveJSON(STORAGE_KEYS.PREFS, state.prefs);
      saveDailySession();
      updateToolbarControls();
      renderCurrentView();
      showToast(
        state.prefs.globalImitateMode
          ? "已开启例句仿写模式（隐藏英文，仅留中文与仿写框）"
          : "已关闭例句仿写模式（恢复显示英文例句）"
      );
    });

    // Accent
    els.btnAccentUS.addEventListener("click", () => {
      state.prefs.accent = "en-US";
      saveJSON(STORAGE_KEYS.PREFS, state.prefs);
      updateToolbarControls();
      renderCurrentView();
      showToast("已切换为美式发音 (US)");
    });
    els.btnAccentUK.addEventListener("click", () => {
      state.prefs.accent = "en-GB";
      saveJSON(STORAGE_KEYS.PREFS, state.prefs);
      updateToolbarControls();
      renderCurrentView();
      showToast("已切换为英式发音 (UK)");
    });

    // Speed
    els.btnRateNormal.addEventListener("click", () => {
      state.prefs.rate = 1.0;
      saveJSON(STORAGE_KEYS.PREFS, state.prefs);
      updateToolbarControls();
      showToast("语速已设为正常 1.0x");
    });
    els.btnRateSlow.addEventListener("click", () => {
      state.prefs.rate = 0.7;
      saveJSON(STORAGE_KEYS.PREFS, state.prefs);
      updateToolbarControls();
      showToast("语速已设为慢速 0.7x（适合跟读）");
    });

    // Filter select
    els.filterSelect.addEventListener("change", (e) => {
      state.prefs.filter = e.target.value;
      state.currentIndex = 0;
      state.currentKey = null;
      saveJSON(STORAGE_KEYS.PREFS, state.prefs);
      saveDailySession();
      renderCurrentView();
    });

    // Left-side word variants panel: manual refresh + click-to-speak
    if (els.wordVariantsPanel) {
      els.wordVariantsPanel.addEventListener("click", (e) => {
        const refBtn = e.target.closest("[data-wv-refresh]");
        if (refBtn) {
          const words = getFilteredWords();
          const active = words[state.currentIndex];
          if (active) requestWordVariants(active);
          return;
        }
        const spBtn = e.target.closest("[data-wv-speak]");
        if (spBtn && spBtn.dataset.wvSpeak) {
          speakText(spBtn.dataset.wvSpeak, spBtn, "朗读变体");
        }
      });
    }

    // Right-side 15-word locator: wheel scroll + click-to-jump
    if (els.wordLocator) {
      els.wordLocator.addEventListener(
        "wheel",
        (e) => {
          const words = getFilteredWords();
          if (words.length <= LOCATOR_SIZE) return;
          e.preventDefault();
          const step = e.deltaY > 0 ? 3 : -3;
          const maxStart = Math.max(0, words.length - LOCATOR_SIZE);
          const nextStart = Math.max(0, Math.min(maxStart, state.locatorStart + step));
          if (nextStart !== state.locatorStart) {
            state.locatorStart = nextStart;
            renderWordLocator(words);
          }
        },
        { passive: false }
      );

      els.wordLocator.addEventListener("click", (e) => {
        const stepBtn = e.target.closest("[data-locator-step]");
        if (stepBtn) {
          const words = getFilteredWords();
          const delta = parseInt(stepBtn.dataset.locatorStep, 10) || 0;
          const maxStart = Math.max(0, words.length - LOCATOR_SIZE);
          state.locatorStart = Math.max(0, Math.min(maxStart, state.locatorStart + delta));
          renderWordLocator(words);
          return;
        }
        const itemBtn = e.target.closest("[data-locator-idx]");
        if (itemBtn) {
          const idx = parseInt(itemBtn.dataset.locatorIdx, 10);
          const words = getFilteredWords();
          if (!Number.isNaN(idx) && idx >= 0 && idx < words.length) {
            stopSpeaking();
            state.currentIndex = idx;
            state.currentKey = words[idx].key;
            saveDailySession();
            renderCardMode();
            window.scrollTo({ top: 0, behavior: "smooth" });
          }
        }
      });
    }

    // Order buttons
    els.btnOrderWeighted.addEventListener("click", () => {
      state.orderMode = "weighted";
      state.shuffledOrder = generateWeightedOrder();
      state.currentIndex = 0;
      state.currentKey = null;
      saveDailySession();
      updateToolbarControls();
      renderCurrentView();
      showToast("已生成智能抽查顺序（答错词高频优先，答对词降频）");
    });
    els.btnOrderShuffle.addEventListener("click", () => {
      const keys = state.words.map((w) => w.key);
      for (let i = keys.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [keys[i], keys[j]] = [keys[j], keys[i]];
      }
      state.orderMode = "shuffle";
      state.shuffledOrder = keys;
      state.currentIndex = 0;
      state.currentKey = null;
      saveDailySession();
      updateToolbarControls();
      renderCurrentView();
      showToast("已随机打乱词汇顺序");
    });
    els.btnOrderDefault.addEventListener("click", () => {
      state.orderMode = "default";
      state.shuffledOrder = null;
      state.currentIndex = 0;
      state.currentKey = null;
      saveDailySession();
      updateToolbarControls();
      renderCurrentView();
      showToast("已恢复表格原序");
    });

    // Search
    els.searchInput.addEventListener("input", (e) => {
      state.searchQuery = e.target.value;
      state.currentIndex = 0;
      renderCurrentView();
    });

    // Card mode bottom nav
    els.btnPrevCard.addEventListener("click", () => {
      if (state.currentIndex > 0) {
        stopSpeaking(true);
        state.currentIndex--;
        renderCardMode();
      }
    });
    els.btnNextCard.addEventListener("click", () => {
      const words = getFilteredWords();
      if (state.currentIndex < words.length - 1) {
        stopSpeaking(true);
        state.currentIndex++;
        renderCardMode();
      }
    });
    els.btnSpeakCurrent.addEventListener("click", () => {
      const words = getFilteredWords();
      const w = words[state.currentIndex];
      if (w) speakText(w.word, els.btnSpeakCurrent, "跟读发音");
    });

    // Delegate card actions in both Card Mode & List Mode
    [els.cardModeSlot, els.listModeSection].forEach((container) => {
      container.addEventListener("click", handleCardClick);
      container.addEventListener("input", handleCardInput);
      container.addEventListener("submit", handleCardSubmit);
      container.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
          if (e.target.classList.contains("make-sentence-textarea")) {
            e.preventDefault();
            const form = e.target.closest('form[data-action="make-sentence-form"]');
            if (form) form.requestSubmit();
          } else if (e.target.classList.contains("imitate-textarea")) {
            e.preventDefault();
            const form = e.target.closest('form[data-action="imitate-form"]');
            if (form) form.requestSubmit();
          }
        }
      });
    });

    // Keyboard shortcuts in Card Mode
    document.addEventListener("keydown", (e) => {
      if (state.prefs.viewMode !== "card") return;
      if (!els.settingsModal.hidden) return;
      const tag = document.activeElement && document.activeElement.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      const words = getFilteredWords();
      if (words.length === 0) return;
      const w = words[state.currentIndex];

      if (e.code === "Space") {
        e.preventDefault();
        if (w) speakText(w.word, null, "朗读词汇");
      } else if (e.key === "s" || e.key === "S") {
        e.preventDefault();
        if (w && w.sentence) speakText(w.sentence, null, "朗读原句");
      } else if (e.key === "ArrowLeft") {
        if (state.currentIndex > 0) {
          stopSpeaking(true);
          state.currentIndex--;
          renderCardMode();
        }
      } else if (e.key === "ArrowRight") {
        if (state.currentIndex < words.length - 1) {
          stopSpeaking(true);
          state.currentIndex++;
          renderCardMode();
        }
      }
    });

    // Footer reset progress
    els.btnResetFooter.addEventListener("click", () => {
      if (!window.confirm("确定要清空所有本地「已掌握 / 错题 / 自测统计 / 今日填写」记录吗？单词库不会被删除。")) {
        return;
      }
      state.progress = { items: {}, testedCount: 0, correctCount: 0 };
      state.itemCheckResults = {};
      state.itemInputs = {};
      state.itemRevealOverrides = {};
      state.sentenceRevealOverrides = {};
      state.sentenceImitateOverrides = {};
      state.sentenceImitateInputs = {};
      state.sentenceImitateResults = {};
      state.currentIndex = 0;
      state.currentKey = null;
      saveProgress();
      saveDailySession();
      renderAll();
      showToast("本地学习与测试记录已清空");
    });

    // Settings Modal
    const updateTtsEngineFields = () => {
      const eng = els.selectTtsEngine.value;
      els.openaiTtsBox.hidden = eng !== "openai";
      if (eng === "openai") {
        els.ttsEngineDesc.textContent =
          "调用 OpenAI TTS 接口生成播音级真人发音（支持官方或兼容中转接口），音频自动缓存。";
      } else if (eng === "browser") {
        els.ttsEngineDesc.textContent =
          "使用浏览器内置语音。强烈建议用 Microsoft Edge 浏览器打开，免费自带微软 Azure AI 神经语音（Aria / Guy / Sonia）。";
      } else {
        els.ttsEngineDesc.textContent =
          "单词使用真人词典音，长句使用在线自然语音；若网络受限则自动回退本地语音。";
      }
    };

    const openSettingsModal = () => {
      els.selectTtsEngine.value = state.ttsConfig.engine || "online";
      els.inputOpenaiBase.value = state.ttsConfig.openaiBaseUrl || DEFAULT_AI_CONFIG.openaiBaseUrl;
      els.inputOpenaiKey.value = state.ttsConfig.openaiApiKey || DEFAULT_AI_CONFIG.openaiApiKey;
      els.inputOpenaiChatModel.value = state.ttsConfig.openaiChatModel || DEFAULT_AI_CONFIG.openaiChatModel;
      els.selectOpenaiModel.value = state.ttsConfig.openaiModel || "gpt-4o-mini-tts";
      els.selectOpenaiVoice.value = state.ttsConfig.openaiVoice || "nova";
      updateTtsEngineFields();

      els.inputSheetUrl.value = state.config.url;
      els.settingsSyncMeta.textContent = state.lastSyncAt
        ? `上次同步：${formatTime(state.lastSyncAt)}（${state.lastSyncSummary || `共 ${state.words.length} 词`}）`
        : "尚未完成同步";
      els.settingsModal.hidden = false;
    };

    els.btnOpenSettings.addEventListener("click", openSettingsModal);
    els.ttsStatusBadge.addEventListener("click", openSettingsModal);
    els.selectTtsEngine.addEventListener("change", updateTtsEngineFields);

    els.btnTestVoice.addEventListener("click", () => {
      const previewCfg = {
        engine: els.selectTtsEngine.value,
        openaiBaseUrl: els.inputOpenaiBase.value.trim() || "https://api.openai.com/v1",
        openaiApiKey: els.inputOpenaiKey.value.trim(),
        openaiModel: els.selectOpenaiModel.value,
        openaiVoice: els.selectOpenaiVoice.value,
      };
      speakText(
        "Governments should adopt international best practices to optimize public healthcare systems.",
        els.btnTestVoice,
        "试听例句",
        previewCfg
      );
    });

    const closeSettings = () => {
      els.settingsModal.hidden = true;
    };
    els.btnCloseSettings.addEventListener("click", closeSettings);
    els.btnCancelSettings.addEventListener("click", closeSettings);
    els.settingsModal.addEventListener("click", (e) => {
      if (e.target === els.settingsModal) closeSettings();
    });

    els.settingsForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const rawUrl = els.inputSheetUrl.value.trim();
      const parsed = parseSheetUrl(rawUrl);
      if (!parsed) {
        showToast("请输入有效的 Google 表格链接");
        return;
      }

      const sheetChanged =
        parsed.sheetId !== state.config.sheetId || parsed.gid !== state.config.gid;

      state.ttsConfig = {
        engine: els.selectTtsEngine.value,
        openaiBaseUrl: els.inputOpenaiBase.value.trim() || DEFAULT_AI_CONFIG.openaiBaseUrl,
        openaiApiKey: els.inputOpenaiKey.value.trim(),
        openaiChatModel: els.inputOpenaiChatModel.value.trim() || DEFAULT_AI_CONFIG.openaiChatModel,
        openaiModel: els.selectOpenaiModel.value,
        openaiVoice: els.selectOpenaiVoice.value,
      };
      saveJSON(STORAGE_KEYS.TTS_CONFIG, state.ttsConfig);
      updateTtsStatus(getReadyTtsLabel(), "ready");

      state.config = { sheetId: parsed.sheetId, gid: parsed.gid, url: rawUrl };
      saveJSON(STORAGE_KEYS.CONFIG, state.config);
      closeSettings();

      if (sheetChanged) {
        syncFromGoogleSheet(true);
      } else {
        showToast("语音与同步设置已保存");
      }
    });

    // Check daily reset & re-check Google Sheet when switching back to tab
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState !== "visible") return;
      if (state.sessionDate && getTodayStr() !== state.sessionDate) {
        loadOrResetDailySession(true);
        renderAll();
      }
      if (Date.now() - lastAutoCheckTs > 90_000) {
        syncFromGoogleSheet(false);
      }
    });
  }

  // --- 4-Digit PIN Access Gate ---
  function initPinGate() {
    const gate = document.getElementById("pin-gate");
    const form = document.getElementById("pin-form");
    const input = document.getElementById("pin-input");
    const errorEl = document.getElementById("pin-error");
    const rememberEl = document.getElementById("pin-remember");
    const lockBtn = document.getElementById("btn-lock-app");
    if (!gate || !form || !input) {
      document.body.classList.remove("is-locked");
      return;
    }

    const unlock = (persist) => {
      document.body.classList.remove("is-locked");
      gate.hidden = true;
      if (errorEl) errorEl.hidden = true;
      input.value = "";
      try {
        if (persist) {
          localStorage.setItem(STORAGE_KEYS.PIN_UNLOCKED, "1");
        } else {
          sessionStorage.setItem(STORAGE_KEYS.PIN_UNLOCKED, "1");
        }
      } catch {
        // ignore
      }
    };

    const lock = () => {
      try {
        localStorage.removeItem(STORAGE_KEYS.PIN_UNLOCKED);
        sessionStorage.removeItem(STORAGE_KEYS.PIN_UNLOCKED);
      } catch {
        // ignore
      }
      stopSpeaking(true);
      document.body.classList.add("is-locked");
      gate.hidden = false;
      if (errorEl) errorEl.hidden = true;
      input.value = "";
      setTimeout(() => input.focus(), 50);
    };

    const tryVerify = () => {
      const val = String(input.value || "").replace(/\D/g, "");
      if (val === PIN_ACCESS_CODE) {
        unlock(Boolean(rememberEl && rememberEl.checked));
        return true;
      }
      if (errorEl) errorEl.hidden = false;
      const card = gate.querySelector(".pin-card");
      if (card) {
        card.classList.remove("is-shake");
        void card.offsetWidth;
        card.classList.add("is-shake");
      }
      input.value = "";
      input.focus();
      return false;
    };

    let alreadyUnlocked = false;
    try {
      alreadyUnlocked =
        localStorage.getItem(STORAGE_KEYS.PIN_UNLOCKED) === "1" ||
        sessionStorage.getItem(STORAGE_KEYS.PIN_UNLOCKED) === "1";
    } catch {
      alreadyUnlocked = false;
    }

    if (alreadyUnlocked) {
      document.body.classList.remove("is-locked");
      gate.hidden = true;
    } else {
      document.body.classList.add("is-locked");
      gate.hidden = false;
      setTimeout(() => input.focus(), 80);
    }

    input.addEventListener("input", () => {
      const digits = input.value.replace(/\D/g, "").slice(0, 4);
      if (input.value !== digits) input.value = digits;
      if (errorEl) errorEl.hidden = true;
      if (digits.length === 4) {
        tryVerify();
      }
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      tryVerify();
    });

    if (lockBtn) {
      lockBtn.addEventListener("click", () => {
        lock();
        showToast("已锁定单词本");
      });
    }
  }

  // --- Bootstrap ---
  function init() {
    initPinGate();
    const cached = loadJSON(STORAGE_KEYS.CACHE, null);
    if (
      cached &&
      cached.sheetId === state.config.sheetId &&
      Array.isArray(cached.words) &&
      cached.words.length > 0
    ) {
      state.words = cached.words;
      if (cached.title) state.title = cached.title;
      state.lastSyncAt = cached.syncedAt || null;
    } else if (Array.isArray(window.FALLBACK_WORDS) && window.FALLBACK_WORDS.length > 0) {
      state.words = window.FALLBACK_WORDS.map((w, idx) => ({
        id: idx + 1,
        key: wordKey(w.word),
        word: w.word,
        translation: w.translation,
        sentence: w.sentence || "",
        tip: w.tip || "",
      }));
    }

    // Restore today's position & filled inputs (or auto-reset if a new day has started)
    loadOrResetDailySession(true);

    // Clear any stale loading flags in persisted custom sentences & imitation results
    for (const k of Object.keys(state.customSentences || {})) {
      if (Array.isArray(state.customSentences[k])) {
        state.customSentences[k].forEach((s) => {
          if (s) s.aiLoading = false;
        });
      }
    }
    for (const k of Object.keys(state.sentenceImitateResults || {})) {
      if (state.sentenceImitateResults[k]) {
        state.sentenceImitateResults[k].aiLoading = false;
      }
    }

    loadVoices();
    if ("speechSynthesis" in window) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }

    updateTtsStatus(getReadyTtsLabel(), "ready");
    bindEvents();
    renderAll();

    // Automatically detect Google Sheet updates on every page open
    syncFromGoogleSheet(false);
  }

  document.addEventListener("DOMContentLoaded", init);
})();
