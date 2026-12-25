// Uses a pretend internet, so no real key or connection is needed.
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createAiEngine } from '../src/analysis/aiEngine.ts';
import { askGemini } from '../src/analysis/gemini.ts';
import { bestPassages } from '../src/analysis/search.ts';
import { validateClaim } from '../src/analysis/text.ts';
import { isWebLink } from '../src/utils/links.ts';

const replyIn = { language: 'Odia', noArticles: 'none', notBacked: 'unclear' };
const reply = (data: unknown) => new Response(JSON.stringify(data));
const aiReply = (answer: unknown) =>
  reply({ steps: [{ type: 'model_output', content: [{ type: 'text', text: JSON.stringify(answer) }] }] });

type Options = { verdict?: unknown; empty?: boolean; aiStatus?: number };

function fakeInternet({ verdict, empty, aiStatus }: Options) {
  let aiCalls = 0;
  const fetchFn = (async (url: string) => {
    if ((url.includes('googleapis') || url.includes('workers.dev'))) {
      if (aiStatus) return new Response('error', { status: aiStatus });
      return aiReply(++aiCalls === 1 ? { queries: ['garlic cold'] } : verdict);
    }
    if (url.includes('wikipedia')) {
      return reply(empty ? {} : { query: { pages: { 1: { pageid: 1, index: 1, title: 'Garlic', extract: 'Text' } } } });
    }
    return reply({ resultList: { result: [] } });
  }) as typeof fetch;
  return { fetchFn, engine: createAiEngine('test-key', replyIn, fetchFn), calls: () => aiCalls };
}

const run = (options: Options) => fakeInternet(options).engine.analyze('Garlic prevents colds', () => {});
const answer = (verdict: string, evidence: unknown[]) => ({ verdict, explanation: 'Why', uncertainties: [], evidence });

test('links come from the search, and made-up article numbers are dropped', async () => {
  const result = await run({
    verdict: answer('contradicted', [
      { article: 1, stance: 'opposing', summary: 'No' },
      { article: 9, stance: 'opposing', summary: 'Invented' },
    ]),
  });
  assert.equal(result.assessment, 'contradicted');
  assert.deepEqual(result.evidence.map((e) => e.url), ['https://en.wikipedia.org/?curid=1']);
});

test('a verdict without matching evidence becomes insufficient', async () => {
  const result = await run({ verdict: answer('supported', []) });
  assert.equal(result.assessment, 'insufficient');
  assert.notEqual(result.explanation, 'Why');
});

test('nothing found gives no verdict but still explains why', async () => {
  const result = await run({
    empty: true,
    verdict: { ...answer('supported', []), reason: 'Old homes had poor light.' },
  });
  assert.equal(result.assessment, 'insufficient');
  assert.equal(result.explanation, 'none');
  assert.equal(result.reason, 'Old homes had poor light.');
});

test('a bad key and a used-up limit give clear messages', async () => {
  await assert.rejects(run({ aiStatus: 403 }), { key: 'errKey' });
  await assert.rejects(run({ aiStatus: 429 }), { key: 'errLimit' });
});

test('claim and link checks', () => {
  assert.ok(validateClaim('hi'));
  assert.equal(validateClaim('Garlic prevents colds'), null);
  assert.equal(validateClaim('大蒜可以预防感冒'), null); // Chinese has no spaces
  assert.ok(validateClaim('大蒜'));
  assert.equal(isWebLink('javascript:alert(1)'), false);
});

test('the fastest model is asked first, and a silent one is skipped', async () => {
  const tried: string[] = [];
  const fetchFn = (async (_url: string, options: RequestInit) => {
    tried.push(JSON.parse(String(options.body)).model);
    if (tried.length === 1) throw new Error('timed out');
    return aiReply({ ok: true });
  }) as typeof fetch;
  assert.deepEqual(await askGemini(fetchFn, 'key', 'q', {}), { ok: true });
  assert.deepEqual(tried, ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite']);
});

test('asks for the chosen language and accepts an answered question', async () => {
  const prompts: string[] = [];
  const inner = fakeInternet({ verdict: answer('answered', [{ article: 1, stance: 'neutral', summary: 'S' }]) });
  const spy = (async (url: string, options: RequestInit) => {
    if ((url.includes('googleapis') || url.includes('workers.dev'))) prompts.push(JSON.parse(String(options.body)).input);
    return inner.fetchFn(url, options);
  }) as typeof fetch;
  const result = await createAiEngine('k', replyIn, spy).analyze('Which came first, chicken or egg?', () => {});
  assert.equal(result.assessment, 'answered');
  assert.match(prompts[1], /in Odia/);
});

test('the passage that answers is kept even when it is far down the article', () => {
  const filler = 'A long paragraph about the history of walls and how they were built. ';
  const full = [filler, ...Array(40).fill(filler + filler), 'The wall is not visible from space to the naked eye, astronauts report.'].join('\n');
  assert.match(bestPassages(full, ['wall', 'visible', 'space']), /not visible from space/);
});

test('an AI opinion appears only when the sources are silent', async () => {
  const silent = await run({ verdict: { ...answer('insufficient', []), knowledge: 'false' } });
  assert.equal(silent.aiView, 'false');
  const backed = await run({
    verdict: { ...answer('contradicted', [{ article: 1, stance: 'opposing', summary: 'No' }]), knowledge: 'false' },
  });
  assert.equal(backed.aiView, '');
});

test('an undecided check searches once more with better words', async () => {
  const stages: string[] = [];
  const first = { ...answer('insufficient', []), searchAgain: ['whistling superstition'] };
  const second = answer('contradicted', [{ article: 1, stance: 'opposing', summary: 'No' }]);
  let verdicts = 0;
  const inner = fakeInternet({});
  const fetchFn = (async (url: string, options: RequestInit) =>
    url.includes('workers.dev') || url.includes('googleapis')
      ? aiReply(++verdicts === 1 ? first : second)
      : inner.fetchFn(url, options)) as typeof fetch;
  const result = await createAiEngine('k', replyIn, fetchFn).analyze('You should not whistle at night', (stage) =>
    stages.push(stage.id),
  );
  assert.equal(result.assessment, 'contradicted');
  assert.equal(verdicts, 2);
  assert.ok(stages.includes('stageAgain'));
});
