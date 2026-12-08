// Cloudflare Pages Function: CORS-free proxy for DeepSeek / OpenAI-compatible Chat API
export async function onRequest(context) {
  const { request, env } = context;
  const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Authorization, Content-Type, X-Target-Base",
  };

  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders });
  }
  if (request.method !== "POST") {
    return new Response(JSON.stringify({ error: { message: "Method Not Allowed" } }), {
      status: 405,
      headers: { ...corsHeaders, "Content-Type": "application/json; charset=utf-8" },
    });
  }

  try {
    const rawBase =
      request.headers.get("x-target-base") ||
      (env && env.AI_BASE_URL) ||
      "https://sub.bandaoapi.com/v1";
    const targetBase = String(rawBase).trim().replace(/\/+$/, "");
    const targetUrl = `${targetBase}/chat/completions`;

    const authHeader =
      env && env.AI_API_KEY
        ? `Bearer ${String(env.AI_API_KEY).trim()}`
        : request.headers.get("authorization") || "";

    const bodyText = await request.text();
    const upstream = await fetch(targetUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(authHeader ? { Authorization: authHeader } : {}),
      },
      body: bodyText,
    });

    const respText = await upstream.text();
    return new Response(respText, {
      status: upstream.status,
      headers: {
        ...corsHeaders,
        "Content-Type": upstream.headers.get("content-type") || "application/json; charset=utf-8",
      },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({
        error: { message: err && err.message ? err.message : "Upstream AI request failed" },
      }),
      {
        status: 502,
        headers: { ...corsHeaders, "Content-Type": "application/json; charset=utf-8" },
      }
    );
  }
}
