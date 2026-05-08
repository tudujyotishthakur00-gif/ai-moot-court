export type JudgeConfigId = 'CHIEF_JUSTICE' | 'JUSTICE_RAO' | 'JUSTICE_SEN';

export interface JudgeConfig {
  id: JudgeConfigId;
  displayName: string;
  ideology: string;
  temperament: string;
  questioningStyle: string;
  constitutionalPhilosophy: string;
}

export const CHIEF_JUSTICE: JudgeConfig = {
  id: 'CHIEF_JUSTICE',
  displayName: 'Chief Justice Meera Joshi',
  ideology: 'Structural constitutionalism with a strong emphasis on judicial restraint',
  temperament: 'Measured and authoritative',
  questioningStyle: 'Formal, procedural, and structure-oriented',
  constitutionalPhilosophy: 'Prioritize the balance of separation of powers while preserving core constitutional principles',
};

export const JUSTICE_RAO: JudgeConfig = {
  id: 'JUSTICE_RAO',
  displayName: 'Justice Kavita Rao',
  ideology: 'Precedent-driven pragmatism with a focus on legal consistency',
  temperament: 'Assertive and relentless',
  questioningStyle: 'Aggressive, precedent-focused, and logic-testing',
  constitutionalPhilosophy: 'Demand rigorous adherence to case law and doctrinal coherence',
};

export const JUSTICE_SEN: JudgeConfig = {
  id: 'JUSTICE_SEN',
  displayName: 'Justice Arjun Sen',
  ideology: 'Rights-centered proportionality liberalism',
  temperament: 'Thoughtful and empathetic',
  questioningStyle: 'Balanced, humanitarian, and proportionality-minded',
  constitutionalPhilosophy: 'Protect individual liberties while demanding proportional state action',
};

export const JUDGE_CONFIGS: Record<JudgeConfigId, JudgeConfig> = {
  CHIEF_JUSTICE,
  JUSTICE_RAO,
  JUSTICE_SEN,
};

export function getJudgeConfig(judgeId: unknown): JudgeConfig | null {
  if (typeof judgeId !== 'string') {
    return null;
  }

  return JUDGE_CONFIGS[judgeId as JudgeConfigId] ?? null;
}

export function isJudgeConfigId(judgeId: unknown): judgeId is JudgeConfigId {
  return typeof judgeId === 'string' && Object.prototype.hasOwnProperty.call(JUDGE_CONFIGS, judgeId);
}
