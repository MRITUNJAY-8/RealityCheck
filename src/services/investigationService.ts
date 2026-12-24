// Connects the pieces: run the analysis, then save the report.
import type { AnalysisEngine, AnalysisInput, AnalysisResult } from '../analysis/types';
import type { Db } from '../database/db';
import { createInvestigation } from '../database/investigationRepository.ts';

export async function runInvestigation(
  db: Db,
  engine: AnalysisEngine,
  input: AnalysisInput,
): Promise<{ id: number; result: AnalysisResult }> {
  const result = await engine.analyze(input);
  let id = 0;

  await db.withTransactionAsync(async () => {
    id = await createInvestigation(db, {
      claim: result.claim,
      assessment: result.assessment,
      explanation: result.explanation,
      uncertainties: result.uncertainties,
      limitations: result.limitations,
      isSample: false,
      evidence: input.evidence,
    });
  });

  return { id, result };
}
