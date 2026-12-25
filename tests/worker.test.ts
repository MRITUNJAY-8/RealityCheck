import assert from 'node:assert/strict';
import { test } from 'node:test';

// @ts-ignore: plain JavaScript file
import worker from '../server/worker.js';

const env = (success = true) => ({ GEMINI_API_KEY: 'secret', LIMITER: { limit: async () => ({ success }) } });
const post = (body: object) => new Request('https://x', { method: 'POST', body: JSON.stringify(body) });

test('the middleman adds the key, forces privacy and hides the key from the reply', async (t) => {
  let sent: RequestInit | undefined;
  t.mock.method(globalThis, 'fetch', async (_url: string, options: RequestInit) => {
    sent = options;
    return new Response('{"steps":[]}');
  });
  const answer = await worker.fetch(post({ model: 'gemini-3.5-flash-lite', input: 'hi', store: true, tools: [] }), env());
  assert.equal(answer.status, 200);
  assert.equal((sent!.headers as Record<string, string>)['x-goog-api-key'], 'secret');
  const body = JSON.parse(String(sent!.body));
  assert.equal(body.store, false);
  assert.equal(body.tools, undefined);
  assert.ok(!(await answer.text()).includes('secret'));
});

test('the middleman refuses other models and too many requests', async () => {
  assert.equal((await worker.fetch(post({ model: 'something-expensive' }), env())).status, 400);
  assert.equal((await worker.fetch(post({ model: 'gemini-3.5-flash-lite' }), env(false))).status, 429);
});
