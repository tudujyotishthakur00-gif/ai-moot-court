export type MootArticle = 'Article 14' | 'Article 19' | 'Article 21' | 'Article 25' | 'Article 32' | 'Article 226';
export type MootDifficulty = 'Beginner' | 'Intermediate' | 'Advanced';
export type MootSide = 'Petitioner' | 'Respondent';

export interface BenchMember {
  name: string;
  role: string;
  experience: string;
}

export interface Precedent {
  caseName: string;
  year: string;
  summary: string;
}

export interface SideArgument {
  title: string;
  summary: string;
  keyPoints: string[];
}

export interface MootDefinition {
  id: string;
  title: string;
  articles: MootArticle[];
  difficulty: MootDifficulty;
  description: string;
  facts: string[];
  issues: string[];
  provisions: string[];
  bench: BenchMember[];
  petitionerArgument: SideArgument;
  respondentArgument: SideArgument;
  precedents: Precedent[];
}
