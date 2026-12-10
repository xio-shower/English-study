/* =========================================================
   NCE2 Official Audio + Pronunciation & Shadowing Engine
   - Official NCE2 MP3 (1985 Classic British & Official American)
   - LRC timestamp parser & sentence-to-LRC alignment for exact sentence playback
   - Web Speech Synthesis fallback for single words / offline mode
   - SpeechRecognition + MediaRecorder shadowing evaluation
   ========================================================= */

(function (global) {
  'use strict';

  const SpeechEngine = {
    accent: 'en-GB',
    rate: 1.0,
    voices: [],
    isPlayingAll: false,
    playAllTimer: null,

    // Official MP3 + LRC state
    audioEl: null,
    officialReady: false,
    officialError: false,
    lrcLines: [],
    sentenceTimings: [], // [{ start, end }] aligned with lesson.sentences
    segmentStopAt: null,
    segmentOnEnd: null,
    onActiveSentenceCb: null,
    lastHighlightedIdx: -1,

    // Shadowing state
    activeRecognition: null,
    activeRecorder: null,
    activeStream: null,
    recordedChunks: [],

    init() {
      if (!('speechSynthesis' in window)) return;
      const load = () => {
        this.voices = window.speechSynthesis.getVoices() || [];
      };
      load();
      window.speechSynthesis.onvoiceschanged = load;
    },

    /* ---------------- Official MP3 + LRC Loading ---------------- */
    getOfficialUrls(lessonId, accent) {
      const manifest = global.NCE2_AUDIO;
      if (!manifest || !manifest.lessons) return null;
      const entry = manifest.lessons[String(lessonId)];
      if (!entry) return null;
      const isUK = (accent || this.accent) === 'en-GB';
      const base = isUK ? manifest.ukBase : manifest.usBase;
      const file = isUK ? entry.uk : entry.us;
      if (!base || !file) return null;
      const encoded = encodeURIComponent(file);
      return {
        mp3: base + encoded + '.mp3',
        lrc: base + encoded + '.lrc',
        label: isUK ? '官方英音原声 (1985经典版)' : '官方美音原声'
      };
    },

    async loadLessonAudio(lessonId, accent, sentences, audioEl, callbacks) {
      callbacks = callbacks || {};
      this.accent = accent || this.accent;
      this.audioEl = audioEl;
      this.officialReady = false;
      this.officialError = false;
      this.lrcLines = [];
      this.sentenceTimings = [];
      this.segmentStopAt = null;
      this.segmentOnEnd = null;
      this.onActiveSentenceCb = callbacks.onActiveSentence || null;
      this.lastHighlightedIdx = -1;

      const urls = this.getOfficialUrls(lessonId, this.accent);
      if (!urls || !audioEl) {
        if (callbacks.onStatus) callbacks.onStatus('offline', '未找到官方音频配置，使用本地语音');
        return;
      }

      if (callbacks.onStatus) callbacks.onStatus('loading', '正在加载' + urls.label + '...');

      // Bind audio element events once
      if (!audioEl._nceBound) {
        audioEl._nceBound = true;
        audioEl.addEventListener('timeupdate', () => this._handleTimeUpdate());
        audioEl.addEventListener('ended', () => {
          this.segmentStopAt = null;
          if (this.segmentOnEnd) {
            const fn = this.segmentOnEnd;
            this.segmentOnEnd = null;
            fn();
          }
          if (this.onActiveSentenceCb) this.onActiveSentenceCb(-1);
        });
        audioEl.addEventListener('pause', () => {
          if (this.segmentOnEnd && this.segmentStopAt === null) {
            const fn = this.segmentOnEnd;
            this.segmentOnEnd = null;
            fn();
          }
        });
      }

      audioEl.onerror = () => {
        this.officialError = true;
        this.officialReady = false;
        if (callbacks.onStatus) callbacks.onStatus('error', '官方音频加载失败（可能离线），已自动回退系统语音');
      };

      audioEl.onloadedmetadata = () => {
        this.officialReady = true;
        this.officialError = false;
        audioEl.playbackRate = this.rate;
        // Fill last LRC line end time with real duration
        if (this.lrcLines.length && isFinite(audioEl.duration)) {
          this.lrcLines[this.lrcLines.length - 1].end = audioEl.duration;
          this.sentenceTimings = this.alignSentencesToLrc(sentences, this.lrcLines, audioEl.duration);
        }
        if (callbacks.onStatus) {
          callbacks.onStatus('ready', urls.label + ' · 已就绪');
        }
      };

      audioEl.src = urls.mp3;
      audioEl.load();

      // Fetch LRC in parallel
      try {
        const res = await fetch(urls.lrc);
        if (res.ok) {
          const text = await res.text();
          this.lrcLines = this.parseLrc(text);
          const dur = isFinite(audioEl.duration) && audioEl.duration > 0 ? audioEl.duration : null;
          this.sentenceTimings = this.alignSentencesToLrc(sentences, this.lrcLines, dur);
        }
      } catch (e) {
        // LRC optional; full audio still plays cleanly
      }
    },

    parseLrc(lrcText) {
      const lines = (lrcText || '').split(/\r?\n/);
      const parsed = [];
      const re = /\[(\d{1,2}):(\d{2})(?:\.(\d{1,3}))?\](.*)/;
      lines.forEach(line => {
        const m = re.exec(line);
        if (!m) return;
        const min = parseInt(m[1], 10);
        const sec = parseInt(m[2], 10);
        const fracStr = m[3] || '0';
        const frac = fracStr.length === 3 ? parseInt(fracStr, 10) / 1000 : parseInt(fracStr, 10) / 100;
        const time = min * 60 + sec + frac;
        let text = (m[4] || '').split('|')[0].trim();
        if (!text) return;
        parsed.push({ time, text, end: time + 4 });
      });
      for (let i = 0; i < parsed.length - 1; i++) {
        parsed[i].end = parsed[i + 1].time;
      }
      if (parsed.length) {
        parsed[parsed.length - 1].end = parsed[parsed.length - 1].time + 6;
      }
      return parsed;
    },

    _wordsOf(s) {
      return (s || '').toLowerCase().replace(/[^a-z0-9'\s]/g, ' ').split(/\s+/).filter(Boolean);
    },

    _overlapScore(wordsA, wordsB) {
      if (!wordsA.length || !wordsB.length) return 0;
      const setB = new Set(wordsB);
      let hit = 0;
      wordsA.forEach(w => { if (setB.has(w)) hit++; });
      return hit / Math.max(wordsA.length, 1);
    },

    alignSentencesToLrc(sentences, lrcLines, totalDuration) {
      if (!sentences || !sentences.length || !lrcLines || !lrcLines.length) return [];
      const timings = new Array(sentences.length).fill(null);
      let cursor = 0;

      // Skip intro lines like "Passage 1", "Lesson 1", title, comprehension question
      const firstSentWords = this._wordsOf(sentences[0]);
      for (let i = 0; i < Math.min(lrcLines.length, 8); i++) {
        const lw = this._wordsOf(lrcLines[i].text);
        if (this._overlapScore(lw, firstSentWords) >= 0.45) {
          cursor = i;
          break;
        }
      }

      for (let sIdx = 0; sIdx < sentences.length; sIdx++) {
        const sWords = this._wordsOf(sentences[sIdx]);
        if (!sWords.length) continue;

        let bestStart = -1;
        let bestScore = 0;
        const searchEnd = Math.min(lrcLines.length, cursor + 6);
        for (let i = cursor; i < searchEnd; i++) {
          const lw = this._wordsOf(lrcLines[i].text);
          const sc = Math.max(
            this._overlapScore(lw, sWords),
            this._overlapScore(sWords, lw)
          );
          if (sc > bestScore) {
            bestScore = sc;
            bestStart = i;
          }
        }

        if (bestStart !== -1 && bestScore >= 0.3) {
          let endIdx = bestStart;
          // Check if the sentence spans multiple consecutive LRC lines (common in 1985 UK LRC)
          let combinedWords = this._wordsOf(lrcLines[bestStart].text);
          const nextSentWords = sIdx + 1 < sentences.length ? this._wordsOf(sentences[sIdx + 1]) : [];

          while (endIdx + 1 < lrcLines.length && combinedWords.length < sWords.length) {
            const nextLrcWords = this._wordsOf(lrcLines[endIdx + 1].text);
            const matchCur = this._overlapScore(nextLrcWords, sWords);
            const matchNext = nextSentWords.length ? this._overlapScore(nextLrcWords, nextSentWords) : 0;
            if (matchCur >= 0.45 && matchCur > matchNext) {
              endIdx++;
              combinedWords = combinedWords.concat(nextLrcWords);
            } else {
              break;
            }
          }

          const startT = Math.max(0, lrcLines[bestStart].time - 0.08);
          let endT = lrcLines[endIdx].end + 0.12;
          if (totalDuration && endT > totalDuration) endT = totalDuration;
          timings[sIdx] = { start: startT, end: endT };
          cursor = endIdx + 1;
        }
      }
      return timings;
    },

    _handleTimeUpdate() {
      if (!this.audioEl) return;
      const t = this.audioEl.currentTime;

      // Single-sentence clip auto-stop
      if (this.segmentStopAt !== null && t >= this.segmentStopAt) {
        this.segmentStopAt = null;
        this.audioEl.pause();
        if (this.segmentOnEnd) {
          const fn = this.segmentOnEnd;
          this.segmentOnEnd = null;
          fn();
        }
        return;
      }

      // Highlight active sentence during full playback
      if (this.onActiveSentenceCb && this.sentenceTimings.length && !this.audioEl.paused) {
        let found = -1;
        for (let i = 0; i < this.sentenceTimings.length; i++) {
          const seg = this.sentenceTimings[i];
          if (seg && t >= seg.start && t < seg.end) {
            found = i;
            break;
          }
        }
        if (found !== this.lastHighlightedIdx) {
          this.lastHighlightedIdx = found;
          this.onActiveSentenceCb(found);
        }
      }
    },

    setRate(rate) {
      this.rate = rate;
      if (this.audioEl) {
        this.audioEl.playbackRate = rate;
      }
    },

    playOfficialFull() {
      this.stopSpeaking();
      if (this.audioEl && !this.officialError) {
        this.segmentStopAt = null;
        this.segmentOnEnd = null;
        this.audioEl.playbackRate = this.rate;
        this.audioEl.play().catch(() => {});
        return true;
      }
      return false;
    },

    pauseOfficial() {
      this.segmentStopAt = null;
      this.segmentOnEnd = null;
      if (this.audioEl && !this.audioEl.paused) {
        this.audioEl.pause();
      }
    },

    playSentence(idx, sentenceText, opts) {
      opts = opts || {};
      this.stopSpeaking();

      const seg = this.sentenceTimings[idx];
      if (this.audioEl && !this.officialError && seg && typeof seg.start === 'number') {
        this.segmentStopAt = seg.end;
        this.segmentOnEnd = opts.onEnd || null;
        this.audioEl.playbackRate = this.rate;
        this.audioEl.currentTime = seg.start;
        if (opts.onStart) opts.onStart();
        const p = this.audioEl.play();
        if (p && typeof p.catch === 'function') {
          p.catch(() => {
            // Fallback to Web Speech if audio play rejected
            this.segmentStopAt = null;
            this.speak(sentenceText, opts);
          });
        }
        return;
      }

      // Fallback to Web Speech synthesis
      this.speak(sentenceText, opts);
    },

    /* ---------------- Web Speech Fallback (Words / Offline) ---------------- */
    pickVoice(lang) {
      const target = (lang || this.accent).toLowerCase();
      if (!this.voices.length && 'speechSynthesis' in window) {
        this.voices = window.speechSynthesis.getVoices() || [];
      }
      const exact = this.voices.filter(v => (v.lang || '').toLowerCase().replace('_', '-') === target);
      const preferred = exact.find(v => /natural|neural|google|microsoft|samantha|daniel|libby|sonia/i.test(v.name));
      if (preferred) return preferred;
      if (exact.length) return exact[0];
      const prefix = target.split('-')[0];
      return this.voices.find(v => (v.lang || '').toLowerCase().startsWith(prefix)) || null;
    },

    stopSpeaking() {
      this.isPlayingAll = false;
      if (this.playAllTimer) {
        clearTimeout(this.playAllTimer);
        this.playAllTimer = null;
      }
      this.pauseOfficial();
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    },

    speak(text, opts) {
      opts = opts || {};
      if (!('speechSynthesis' in window)) {
        if (opts.onError) opts.onError('当前浏览器不支持语音合成，建议使用 Chrome 或 Edge。');
        return;
      }
      this.pauseOfficial();
      if (!opts.keepQueue) {
        window.speechSynthesis.cancel();
      }
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = opts.accent || this.accent;
      utter.rate = opts.rate || this.rate;
      const voice = this.pickVoice(utter.lang);
      if (voice) utter.voice = voice;

      utter.onstart = () => { if (opts.onStart) opts.onStart(); };
      utter.onend = () => { if (opts.onEnd) opts.onEnd(); };
      utter.onerror = (e) => { if (opts.onError) opts.onError(e.error || '语音播放中断'); };
      window.speechSynthesis.speak(utter);
    },

    /* ---------------- Shadowing & Pronunciation Eval ---------------- */
    supportsRecognition() {
      return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
    },

    stopShadowing() {
      if (this.activeRecognition) {
        try { this.activeRecognition.stop(); } catch (e) {}
        this.activeRecognition = null;
      }
      if (this.activeRecorder && this.activeRecorder.state !== 'inactive') {
        try { this.activeRecorder.stop(); } catch (e) {}
      }
      if (this.activeStream) {
        this.activeStream.getTracks().forEach(t => t.stop());
        this.activeStream = null;
      }
    },

    async startShadowing(targetSentence, callbacks) {
      callbacks = callbacks || {};
      this.stopSpeaking();
      this.stopShadowing();

      let audioUrl = null;
      let transcript = '';
      let recorderPromise = Promise.resolve(null);

      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        try {
          this.activeStream = await navigator.mediaDevices.getUserMedia({ audio: true });
          this.recordedChunks = [];
          const recorder = new MediaRecorder(this.activeStream);
          this.activeRecorder = recorder;
          recorderPromise = new Promise(resolve => {
            recorder.ondataavailable = (ev) => {
              if (ev.data && ev.data.size > 0) this.recordedChunks.push(ev.data);
            };
            recorder.onstop = () => {
              if (this.recordedChunks.length) {
                const blob = new Blob(this.recordedChunks, { type: recorder.mimeType || 'audio/webm' });
                audioUrl = URL.createObjectURL(blob);
              }
              if (this.activeStream) {
                this.activeStream.getTracks().forEach(t => t.stop());
                this.activeStream = null;
              }
              resolve(audioUrl);
            };
          });
          recorder.start();
        } catch (err) {
          if (callbacks.onError) {
            callbacks.onError('无法访问麦克风，请检查浏览器麦克风权限后重试。');
          }
          return;
        }
      }

      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SR) {
        const rec = new SR();
        this.activeRecognition = rec;
        rec.lang = this.accent;
        rec.interimResults = true;
        rec.continuous = false;
        rec.maxAlternatives = 2;

        let finalText = '';
        rec.onstart = () => { if (callbacks.onStart) callbacks.onStart(); };
        rec.onresult = (event) => {
          let interim = '';
          for (let i = event.resultIndex; i < event.results.length; i++) {
            const res = event.results[i];
            if (res.isFinal) {
              finalText += ' ' + res[0].transcript;
            } else {
              interim += res[0].transcript;
            }
          }
          transcript = (finalText + ' ' + interim).trim();
          if (callbacks.onInterim) callbacks.onInterim(transcript);
        };
        rec.onerror = (event) => {
          if (event.error === 'no-speech' && callbacks.onError) {
            callbacks.onError('没有检测到声音，请靠近麦克风清晰朗读。');
          } else if (event.error !== 'aborted' && callbacks.onError) {
            callbacks.onError('语音识别提示：' + event.error + '（录音仍可回放对比）');
          }
        };
        rec.onend = async () => {
          this.activeRecognition = null;
          if (this.activeRecorder && this.activeRecorder.state !== 'inactive') {
            try { this.activeRecorder.stop(); } catch (e) {}
          }
          const url = await recorderPromise;
          const evalResult = this.evaluateSpeech(targetSentence, transcript);
          evalResult.audioUrl = url;
          evalResult.transcript = transcript;
          if (callbacks.onResult) callbacks.onResult(evalResult);
        };
        try {
          rec.start();
        } catch (e) {
          if (callbacks.onError) callbacks.onError('语音识别启动失败，请重试。');
        }
      } else {
        if (callbacks.onStart) callbacks.onStart();
        if (callbacks.onNotice) {
          callbacks.onNotice('当前浏览器暂不支持自动语音识别，已开启原声录音，读完后点击「停止」即可回放对比。');
        }
        this._manualStopResolve = async () => {
          const url = await recorderPromise;
          if (callbacks.onResult) {
            callbacks.onResult({
              score: null,
              words: this.tokenize(targetSentence).map(w => ({ word: w, status: 'ok' })),
              missedWords: [],
              transcript: '',
              audioUrl: url,
              manualOnly: true
            });
          }
        };
      }
    },

    finishManualShadowing() {
      if (this.activeRecognition) {
        try { this.activeRecognition.stop(); } catch (e) {}
      } else if (this.activeRecorder && this.activeRecorder.state !== 'inactive') {
        try { this.activeRecorder.stop(); } catch (e) {}
        if (this._manualStopResolve) {
          const fn = this._manualStopResolve;
          this._manualStopResolve = null;
          fn();
        }
      }
    },

    tokenize(text) {
      return (text || '')
        .replace(/[“”"'‘’`.,!?;:()\[\]]/g, ' ')
        .split(/\s+/)
        .filter(Boolean);
    },

    normalizeWord(w) {
      return (w || '').toLowerCase().replace(/[^a-z0-9']/g, '');
    },

    levenshtein(a, b) {
      const m = a.length, n = b.length;
      if (!m) return n;
      if (!n) return m;
      const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
      for (let i = 0; i <= m; i++) dp[i][0] = i;
      for (let j = 0; j <= n; j++) dp[0][j] = j;
      for (let i = 1; i <= m; i++) {
        for (let j = 1; j <= n; j++) {
          const cost = a[i - 1] === b[j - 1] ? 0 : 1;
          dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
        }
      }
      return dp[m][n];
    },

    evaluateSpeech(targetSentence, spokenText) {
      const targetTokens = this.tokenize(targetSentence);
      const spokenTokens = this.tokenize(spokenText).map(w => this.normalizeWord(w)).filter(Boolean);

      if (!targetTokens.length) {
        return { score: 0, words: [], missedWords: [] };
      }
      if (!spokenTokens.length) {
        return {
          score: 0,
          words: targetTokens.map(w => ({ word: w, status: 'miss' })),
          missedWords: targetTokens
        };
      }

      const used = new Array(spokenTokens.length).fill(false);
      let points = 0;
      const words = [];
      const missedWords = [];

      targetTokens.forEach((rawWord) => {
        const norm = this.normalizeWord(rawWord);
        if (!norm) return;

        let foundIdx = spokenTokens.findIndex((sw, idx) => !used[idx] && sw === norm);
        if (foundIdx !== -1) {
          used[foundIdx] = true;
          points += 1;
          words.push({ word: rawWord, status: 'ok' });
          return;
        }

        let bestIdx = -1;
        let bestRatio = 0;
        spokenTokens.forEach((sw, idx) => {
          if (used[idx]) return;
          const dist = this.levenshtein(norm, sw);
          const ratio = 1 - dist / Math.max(norm.length, sw.length);
          if (ratio > bestRatio) {
            bestRatio = ratio;
            bestIdx = idx;
          }
        });

        if (bestIdx !== -1 && bestRatio >= 0.62) {
          used[bestIdx] = true;
          points += 0.65;
          words.push({ word: rawWord, status: 'near', heard: spokenTokens[bestIdx] });
          missedWords.push(rawWord);
        } else {
          words.push({ word: rawWord, status: 'miss' });
          missedWords.push(rawWord);
        }
      });

      const score = Math.round((points / targetTokens.length) * 100);
      return { score, words, missedWords };
    }
  };

  SpeechEngine.init();
  global.NCE2Speech = SpeechEngine;
})(window);
