import assert from 'node:assert/strict';
import { test } from 'node:test';

import { ruleBasedEngine, validateClaim } from '../src/analysis/ruleBasedEngine.ts';
import { extractKeywords, splitClaim } from '../src/analysis/text.ts';
import type { Evidence, Stance } from '../src/models/types.ts';

const item = (stance: Stance, n: number): Evidence => ({
  title: `Garlic study ${n}`,
  source: `Journal ${n}`,
  description: 'A study about garlic and colds.',
  stance,
  url: `https://example.org/${n}`,
});

const analyze = (evidence: Evidence[], claim = 'Eating garlic prevents colds') =>
  ruleBasedEngine.analyze({ claim, evidence });

test('cleans the claim and finds keywords', async () => {
  const result = await analyze([], '  "Eating   garlic prevents colds"  ');
  assert.equal(result.claim, 'Eating garlic prevents colds');
  assert.deepEqual(result.keywords, ['eating', 'garlic', 'prevent', 'cold']);
});

test('splits compound claims but not short lists', () => {
  assert.equal(splitClaim('Garlic prevents colds and honey cures a cough').length, 2);
  assert.equal(splitClaim('Salt and pepper improve memory').length, 1);
});

test('keeps words in other scripts', () => {
  assert.ok(extractKeywords('लहसुन सर्दी रोकता है').length > 0);
});

test('rejects claims that cannot be analyzed', async () => {
  assert.ok(validateClaim('   '));
  assert.ok(validateClaim('it is so and so'));
  assert.ok(validateClaim('x'.repeat(501)));
  assert.equal(validateClaim('Eating garlic prevents colds'), null);
  await assert.rejects(analyze([], 'hi'));
});

test('assessment rules', async () => {
  const cases: [Evidence[], string][] = [
    [[], 'insufficient'],
    [[item('neutral', 1), item('neutral', 2)], 'insufficient'],
    [[item('supporting', 1)], 'insufficient'],
    [[item('supporting', 1), item('supporting', 1)], 'insufficient'], // same source twice
    [[item('supporting', 1), item('supporting', 2)], 'supported'],
    [[item('opposing', 1), item('opposing', 2)], 'contradicted'],
    [[item('supporting', 1), item('opposing', 2)], 'mixed'],
  ];
  for (const [evidence, expected] of cases) {
    assert.equal((await analyze(evidence)).assessment, expected);
  }
});

test('flags absolute wording, unrelated evidence and missing links', async () => {
  const unrelated: Evidence = { title: 'Moon rocks', source: 'X', description: 'Geology.', stance: 'supporting', url: null };
  const text = (await analyze([unrelated], 'Garlic always prevents colds')).uncertainties.join(' | ');
  assert.match(text, /absolute wording \(always\)/);
  assert.match(text, /shares no keywords/);
  assert.match(text, /web link/);
  assert.match(text, /no opposing evidence/);
});

test('never makes up percentages', async () => {
  const result = await analyze([item('supporting', 1), item('opposing', 2)]);
  assert.doesNotMatch(result.explanation, /%/);
});
