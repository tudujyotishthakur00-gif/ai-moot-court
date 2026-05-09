import { mootProblems } from '../../data/moots';
import { MootDefinition } from './types';

export const MOOT_REGISTRY: Record<string, MootDefinition> = mootProblems.reduce((registry, moot) => {
  registry[moot.id] = moot as MootDefinition;
  return registry;
}, {} as Record<string, MootDefinition>);
