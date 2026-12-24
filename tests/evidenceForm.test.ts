import assert from 'node:assert/strict';
import { test } from 'node:test';

import { emptyDraft, isDraftEmpty, isWebLink, readDraft } from '../src/utils/evidenceForm.ts';

const full = { title: 'T', source: 'S', description: 'D', url: '', stance: 'opposing' as const };

test('requires the fields and a stance', () => {
  assert.ok('error' in readDraft(emptyDraft));
  assert.ok('error' in readDraft({ ...full, title: '   ' }));
  assert.ok('error' in readDraft({ ...full, stance: null }));
  assert.equal(isDraftEmpty(emptyDraft), true);
});

test('tidies links and refuses unsafe ones', () => {
  const tidy = readDraft({ ...full, url: ' www.example.org/a ' });
  assert.ok('evidence' in tidy && tidy.evidence.url === 'https://www.example.org/a');
  assert.ok('error' in readDraft({ ...full, url: 'javascript:alert(1)' }));
  assert.equal(isWebLink('file:///etc/passwd'), false);
});
