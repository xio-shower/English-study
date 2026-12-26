// Vercel Serverless Function: CORS-free proxy to append rows to user's Google Sheet via Apps Script Web App
// Strictly verifies JSON response from GAS so HTML login/error pages never silently report fake success.
module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Cache-Control", "no-store");

  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Method Not Allowed" });

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : (req.body || {});
    const DEFAULT_WEBHOOK_URL = "https://script.google.com/macros/s/AKfycbzgUxFP-AucU2KCqXqLTX_0CQSgQY_TgW85qmr7Dht8z_U-tn6FYDbYNTTKjjjBwmUTlQ/exec";
    const webhookUrl = String(body.webhookUrl || process.env.GOOGLE_SHEET_WEBHOOK_URL || DEFAULT_WEBHOOK_URL).trim();
    const action = String(body.action || "append").trim();
    const rows = Array.isArray(body.rows) ? body.rows : [];

    if (!webhookUrl || !/^https:\/\/script\.google\.com\/macros\/s\/[^/]+\/exec(?:\?.*)?$/i.test(webhookUrl)) {
      return res.status(400).json({
        error: "Web App URL 格式不对，必须以 https://script.google.com/macros/s/ 开头并以 /exec 结尾（请勿复制 /dev 或编辑器链接）",
      });
    }

    if (action !== "ping" && action !== "delete" && !rows.length) {
      return res.status(400).json({ error: "没有需要写入的错词数据" });
    }
    if (action === "delete" && !String(body.word || "").trim()) {
      return res.status(400).json({ error: "缺少要删除的单词" });
    }

    const payload =
      action === "ping"
        ? { action: "ping", rows: [] }
        : action === "delete"
        ? {
            action: "delete",
            word: String(body.word || "").trim(),
            translation: String(body.translation || "").trim(),
            sentence: String(body.sentence || "").trim(),
          }
        : { rows };

    const upstream = await fetch(webhookUrl, {
      method: "POST",
      redirect: "follow",
      headers: {
        "Content-Type": "text/plain;charset=utf-8",
        "Accept": "application/json, text/plain, */*",
      },
      body: JSON.stringify(payload),
    });

    const text = await upstream.text();
    const finalUrl = upstream.url || "";
    const trimmed = text.trim();

    if (/accounts\.google\.com|ServiceLogin/i.test(finalUrl) || /ServiceLogin|Sign in - Google Accounts|accounts\.google\.com\/v3\/signin/i.test(trimmed)) {
      return res.status(403).json({
        error: "权限被拦截：部署 Apps Script Web 应用时，「谁可以访问」必须选「任何人 (Anyone)」，不能选「仅我自己」。请重新部署新版本后再试。",
      });
    }

    if (!upstream.ok) {
      return res.status(upstream.status).json({
        error: `Google Apps Script 返回 HTTP ${upstream.status}：${trimmed.replace(/<[^>]+>/g, " ").slice(0, 180)}`,
      });
    }

    // Try parsing JSON directly
    try {
      const parsed = JSON.parse(trimmed);
      if (parsed && parsed.ok === false) {
        return res.status(502).json({ error: parsed.error || "Apps Script 返回失败状态" });
      }
      if (action === "delete") {
        if (typeof parsed.deleted !== "number") {
          return res.status(501).json({
            error: "Apps Script 尚未支持 delete 操作（请在编辑器更新 doPost 代码并重新部署为新版本）",
            needsUpgrade: true,
          });
        }
        return res.status(200).json({ ok: true, deleted: parsed.deleted, ...parsed });
      }
      return res.status(200).json({ ok: true, added: typeof parsed.added === "number" ? parsed.added : rows.length, ...parsed });
    } catch {
      // HTML page returned with 200 means GAS threw an exception or wasn't authorized properly
      const isHtml = /^\s*<!doctype|^\s*<html/i.test(trimmed);
      if (isHtml) {
        const plainErr = trimmed.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]+>/gi, " ").replace(/\s+/g, " ").trim();
        return res.status(502).json({
          error: "Apps Script 未返回 JSON（常见原因：未重新部署新版本、权限未选「任何人」、或脚本运行报错）。返回摘要：" + plainErr.slice(0, 160),
        });
      }
      return res.status(502).json({
        error: "Apps Script 返回格式异常：" + trimmed.slice(0, 160),
      });
    }
  } catch (err) {
    return res.status(502).json({ error: err && err.message ? err.message : "写入 Google 表格失败" });
  }
};
