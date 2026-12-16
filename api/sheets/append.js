// Vercel Serverless Function: CORS-free proxy to append rows to user's Google Sheet via Apps Script Web App
module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Cache-Control", "no-store");

  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Method Not Allowed" });

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : (req.body || {});
    const webhookUrl = String(body.webhookUrl || process.env.GOOGLE_SHEET_WEBHOOK_URL || "").trim();
    const rows = Array.isArray(body.rows) ? body.rows : [];

    if (!webhookUrl || !/^https:\/\/script\.google\.com\/macros\/s\//i.test(webhookUrl)) {
      return res.status(400).json({ error: "请先配置有效的 Google Apps Script Web App URL (https://script.google.com/macros/s/...)" });
    }
    if (!rows.length) {
      return res.status(400).json({ error: "没有需要写入的错词数据" });
    }

    const upstream = await fetch(webhookUrl, {
      method: "POST",
      redirect: "follow",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rows }),
    });

    const text = await upstream.text();
    if (!upstream.ok) {
      return res.status(upstream.status).json({ error: "Google Apps Script 返回错误: " + text.slice(0, 200) });
    }
    try {
      return res.status(200).json(JSON.parse(text));
    } catch {
      return res.status(200).json({ ok: true, added: rows.length, raw: text.slice(0, 200) });
    }
  } catch (err) {
    return res.status(502).json({ error: err && err.message ? err.message : "写入 Google 表格失败" });
  }
};
