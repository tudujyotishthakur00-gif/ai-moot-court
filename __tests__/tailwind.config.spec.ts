// Regression tests for: tailwindcss upgrade
import { describe, it, expect } from 'vitest';
import config from '../tailwind.config';

describe('Tailwind config', () => {
  it('should import without error', () => {
    expect(config).toBeDefined();
    expect(typeof config).toBe('object');
    expect(config.content).toBeDefined();
    expect(config.theme).toBeDefined();
  });
});