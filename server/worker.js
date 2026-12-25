// The "middleman": a tiny free Cloudflare Worker that holds the Google key.
// The app sends its question here; the key is added here and never reaches phones.
// Deploy from this folder:  npx wrangler deploy
// Store the key (hidden):   npx wrangler secret put GEMINI_API_KEY

const GOOGLE = 'https://generativelanguage.googleapis.com/v1beta/interactions';
const MODELS = ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite', 'gemini-3.8-flash'];
const MAX_SIZE = 6_000_000; // room for one screenshot

const reply = (status, message) => Response.json({ error: message }, { status });

export default {
  async fetch(request, env) {
    if (request.method !== 'POST') return reply(405, 'POST only');

    // Stops one person from using up everybody's free limit.
    const who = request.headers.get('cf-connecting-ip') ?? 'unknown';
    if (!(await env.LIMITER.limit({ key: who })).success) return reply(429, 'Too many requests');

    const text = await request.text();
    if (text.length > MAX_SIZE) return reply(413, 'Too large');
    let asked;
    try {
      asked = JSON.parse(text);
    } catch {
      return reply(400, 'Not JSON');
    }
    if (!MODELS.includes(asked?.model)) return reply(400, 'Model not allowed');

    // Only these fields are passed on, so nobody can switch on other features.
    const { model, input, generation_config, response_format } = asked;
    const answer = await fetch(GOOGLE, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': env.GEMINI_API_KEY,
        'Api-Revision': '2026-05-20',
      },
      body: JSON.stringify({ model, input, generation_config, response_format, store: false }),
    });
    return new Response(answer.body, { status: answer.status, headers: { 'Content-Type': 'application/json' } });
  },
};
