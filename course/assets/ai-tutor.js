/* =========================================================
   NCE2 AI Tutor Engine
   - Dual Mode:
     1) Online LLM Mode (OpenAI-compatible API: DeepSeek / Qwen / Kimi / GLM / OpenAI / Custom)
     2) Built-in Smart Local Engine (works offline with zero setup)
   - Features:
     * Sentence Imitation Correction & Teaching Analysis
     * Oral Pronunciation & Rhythm Coaching
   ========================================================= */

(function (global) {
  'use strict';

  const CONFIG_KEY = 'nce2_ai_config_v1';
  const WORDS_CONFIG_KEY = 'danci_tts_config_v1';

  const DEFAULT_SHARED_AI = {
    preset: 'bandao',
    baseUrl: 'https://sub.bandaoapi.com/v1',
    model: 'deepseek-v4.1-flash',
    apiKey: 'sk-6abe6f41c66a11f5260c52c5dfa24cbbe272f8b29938a3cef976146973255ce5'
  };

  const PRESETS = {
    bandao: {
      name: '默认内置接口 (DeepSeek)',
      baseUrl: DEFAULT_SHARED_AI.baseUrl,
      model: DEFAULT_SHARED_AI.model
    },
    deepseek: {
      name: 'DeepSeek 官方 (支持浏览器直连)',
      baseUrl: 'https://api.deepseek.com/v1',
      model: 'deepseek-chat'
    },
    qwen: {
      name: '通义千问 Qwen',
      baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
      model: 'qwen-plus'
    },
    kimi: {
      name: 'Moonshot Kimi',
      baseUrl: 'https://api.moonshot.cn/v1',
      model: 'moonshot-v1-8k'
    },
    glm: {
      name: '智谱 GLM',
      baseUrl: 'https://open.bigmodel.cn/api/paas/v4',
      model: 'glm-4-flash'
    },
    openai: {
      name: 'OpenAI GPT',
      baseUrl: 'https://api.openai.com/v1',
      model: 'gpt-4o-mini'
    },
    custom: {
      name: '自定义 OpenAI 兼容接口',
      baseUrl: '',
      model: ''
    }
  };

  function shouldUseSameOriginProxy() {
    if (!global.location) return false;
    const proto = global.location.protocol || '';
    const host = (global.location.hostname || '').toLowerCase();
    if (proto !== 'http:' && proto !== 'https:') return false;
    if (host.endsWith('.github.io')) return false;
    return true;
  }

  const AITutor = {
    PRESETS,

    getConfig() {
      try {
        const raw = localStorage.getItem(CONFIG_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && parsed.apiKey && parsed.apiKey.trim()) return parsed;
        }
      } catch (e) {}
      try {
        const wRaw = localStorage.getItem(WORDS_CONFIG_KEY);
        if (wRaw) {
          const w = JSON.parse(wRaw);
          if (w && w.openaiApiKey && w.openaiApiKey.trim()) {
            return {
              preset: 'custom',
              baseUrl: (w.openaiBaseUrl || DEFAULT_SHARED_AI.baseUrl).trim(),
              model: (w.openaiChatModel || DEFAULT_SHARED_AI.model).trim(),
              apiKey: w.openaiApiKey.trim()
            };
          }
        }
      } catch (e) {}
      return { ...DEFAULT_SHARED_AI };
    },

    saveConfig(cfg) {
      localStorage.setItem(CONFIG_KEY, JSON.stringify(cfg));
    },

    isOnlineConfigured() {
      const cfg = this.getConfig();
      return Boolean(cfg && cfg.apiKey && cfg.apiKey.trim() && cfg.baseUrl && cfg.model);
    },

    async callLLM(messages, jsonMode) {
      const cfg = this.getConfig();
      const baseUrl = cfg.baseUrl.replace(/\/+$/, '');
      const endpoint = baseUrl + '/chat/completions';
      const payload = {
        model: cfg.model,
        messages,
        temperature: 0.4
      };
      if (jsonMode) {
        payload.response_format = { type: 'json_object' };
      }

      const body = JSON.stringify(payload);
      const auth = 'Bearer ' + cfg.apiKey.trim();
      let res = null;

      const proxyUrls = [];
      if (shouldUseSameOriginProxy()) proxyUrls.push('/api/ai/chat/completions');
      if (!/english-study-puce\.vercel\.app/i.test((global.location && global.location.hostname) || '')) {
        proxyUrls.push('https://english-study-puce.vercel.app/api/ai/chat/completions');
      }
      for (const pUrl of proxyUrls) {
        try {
          const r = await fetch(pUrl, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': auth,
              'X-Target-Base': baseUrl
            },
            body
          });
          if (r && r.status !== 404 && r.status !== 405) {
            res = r;
            break;
          }
        } catch (e) {}
      }

      if (!res) {
        res = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': auth
          },
          body
        });
      }

      if (!res.ok) {
        const errText = await res.text().catch(() => '');
        throw new Error('API 请求失败 (' + res.status + '): ' + (errText.slice(0, 180) || res.statusText));
      }
      const data = await res.json();
      const content = data && data.choices && data.choices[0] && data.choices[0].message
        ? data.choices[0].message.content
        : '';
      return content;
    },

    async testConnection() {
      const reply = await this.callLLM([
        { role: 'user', content: 'Reply with OK only.' }
      ], false);
      return Boolean(reply);
    },

    /* ---------------- 1. Sentence Imitation Correction ---------------- */
    async reviewImitation(params) {
      // params: { lessonTitle, sourceSentence, pattern, userSentence }
      if (this.isOnlineConfigured()) {
        try {
          const sys = [
            '你是一位经验丰富的《新概念英语》名师，专精英语写作纠错与句型仿写教学。',
            '请对学生的英文仿写句子进行精准批改和教学解析，并用中文解释，严格返回合法 JSON 对象，字段如下：',
            '{',
            '  "score": 0-100整数,',
            '  "grammarScore": 0-100整数,',
            '  "patternScore": 0-100整数,',
            '  "naturalnessScore": 0-100整数,',
            '  "revisedSentence": "在学生原意基础上修正所有语法/用词错误后的准确英文句子",',
            '  "upgradedSentence": "更地道、更高级的母语者升级表达",',
            '  "praise": "一句话肯定学生写得好的地方",',
            '  "errors": ["逐条列出语法、时态、冠词、介词、搭配或句型偏离问题，并给出修改理由（若无明显错误可写一条进阶优化建议）"],',
            '  "patternAnalysis": "结合课文原句，讲解该句型的核心语法结构与造句技巧",',
            '  "extraExample": "再提供一个同句型的实用生活例句（英文 + 中文）"',
            '}'
          ].join('\n');

          const userPrompt = [
            '【当前课文】' + params.lessonTitle,
            '【课文原句】' + params.sourceSentence,
            '【目标句型】' + (params.pattern || '句型仿写'),
            '【学生仿写】' + params.userSentence
          ].join('\n');

          let raw = await this.callLLM([
            { role: 'system', content: sys },
            { role: 'user', content: userPrompt }
          ], true);

          raw = raw.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
          const parsed = JSON.parse(raw);
          parsed.mode = 'online';
          return parsed;
        } catch (err) {
          // Graceful fallback to local engine with warning
          const local = this.localReviewImitation(params);
          local.fallbackNotice = '在线 AI 调用失败（' + err.message + '），已自动切换为本地智能解析。';
          return local;
        }
      }
      return this.localReviewImitation(params);
    },

    localReviewImitation(params) {
      const raw = (params.userSentence || '').trim();
      let revised = raw;
      const errors = [];
      let grammarScore = 92;
      let patternScore = 84;
      let naturalnessScore = 82;

      // 1. Capitalization check
      if (/^[a-z]/.test(revised)) {
        errors.push('【大小写】英语句首字母需要大写：已将句首字母修正为大写。');
        revised = revised.charAt(0).toUpperCase() + revised.slice(1);
        grammarScore -= 6;
      }

      // 2. Standalone lowercase 'i'
      if (/\bi\b/.test(revised)) {
        errors.push('【人称代词】第一人称单数 "I" 在句中任何位置都必须大写。');
        revised = revised.replace(/\bi\b/g, 'I');
        grammarScore -= 6;
      }

      // 3. Ending punctuation
      if (!/[.!?]$/.test(revised)) {
        errors.push('【标点】完整英语句子末尾需要加上句号（.）、问号（?）或感叹号（!）。');
        revised = revised + '.';
        grammarScore -= 5;
      }

      // 4. Common grammar & Chinglish rules
      const rules = [
        {
          re: /\b(he|she|it)\s+don't\b/gi,
          fix: '$1 doesn\'t',
          msg: '【主谓一致】第三人称单数（he/she/it）否定应使用 doesn\'t，而不是 don\'t。',
          penalty: 12
        },
        {
          re: /\b(I|you|we|they)\s+doesn't\b/gi,
          fix: '$1 don\'t',
          msg: '【主谓一致】非第三人称单数主语应使用 don\'t，而不是 doesn\'t。',
          penalty: 12
        },
        {
          re: /\bthere\s+(have|has)\b/gi,
          fix: 'there is / are',
          msg: '【中式英语】表达“某地有某物”要用 there be 句型，不能用 there have/has。',
          penalty: 15
        },
        {
          re: /\bvery\s+like\b/gi,
          fix: 'really like',
          msg: '【中式英语】英语中不能说 "very like"，应改为 "really like" 或把 "very much" 放在句末。',
          penalty: 12
        },
        {
          re: /\b(am|is|are|was|were)\s+(go|come|eat|play|work|study|like|want|have|make|buy|see)\b/gi,
          fix: null,
          msg: '【动词重叠】be 动词后面不能直接跟动词原形！进行时请用 be + doing，一般时请直接去掉 be 动词。',
          penalty: 14
        },
        {
          re: /\bdid\s+not\s+(went|ate|saw|bought|had|made|came|took|gave|spoke|wrote|readed)\b/gi,
          fix: null,
          msg: '【助动词时态】did / didn\'t 后面必须还原为动词原形（例如 didn\'t go，而不是 didn\'t went）。',
          penalty: 12
        },
        {
          re: /\ba\s+([aeiou][a-z]+)\b/gi,
          fix: 'an $1',
          msg: '【冠词搭配】元音音素开头的单词前通常用不定冠词 an（如 an apple, an exciting trip）。',
          penalty: 7
        },
        {
          re: /\bopen\s+the\s+(light|tv|computer|radio)\b/gi,
          fix: 'turn on the $1',
          msg: '【固定搭配】打开电器（灯、电视、电脑）应使用 turn on，而不是 open。',
          penalty: 10
        },
        {
          re: /\b(although|though)\b.+\bbut\b/gi,
          fix: null,
          msg: '【连词冗余】英语中 although / though 和 but 不能同时出现在同一个句子中，保留其一即可。',
          penalty: 12
        },
        {
          re: /\bbecause\b.+\bso\b/gi,
          fix: null,
          msg: '【连词冗余】英语中 because 和 so 不能同时连用，保留其中一个即可。',
          penalty: 12
        }
      ];

      rules.forEach(r => {
        if (r.re.test(revised)) {
          errors.push(r.msg);
          if (r.fix) revised = revised.replace(r.re, r.fix);
          grammarScore -= r.penalty;
        }
      });

      // 5. Length & pattern structural check
      const words = raw.split(/\s+/).filter(Boolean);
      if (words.length < 4) {
        errors.push('【句长过短】当前句子较短，建议补充时间、地点、方式状语或从句，让表达更完整。');
        patternScore -= 18;
      }

      // Check key structural anchor words from pattern
      const pat = (params.pattern || '').toLowerCase();
      if (pat.includes('when') || pat.includes('while') || pat.includes('after')) {
        if (!/\b(when|while|as soon as|after|before|until)\b/i.test(raw)) {
          errors.push('【句型贴合】本课目标句型为时间状语从句，建议在句中加入 when / while / after / until 等时间连词。');
          patternScore -= 16;
        }
      } else if (pat.includes('if')) {
        if (!/\b(if|unless)\b/i.test(raw)) {
          errors.push('【句型贴合】本课目标句型为条件状语从句，建议加入 if 或 unless 来构造条件逻辑。');
          patternScore -= 16;
        }
      } else if (pat.includes('比较级')) {
        if (!/\b(than|more|most|better|best|worse|worst|\w+er)\b/i.test(raw)) {
          errors.push('【句型贴合】建议在句子中运用比较级（...er / more ... than）或最高级（the ...est / most ...）。');
          patternScore -= 14;
        }
      }

      grammarScore = Math.max(40, Math.min(100, grammarScore));
      patternScore = Math.max(45, Math.min(100, patternScore));
      naturalnessScore = Math.max(50, Math.min(100, Math.round((grammarScore + patternScore) / 2)));
      const score = Math.round(grammarScore * 0.45 + patternScore * 0.35 + naturalnessScore * 0.2);

      if (errors.length === 0) {
        errors.push('基础语法与标点规范良好！如需针对语境地道度、高级词汇替换与隐性中式表达进行深度精批，可在右上角「AI 导师设置」填入 API Key 开启在线大模型精批。');
      }

      return {
        mode: 'local',
        score,
        grammarScore,
        patternScore,
        naturalnessScore,
        revisedSentence: revised,
        upgradedSentence: params.sourceSentence + '（参考原句节奏，可在主干上增加副词或时间状语提升表现力）',
        praise: words.length >= 6 ? '句子完整度不错，勇于套用课文结构造句是提升写作最快的方法！' : '已经迈出仿写第一步，可以尝试把句子扩展得更具体。',
        errors,
        patternAnalysis: '本句型核心在于：' + (params.pattern || '模仿原句主干语序') + '。先定好主语和谓语时态，再把时间/地点/方式状语放在合适位置。',
        extraExample: '模仿思路：保留原句的连接词与时态骨架，将人名、地点、动作替换为自己熟悉的生活场景。'
      };
    },

    /* ---------------- 3. Oral Retell Correction & Analysis ---------------- */
    async reviewRetell(params) {
      // params: { lessonTitle, originalText, retellCn, retellEn, userRetell }
      if (this.isOnlineConfigured()) {
        try {
          const sys = [
            '你是一位经验丰富的《新概念英语》口语与写作名师。学生正在做“看中文情节用英文复述课文”的训练。',
            '请对学生的英文复述进行全面纠错与教学解析，用中文讲解，严格返回合法 JSON 对象：',
            '{',
            '  "score": 0-100整数,',
            '  "coverageScore": 0-100整数,',
            '  "grammarScore": 0-100整数,',
            '  "fluencyScore": 0-100整数,',
            '  "revisedText": "修正所有语法/时态/用词错误后的流畅英文复述段落",',
            '  "polishedText": "更地道、连接更自然的母语者口语复述升级版",',
            '  "praise": "一句话肯定学生复述得好的地方",',
            '  "errors": ["逐条列出语法、时态一致、搭配、中式英语或表达不清的问题并给出修改理由"],',
            '  "missingPoints": ["对照原课文情节，指出遗漏或偏离的关键细节（若情节完整则写“主要情节覆盖完整”）"],',
            '  "speakingTips": "一句口语连贯表达或衔接词使用建议"',
            '}'
          ].join('\n');

          const userPrompt = [
            '【当前课文】' + params.lessonTitle,
            '【课文原文】' + params.originalText,
            '【中文复述提示】' + (params.retellCn || ''),
            '【学生英文复述】' + params.userRetell
          ].join('\n');

          let raw = await this.callLLM([
            { role: 'system', content: sys },
            { role: 'user', content: userPrompt }
          ], true);

          raw = raw.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
          const parsed = JSON.parse(raw);
          parsed.mode = 'online';
          return parsed;
        } catch (err) {
          const local = this.localReviewRetell(params);
          local.fallbackNotice = '在线 AI 调用失败（' + err.message + '），已自动切换为本地智能复述解析。';
          return local;
        }
      }
      return this.localReviewRetell(params);
    },

    localReviewRetell(params) {
      const raw = (params.userRetell || '').trim();
      const refText = (params.retellEn || params.originalText || '').trim();
      let revised = raw;
      const errors = [];
      let grammarScore = 92;

      const lev = (a, b) => {
        const m = a.length, n = b.length;
        if (!m) return n;
        if (!n) return m;
        const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
        for (let i = 0; i <= m; i++) dp[i][0] = i;
        for (let j = 0; j <= n; j++) dp[0][j] = j;
        for (let i = 1; i <= m; i++) {
          for (let j = 1; j <= n; j++) {
            dp[i][j] = Math.min(
              dp[i - 1][j] + 1,
              dp[i][j - 1] + 1,
              dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
            );
          }
        }
        return dp[m][n];
      };

      // 1. Spacing & capitalization after punctuation
      if (/[.!?,][A-Za-z"]/.test(revised)) {
        errors.push('【标点空格】英文标点（句号、逗号、问号、感叹号）后面必须留一个空格，且新句子首字母需要大写（例如 `.he` → `. He`）。');
        revised = revised
          .replace(/([.!?])([A-Za-z"])/g, '$1 $2')
          .replace(/,([A-Za-z"])/g, ', $1')
          .replace(/([.!?]\s+)([a-z])/g, (_, p1, ch) => p1 + ch.toUpperCase());
        grammarScore -= 6;
      }
      if (/^[a-z]/.test(revised)) {
        errors.push('【句首大写】段落首句开头字母需要大写。');
        revised = revised.charAt(0).toUpperCase() + revised.slice(1);
        grammarScore -= 4;
      }
      if (/\bi\b/.test(revised)) {
        errors.push('【人称代词】第一人称 "I" 在句中任何位置（含引号内）都必须大写。');
        revised = revised.replace(/\bi\b/g, 'I');
        grammarScore -= 5;
      }
      if (!/[.!?]["'”’]?$/.test(revised)) {
        errors.push('【句末标点】复述结尾请加上句末标点（. / ! / ?）。');
        revised = revised + '.';
        grammarScore -= 3;
      }

      // 2. High-frequency irregular verb & grammar fixes
      const rules = [
        { re: /\bchoiced\b/gi, fix: 'chose', msg: '【词性与不规则动词】choice 是名词，动词“选择”应为 choose，其过去式是 chose（没有 choiced）。', p: 8 },
        { re: /\bheared\b/gi, fix: 'heard', msg: '【不规则动词】hear 的过去式是 heard（不是 heared）；在 can\'t / couldn\'t / didn\'t 后要用原形 hear。', p: 8 },
        { re: /\b(can't|cannot|couldn't|could not|didn't|did not|don't|do not|doesn't|does not)\s+(heard|went|ate|saw|bought|had|made|came|took|gave|spoke|wrote|chose|sat|got|told|said)\b/gi, fix: (m, aux, v) => {
          const baseMap = { heard:'hear', went:'go', ate:'eat', saw:'see', bought:'buy', had:'have', made:'make', came:'come', took:'take', gave:'give', spoke:'speak', wrote:'write', chose:'choose', sat:'sit', got:'get', told:'tell', said:'say' };
          return aux + ' ' + (baseMap[v.toLowerCase()] || v);
        }, msg: '【助动词/情态动词搭配】can\'t / couldn\'t / didn\'t / don\'t 后面必须接动词原形（例如 couldn\'t hear，而不是 don\'t heard / can\'t heared）。', p: 10 },
        { re: /\b(don't|doesn't|didn't)\s+([a-z]+ing)\b/gi, fix: (m, aux, ing) => aux + ' ' + ing.replace(/ing$/i, ''), msg: '【助动词搭配】don\'t / didn\'t 后面接动词原形，不能直接接 -ing 形式（如 couldn\'t bear，而不是 don\'t bearing）。', p: 10 },
        { re: /\ba\s+(young\s+)?(men|women|people|children)\b/gi, fix: (m, adj, n) => {
          const sing = { men:'man', women:'woman', people:'person', children:'child' };
          return 'a ' + (adj || '') + (sing[n.toLowerCase()] || n);
        }, msg: '【冠词与单复数】不定冠词 a 后面必须接单数可数名词（如 a young man，而不是 a young men）。', p: 8 },
        { re: /\b(he|she|it|jack|tom|lucy|tim|[A-Z][a-z]+)\s+were\b/g, fix: '$1 was', msg: '【主谓一致】单数主语（如 He / She / Jack）的过去式系动词要用 was，不能用 were。', p: 8 },
        { re: /\b(he|she|it)\s+don't\b/gi, fix: "$1 didn't", msg: '【主谓一致与时态】第三人称单数主语不能用 don\'t；一般现在时用 doesn\'t，过去叙事应统一用 didn\'t。', p: 8 },
        { re: /\bit\s+none\s+of\b/gi, fix: "it's none of", msg: '【缺少系动词】"It\'s none of your business" 不可漏掉系动词 is（缩写为 it\'s）。', p: 7 },
        { re: /\bseat\s+(behind|hind)\b/gi, fix: 'sat behind', msg: '【动词辨析】seat 是名词（座位）或及物动词，表达“坐在某人身后”应使用不及物动词 sit 的过去式 sat（或过去进行时 were sitting behind）。', p: 8 },
        { re: /\b(am|is|are|was|were)\s+(go|come|eat|play|work|study|like|want|have|make|buy|see|talk|sit)\b/gi, fix: null, msg: '【动词重叠】be 动词后不能直接接动词原形（进行时用 be + doing，一般时去掉 be）。', p: 10 },
        { re: /\bthere\s+(have|has)\b/gi, fix: 'there was / were', msg: '【中式英语】表达“某处有某物”要用 there be，不用 there have/has。', p: 10 },
        { re: /\bvery\s+like\b/gi, fix: 'really liked', msg: '【中式英语】不能说 "very like"，应改为 "really like" 或 "like ... very much"。', p: 8 },
        { re: /\b(although|though)\b.+\bbut\b/gi, fix: null, msg: '【连词冗余】although/though 与 but 不能同时连用。', p: 8 },
        { re: /\bbecause\b.+\bso\b/gi, fix: null, msg: '【连词冗余】because 与 so 不能同时连用。', p: 8 }
      ];

      rules.forEach(r => {
        if (r.re.test(revised)) {
          errors.push(r.msg);
          if (r.fix) revised = revised.replace(r.re, r.fix);
          grammarScore -= r.p;
        }
      });

      // 3. Past-tense narrative consistency check (outside quotes)
      const isPastStory = /\b(last\s+week|yesterday|last\s+\w+|ago|visited|went|had|was|were)\b/i.test(raw);
      if (isPastStory) {
        const outsideQuotes = revised.replace(/["'“”‘’][^"'“”‘’]*["'“”‘’]/g, '');
        const presentHits = [];
        if (/\b(is|are)\b/i.test(outsideQuotes)) presentHits.push('is/are → was/were');
        if (/\b(don't|doesn't)\b/i.test(outsideQuotes)) presentHits.push("don't/doesn't → didn't");
        if (/\b(he|she|jack|they)\s+(look|turn|say|talk|sit)\b/i.test(outsideQuotes)) presentHits.push('动词原形 → 过去式 (looked/turned/said)');
        if (presentHits.length) {
          errors.push('【叙事时态统一】本故事发生在过去（如 Last week），引号外的叙述部分应统一使用一般过去时或过去进行时：注意检查 ' + presentHits.join('；') + '。');
          grammarScore -= 8;
        }
      }

      // 4. Context-aware spelling checker against reference passage + common words
      const dictSource = (refText + ' ' + (params.originalText || '') + ' cinema movie theatre seat place interesting enjoy angry angrily loudly behind turned around bear stand business rudely private conversation actors performance attention anymore finally suddenly').toLowerCase();
      const dictWords = Array.from(new Set(dictSource.replace(/[^a-z\s]/g, ' ').split(/\s+/).filter(w => w.length >= 4)));
      const dictSet = new Set(dictWords);
      const commonSafe = new Set(['week','last','good','nice','very','they','them','that','this','with','from','into','more','most','some','many','much','just','then','when','what','where','here','there','said','told','care','like','dont','cant','didnt','couldnt','would','could','should','their','about','after','before','again','other','young','woman','women','man','men','jack','play','playing','actor','actors','movie','seat','sat','chose','heard','hear','bear','really','anything','nothing','none','your','his','her','him']);

      const spellingFixes = [];
      const userTokens = revised.match(/\b[a-zA-Z]{4,}\b/g) || [];
      const seenBad = new Set();
      userTokens.forEach(tok => {
        const low = tok.toLowerCase();
        if (dictSet.has(low) || commonSafe.has(low) || seenBad.has(low)) return;
        // Skip capitalized proper nouns like Zhoujack
        if (/^[A-Z]/.test(tok) && !/^[A-Z][a-z]+$/.test(tok)) return;
        let bestWord = null;
        let bestDist = 99;
        dictWords.forEach(dw => {
          if (Math.abs(dw.length - low.length) > 2) return;
          const d = lev(low, dw);
          const maxAllowed = low.length >= 7 ? 2 : (low.length >= 5 ? 2 : 1);
          if (d > 0 && d <= maxAllowed && d < bestDist) {
            bestDist = d;
            bestWord = dw;
          }
        });
        if (bestWord) {
          seenBad.add(low);
          spellingFixes.push(`"${tok}" → "${bestWord}"`);
          const reTok = new RegExp('\\b' + tok.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'g');
          const replacement = /^[A-Z]/.test(tok) ? bestWord.charAt(0).toUpperCase() + bestWord.slice(1) : bestWord;
          revised = revised.replace(reTok, replacement);
        }
      });
      if (spellingFixes.length) {
        errors.unshift('【拼写纠错】检测到以下疑似拼写错误，已自动修正：' + spellingFixes.slice(0, 10).join('，') + '。');
        grammarScore -= Math.min(24, spellingFixes.length * 4);
      }

      // 5. Content coverage analysis against target retell passage
      const stop = new Set(['the','a','an','in','on','at','to','of','for','and','but','or','is','was','were','are','be','been','i','he','she','it','we','they','my','his','her','our','their','that','this','had','have','has','not','do','did','very','with','from','into','out','all','one','two','you','your','me','him','them']);
      const getKeys = (txt) => Array.from(new Set(
        (txt || '').toLowerCase().replace(/[^a-z\s]/g, ' ').split(/\s+/).filter(w => w.length >= 4 && !stop.has(w))
      ));
      const refKeys = getKeys(refText);
      const userWords = new Set((revised || '').toLowerCase().replace(/[^a-z\s]/g, ' ').split(/\s+/).filter(Boolean));
      const hitKeys = refKeys.filter(k => userWords.has(k));
      const missedKeys = refKeys.filter(k => !userWords.has(k));

      const wordCount = raw.split(/\s+/).filter(Boolean).length;
      const refCount = Math.max(15, refText.split(/\s+/).filter(Boolean).length);
      const lengthRatio = Math.min(1, wordCount / (refCount * 0.65));
      const keyRatio = refKeys.length ? Math.min(1, hitKeys.length / Math.max(1, refKeys.length * 0.5)) : 0.7;

      const coverageScore = Math.max(35, Math.min(100, Math.round((lengthRatio * 0.5 + keyRatio * 0.5) * 100)));
      grammarScore = Math.max(35, Math.min(100, grammarScore));
      const fluencyScore = Math.max(40, Math.min(100, Math.round((grammarScore * 0.6 + coverageScore * 0.4))));
      const score = Math.round(coverageScore * 0.35 + grammarScore * 0.45 + fluencyScore * 0.20);

      const missingPoints = [];
      if (wordCount < refCount * 0.4) {
        missingPoints.push(`当前复述共 ${wordCount} 词（参考复述约 ${refCount} 词），情节较简略，建议把起因、经过和结尾转折都串联出来。`);
      }
      if (missedKeys.length) {
        missingPoints.push('对照参考复述，可以尝试用上这些关键词：' + missedKeys.slice(0, 8).join(', '));
      } else {
        missingPoints.push('本课核心情节关键词覆盖很完整！');
      }

      if (!errors.length) {
        errors.push('基础拼写、语法与标点规范良好！点击下方「配置在线 AI 导师」填入 API Key 可解锁逐句母语级深度精批。');
      }

      return {
        mode: 'local',
        score,
        coverageScore,
        grammarScore,
        fluencyScore,
        revisedText: revised,
        polishedText: refText,
        praise: wordCount >= 20 ? '敢于整段英文输出复述非常棒！对照下方的纠错条目和对应改写范文逐句消化，进步会非常快。' : '已经开始尝试英文复述，继续把细节补充完整会更流畅！',
        errors,
        missingPoints,
        speakingTips: '复述记叙文时注意：① 引号外统一用一般过去时（visited / chose / was / didn\'t / sat / turned）；② 情态动词/助动词（can\'t / couldn\'t / didn\'t）后一定还原动词原形；③ 标点后记得加空格。'
      };
    },

    /* ---------------- 2. Oral Pronunciation Coaching ---------------- */
    async coachPronunciation(params) {
      // params: { sentence, missedWords, vocabList }
      if (this.isOnlineConfigured()) {
        try {
          const sys = [
            '你是一位英语口语与语音学名师。请针对给定的英文句子给出实用的跟读纠音指导，用中文回答，严格返回合法 JSON：',
            '{',
            '  "chunking": "用意群停顿 / 和连读符号 ‿ 标注后的句子",',
            '  "stressWords": ["需要重读的关键词列表"],',
            '  "linkingTips": ["1-3条具体的连读、弱读或失爆技巧"],',
            '  "wordFixes": ["针对学生读错/漏读词或本句最易错词的音标与口型纠音技巧"],',
            '  "intonation": "一句话说明整句语调（升调/降调/情绪重音）"',
            '}'
          ].join('\n');

          const userPrompt = [
            '【跟读原句】' + params.sentence,
            '【识别偏弱/漏读词】' + (params.missedWords && params.missedWords.length ? params.missedWords.join(', ') : '暂无（请挑选本句最容易读错的 2-3 个词精讲）')
          ].join('\n');

          let raw = await this.callLLM([
            { role: 'system', content: sys },
            { role: 'user', content: userPrompt }
          ], true);

          raw = raw.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
          const parsed = JSON.parse(raw);
          parsed.mode = 'online';
          return parsed;
        } catch (err) {
          const local = this.localCoachPronunciation(params);
          local.fallbackNotice = '在线 AI 语音精讲调用失败，已切换本地发音解析。';
          return local;
        }
      }
      return this.localCoachPronunciation(params);
    },

    localCoachPronunciation(params) {
      const sentence = params.sentence || '';
      const missed = params.missedWords || [];
      const vocab = params.vocabList || [];

      // Chunking by commas, conjunctions, prepositions
      const chunked = sentence
        .replace(/,\s*/g, ', / ')
        .replace(/\s+(and|but|so|because|when|while|that|which|who)\s+/gi, ' / $1 ');

      // Detect consonant + vowel linking pairs
      const words = sentence.replace(/[^a-zA-Z'\s]/g, ' ').split(/\s+/).filter(Boolean);
      const links = [];
      for (let i = 0; i < words.length - 1; i++) {
        const w1 = words[i];
        const w2 = words[i + 1];
        if (/[bcdfghjklmnpqrstvwxyz]$/i.test(w1) && /^[aeiou]/i.test(w2)) {
          links.push(w1 + ' ‿ ' + w2 + '（辅音结尾 + 元音开头，自然连读）');
        }
        if (links.length >= 3) break;
      }
      if (!links.length) {
        links.push('注意实词（名词、动词、形容词）重读，虚词（a, the, to, of, in）轻读略过，形成英语强弱交替的节奏感。');
      }

      // Match vocabulary phonetics appearing in this sentence
      const wordFixes = [];
      const lowerSent = sentence.toLowerCase();
      vocab.forEach(v => {
        if (v.word && v.phonetic && lowerSent.includes(v.word.toLowerCase())) {
          wordFixes.push(v.word + ' ' + v.phonetic + '（' + v.meaning + '）— 注意重音符号 \' 后的音节要读饱满。');
        }
      });
      if (missed.length) {
        wordFixes.unshift('刚才识别偏弱的词：' + missed.slice(0, 5).join('、') + ' — 建议点击下方单词卡片慢速单点跟读 3 遍，注意尾音清晰送气。');
      }
      if (!wordFixes.length) {
        wordFixes.push('注意元音饱满度与词尾清浊辅音（如 -t/-d/-s/-ed）的清晰收尾，避免吞音。');
      }

      const stopWords = new Set(['the','a','an','in','on','at','to','of','for','and','but','or','is','was','were','are','be','i','he','she','it','we','they','my','his','her','our','their','that','this','had','have','has','not','do','did']);
      const stressWords = words.filter(w => w.length >= 4 && !stopWords.has(w.toLowerCase())).slice(0, 5);

      const isQuestion = sentence.trim().endsWith('?');
      const intonation = isQuestion
        ? '疑问句注意语调：一般疑问句句尾上扬（↗），特殊疑问句（What/Why/Where...）句尾自然下降（↘）。'
        : '陈述句保持意群连贯，关键词略微抬高音调，句尾最后一个重读音节平稳降调（↘）。';

      return {
        mode: 'local',
        chunking: chunked,
        stressWords,
        linkingTips: links,
        wordFixes: wordFixes.slice(0, 4),
        intonation
      };
    }
  };

  global.NCE2AI = AITutor;
})(window);
