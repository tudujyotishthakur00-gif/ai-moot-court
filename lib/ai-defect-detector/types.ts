export enum DefectSeverity {
  LOW = 'Low',
  MEDIUM = 'Medium',
  HIGH = 'High',
  CRITICAL = 'Critical',
}

export type DocumentType = 'Plaint' | 'Written Statement' | 'Petition' | 'Affidavit' | 'Other';

export interface DetectedDefect {
  defectType: string;
  description: string;
  severity: DefectSeverity | 'Low' | 'Medium' | 'High' | 'Critical';
  recommendation: string;
  citation?: string;
}

export interface AIDefectAnalysisResult {
  defects: DetectedDefect[];
  proceduralConfidence: number;
  filingProbability: number;
  rawAIOutput: string;
}
