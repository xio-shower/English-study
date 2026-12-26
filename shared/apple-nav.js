/* Unified Apple HIG Global Navigation Bar — Single Row, 1400px Centered Container */
(function () {
  "use strict";

  const path = window.location.pathname || "/";
  const base = /\/English-study\//i.test(path) ? "/English-study" : "";

  function detectPage() {
    if (/\/book(\/|$)/i.test(path)) return "book";
    if (/\/ielts(\/|$)/i.test(path)) return "ielts";
    if (/\/phonetics(\/|$)/i.test(path)) return "phonetics";
    if (/\/course(\/|$)/i.test(path)) return "course";
    return "words";
  }

  function detectIeltsRoute() {
    const h = (window.location.hash || "").toLowerCase();
    if (h.startsWith("#/daily")) return "daily";
    if (h.startsWith("#/roots") || h.startsWith("#/root/")) return "roots";
    if (h.startsWith("#/confusables")) return "confusables";
    if (h.startsWith("#/spell")) return "spell";
    if (h.startsWith("#/test")) return "test";
    if (h.startsWith("#/all")) return "all";
    if (h.startsWith("#/mistakes")) return "mistakes";
    return "roots";
  }

  function detectPhoneticsRoute() {
    const h = (window.location.hash || "").toLowerCase();
    if (h.startsWith("#/rules")) return "rules";
    if (h.startsWith("#/quiz")) return "quiz";
    if (h.startsWith("#/method")) return "method";
    return "all48";
  }

  const page = detectPage();
  document.documentElement.classList.add("agn-page-" + page);

  function getActiveHubAndSub() {
    if (page === "book") return { hub: "reading", sub: "book" };
    if (page === "ielts") {
      const r = detectIeltsRoute();
      return r === "daily" ? { hub: "reading", sub: "daily" } : { hub: "words", sub: r };
    }
    if (page === "phonetics") return { hub: "phonetics", sub: detectPhoneticsRoute() };
    if (page === "course") return { hub: "course", sub: "" };
    return { hub: "words", sub: "wordbook" };
  }

  function getMistakeCount() {
    try {
      const raw = localStorage.getItem("ielts_mistakes_v1");
      if (!raw) return 0;
      const obj = JSON.parse(raw);
      return Array.isArray(obj) ? obj.length : Object.keys(obj || {}).length;
    } catch {
      return 0;
    }
  }

  const HUBS = [
    { id: "words", label: "单词", href: base + "/index.html" },
    { id: "reading", label: "阅读", href: base + "/book/index.html" },
    { id: "course", label: "课程", href: base + "/course/index.html" },
    { id: "phonetics", label: "音标", href: base + "/phonetics/index.html" },
  ];

  function getSubTabs(hub) {
    if (hub === "words") {
      const mCnt = getMistakeCount();
      return [
        { id: "wordbook", label: "书本错词本", href: base + "/index.html" },
        { id: "roots", label: "词根词缀", href: base + "/ielts/index.html#/roots" },
        { id: "confusables", label: "近似词辨析", href: base + "/ielts/index.html#/confusables" },
        { id: "spell", label: "拼写训练", href: base + "/ielts/index.html#/spell" },
        { id: "test", label: "词汇量评测", href: base + "/ielts/index.html#/test" },
        { id: "all", label: "8515 词库", href: base + "/ielts/index.html#/all" },
        { id: "mistakes", label: "错题与生词本", href: base + "/ielts/index.html#/mistakes", badge: mCnt },
      ];
    }
    if (hub === "reading") {
      return [
        { id: "book", label: "原版电子书", href: base + "/book/index.html" },
        { id: "daily", label: "分级阅读与翻译", href: base + "/ielts/index.html#/daily" },
      ];
    }
    if (hub === "phonetics") {
      return [
        { id: "all48", label: "48 音标", href: base + "/phonetics/index.html#/" },
        { id: "rules", label: "听音锁拼写规律", href: base + "/phonetics/index.html#/rules" },
        { id: "quiz", label: "听写训练", href: base + "/phonetics/index.html#/quiz" },
        { id: "method", label: "学习方法", href: base + "/phonetics/index.html#/method" },
      ];
    }
    return [];
  }

  function renderNav() {
    const { hub, sub } = getActiveHubAndSub();
    const subTabs = getSubTabs(hub);

    let nav = document.getElementById("apple-global-nav");
    if (!nav) {
      nav = document.createElement("div");
      nav.id = "apple-global-nav";
      nav.setAttribute("role", "navigation");
      nav.setAttribute("aria-label", "全局学习导航");
      document.body.insertBefore(nav, document.body.firstChild);
    }

    const segHTML = HUBS.map(
      (h) => `<a href="${h.href}" class="${h.id === hub ? "is-active" : ""}">${h.label}</a>`
    ).join("");

    const rightHTML = subTabs.length
      ? `<div class="agn-sub" role="tablist" aria-label="子模块切换">${subTabs
          .map(
            (t) =>
              `<a href="${t.href}" role="tab" aria-selected="${
                t.id === sub ? "true" : "false"
              }" class="${t.id === sub ? "is-active" : ""}">${t.label}${
                t.badge ? `<span class="agn-badge">${t.badge}</span>` : ""
              }</a>`
          )
          .join("")}</div>`
      : `<div class="agn-right-label">新概念第二册</div>`;

    nav.innerHTML =
      `<div class="agn-inner">` +
      `<div class="agn-left">` +
      `<a class="agn-brand" href="${base}/index.html" title="English Study"><span class="agn-logo">En</span></a>` +
      `<div class="agn-seg">${segHTML}</div>` +
      `</div>` +
      rightHTML +
      `</div>`;
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", renderNav);
  } else {
    renderNav();
  }
  window.addEventListener("hashchange", renderNav);
})();
