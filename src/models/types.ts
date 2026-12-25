// The shapes of our data. A "type" here is like a struct in C++.

export type Assessment = 'supported' | 'contradicted' | 'mixed' | 'insufficient' | 'answered';

// Which way one piece of evidence points, compared with the claim.
export type Stance = 'supporting' | 'opposing' | 'neutral';

export type Evidence = {
  title: string;
  source: string;
  description: string;
  stance: Stance;
  url: string | null; // null = no link available
};

// Everything needed to save a new report.
export type NewInvestigation = {
  claim: string;
  assessment: Assessment;
  explanation: string;
  reason?: string; // why it is so, or where the belief comes from
  aiView?: 'true' | 'false' | 'partly' | ''; // the AI's unchecked opinion when sources are silent
  related?: string[]; // other claims the reader may want to check
  language?: string; // the language the report was written in
  uncertainties: string[];
  limitations: string[];
  isSample: boolean;
  evidence: Evidence[];
};

// A report as read back from the database.
export type Investigation = NewInvestigation & {
  id: number;
  isSaved: boolean;
  createdAt: string; // ISO date text, e.g. 2026-12-24T13:30:00.000Z
};

// A short version for lists, without the full evidence.
export type InvestigationSummary = {
  id: number;
  claim: string;
  assessment: Assessment;
  isSample: boolean;
  isSaved: boolean;
  createdAt: string;
  evidenceCount: number;
};
