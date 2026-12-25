import type { Assessment, Evidence } from '../models/types';

// One step of the analysis, so the screen can show what is happening.
export type AnalysisStage = { id: 'stageRead' | 'stageSearch' | 'stageWeigh' | 'stageAgain'; detail?: string; count?: number };

export type AnalysisResult = {
  claim: string; // cleaned-up version
  assessment: Assessment;
  explanation: string;
  reason?: string;
  evidence: Evidence[];
  uncertainties: string[];
  limitations: string[];
};

// The "plug": anything that can turn a claim into a result.
export type AnalysisEngine = {
  analyze(claim: string, onStage: (stage: AnalysisStage) => void): Promise<AnalysisResult>;
};
