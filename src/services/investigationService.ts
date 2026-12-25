// Connects the pieces: run the analysis, then save the report.
import type { AnalysisEngine, AnalysisStage } from '../analysis/types';
import type { Db } from '../database/db';
import { createInvestigation } from '../database/investigationRepository.ts';

export async function runInvestigation(
  db: Db,
  engine: AnalysisEngine,
  claim: string,
  onStage: (stage: AnalysisStage) => void,
  language = '',
): Promise<number> {
  const result = await engine.analyze(claim, onStage);
  let id = 0;

  await db.withTransactionAsync(async () => {
    id = await createInvestigation(db, { ...result, language, isSample: false });
  });

  return id;
}
