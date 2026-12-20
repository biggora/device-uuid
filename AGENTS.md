# AGENTS.md

This file provides guidance to Codex (Codex.ai/code) when working with code in this repository.

## Project Overview

device-uuid is a TypeScript library for generating unique device identifiers based on browser characteristics. It supports both synchronous and asynchronous fingerprinting methods with zero runtime dependencies.

### Architecture

The codebase follows a modular architecture with clear separation of concerns:

```
src/
├── browser.ts                    # Browser-specific entry point (IIFE build)
├── index.ts                      # Main module entry point
├── core/
│   └── DeviceUUID.ts             # Main DeviceUUID class with public API
├── fingerprints/
│   ├── index.ts                  # Fingerprint modules export
│   ├── canvas.ts                 # Canvas fingerprinting
│   ├── webgl.ts                  # WebGL fingerprinting
│   ├── audio.ts                  # AudioContext fingerprinting
│   └── fonts.ts                  # Font detection
├── utils/
│   ├── browser-compatibility.ts  # Browser compatibility utilities
│   ├── environment.ts            # Environment detection helpers
│   ├── fingerprint.ts            # Fingerprint utility functions
│   └── md5.ts                    # MD5 hashing utilities
├── constants/
│   └── index.ts                  # Regex patterns and default options
└── types/
    └── index.ts                  # TypeScript type definitions
```

### Dual API Pattern

The library provides two distinct APIs:

1. **Synchronous** (`get()`, `parse()`): Basic device info from user agent and screen properties
2. **Asynchronous** (`getAsync()`, `getDetailedAsync()`): Advanced fingerprinting with canvas, WebGL, audio, fonts

Advanced fingerprinting methods are **opt-in** for privacy - they must be explicitly enabled via configuration presets or custom options.

## Public API Surface

### DeviceUUID Class

**Instance Methods:**

- `parse(source?: string): AgentInfo` - Parse user agent and get device info
- `get(customData?: string): string` - Generate basic synchronous UUID
- `getAsync(options?: FingerprintOptions): Promise<string>` - Generate UUID with async fingerprinting
- `getDetailedAsync(options?: FingerprintOptions): Promise<FingerprintDetails>` - Generate with detailed components
- `reset(): this` - Reset instance state
- `getComponents(): Record<string, string | null>` - Get individual fingerprint components

**Static Methods:**

- `DeviceUUID.isFeatureSupported(feature: FingerprintFeature): boolean` - Check if feature is supported

### Type Exports

- `DeviceUUIDOptions`, `AgentInfo`, `FingerprintOptions`, `FingerprintDetails`, `FingerprintComponent`, `FingerprintPreset`, `FingerprintFeature`
- Utility functions: `hashMD5`, `hashInt`

### Individual Fingerprint Functions

- Canvas: `getCanvasFingerprint`, `isCanvasSupported`
- WebGL: `getWebGLFingerprint`, `isWebGLSupported`, `isDebugInfoSupported`
- Audio: `getAudioFingerprint`, `isAudioSupported`, `isOfflineAudioSupported`
- Fonts: `getFontFingerprint`, `getFontFingerprintAsync`, `getDetectedFonts`, `clearFontCache`

## Build Outputs

The project produces three output formats via tsup:

- **ESM** (`dist/index.js`) - Modern Node.js and bundlers
- **CJS** (`dist/index.cjs`) - CommonJS for older Node.js
- **IIFE** (`dist/index.browser.js` + minified version) - Browser via `<script>` tag

The browser build uses a separate entry point (`src/browser.ts`) that exports to `DeviceUUIDModule` global.

### Package Exports

```json
"exports": {
  ".": {
    "types": "./dist/types/index.d.ts",
    "browser": "./dist/index.browser.min.js",
    "import": "./dist/index.js",
    "require": "./dist/index.cjs"
  }
}
```

## Configuration Options

### Fingerprint Presets

- `minimal`: Only basic device info, no advanced fingerprinting
- `standard`: Canvas and WebGL enabled, good uniqueness
- `comprehensive`: All fingerprinting methods enabled

### Fingerprint Options

All fingerprinting methods are **opt-in** (disabled by default for privacy):

- `canvas: boolean` - Canvas fingerprinting
- `webgl: boolean` - WebGL fingerprinting
- `audio: boolean` - AudioContext fingerprinting
- `fonts: boolean | string[]` - Font detection (boolean or custom font list)
- `mediaDevices: boolean` - Media devices enumeration
- `networkInfo: boolean` - Network information collection
- `timezone: boolean` - Timezone collection
- `incognitoDetection: boolean` - Incognito/private mode detection
- `timeout?: number` - Global timeout (default: 5000ms)
- `methodTimeout?: number` - Per-method timeout (default: 1000ms)
- `preset?: FingerprintPreset` - Pre-configured preset

## Development Commands

```bash
# Build
npm run build              # Production build (ESM + CJS + browser IIFE)
npm run build:watch        # Watch mode for development
npm run clean              # Clean dist directory

# Code Quality
npm run lint               # ESLint check
npm run lint:fix           # Auto-fix lint issues
npm run format             # Prettier format
npm run typecheck          # TypeScript type checking

# Testing
npm run test               # Run unit tests (Vitest)
npm run test:watch         # Watch mode for unit tests
npm run test:e2e           # Run E2E tests (Playwright)
npm run test:e2e:ui        # E2E tests with UI
npm run test:e2e:debug     # E2E tests with debugger
npm run test:all           # Run all test suites
```

### Running Single Tests

```bash
# Run specific unit test file
npx vitest run tests/unit/filename.test.ts

# Run tests matching a pattern
npx vitest run -t "test name"

# E2E: Run specific test file
npx playwright test tests/e2e/filename.spec.ts
```

## Test Structure

The project has comprehensive test coverage with multiple test suites:

### Unit Tests (Vitest)

- `tests/unit/` - 16 test files covering:
  - API functionality (`async-api.test.ts`, `exports.test.ts`)
  - Fingerprint methods (`canvas-fingerprint.test.ts`, `webgl-fingerprint.test.ts`, etc.)
  - Device detection (`browser-detection.test.ts`, `mobile-tablet-detection.test.ts`)
  - Utilities (`hash-utilities.test.ts`, `environment-utils.test.ts`)
  - Edge cases (`edge-cases.test.ts`, `brave-tor-simulation.test.ts`)
  - Bot detection (`bot-detection.test.ts`)
  - Incognito detection (`incognito-detection.test.ts`)

### Integration Tests

- `tests/integration/` - 4 test files:
  - Async/sync interaction
  - Configuration options
  - Device parsing
  - UUID generation

### E2E Tests (Playwright)

- `tests/e2e/` - Cross-browser testing:
  - Multiple browsers: Chromium, Firefox, WebKit
  - Multiple devices: Desktop, Mobile Chrome, Mobile Safari
  - HTTP server on localhost:18080
  - Coverage of fingerprint functionality

### Performance Tests

- `tests/performance/benchmarks.test.ts` - Performance testing

## Type Safety

The project uses strict TypeScript settings:

- `strict: true` enabled
- Target: ES2020
- Module resolution: bundler
- All unused locals/parameters flagged as errors

Always run `npm run typecheck` before committing to ensure type safety.

## Browser Testing

E2E tests use Playwright and are configured in `playwright.config.ts`. The test page is at `tests/e2e/test-page.html`.

## Privacy by Default

When adding new fingerprinting methods:

1. Make them **opt-in** (disabled by default)
2. Add timeout protection (default 1000ms per method)
3. Include error handling with fallbacks
4. Document the privacy implications

## Code Conventions

- Use **2-space indentation**
- Prefer `const` over `let`
- Use arrow functions for callbacks
- Export types from `src/types/` for reusability
- Add JSDoc comments for public API methods

## Dependencies

### Runtime Dependencies

- **None** - Zero runtime dependencies, pure TypeScript implementation

### Development Dependencies

- `@playwright/test` - E2E testing
- `@types/node` - TypeScript definitions
- `@typescript-eslint/eslint-plugin` - ESLint
- `eslint` - Code linting
- `happy-dom` - DOM environment for testing
- `prettier` - Code formatting
- `rimraf` - Directory cleaning
- `tsup` - TypeScript build tool
- `typescript` - TypeScript compiler
- `vitest` - Unit testing framework
- `@vitest/coverage-v8` - Code coverage

## Supported Detection

### Operating Systems

- Windows (7, 8, 8.1, 10, 11)
- macOS (all versions including Catalina, Big Sur, Monterey, Ventura, Sonoma, Sequoia)
- Linux (including Ubuntu and other distributions)
- iOS
- Android
- Chrome OS
- Windows Phone

### Browsers

- Chrome / Chromium
- Firefox
- Safari
- Edge (Chromium and Legacy)
- Opera
- Internet Explorer
- And many more

### Device Types

- Desktop computers
- Mobile phones
- Tablets
- Smart TVs (Samsung, LG, Apple TV)
- Kindle Fire devices
- Bots and crawlers (32+ known patterns)

## Key Patterns

### Fingerprint Method Pattern

All fingerprint methods follow this pattern:

```typescript
export async function getFeatureFingerprint(
  options: { timeout?: number } = {}
): Promise<string | null> {
  const { timeout = 1000 } = options;
  // ... implementation with timeout protection
}
```

### Error Handling Pattern

```typescript
try {
  const result = await riskyOperation();
  return result;
} catch (error) {
  // Log error but don't throw
  console.debug('Fingerprint method failed:', error);
  return null; // Fallback to null
}
```

### Preset Configuration Pattern

Presets are defined in constants and applied to override individual options:

```typescript
const PRESETS: Record<FingerprintPreset, Partial<FingerprintOptions>> = {
  minimal: {},
  standard: { canvas: true, webgl: true },
  comprehensive: { canvas: true, webgl: true, audio: true, fonts: true },
};
```

## Mandatory start-of-work synchronization

Before every task, heartbeat, or resumed run, before editing files, installing dependencies, building, testing, or preparing a PR, run:

```bash
bash scripts/repo-sync-preflight.sh
```

The check refuses to continue with a dirty tree, fetches and prunes `origin`, determines the actual default branch, safely fast-forwards the default branch or merges the fresh default into a clean feature branch, and verifies that `origin/<default>` is an ancestor of `HEAD`. A failed fetch, missing default branch, conflict, or failed ancestry check is a hard stop. Do not use `reset --hard`, `git clean`, or force-push to bypass it. Record the emitted fetch timestamp, default SHA, HEAD SHA, and `ancestry=PASS` in the task/PR evidence. QA must reject work without this evidence and repeat the check before final handoff.
