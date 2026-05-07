import { mootProblems } from '@data/moots';
import { MootProblem } from '@types';

export function getAllMoots(): MootProblem[] {
  return mootProblems;
}

export function getMootById(id: string): MootProblem | undefined {
  return mootProblems.find((moot) => moot.id === id);
}
