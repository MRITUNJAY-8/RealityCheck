import assert from 'node:assert/strict';
import { test } from 'node:test';

import { askFollowUp, readClaimFromImage } from '../src/analysis/assistant.ts';
import { addResult, judgeGuess, level, readScore } from '../src/utils/score.ts';

test('guesses only count when the verdict is clear', () => {
  assert.equal(judgeGuess('true', 'supported'), true);
  assert.equal(judgeGuess('true', 'contradicted'), false);
  assert.equal(judgeGuess('false', 'mixed'), null);
});

test('the score survives bad saved data and levels up', () => {
  assert.deepEqual(readScore('not json'), { played: 0, right: 0 });
  assert.deepEqual(addResult({ played: 1, right: 1 }, false), { played: 2, right: 1 });
  assert.deepEqual([level(0), level(5), level(15)], ['lvl1', 'lvl2', 'lvl3']);
});

test('follow-ups and pictures are sent to the AI and the text comes back', async () => {
  const sent: any[] = [];
  const fetchFn = (async (_url: string, options: RequestInit) => {
    sent.push(JSON.parse(String(options.body)).input);
    const content = [{ type: 'text', text: JSON.stringify({ text: ' Hello ' }) }];
    return new Response(JSON.stringify({ steps: [{ type: 'model_output', content }] }));
  }) as typeof fetch;

  const followUp = { claim: 'c', verdict: 'v', explanation: 'e', question: 'why?', language: 'Odia' };
  assert.equal(await askFollowUp('k', followUp, fetchFn), 'Hello');
  assert.equal(await readClaimFromImage('k', { data: 'abc', mimeType: 'image/png' }, fetchFn), 'Hello');
  assert.match(sent[0], /in Odia/);
  assert.deepEqual(sent[1][1], { type: 'image', data: 'abc', mime_type: 'image/png' });
});

test('search words for plain English are picked without the AI', async () => {
  const { quickQueries } = await import('../src/analysis/text.ts');
  assert.deepEqual(quickQueries('Drinking cold water causes a sore throat.'), ['drinking cold water sore', 'water sore throat']);
  assert.equal(quickQueries('raat me nakhun nahi kaatne chahiye'), null);
  assert.equal(quickQueries('ରାତିରେ ନଖ କାଟିବା ଉଚିତ୍ ନୁହେଁ।'), null);
});
