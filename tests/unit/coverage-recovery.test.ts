import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  DeviceUUID,
  getAudioFingerprint,
  getCanvasFingerprint,
  getDetectedFonts,
  getDetectedFontsAsync,
  getErrorLogger,
  getFontFingerprint,
  getFontFingerprintAsync,
  getWebGLFingerprint,
  hashMD5,
  isAudioSupported,
  isOfflineAudioSupported,
  logError,
} from '../../src';
import { calculateConfidence, isFeatureSupported, safeAsync } from '../../src/utils/fingerprint';
import { getCompatibilityInfo, BROWSER_WORKAROUNDS } from '../../src/utils/browser-compatibility';
import {
  getDoNotTrack,
  getLanguage,
  getMaxTouchPoints,
  getScreenResolution,
  isTouchScreen,
} from '../../src/utils/environment';

const replaceProperty = (target: object, key: PropertyKey, value: unknown): (() => void) => {
  const descriptor = Object.getOwnPropertyDescriptor(target, key);
  Object.defineProperty(target, key, {
    configurable: true,
    enumerable: descriptor?.enumerable ?? true,
    writable: true,
    value,
  });

  return () => {
    if (descriptor) {
      Object.defineProperty(target, key, descriptor);
    } else {
      delete (target as Record<PropertyKey, unknown>)[key];
    }
  };
};

const uuidPattern = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[ab][a-f0-9]{3}-[a-f0-9]{12}$/;

describe('Coverage recovery: user-agent parsing', () => {
  const browserCases = [
    ['PhantomJS', 'Mozilla/5.0 (X11; Linux x86_64) PhantomJS/2.1.1', 'PhantomJS', '2.1.1'],
    ['Konqueror', 'Mozilla/5.0 (X11; Linux x86_64) Konqueror/4.14', 'Konqueror', '4.14'],
    ['Amaya', 'Amaya/11.4.7 libwww/5.4.1', 'Amaya', '11.4.7'],
    ['Epiphany', 'Mozilla/5.0 (X11; Linux x86_64) Epiphany/3.44.0', 'Epiphany', '3.44.0'],
    ['SeaMonkey', 'Mozilla/5.0 (X11; Linux x86_64) SeaMonkey/2.53.18', 'SeaMonkey', '2.53.18'],
    ['Flock', 'Mozilla/5.0 (Windows NT 6.1) Flock/2.6.1', 'Flock', '2.6.1'],
    [
      'OmniWeb',
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) OmniWeb/v622.1',
      'OmniWeb',
      '622.1',
    ],
    [
      'Chromium',
      'Mozilla/5.0 (X11; Linux x86_64) Chromium/120.0.6099.0 Safari/537.36',
      'Chromium',
      '120.0.6099.0',
    ],
    ['WinJs', 'Mozilla/5.0 (Windows NT 6.1) MSAppHost/2.0', 'WinJs', '2.0'],
    [
      'UC Browser',
      'Mozilla/5.0 (Linux; U; Android 4.0) UCBrowser/10.7.2.645',
      'UCBrowser',
      '10.7.2.645',
    ],
  ] as const;

  it.each(browserCases)(
    'recognizes %s and extracts its version',
    (_name, source, browser, version) => {
      const result = new DeviceUUID().parse(source);

      expect(result.browser).toBe(browser);
      expect(result.version).toBe(version);
    }
  );

  it.each([
    ['Windows Vista', 'Mozilla/5.0 (Windows NT 6.0) Chrome/1.0'],
    ['Windows 7', 'Mozilla/5.0 (Windows NT 6.1) Chrome/1.0'],
    ['Windows 8', 'Mozilla/5.0 (Windows NT 6.2) Chrome/1.0'],
    ['Windows 8.1', 'Mozilla/5.0 (Windows NT 6.3) Chrome/1.0'],
    ['Windows 2003', 'Mozilla/5.0 (Windows NT 5.2) Chrome/1.0'],
    ['Windows XP', 'Mozilla/5.0 (Windows NT 5.1) Chrome/1.0'],
    ['Windows 2000', 'Mozilla/5.0 (Windows NT 5.0) Chrome/1.0'],
    ['Windows 10.0', 'Mozilla/5.0 (Windows NT 10.0; Win32) Chrome/95.0'],
    ['Windows Phone 8', 'Mozilla/5.0 (windows phone 8.0; ARM; Trident/6.0)'],
    ['Chrome OS', 'Mozilla/5.0 (X11; CrOS x86_64 14541.0.0) Chrome/120.0'],
    ['Wii', 'Opera/9.30 (Nintendo Wii; U; ; 3642; en)'],
    ['Playstation', 'Mozilla/5.0 (PLAYSTATION 3; 3.55)'],
    ['Playstation', 'Mozilla/4.0 (PSP (PlayStation Portable); 2.00)'],
    ['Bada', 'Bada/2.0 (Samsung Wave)'],
    ['Curl', 'curl/7.64.1'],
  ] as const)('detects %s operating system for %s', (os, source) => {
    expect(new DeviceUUID().parse(source).os).toBe(os);
  });

  it.each([
    ['OS X Cheetah', '10_0_4'],
    ['OS X Puma', '10_1_5'],
    ['OS X Jaguar', '10_2_8'],
    ['OS X Panther', '10_3_9'],
    ['OS X Tiger', '10_4_11'],
    ['OS X Leopard', '10_5_8'],
    ['OS X Snow Leopard', '10_6_8'],
    ['OS X Lion', '10_7_5'],
    ['OS X Mountain Lion', '10_8_5'],
    ['OS X Mavericks', '10_9_5'],
    ['OS X Yosemite', '10_10_5'],
    ['OS X El Capitan', '10_11_6'],
    ['macOS Sierra', '10_12_6'],
    ['macOS High Sierra', '10_13_6'],
    ['macOS Mojave', '10_14_6'],
    ['macOS Catalina', '10_15_7'],
    ['macOS Big Sur', '11_6_0'],
    ['macOS Monterey', '12_6_0'],
    ['macOS Ventura', '13_5_0'],
    ['macOS Sonoma', '14_1_0'],
    ['macOS Sequoia', '15_1_0'],
  ] as const)('recognizes %s', (os, version) => {
    const source = `Mozilla/5.0 (Macintosh; Intel Mac OS X ${version}) Chrome/120.0`;
    const result = new DeviceUUID().parse(source);

    expect(result.os).toBe(os);
    expect(result.isMac).toBe(true);
  });

  it('handles IE compatibility modes, captive networks, and touch platforms', () => {
    const compatibilityCases = [
      ['11.0', 'Trident/7.0'],
      ['10.0', 'Trident/6.0'],
      ['9.0', 'Trident/5.0'],
      ['8.0', 'Trident/4.0'],
    ] as const;

    for (const [version, trident] of compatibilityCases) {
      const result = new DeviceUUID().parse(
        `Mozilla/4.0 (compatible; MSIE 7.0; Windows NT 6.1; ${trident})`
      );
      expect(result.isIECompatibilityMode).toBe(true);
      expect(result.version).toBe(version);
    }

    const captive = new DeviceUUID().parse('CaptiveNetwork/1.0 (Macintosh)');
    expect(captive.isCaptive).toBe(true);
    expect(captive.platform).toBe('Apple Mac');

    const phone = new DeviceUUID().parse('Mozilla/5.0 (Windows Phone 8.0; ARM; Trident/6.0)');
    expect(phone.platform).toBe('Microsoft Windows Phone');
    expect(phone.isWindowsPhone).toBe(true);
  });
});

describe('Coverage recovery: advanced collectors', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('collects media devices, network information, timezone, and incognito indicators', async () => {
    const restoreMedia = replaceProperty(navigator, 'mediaDevices', {
      enumerateDevices: vi
        .fn()
        .mockResolvedValue([
          { kind: 'audioinput' },
          { kind: 'audiooutput' },
          { kind: 'audioinput' },
          { kind: 'videoinput' },
          { kind: 'unknown' },
        ]),
    });
    const restoreConnection = replaceProperty(navigator, 'connection', {
      effectiveType: '4g',
      downlink: 12.5,
      rtt: 40,
    });
    const restoreStorage = replaceProperty(navigator, 'storage', {
      estimate: vi.fn().mockResolvedValue({ quota: 100000000 }),
    });
    const restorePicker = replaceProperty(window, 'showOpenFilePicker', vi.fn());
    const restoreIndexedDB = replaceProperty(globalThis, 'indexedDB', {
      open: () => {
        const request: { onsuccess?: () => void; onerror?: () => void } = {};
        setTimeout(() => request.onsuccess?.(), 0);
        return request;
      },
    });

    try {
      const details = await new DeviceUUID().getDetailedAsync({
        mediaDevices: true,
        networkInfo: true,
        timezone: true,
        incognitoDetection: true,
      });

      expect(details.uuid).toMatch(uuidPattern);
      expect(details.components.mediaDevices?.success).toBe(true);
      expect(details.components.networkInfo?.success).toBe(true);
      expect(details.components.timezone?.success).toBe(true);
      expect(details.components.incognito?.success).toBe(true);
    } finally {
      restoreMedia();
      restoreConnection();
      restoreStorage();
      restorePicker();
      restoreIndexedDB();
    }
  });

  it('returns null component values when optional collectors fail', async () => {
    const restoreMedia = replaceProperty(navigator, 'mediaDevices', {
      enumerateDevices: vi.fn().mockRejectedValue(new Error('permission denied')),
    });
    const restoreConnection = replaceProperty(navigator, 'connection', {
      get effectiveType(): string {
        throw new Error('connection unavailable');
      },
    });
    const restoreIndexedDB = replaceProperty(globalThis, 'indexedDB', {
      open: () => {
        throw new Error('IndexedDB unavailable');
      },
    });

    try {
      const details = await new DeviceUUID().getDetailedAsync({
        mediaDevices: true,
        networkInfo: true,
        incognitoDetection: true,
      });

      expect(details.components.mediaDevices?.value).toBeNull();
      expect(details.components.networkInfo?.value).toBeNull();
      expect(details.components.incognito?.success).toBe(true);
    } finally {
      restoreMedia();
      restoreConnection();
      restoreIndexedDB();
    }
  });

  it('generates a canvas fingerprint through the complete rendering pipeline', async () => {
    const gradient = { addColorStop: vi.fn() };
    const context = {
      createLinearGradient: vi.fn(() => gradient),
      fillText: vi.fn(),
      fillRect: vi.fn(),
      beginPath: vi.fn(),
      arc: vi.fn(),
      fill: vi.fn(),
      stroke: vi.fn(),
      moveTo: vi.fn(),
      bezierCurveTo: vi.fn(),
      lineTo: vi.fn(),
      closePath: vi.fn(),
      getImageData: vi.fn(() => ({ data: [255, 0, 0, 255] })),
    } as unknown as CanvasRenderingContext2D;
    const canvas = {
      style: { display: '' },
      getContext: vi.fn(() => context),
      toDataURL: vi.fn(() => 'data:image/png;base64,stable-canvas'),
    } as unknown as HTMLCanvasElement;
    const originalCreateElement = document.createElement.bind(document);
    document.createElement = ((tagName: string) =>
      tagName === 'canvas'
        ? canvas
        : originalCreateElement(tagName)) as typeof document.createElement;

    try {
      const fingerprint = await getCanvasFingerprint();

      expect(fingerprint).toMatch(/^[a-f0-9]{32}$/);
      expect(context.fillText).toHaveBeenCalled();
      expect(canvas.toDataURL).toHaveBeenCalledWith('image/png');
    } finally {
      document.createElement = originalCreateElement;
    }
  });

  it('generates a WebGL2 fingerprint with GPU, range, extension, and cleanup data', async () => {
    const parameterValues = new Map<number, unknown>([
      [1, 'Vendor'],
      [2, 'Renderer'],
    ]);
    const gl = {
      MAX_TEXTURE_SIZE: 10,
      MAX_VERTEX_UNIFORM_VECTORS: 11,
      MAX_FRAGMENT_UNIFORM_VECTORS: 12,
      MAX_VARYING_VECTORS: 13,
      MAX_VERTEX_ATTRIBS: 14,
      MAX_RENDERBUFFER_SIZE: 15,
      MAX_CUBE_MAP_TEXTURE_SIZE: 16,
      MAX_TEXTURE_IMAGE_UNITS: 17,
      MAX_VERTEX_TEXTURE_IMAGE_UNITS: 18,
      MAX_COMBINED_TEXTURE_IMAGE_UNITS: 19,
      ALIASED_LINE_WIDTH_RANGE: 20,
      ALIASED_POINT_SIZE_RANGE: 21,
      MAX_3D_TEXTURE_SIZE: 22,
      MAX_ARRAY_TEXTURE_LAYERS: 23,
      MAX_DRAW_BUFFERS: 24,
      MAX_SAMPLES: 25,
      MAX_UNIFORM_BUFFER_BINDINGS: 26,
      getExtension: vi.fn((name: string) => {
        if (name === 'WEBGL_debug_renderer_info') {
          return { UNMASKED_VENDOR_WEBGL: 1, UNMASKED_RENDERER_WEBGL: 2 };
        }
        if (name === 'WEBGL_lose_context') {
          return { loseContext: vi.fn() };
        }
        return null;
      }),
      getParameter: vi.fn((parameter: number) => {
        if (parameter === 20 || parameter === 21) return new Float32Array([1, 2]);
        return parameterValues.get(parameter) ?? parameter;
      }),
      getSupportedExtensions: vi.fn(() => ['WEBGL_debug_renderer_info', 'OES_texture_float']),
    } as unknown as WebGL2RenderingContext;
    const canvas = {
      getContext: vi.fn((kind: string) => (kind === 'webgl2' ? gl : null)),
    } as unknown as HTMLCanvasElement;
    const originalCreateElement = document.createElement.bind(document);
    document.createElement = ((tagName: string) =>
      tagName === 'canvas'
        ? canvas
        : originalCreateElement(tagName)) as typeof document.createElement;

    try {
      const fingerprint = await getWebGLFingerprint();

      expect(fingerprint).toMatch(/^[a-f0-9]{32}$/);
      expect(gl.getExtension).toHaveBeenCalledWith('WEBGL_lose_context');
    } finally {
      document.createElement = originalCreateElement;
    }
  });

  it('uses OfflineAudioContext and the AudioContext fallback', async () => {
    class OfflineContext {
      public currentTime = 0;
      public destination = {};

      public constructor(_channels: number, _length: number, _sampleRate: number) {}

      public createOscillator() {
        return {
          type: '',
          frequency: { setValueAtTime: vi.fn() },
          connect: vi.fn(),
          start: vi.fn(),
        };
      }

      public createDynamicsCompressor() {
        return {
          threshold: { setValueAtTime: vi.fn() },
          knee: { setValueAtTime: vi.fn() },
          ratio: { setValueAtTime: vi.fn() },
          attack: { setValueAtTime: vi.fn() },
          release: { setValueAtTime: vi.fn() },
          connect: vi.fn(),
        };
      }

      public startRendering() {
        return Promise.resolve({
          getChannelData: () => Float32Array.from([0, 1, -1, 0.5, 0, 0.25]),
          sampleRate: 44100,
        });
      }
    }

    class AudioContext {
      public sampleRate = 48000;
      public state = 'running';
      public baseLatency = 0;
      public destination = {
        maxChannelCount: 2,
        channelCount: 2,
        channelInterpretation: 'speakers',
      };

      public close() {
        return Promise.resolve();
      }
    }

    const restoreOffline = replaceProperty(window, 'OfflineAudioContext', OfflineContext);
    const restoreAudio = replaceProperty(window, 'AudioContext', AudioContext);

    try {
      expect(isOfflineAudioSupported()).toBe(true);
      expect(isAudioSupported()).toBe(true);
      const offlineFingerprint = await getAudioFingerprint();
      expect(offlineFingerprint).toMatch(/^[a-f0-9]{32}$/);

      restoreOffline();
      const fallbackFingerprint = await getAudioFingerprint();
      expect(fallbackFingerprint).toMatch(/^[a-f0-9]{32}$/);
    } finally {
      restoreOffline();
      restoreAudio();
    }
  });

  it('detects fonts asynchronously in chunks and reuses the session cache', async () => {
    const originalCreateElement = document.createElement.bind(document);
    document.createElement = ((tagName: string) => {
      const element = originalCreateElement(tagName);
      if (tagName === 'span') {
        Object.defineProperty(element, 'offsetWidth', {
          configurable: true,
          get: () => (element.style.fontFamily.toLowerCase().includes('arial') ? 100 : 10),
        });
        Object.defineProperty(element, 'offsetHeight', {
          configurable: true,
          value: 10,
        });
      }
      return element;
    }) as typeof document.createElement;

    sessionStorage.removeItem('coverage-fonts');
    try {
      const detected = getDetectedFonts(['Arial', 'Times New Roman']);
      expect(detected).toEqual(['Arial']);

      const asyncDetected = await getDetectedFontsAsync(['Arial', 'Times New Roman'], {
        cacheKey: 'coverage-fonts',
        chunkSize: 1,
        chunkDelay: 0,
        useCache: true,
      });
      expect(asyncDetected).toEqual(['Arial']);

      const cached = await getDetectedFontsAsync(['Times New Roman'], {
        cacheKey: 'coverage-fonts',
        useCache: true,
      });
      expect(cached).toEqual(['Arial']);
      expect(await getFontFingerprint({ fonts: ['Arial'] })).toMatch(/^[a-f0-9]{32}$/);
      expect(await getFontFingerprintAsync({ fonts: ['Arial'], useCache: false })).toMatch(
        /^[a-f0-9]{32}$/
      );
    } finally {
      sessionStorage.removeItem('coverage-fonts');
      document.createElement = originalCreateElement;
    }
  });
});

describe('Coverage recovery: utilities and compatibility safeguards', () => {
  it('covers feature support decisions and safe async fallbacks', async () => {
    const restoreMedia = replaceProperty(navigator, 'mediaDevices', {
      enumerateDevices: vi.fn(),
    });
    const restoreConnection = replaceProperty(navigator, 'connection', {});
    const restoreStorage = replaceProperty(navigator, 'storage', {
      estimate: vi.fn(),
    });
    const restoreAudio = replaceProperty(window, 'AudioContext', vi.fn());

    try {
      expect(isFeatureSupported('mediaDevices')).toBe(true);
      expect(isFeatureSupported('networkInfo')).toBe(true);
      expect(isFeatureSupported('incognitoDetection')).toBe(true);
      expect(isFeatureSupported('timezone')).toBe(true);
      expect(isFeatureSupported('audio')).toBe(true);
      expect(isFeatureSupported('unknown' as never)).toBe(false);
      expect(await safeAsync(async () => 'ok', 'fallback')).toBe('ok');
      expect(
        await safeAsync(async () => {
          throw new Error('failed');
        }, 'fallback')
      ).toBe('fallback');
      expect(calculateConfidence(4, 3, { basic: 1, advanced: 0.5 })).toBeCloseTo(0.6);
    } finally {
      restoreMedia();
      restoreConnection();
      restoreStorage();
      restoreAudio();
    }
  });

  it('retains bounded structured error logs and tolerates callback errors', () => {
    const callback = vi.fn((entry: { component: string }) => {
      if (entry.component === 'throws') throw new Error('callback failure');
    });
    const logger = getErrorLogger({ enabled: true, maxErrors: 2, onError: callback });
    logger.clear();

    logError('first', new Error('boom'));
    logError('throws', 'plain message');
    logError('third', 'trim me');

    expect(logger.getErrors()).toHaveLength(2);
    expect(logger.getErrors()[0]?.component).toBe('throws');
    expect(logger.getErrors()[0]?.error).toBe('plain message');
    expect(callback).toHaveBeenCalledTimes(3);

    logger.clear();
    logger.setEnabled(false);
    logError('disabled', 'ignored');
    expect(logger.getErrors()).toHaveLength(0);
  });

  it('handles environment fallback properties and privacy compatibility probes', async () => {
    const restoreLanguage = replaceProperty(navigator, 'language', '');
    const restoreUserLanguage = replaceProperty(navigator, 'userLanguage', 'LV-lv');
    const restoreTouch = replaceProperty(navigator, 'maxTouchPoints', 2);
    const restoreDnt = replaceProperty(navigator, 'doNotTrack', undefined);
    const restoreWindowDnt = replaceProperty(window, 'doNotTrack', '1');
    const restoreStorage = replaceProperty(navigator, 'storage', {
      estimate: vi.fn().mockResolvedValue({ quota: 100 }),
    });

    try {
      expect(getLanguage()).toBe('lv-lv');
      expect(getMaxTouchPoints()).toBe(2);
      expect(isTouchScreen()).toBe(true);
      expect(getDoNotTrack()).toBe('1');
      expect(getScreenResolution()).toHaveLength(2);

      const indicators = BROWSER_WORKAROUNDS.detectPrivacyMode();
      await Promise.resolve();
      expect(indicators).toContain('low-storage-quota');
      expect(getCompatibilityInfo('audio').workarounds).toContain(
        'Use OfflineAudioContext for deterministic results'
      );
      expect(hashMD5('é')).toMatch(/^[a-f0-9]{32}$/);
    } finally {
      restoreLanguage();
      restoreUserLanguage();
      restoreTouch();
      restoreDnt();
      restoreWindowDnt();
      restoreStorage();
    }
  });
});
