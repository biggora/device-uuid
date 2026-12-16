# Using device-uuid in your app (guide for AI agents and developers)

`device-uuid` generates a device/browser identifier from browser characteristics (user agent, screen, optionally canvas, WebGL, audio, fonts). It also parses user agents and detects bots. Zero runtime dependencies, TypeScript types included.

## When to use it

- Anonymous browser/device identifier for analytics, rate limiting, fraud signals.
- User-agent parsing (browser, OS, mobile/tablet/bot flags), also on the server with an explicit UA string.

## When NOT to use it

- Authentication or authorization. The ID is a hint, not proof of identity.
- Server-side device identification. The library reads `window`, `navigator` and `screen`; on Node/SSR there is no device to measure.
- Anything that must be unique per person. Identical hardware and software can produce the same ID.

## Install and import

```bash
npm install device-uuid
```

| Environment | Import |
| --- | --- |
| ESM / bundlers (Vite, webpack, Next.js) | `import { getDeviceId, DeviceUUID } from 'device-uuid'` |
| CommonJS | `const { getDeviceId, DeviceUUID } = require('device-uuid')` |
| Plain `<script>` | `<script src="node_modules/device-uuid/dist/index.browser.min.js"></script>`, then `new DeviceUUID()` (global) |

## Pick the right call

| Need | Call | Returns |
| --- | --- | --- |
| Safe one-liner, works in shared code | `await getDeviceId(preset?)` | `string` in a browser, `null` on Node/SSR |
| Sync ID from UA + screen only | `new DeviceUUID().get()` | `string` |
| ID with advanced fingerprinting | `await new DeviceUUID().getAsync('standard')` | `string` |
| ID plus each component | `await new DeviceUUID().getDetailedAsync('standard')` | details object |
| Parse a user agent | `new DeviceUUID().parse(uaString?)` | `AgentInfo` |

Presets: `minimal` (default in `getDeviceId`), `standard` (canvas, WebGL), `comprehensive` (adds audio, fonts). Advanced methods are opt-in for privacy.

## SSR rule

Call it only on the client. In React/Next.js use `'use client'` and `useEffect`; in other frameworks, a client-only hook or dynamic import. `getDeviceId()` returns `null` on the server, so handle `null`. `parse(uaString)` is fine on the server when you pass the request's `User-Agent`.

## Recipes

Stable ID in a React/Next.js client component:

```tsx
'use client';
import { useEffect, useState } from 'react';
import { getDeviceId } from 'device-uuid';

export function useDeviceId() {
  const [id, setId] = useState<string | null>(null);
  useEffect(() => {
    getDeviceId('standard').then(setId);
  }, []);
  return id;
}
```

ID with detail:

```ts
import { DeviceUUID } from 'device-uuid';
const details = await new DeviceUUID().getDetailedAsync('comprehensive');
console.log(details.uuid, details.components);
```

Parse a server-side request:

```js
import { DeviceUUID } from 'device-uuid';
const info = new DeviceUUID().parse(req.headers['user-agent']);
if (info.isBot) return;
```

## Troubleshooting

- `null` returned: you are not in a browser. Call it from client code.
- `window is not defined`: you called `new DeviceUUID().get()` or `getAsync()` during server rendering. Move it into `useEffect`, or use `getDeviceId()`.
- ID differs between browsers on one machine: expected. Each browser has its own user agent and rendering stack.
- ID changes after a browser update: expected for `get()`, because the user agent changes. Store the ID yourself if you need persistence.
- Brave, Tor, Safari, Firefox privacy modes randomize or block canvas/audio: see [BROWSER_LIMITATIONS.md](./BROWSER_LIMITATIONS.md).
- Slow async call: lower `timeout` / `methodTimeout` (defaults 5000 ms / 1000 ms) or use the `minimal` preset.

## Privacy

Tell users what you collect and get consent where the law requires it. Prefer `minimal` unless you need more uniqueness. Nothing is sent anywhere by the library.

More: [README](../README.md), [API.md](./API.md).
