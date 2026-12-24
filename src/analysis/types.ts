import type { Assessment, Evidence } from '../models/types';

export type AnalysisInput = {
  claim: string;
  evidence: Evidence[]; // added by the user; the engine never invents any
};

// One step of the analysis, so the screen can show what happened.
export type AnalysisStage = { title: string; detail: string };

export type AnalysisResult = {
  claim: string; // cleaned-up version
  keywords: string[];
  parts: string[];
  assessment: Assessment;
  explanation: string;
  uncertainties: string[];
  limitations: string[];
  stages: AnalysisStage[];
};

// The "plug". A future AI provider only has to offer these two things,
// and the rest of the app will not need to change.
export type AnalysisEngine = {
  name: string;
  analyze(input: AnalysisInput): Promise<AnalysisResult>;
};
