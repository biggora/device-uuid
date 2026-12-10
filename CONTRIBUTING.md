# Contributing to device-uuid

Thanks for helping improve device-uuid. Contributions should preserve the library's browser and Node.js compatibility and privacy-by-design defaults.

## Bug reports

Include the package version, browser or Node.js version, operating system, a minimal reproduction, expected behavior, actual behavior, and (when relevant) the user-agent string or fingerprint options involved. Do not include personal or identifying fingerprint data.

## Pull requests

- Explain the user-facing behavior change.
- Add or update tests in `tests/` for the change.
- Update the README or changelog when public behavior changes.
- Do not commit generated `dist/` output.
- Run `npm test`, `npm run lint`, and `npm run typecheck` before opening the pull request.

## Code style

- Use TypeScript with two-space indentation.
- Keep runtime dependencies at zero unless the change is explicitly discussed first.
- Keep advanced fingerprinting opt-in and preserve graceful fallbacks when browser APIs are unavailable.
- Use the existing Prettier and ESLint configuration.
