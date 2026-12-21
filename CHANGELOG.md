# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [3.1.2] - 2026-12-21

### Changed

- Synchronized dependency ranges and refreshed the lockfile.

## [3.1.1] - 2026-12-17

### Security

- Update the Vite override from 7.3.7 to 7.3.8 to address GHSA-p4f5-76q4-ffq7 (CVE-2026-140097).
- Update nested semver 6.x dependencies to 6.3.2 to address GHSA-rfgr-cjwv-66j6 (CVE-2026-137201).

## [3.1.0] - 2026-12-16

### Added

- **`getDeviceId()`** - helper that returns a device UUID in the browser and `null` on Node/SSR
- **AI-agent docs** - `llms.txt` and `docs/USAGE-FOR-AGENTS.md`, shipped in the npm package
- **Examples** - Next.js client component, Vite, and Node user-agent parsing
- **`npm run sync:github`** - syncs GitHub description and topics with `package.json`

### Changed

- **Package metadata** - new `description` and `keywords`; `files` now includes the docs above
- **Docs** - SSR guidance, comparison table, JSDoc remarks on `get()` and `getAsync()`

## [3.0.8] - 2026-12-16

### Changed

- Remediated development dependency vulnerabilities and refreshed the dependency lockfile.

## [3.0.7] - 2026-12-10

### Changed

- Remediated critical and high development dependency vulnerabilities and synchronized dependency metadata.

## [3.0.6] - 2026-09-25

### Fixed

- Kept advanced fingerprint UUID ordering deterministic.

### Changed

- Updated development dependencies and validation for the Vitest 5 toolchain.

## [3.0.5] - 2026-08-14

### Changed

- Remediated dependency advisories and adjusted benchmark thresholds for the updated test environment.

## [3.0.4] - 2026-06-30

### Changed

- Updated dependency metadata and lockfile entries for recent transitive security advisories.
- Added GitHub Pages demo assets and related documentation updates.

## [3.0.3] - 2026-05-16

### Fixed

- **CodeQL ReDoS Alerts** - Hardened device UUID parsing regular expressions from PR #27, closing 5 CodeQL regular expression denial-of-service alerts

## [3.0.2] - 2026-05-10

### Fixed

- **ESM/SSR Compatibility** - Added browser environment guards so server-side module imports do not require `navigator`
- **Node 20 Typecheck** - Fixed TypeScript compatibility for current Node type definitions
- **README Logging Example** - Corrected example output formatting

### Changed

- **Dependency Lockfile** - Updated locked dependency metadata to resolve Dependabot alerts
- **Release Automation** - Added GitHub Actions trusted publishing workflow for npm releases
- **Package Publishing** - Declared public npm package access without forcing a custom registry URL
- **Repository Badges** - Added npm version, CI, and MIT license badges to README

## [3.0.1] - 2025-02-01

### Fixed

- **Browser Example** - Fixed `new DeviceUUID.DeviceUUID()` syntax error to `new DeviceUUID()`
- **Package Exports** - Corrected export conditions to prioritize ESM/CJS over IIFE for module imports
- **Type Definitions Path** - Fixed types path from `./dist/types/index.d.ts` to `./dist/index.d.ts`
- **Dependencies** - Removed incorrect `install` and `playwright` from runtime dependencies (now zero runtime deps)

### Added

- **React Example Component** - Simple React component example with TypeScript support
- **React Testing** - Unit tests for React component using @testing-library/react
- **Separate Browser Export** - New `device-uuid/browser` export path for script tag usage
- **Documentation** - React integration example in README.md

### Changed

- **Package Exports** - Restructured for better bundler compatibility
  - ESM and CJS are now primary exports (before: `browser` condition took precedence)
  - Browser IIFE available via `device-uuid/browser` subpath export
- **Developer Dependencies** - Added React, React DOM, and testing libraries for examples

## [3.0.0] - 2025-01-25

### Major Release - Async Fingerprinting & Enhanced Privacy

This release introduces comprehensive async fingerprinting capabilities with privacy-by-design principles, improved build system, and extensive test coverage.

### Added

#### Async API

- `getAsync()` - Generate UUID with advanced async fingerprinting methods
- `getDetailedAsync()` - Generate UUID with detailed component breakdown and metadata
- `getComponents()` - Access individual fingerprint components
- `isFeatureSupported()` - Static method to check feature availability at runtime

#### Advanced Fingerprinting Methods (All Opt-In)

- **Canvas Fingerprinting** - 2D rendering context extraction via `getCanvasFingerprint()`
- **WebGL Fingerprinting** - GPU and graphics capabilities detection via `getWebGLFingerprint()`
- **Audio Fingerprinting** - AudioContext-based fingerprinting via `getAudioFingerprint()`
- **Font Detection** - Font enumeration via `getFontFingerprint()` and `getFontFingerprintAsync()`
- **Media Devices** - Connected media device enumeration
- **Network Information** - Connection type and effective bandwidth detection
- **Timezone Detection** - Timezone and locale information extraction
- **Incognito Detection** - Private/incognito browser mode detection heuristics

#### Configuration System

- **Presets** - Pre-configured options: `minimal`, `standard`, `comprehensive`
- **Custom Options** - Fine-grained control over each fingerprinting method
- **Timeout Protection** - Global and per-method timeout configuration
- **Font Customization** - Support for custom font lists in font detection

#### TypeScript Types

- `FingerprintOptions` - Configuration interface for async fingerprinting
- `FingerprintDetails` - Detailed output interface with components, options, and duration
- `FingerprintComponent` - Individual component type definition
- `FingerprintPreset` - Preset type: 'minimal' | 'standard' | 'comprehensive'
- `FingerprintFeature` - Feature detection type: 'canvas' | 'webgl' | 'audio' | 'fonts'

#### Browser Compatibility

- Browser detection utilities in `src/utils/browser-compatibility.ts`
- Feature support detection for all fingerprinting methods
- Graceful degradation when features are unavailable

#### Build System

- **tsup** - Modern TypeScript build tool replacing legacy bundler
- **Triple Output** - ESM, CJS, and IIFE (browser) builds from single source
- **Browser Build** - Separate entry point (`src/browser.ts`) for IIFE/global export
- **Sourcemaps** - Generated for all build outputs
- **Type Declarations** - Automatic `.d.ts` generation

#### Testing

- **Vitest** - Modern unit testing framework
- **Playwright** - Cross-browser E2E testing (Chromium, Firefox, WebKit)
- **16+ Unit Tests** - Comprehensive coverage of all functionality
- **4 Integration Tests** - Async/sync interaction, configuration, parsing, generation
- **E2E Test Suite** - Real browser testing with multiple device profiles
- **Performance Tests** - Benchmark suite for performance validation

#### Code Quality

- **ESLint** - Modern ESLint configuration with TypeScript support
- **Prettier** - Code formatting with consistent style
- **Strict TypeScript** - All strict checks enabled, no unused locals/parameters
- **2-space Indentation** - Consistent code formatting throughout

### Changed

#### Architecture

- **Modular Structure** - Reorganized into `core/`, `fingerprints/`, `utils/`, `types/`, `constants/`
- **Dual API Pattern** - Separate synchronous (basic) and asynchronous (advanced) APIs
- **Entry Points** - Separate entry points for module (`index.ts`) and browser (`browser.ts`) builds

#### Build Configuration

- **Target ES2020** - Modern JavaScript target for better performance and smaller bundles
- **Module Resolution** - Changed to 'bundler' for improved compatibility
- **Package Exports** - Proper `exports` field for selective bundling

#### Dependencies

- **Zero Runtime Dependencies** - Pure TypeScript implementation
- - Removed all legacy runtime dependencies

#### Package Structure

- **package.json** - Updated exports field for proper module resolution
- **tsconfig.json** - Updated for ES2020 target and bundler resolution
- **vitest.config.ts** - Added Vitest configuration
- **playwright.config.ts** - Added Playwright E2E test configuration
- - Removed legacy configuration files

### Fixed

- **Type Safety** - All TypeScript errors resolved with strict mode enabled
- **Test Isolation** - Fixed module import conflicts in unit tests
- **Fingerprint Timeouts** - Added timeout protection to prevent hanging operations
- **Error Handling** - Graceful fallbacks when fingerprinting methods fail
- **GlobalThis Access** - Fixed type issues with global property access
- **Unused Code** - Removed unused imports, variables, and parameters throughout codebase

### Security

- **Privacy by Default** - All advanced fingerprinting methods are opt-in (disabled by default)
- **Explicit Consent Required** - Users must explicitly enable each fingerprinting method
- **Timeout Protection** - All async operations have configurable timeouts (default 5000ms global, 1000ms per-method)
- **No Data Exfiltration** - All processing happens locally; nothing is sent to external servers
- **Error Silence** - Failed fingerprinting methods return `null` rather than throwing

### Developer Experience

- **JSDoc Comments** - Comprehensive documentation for public API methods
- **Type Exports** - All types exported for consumer use
- **CLAUDE.md** - Project documentation for AI-assisted development
- **README.md** - Comprehensive user documentation with examples
- **CHANGELOG.md** - Detailed changelog following Keep a Changelog format

### Bundle Sizes

| Format                   | Size                |
| ------------------------ | ------------------- |
| ESM                      | ~31 KB (unminified) |
| CJS                      | ~31 KB (unminified) |
| Browser (IIFE)           | ~34 KB (unminified) |
| Browser (IIFE, minified) | ~19 KB              |

### Breaking Changes from 2.x

- **Build Output** - Changed from single bundle to triple output (ESM, CJS, IIFE)
- **Import Path** - Browser users may need to update import paths to use `exports` field
- **TypeScript** - Now requires TypeScript 4.7+ for ES2020 target support
- **Node.js** - Minimum Node.js version now 14.0.0 for ES2020 support

### Migration Guide from 2.x

```typescript
// Before (2.x)
import { DeviceUUID } from 'device-uuid';
const device = new DeviceUUID();
const uuid = device.get();

// After (3.x) - Basic usage unchanged
import { DeviceUUID } from 'device-uuid';
const device = new DeviceUUID();
const uuid = device.get(); // Still works!

// New in 3.x - Advanced fingerprinting
const advancedUuid = await device.getAsync({
  canvas: true,
  webgl: true,
  audio: true,
  fonts: true,
});

// Or use a preset
const standardUuid = await device.getAsync({ preset: 'standard' });
```

## [2.0.0] - Legacy Release

### Features

- Basic device detection from User-Agent
- Screen resolution detection
- Language and locale detection
- CPU core count detection
- Touch screen detection
- Platform and OS detection
- Browser detection and version parsing
- Bot detection for web crawlers

[3.0.2]: https://github.com/biggora/device-uuid/releases/tag/v3.0.2
[3.0.1]: https://github.com/biggora/device-uuid/releases/tag/v3.0.1
[3.0.0]: https://github.com/biggora/device-uuid/releases/tag/v3.0.0
[2.0.0]: https://github.com/biggora/device-uuid/releases/tag/v2.0.0
