// Vercel Serverless Function: CORS-free proxy for DeepSeek / OpenAI-compatible Chat API
// Configured with 60s maxDuration via vercel.json + automatic retry on transient upstream errors.
module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Authorization, Content-Type, X-Target-Base");
  res.setHeader("Cache-Control", "no-store");

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }
  if (req.method !== "POST") {
    return res.status(405).json({ error: { message: "Method Not Allowed" } });
  }

  const rawBase =
    req.headers["x-target-base"] ||
    process.env.AI_BASE_URL ||
    "https://sub.bandaoapi.com/v1";
  const targetBase = String(rawBase).trim().replace(/\/+$/, "");
  const targetUrl = `${targetBase}/chat/completions`;

  const authHeader = process.env.AI_API_KEY
    ? `Bearer ${process.env.AI_API_KEY.trim()}`
    : req.headers["authorization"] || "";

  const bodyText =
    typeof req.body === "string" ? req.body : JSON.stringify(req.body || {});

  let lastErr = null;
  for (let attempt = 0; attempt < 2; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 52000);
    try {
      const upstream = await fetch(targetUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(authHeader ? { Authorization: authHeader } : {}),
        },
        body: bodyText,
        signal: controller.signal,
      });
      clearTimeout(timer);

      const respText = await upstream.text();
      if ((upstream.status === 502 || upstream.status === 503 || upstream.status === 504) && attempt === 0) {
        lastErr = new Error(`Upstream HTTP ${upstream.status}`);
        continue;
      }
      res.status(upstream.status);
      res.setHeader(
        "Content-Type",
        upstream.headers.get("content-type") || "application/json; charset=utf-8"
      );
      return res.send(respText);
    } catch (err) {
      clearTimeout(timer);
      lastErr = err;
      if (attempt === 0) continue;
    }
  }

  return res.status(502).json({
    error: {
      message:
        lastErr && lastErr.name === "AbortError"
          ? "上游 AI 响应超时（超过 52 秒），请稍后重试或缩短文本"
          : lastErr && lastErr.message
          ? lastErr.message
          : "Upstream AI request failed",
    },
  });
};
