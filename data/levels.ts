export interface CaseLevel {
  id: 'beginner' | 'intermediate' | 'advanced';
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  difficulty: 'easy' | 'medium' | 'hard';
}

export const CASE_LEVELS: CaseLevel[] = [
  {
    id: 'beginner',
    level: 'Beginner',
    difficulty: 'easy',
  },
  {
    id: 'intermediate',
    level: 'Intermediate',
    difficulty: 'medium',
  },
  {
    id: 'advanced',
    level: 'Advanced',
    difficulty: 'hard',
  },
];