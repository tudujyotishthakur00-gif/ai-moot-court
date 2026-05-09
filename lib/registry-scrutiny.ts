export enum FilingDefectType {
  MISSING_AFFIDAVIT = 'MISSING_AFFIDAVIT',
  JURISDICTION_DEFECT = 'JURISDICTION_DEFECT',
  LIMITATION_ISSUE = 'LIMITATION_ISSUE',
  IMPROPER_FORMATTING = 'IMPROPER_FORMATTING',
  MISSING_ANNEXURES = 'MISSING_ANNEXURES',
  PROCEDURAL_INCONSISTENCY = 'PROCEDURAL_INCONSISTENCY',
}

export interface ScrutinyObjection {
  defectType: FilingDefectType;
  description: string;
  recommendation: string;
  severity?: string;
}

export interface ScrutinyResult {
  objectionSheet: {
    objections: ScrutinyObjection[];
  };
}
