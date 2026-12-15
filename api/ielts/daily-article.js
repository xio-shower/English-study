// Vercel Serverless Function: Fetch full ~900-1150 word authentic British English articles
// from The Conversation UK (Creative Commons) and grade them into L1/L2 (Listening) & L3/L4 (Reading).

const FEEDS_BY_LEVEL = {
  L1: [
    { topic: "health", label: "The Conversation UK · Health & Lifestyle", url: "https://theconversation.com/uk/health/articles.atom" },
    { topic: "education", label: "The Conversation UK · Education", url: "https://theconversation.com/uk/education/articles.atom" },
  ],
  L2: [
    { topic: "education", label: "The Conversation UK · Education & Society", url: "https://theconversation.com/uk/education/articles.atom" },
    { topic: "environment", label: "The Conversation UK · Environment", url: "https://theconversation.com/uk/environment/articles.atom" },
  ],
  L3: [
    { topic: "environment", label: "The Conversation UK · Environment & Science", url: "https://theconversation.com/uk/environment/articles.atom" },
    { topic: "technology", label: "The Conversation UK · Science & Tech", url: "https://theconversation.com/uk/technology/articles.atom" },
  ],
  L4: [
    { topic: "technology", label: "The Conversation UK · Tech & Policy", url: "https://theconversation.com/uk/technology/articles.atom" },
    { topic: "general", label: "The Conversation UK · Deep Commentary", url: "https://theconversation.com/uk/articles.atom" },
  ],
  all: [
    { topic: "general", label: "The Conversation UK · Academic", url: "https://theconversation.com/uk/articles.atom" },
    { topic: "environment", label: "The Conversation UK · Environment", url: "https://theconversation.com/uk/environment/articles.atom" },
    { topic: "technology", label: "The Conversation UK · Technology", url: "https://theconversation.com/uk/technology/articles.atom" },
    { topic: "health", label: "The Conversation UK · Health", url: "https://theconversation.com/uk/health/articles.atom" },
  ],
};

function decodeEntities(str) {
  return String(str || "")
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCharCode(parseInt(h, 16)));
}

function extractParagraphsNear1000(html) {
  const decoded = decodeEntities(html);
  // Remove figure captions, scripts, styles, and "Read more:" promo boxes
  const cleaned = decoded
    .replace(/<(script|style|figure|figcaption|aside)[^>]*>[\s\S]*?<\/\1>/gi, "")
    .replace(/<img[^>]*>/gi, "");

  const pMatches = cleaned.match(/<p\b[^>]*>[\s\S]*?<\/p>/gi) || [];
  const rawParas = pMatches
    .map((p) =>
      p
        .replace(/<[^>]+>/g, " ")
        .replace(/\s+/g, " ")
        .trim()
    )
    .filter(
      (p) =>
        p.length >= 40 &&
        !/^(Read more|Continue reading|Sign up|Disclosure|Don’t have time|Want to learn|This article is republished|Get your news)/i.test(p)
    );

  // Target ~900-1150 words cleanly at paragraph boundaries
  const paras = [];
  let totalWords = 0;
  for (const p of rawParas) {
    const wc = p.split(/\s+/).filter(Boolean).length;
    if (totalWords >= 950 && totalWords + wc > 1180) break;
    paras.push(p);
    totalWords += wc;
    if (totalWords >= 1050) break;
  }
  return { paragraphs: paras, wordCount: totalWords };
}

function scoreDifficulty(paragraphs) {
  const text = paragraphs.join(" ");
  const words = text.match(/[A-Za-z]+/g) || [];
  if (!words.length) return 5;
  const avgWordLen = words.reduce((s, w) => s + w.length, 0) / words.length;
  const longRatio = words.filter((w) => w.length >= 8).length / words.length;
  const sents = text.split(/[.!?]+/).filter((s) => s.trim().length > 10).length || 1;
  const avgSentLen = words.length / sents;
  // Composite difficulty index (lower = easier L1/L2, higher = harder L3/L4)
  return avgWordLen * 1.4 + longRatio * 18 + avgSentLen * 0.12;
}

function parseAtom(xml, sourceLabel, topic) {
  const items = [];
  const blocks = xml.match(/<entry[\s>][\s\S]*?<\/entry>/gi) || [];
  for (const b of blocks.slice(0, 20)) {
    const titleM = b.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const linkM =
      b.match(/<link[^>]+rel=["']alternate["'][^>]+href=["']([^"']+)["']/i) ||
      b.match(/<link[^>]+href=["']([^"']+)["']/i);
    const dateM = b.match(/<(?:published|updated)[^>]*>([\s\S]*?)<\/(?:published|updated)>/i);
    const bodyM =
      b.match(/<content[^>]*>([\s\S]*?)<\/content>/i) ||
      b.match(/<summary[^>]*>([\s\S]*?)<\/summary>/i);

    const title = decodeEntities(titleM ? titleM[1] : "").replace(/<[^>]+>/g, "").trim();
    const link = decodeEntities(linkM ? linkM[1] : "").trim();
    const pubDate = decodeEntities(dateM ? dateM[1] : "").slice(0, 10);
    const { paragraphs, wordCount } = extractParagraphsNear1000(bodyM ? bodyM[1] : "");

    if (title && paragraphs.length >= 4 && wordCount >= 550) {
      const diff = scoreDifficulty(paragraphs);
      items.push({ title, link, pubDate, source: sourceLabel, topic, paragraphs, wordCount, diff });
    }
  }
  return items;
}

module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");

  if (req.method === "OPTIONS") return res.status(204).end();

  const level = String((req.query && req.query.level) || "all").toUpperCase();
  const refresh = String((req.query && req.query.refresh) || "") === "1";

  if (refresh) {
    res.setHeader("Cache-Control", "no-store");
  } else {
    res.setHeader("Cache-Control", "s-maxage=1800, stale-while-revalidate=3600");
  }

  const feeds = FEEDS_BY_LEVEL[level] || FEEDS_BY_LEVEL.all;

  try {
    const results = await Promise.all(
      feeds.map(async (feed) => {
        try {
          const r = await fetch(feed.url, {
            headers: {
              "User-Agent": "Mozilla/5.0 (compatible; IELTSDailyReader/1.0; +https://english-study-puce.vercel.app)",
              Accept: "application/atom+xml, application/xml, text/xml",
            },
          });
          if (!r.ok) return [];
          const xml = await r.text();
          return parseAtom(xml, feed.label, feed.topic);
        } catch {
          return [];
        }
      })
    );

    // Deduplicate by title
    const seen = new Set();
    let articles = [];
    for (const a of results.flat()) {
      const k = a.title.toLowerCase();
      if (!seen.has(k)) {
        seen.add(k);
        articles.push(a);
      }
    }

    // Sort by difficulty suitable for the requested tier:
    // L1 & L2 -> easier readability first (ideal for listening!)
    // L3 & L4 -> higher academic complexity first (ideal for reading!)
    if (level === "L1") {
      articles.sort((a, b) => a.diff - b.diff);
    } else if (level === "L2") {
      articles.sort((a, b) => Math.abs(a.diff - 10.5) - Math.abs(b.diff - 10.5));
    } else if (level === "L3") {
      articles.sort((a, b) => Math.abs(a.diff - 12.2) - Math.abs(b.diff - 12.2));
    } else if (level === "L4") {
      articles.sort((a, b) => b.diff - a.diff);
    } else {
      // Closest to 1000 words first
      articles.sort((a, b) => Math.abs(a.wordCount - 1000) - Math.abs(b.wordCount - 1000));
    }

    // Tag each article with its target level
    const finalArticles = articles.slice(0, 18).map((a) => ({
      ...a,
      level: ["L1", "L2", "L3", "L4"].includes(level) ? level : "实时外刊",
    }));

    return res.status(200).json({
      date: new Date().toISOString().slice(0, 10),
      level,
      count: finalArticles.length,
      articles: finalArticles,
    });
  } catch (err) {
    return res.status(502).json({ error: err && err.message ? err.message : "Failed to fetch articles" });
  }
};
