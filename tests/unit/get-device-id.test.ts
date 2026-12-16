/**
 * Unit tests for the getDeviceId helper
 */

import { describe, it, expect, vi, afterEach } from 'vitest';
import { getDeviceId } from '../../src';

const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[0-9a-f]{4}-[0-9a-f]{12}$/;

describe('getDeviceId', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns a UUID string in a browser environment', async () => {
    const id = await getDeviceId();
    expect(id).toMatch(UUID_V4);
  });

  it('is stable across calls with the same options', async () => {
    expect(await getDeviceId('minimal')).toBe(await getDeviceId('minimal'));
  });

  it('accepts a preset name and an options object', async () => {
    expect(await getDeviceId('standard')).toMatch(UUID_V4);
    expect(await getDeviceId({ timezone: true })).toMatch(UUID_V4);
  });

  it('returns null outside a browser instead of throwing', async () => {
    vi.stubGlobal('window', undefined);
    await expect(getDeviceId()).resolves.toBeNull();
  });
});
