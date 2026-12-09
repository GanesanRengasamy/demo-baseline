import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe('supportDeskConfig', () => {
  it('has no token literal in the source', () => {
    const source = readFileSync(resolve(__dirname, '../config/supportDesk.ts'), 'utf8');
    expect(source).not.toContain('sdk_live_');
  });

  it('reads apiToken from VITE_SUPPORT_DESK_TOKEN', async () => {
    vi.stubEnv('VITE_SUPPORT_DESK_TOKEN', 'from-env');
    const { supportDeskConfig } = await import('../config/supportDesk');
    expect(supportDeskConfig.apiToken).toBe('from-env');
  });

  it('uses an empty token when the variable is unset', async () => {
    vi.stubEnv('VITE_SUPPORT_DESK_TOKEN', undefined);
    const { supportDeskConfig } = await import('../config/supportDesk');
    expect(supportDeskConfig.apiToken).toBe('');
  });
});
