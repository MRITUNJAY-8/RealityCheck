// All reading and writing of investigations happens here. Screens never write SQL.
// The "?" marks are filled in safely by the database, so typed text is never run as SQL.
import type {
  Assessment,
  Investigation,
  InvestigationSummary,
  NewInvestigation,
  Stance,
} from '../models/types';
import type { Db, DbValue } from './db';

// Call this inside a transaction, so a half-saved report can never exist.
export async function createInvestigation(db: Db, data: NewInvestigation): Promise<number> {
  const claim = await db.runAsync('INSERT INTO claims (text, created_at) VALUES (?, ?)', [
    data.claim,
    new Date().toISOString(),
  ]);

  const investigation = await db.runAsync(
    `INSERT INTO investigations
       (claim_id, assessment, explanation, uncertainties, limitations, is_sample, reason, ai_view, related, language)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      claim.lastInsertRowId,
      data.assessment,
      data.explanation,
      JSON.stringify(data.uncertainties), // a list is stored as text
      JSON.stringify(data.limitations),
      data.isSample ? 1 : 0, // SQLite has no true/false type
      data.reason ?? '',
      data.aiView ?? '',
      JSON.stringify(data.related ?? []),
      data.language ?? '',
    ],
  );

  for (const item of data.evidence) {
    await db.runAsync(
      `INSERT INTO evidence (investigation_id, title, source, description, stance, url)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [investigation.lastInsertRowId, item.title, item.source, item.description, item.stance, item.url],
    );
  }

  return investigation.lastInsertRowId;
}

export type ListFilter = {
  search?: string;
  savedOnly?: boolean;
  assessment?: Assessment;
};

type SummaryRow = {
  id: number;
  claim: string;
  assessment: Assessment;
  is_sample: number;
  is_saved: number;
  created_at: string;
  evidence_count: number;
};

// Newest first. Every filter is optional.
export async function listInvestigations(db: Db, filter: ListFilter = {}): Promise<InvestigationSummary[]> {
  const conditions: string[] = [];
  const params: DbValue[] = [];

  if (filter.search?.trim()) {
    // % and _ are wildcards in SQL, so escape them to search for them literally.
    const escaped = filter.search.trim().replace(/[\\%_]/g, '\\$&');
    conditions.push("c.text LIKE ? ESCAPE '\\'");
    params.push(`%${escaped}%`);
  }
  if (filter.savedOnly) conditions.push('i.is_saved = 1');
  if (filter.assessment) {
    conditions.push('i.assessment = ?');
    params.push(filter.assessment);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const rows = await db.getAllAsync<SummaryRow>(
    `SELECT i.id, c.text AS claim, i.assessment, i.is_sample, i.is_saved, c.created_at,
            (SELECT COUNT(*) FROM evidence e WHERE e.investigation_id = i.id) AS evidence_count
     FROM investigations i JOIN claims c ON c.id = i.claim_id
     ${where}
     ORDER BY c.created_at DESC, i.id DESC`,
    params,
  );

  return rows.map((row) => ({
    id: row.id,
    claim: row.claim,
    assessment: row.assessment,
    isSample: row.is_sample === 1,
    isSaved: row.is_saved === 1,
    createdAt: row.created_at,
    evidenceCount: row.evidence_count,
  }));
}

type ReportRow = Omit<SummaryRow, 'evidence_count'> & {
  explanation: string;
  reason: string;
  ai_view: NonNullable<Investigation['aiView']>;
  related: string;
  language: string;
  uncertainties: string;
  limitations: string;
};

type EvidenceRow = {
  title: string;
  source: string;
  description: string;
  stance: Stance;
  url: string | null;
};

// One full report with its evidence, or null if it does not exist.
export async function getInvestigation(db: Db, id: number): Promise<Investigation | null> {
  const row = await db.getFirstAsync<ReportRow>(
    `SELECT i.*, c.text AS claim, c.created_at
     FROM investigations i JOIN claims c ON c.id = i.claim_id
     WHERE i.id = ?`,
    [id],
  );
  if (!row) return null;

  const evidence = await db.getAllAsync<EvidenceRow>(
    `SELECT title, source, description, stance, url
     FROM evidence WHERE investigation_id = ? ORDER BY id`,
    [id],
  );

  return {
    id: row.id,
    claim: row.claim,
    assessment: row.assessment,
    explanation: row.explanation,
    ...(row.reason ? { reason: row.reason } : {}),
    ...(row.ai_view ? { aiView: row.ai_view } : {}),
    ...(row.related !== '[]' ? { related: JSON.parse(row.related) } : {}),
    ...(row.language ? { language: row.language } : {}),
    uncertainties: JSON.parse(row.uncertainties),
    limitations: JSON.parse(row.limitations),
    isSample: row.is_sample === 1,
    isSaved: row.is_saved === 1,
    createdAt: row.created_at,
    evidence,
  };
}

// An earlier answer to the same claim in the same language, so it can be shown
// at once. "Not enough evidence" is never reused: it is worth trying again.
export async function findEarlierReport(db: Db, claim: string, language: string): Promise<number | null> {
  const row = await db.getFirstAsync<{ id: number }>(
    `SELECT i.id FROM investigations i JOIN claims c ON c.id = i.claim_id
     WHERE lower(c.text) = lower(?) AND i.language = ? AND i.is_sample = 0 AND i.assessment != 'insufficient'
     ORDER BY i.id DESC`,
    [claim, language],
  );
  return row?.id ?? null;
}

export async function setSaved(db: Db, id: number, saved: boolean): Promise<void> {
  await db.runAsync('UPDATE investigations SET is_saved = ? WHERE id = ?', [saved ? 1 : 0, id]);
}

// Deleting the claim removes its report and evidence too (cascade).
export async function deleteInvestigation(db: Db, id: number): Promise<void> {
  await db.runAsync('DELETE FROM claims WHERE id = (SELECT claim_id FROM investigations WHERE id = ?)', [id]);
}

export async function clearAllInvestigations(db: Db): Promise<void> {
  await db.runAsync('DELETE FROM claims', []);
}

export async function countInvestigations(db: Db): Promise<{ total: number; saved: number }> {
  const row = await db.getFirstAsync<{ total: number; saved: number }>(
    'SELECT COUNT(*) AS total, COALESCE(SUM(is_saved), 0) AS saved FROM investigations',
    [],
  );
  return { total: row?.total ?? 0, saved: row?.saved ?? 0 };
}

// Adds back any demonstration that was deleted, without creating duplicates.
export async function restoreSamples(db: Db, samples: NewInvestigation[]): Promise<void> {
  await db.withTransactionAsync(async () => {
    for (const sample of samples) {
      const existing = await db.getFirstAsync<{ id: number }>(
        `SELECT i.id FROM investigations i JOIN claims c ON c.id = i.claim_id
         WHERE i.is_sample = 1 AND c.text = ?`,
        [sample.claim],
      );
      if (!existing) await createInvestigation(db, sample);
    }
  });
}
