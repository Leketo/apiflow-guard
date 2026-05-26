import { describe, expect, it } from 'vitest';
import { FRAMEWORK_NAME, getFrameworkName } from '../src/config/environment';

describe('APIFlow Guard setup', () => {
  it('exposes the framework name', () => {
    expect(FRAMEWORK_NAME).toBe('APIFlow Guard');
    expect(getFrameworkName()).toBe('APIFlow Guard');
  });
});
