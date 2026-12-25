// Runs the real database code on the Mac, using Node's built-in SQLite.
import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { DatabaseSync } from 'node:sqlite';

import type { AnalysisEngine } from '../src/analysis/types.ts';
import { sampleInvestigations } from '../src/data/sampleInvestigations.ts';
import type { Db } from '../src/database/db.ts';
import * as repo from '../src/database/investigationRepository.ts';
import { initDatabase } from '../src/database/schema.ts';
import { getSetting, setSetting } from '../src/database/settingsRepository.ts';
import { runInvestigation } from '../src/services/investigationService.ts';

let raw: DatabaseSync;
let db: Db;

beforeEach(async () => {
  raw = new DatabaseSync(':memory:');
  db = {
    execAsync: async (sql) => raw.exec(sql),
    runAsync: async (sql, params) => {
      const r = raw.prepare(sql).run(...params);
      return { lastInsertRowId: Number(r.lastInsertRowid), changes: Number(r.changes) };
    },
    getFirstAsync: async <T>(sql: string, params: (string | number | null)[]) =>
      (raw.prepare(sql).get(...params) ?? null) as T | null,
    getAllAsync: async <T>(sql: string, params: (string | number | null)[]) =>
      raw.prepare(sql).all(...params) as T[],
    withTransactionAsync: async (task) => {
      raw.exec('BEGIN');
      try {
        await task();
        raw.exec('COMMIT');
      } catch (error) {
        raw.exec('ROLLBACK');
        throw error;
      }
    },
  };
  await initDatabase(db, sampleInvestigations);
});

const count = (table: string) => Number(raw.prepare(`SELECT COUNT(*) AS n FROM ${table}`).get()!.n);

test('samples are added once, even if the app restarts', async () => {
  await initDatabase(db, sampleInvestigations);
  assert.equal((await repo.listInvestigations(db)).length, sampleInvestigations.length);
});

test('a report reads back exactly as saved', async () => {
  const id = await repo.createInvestigation(db, sampleInvestigations[0]);
  const report = await repo.getInvestigation(db, id);
  assert.ok(report);
  const { id: _id, createdAt, isSaved, ...saved } = report;
  assert.deepEqual({ ...saved, evidence: saved.evidence.map((e) => ({ ...e })) }, sampleInvestigations[0]);
  assert.equal(isSaved, false);
});

test('search ignores case and treats % literally', async () => {
  assert.equal((await repo.listInvestigations(db, { search: 'KNUCKLES' })).length, 1);
  assert.equal((await repo.listInvestigations(db, { search: '%' })).length, 0);
});

test('search text cannot run as SQL', async () => {
  await repo.listInvestigations(db, { search: "'; DROP TABLE claims; --" });
  assert.equal(count('claims'), sampleInvestigations.length);
});

test('filtering by saved and by assessment', async () => {
  const [first] = await repo.listInvestigations(db);
  await repo.setSaved(db, first.id, true);
  assert.deepEqual((await repo.listInvestigations(db, { savedOnly: true })).map((i) => i.id), [first.id]);
  assert.equal((await repo.listInvestigations(db, { assessment: 'mixed' })).length, 0);
});

test('deleting removes the claim and its evidence', async () => {
  const before = count('evidence');
  const [first] = await repo.listInvestigations(db);
  await repo.deleteInvestigation(db, first.id);
  assert.equal(await repo.getInvestigation(db, first.id), null);
  assert.equal(count('claims'), sampleInvestigations.length - 1);
  assert.equal(count('evidence'), before - first.evidenceCount);
});

test('clear removes everything and samples do not come back', async () => {
  await repo.clearAllInvestigations(db);
  await initDatabase(db, sampleInvestigations);
  assert.equal(count('claims') + count('investigations') + count('evidence'), 0);
});

test('an investigation is analyzed and saved', async () => {
  const engine: AnalysisEngine = {
    analyze: async (claim) => ({
      claim,
      assessment: 'contradicted',
      explanation: 'x',
      evidence: sampleInvestigations[1].evidence,
      uncertainties: [],
      limitations: [],
    }),
  };
  const id = await runInvestigation(db, engine, 'Garlic prevents colds', () => {});
  const report = await repo.getInvestigation(db, id);
  assert.equal(report?.isSample, false);
  assert.equal(report?.evidence.length, sampleInvestigations[1].evidence.length);
});

test('upgrading from version 1 keeps existing data', async () => {
  raw.exec('DROP TABLE settings; ALTER TABLE investigations DROP COLUMN reason; ALTER TABLE investigations DROP COLUMN ai_view; ALTER TABLE investigations DROP COLUMN related; ALTER TABLE investigations DROP COLUMN language; PRAGMA user_version = 1;');
  await initDatabase(db, sampleInvestigations);
  await setSetting(db, 'theme', 'light');
  await setSetting(db, 'theme', 'system');
  assert.equal(await getSetting(db, 'theme'), 'system');
  assert.equal(count('investigations'), sampleInvestigations.length); // no duplicates
});

test('restoring samples only adds the missing ones', async () => {
  const [first] = await repo.listInvestigations(db);
  await repo.deleteInvestigation(db, first.id);
  await repo.restoreSamples(db, sampleInvestigations);
  await repo.restoreSamples(db, sampleInvestigations);
  assert.equal(count('investigations'), sampleInvestigations.length);
});

test('counts reports, including an empty database', async () => {
  await repo.clearAllInvestigations(db);
  assert.deepEqual(await repo.countInvestigations(db), { total: 0, saved: 0 });
});

test('the reason is saved and read back', async () => {
  const id = await repo.createInvestigation(db, { ...sampleInvestigations[0], reason: 'Because of poor light.' });
  assert.equal((await repo.getInvestigation(db, id))?.reason, 'Because of poor light.');
});

test('an earlier answer is reused only in the same language and only if it was decided', async () => {
  const report = { ...sampleInvestigations[0], claim: 'Cats can see in total darkness', isSample: false, language: 'Odia' };
  const id = await repo.createInvestigation(db, { ...report, assessment: 'contradicted', related: ['Dogs see colour'] });
  assert.equal(await repo.findEarlierReport(db, 'cats can see in total darkness', 'Odia'), id);
  assert.equal(await repo.findEarlierReport(db, report.claim, 'English'), null);
  assert.deepEqual((await repo.getInvestigation(db, id))?.related, ['Dogs see colour']);
  await repo.createInvestigation(db, { ...report, claim: 'Fish sleep', assessment: 'insufficient', aiView: 'true' });
  assert.equal(await repo.findEarlierReport(db, 'Fish sleep', 'Odia'), null);
});
