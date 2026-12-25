var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// worker.js
var GOOGLE = "https://generativelanguage.googleapis.com/v1beta/interactions";
var MODELS = ["gemini-3.5-flash-lite", "gemini-3.1-flash-lite", "gemini-3.8-flash"];
var MAX_SIZE = 6e6;
var reply = /* @__PURE__ */ __name((status, message) => Response.json({ error: message }, { status }), "reply");
var worker_default = {
  async fetch(request, env) {
    if (request.method !== "POST") return reply(405, "POST only");
    const who = request.headers.get("cf-connecting-ip") ?? "unknown";
    if (!(await env.LIMITER.limit({ key: who })).success) return reply(429, "Too many requests");
    const text = await request.text();
    if (text.length > MAX_SIZE) return reply(413, "Too large");
    let asked;
    try {
      asked = JSON.parse(text);
    } catch {
      return reply(400, "Not JSON");
    }
    if (!MODELS.includes(asked?.model)) return reply(400, "Model not allowed");
    const { model, input, generation_config, response_format } = asked;
    const answer = await fetch(GOOGLE, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": env.GEMINI_API_KEY,
        "Api-Revision": "2026-05-20"
      },
      body: JSON.stringify({ model, input, generation_config, response_format, store: false })
    });
    return new Response(answer.body, { status: answer.status, headers: { "Content-Type": "application/json" } });
  }
};
export {
  worker_default as default
};
//# sourceMappingURL=worker.js.map
