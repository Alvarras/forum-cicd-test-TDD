import { describe, it, expect } from 'vitest';

describe('config', () => {
  it('should load config correctly for test environment', async () => {
    const config = (await import('../config.js')).default;
    expect(config.database).toBeDefined();
  });

  it('should load config correctly for non-test environment', async () => {
    const originalNodeEnv = process.env.NODE_ENV;
    delete process.env.NODE_ENV;
    const config = (await import('../config.js?env=nontest')).default;
    expect(config.database).toBeDefined();
    process.env.NODE_ENV = originalNodeEnv;
  });
});
