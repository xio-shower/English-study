// Vercel Serverless Function: Fetch daily authentic English articles (Guardian / The Conversation / BBC)
// for IELTS Band 8 translation practice, with zero external dependencies.

const FEEDS = [
  { topic: "science", label: "科技与科学 · The Guardian", url: "https://www.theguardian.com/science/rss" },
  { topic: "environment", label: "环境与气候 · The Guardian", url: "https://www.theguardian.com/environment/rss" },
  { topic: "technology", label: "人工智能与科技 · The Guardian", url: "https://www.theguardian.com/technology/rss" },
  { topic: "education", label: "教育与学术 · The Guardian", url: "https://www.theguardian.com/education/rss" },
  { topic: "society", label: "深度学术评论 · The Conversation", url: "https://theconversation.com/uk/articles.atom" },
  { topic: "bbc", label: "科学环境 · BBC News", url: "https://feeds.bbci.co.uk/news/science_and_environment/rss.xml" },
];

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

function stripTagsToParagraphs(html) {
  const decoded = decodeEntities(html);
  const pMatches = decoded.match(/<p\b[^>]*>[\s\S]*?<\/p>/gi) || [];
  let paras = [];
  if (pMatches.length >= 2) {
    paras = pMatches.map((p) =>
      p
        .replace(/<[^>]+>/g, " ")
        .replace(/\s+/g, " ")
        .trim()
    );
  } else {
    const plain = decoded
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<\/(p|div|li)>/gi, "\n")
      .replace(/<[^>]+>/g, " ")
      .replace(/[ \t]+/g, " ");
    paras = plain
      .split(/\n+/)
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return paras
    .filter((p) => p.length >= 45 && !/^Continue reading|^Read more|^Sign up|^Photograph:/i.test(p))
    .slice(0, 4);
}

function parseRssOrAtom(xml, sourceLabel, topic) {
  const items = [];
  const isAtom = /<entry[\s>]/i.test(xml);
  const blocks = xml.match(isAtom ? /<entry[\s>][\s\S]*?<\/entry>/gi : /<item[\s>][\s\S]*?<\/item>/gi) || [];

  for (const b of blocks.slice(0, 12)) {
    const titleM = b.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const linkM = isAtom
      ? b.match(/<link[^>]+href=["']([^"']+)["']/i)
      : b.match(/<link[^>]*>([\s\S]*?)<\/link>/i);
    const dateM = b.match(/<(?:pubDate|published|updated)[^>]*>([\s\S]*?)<\/(?:pubDate|published|updated)>/i);
    const bodyM =
      b.match(/<content:encoded[^>]*>([\s\S]*?)<\/content:encoded>/i) ||
      b.match(/<content[^>]*>([\s\S]*?)<\/content>/i) ||
      b.match(/<description[^>]*>([\s\S]*?)<\/description>/i) ||
      b.match(/<summary[^>]*>([\s\S]*?)<\/summary>/i);

    const title = decodeEntities(titleM ? titleM[1] : "").replace(/<[^>]+>/g, "").trim();
    const link = decodeEntities(linkM ? linkM[1] : "").trim();
    const pubDate = decodeEntities(dateM ? dateM[1] : "").trim();
    const paragraphs = stripTagsToParagraphs(bodyM ? bodyM[1] : "");

    const wordCount = paragraphs.join(" ").split(/\s+/).filter(Boolean).length;
    if (title && paragraphs.length >= 1 && wordCount >= 35) {
      items.push({ title, link, pubDate, source: sourceLabel, topic, paragraphs, wordCount });
    }
  }
  return items;
}

module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Cache-Control", "s-maxage=3600, stale-while-revalidate=7200");

  if (req.method === "OPTIONS") return res.status(204).end();

  const topicReq = String((req.query && req.query.topic) || "all").toLowerCase();
  const targets = topicReq === "all" ? FEEDS.slice(0, 4) : FEEDS.filter((f) => f.topic === topicReq);
  const chosen = targets.length ? targets : [FEEDS[0]];

  try {
    const results = await Promise.all(
      chosen.map(async (feed) => {
        try {
          const r = await fetch(feed.url, {
            headers: {
              "User-Agent": "Mozilla/5.0 (compatible; IELTSDailyReader/1.0; +https://english-study-puce.vercel.app)",
              Accept: "application/rss+xml, application/atom+xml, application/xml, text/xml",
            },
          });
          if (!r.ok) return [];
          const xml = await r.text();
          return parseRssOrAtom(xml, feed.label, feed.topic);
        } catch {
          return [];
        }
      })
    );

    const articles = results.flat().sort((a, b) => b.wordCount - a.wordCount).slice(0, 20);
    const today = new Date().toISOString().slice(0, 10);
    return res.status(200).json({ date: today, count: articles.length, articles });
  } catch (err) {
    return res.status(502).json({ error: err && err.message ? err.message : "Failed to fetch daily articles" });
  }
};
