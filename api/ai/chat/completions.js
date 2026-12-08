// Vercel Serverless Function: CORS-free proxy for DeepSeek / OpenAI-compatible Chat API
module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Authorization, Content-Type, X-Target-Base");

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }
  if (req.method !== "POST") {
    return res.status(405).json({ error: { message: "Method Not Allowed" } });
  }

  try {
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

    const upstream = await fetch(targetUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(authHeader ? { Authorization: authHeader } : {}),
      },
      body: bodyText,
    });

    const respText = await upstream.text();
    res.status(upstream.status);
    res.setHeader("Content-Type", upstream.headers.get("content-type") || "application/json; charset=utf-8");
    return res.send(respText);
  } catch (err) {
    return res.status(502).json({
      error: { message: err && err.message ? err.message : "Upstream AI request failed" },
    });
  }
};
