import { describe, it, expect } from 'vitest';
import { isNewer } from '../updateChecker';

describe('updateChecker.isNewer', () => {
  it('compares semver strings with or without v prefix', () => {
    expect(isNewer('v1.0.6', '1.0.5')).toBe(true);
    expect(isNewer('1.1.0', 'v1.0.9')).toBe(true);
    expect(isNewer('2.0.0', '1.9.9')).toBe(true);
  });

  it('returns false for equal or older versions', () => {
    expect(isNewer('v1.0.5', '1.0.5')).toBe(false);
    expect(isNewer('1.0.4', '1.0.5')).toBe(false);
    expect(isNewer('0.9.9', '1.0.0')).toBe(false);
  });
});
