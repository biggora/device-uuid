import { DeviceUUID } from './DeviceUUID';
import { isBrowser } from '../utils/environment';
import type { FingerprintOptions, FingerprintPreset } from '../types';

/**
 * One-call helper that returns a device UUID, or `null` when not running in a browser.
 *
 * @remarks
 * Safe to call from shared code (SSR, Node, tests): outside a browser it resolves to `null`
 * instead of returning a value that does not belong to a real device.
 * Advanced fingerprinting is opt-in; the default preset is `minimal`.
 *
 * @param options - Fingerprint options or a preset name (`'minimal' | 'standard' | 'comprehensive'`)
 * @returns UUID string in the browser, `null` elsewhere
 *
 * @example
 * const id = await getDeviceId('standard');
 * if (id) sendToAnalytics(id);
 */
export async function getDeviceId(
  options: Partial<FingerprintOptions> | FingerprintPreset = 'minimal'
): Promise<string | null> {
  if (!isBrowser()) return null;
  return new DeviceUUID().getAsync(options);
}
