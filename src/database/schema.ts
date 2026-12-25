import type { NewInvestigation } from '../models/types';
import type { Db } from './db';
import { createInvestigation } from './investigationRepository.ts';

// Raise this number (and add a migration step) whenever the tables change.
const SCHEMA_VERSION = 4;

const CREATE_TABLES = `
  CREATE TABLE claims (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    text TEXT NOT NULL,
    created_at TEXT NOT NULL
  );
  CREATE TABLE investigations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    claim_id INTEGER NOT NULL REFERENCES claims(id) ON DELETE CASCADE,
    assessment TEXT NOT NULL,
    explanation TEXT NOT NULL,
    uncertainties TEXT NOT NULL,
    limitations TEXT NOT NULL,
    is_sample INTEGER NOT NULL DEFAULT 0,
    is_saved INTEGER NOT NULL DEFAULT 0
  );
  CREATE TABLE evidence (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    investigation_id INTEGER NOT NULL REFERENCES investigations(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    source TEXT NOT NULL,
    description TEXT NOT NULL,
    stance TEXT NOT NULL,
    url TEXT
  );
`;

// Runs every time the app starts. Each "if" is one upgrade step, so people who
// already have data keep it. Samples are added only on the very first launch.
export async function initDatabase(db: Db, samples: NewInvestigation[]): Promise<void> {
  // Makes "ON DELETE CASCADE" work: deleting a claim also deletes its report.
  await db.execAsync('PRAGMA foreign_keys = ON;');

  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version', []);
  const version = row?.user_version ?? 0;
  if (version >= SCHEMA_VERSION) return;

  // A transaction means "all of this happens, or none of it".
  await db.withTransactionAsync(async () => {
    if (version < 1) {
      await db.execAsync(CREATE_TABLES);
    }
    // Version 3 adds the "why". It runs before the samples so they can be saved.
    if (version < 3) {
      await db.execAsync("ALTER TABLE investigations ADD COLUMN reason TEXT NOT NULL DEFAULT '';");
    }
    // Version 4 adds the AI's own view, related claims and the report's language.
    if (version < 4) {
      await db.execAsync(`
        ALTER TABLE investigations ADD COLUMN ai_view TEXT NOT NULL DEFAULT '';
        ALTER TABLE investigations ADD COLUMN related TEXT NOT NULL DEFAULT '[]';
        ALTER TABLE investigations ADD COLUMN language TEXT NOT NULL DEFAULT '';
      `);
    }
    if (version < 1) {
      for (const sample of samples) {
        await createInvestigation(db, sample);
      }
    }
    if (version < 2) {
      await db.execAsync('CREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);');
    }
    await db.execAsync(`PRAGMA user_version = ${SCHEMA_VERSION};`);
  });
}
