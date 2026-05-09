import { MOOT_REGISTRY } from './registry';
import { MootDefinition } from './types';

export function getMootDetails(id: string): MootDefinition | undefined {
  return MOOT_REGISTRY[id];
}

export function getAllMoots(): MootDefinition[] {
  return Object.values(MOOT_REGISTRY);
}
