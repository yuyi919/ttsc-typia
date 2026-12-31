# `@yuyi919/ttsc-typia`

Prebuilt standalone `ttsc-typia` native binaries tracking the latest `typescript` (TS 7+) + `ttsc` + `typia`, distributed via npm `optionalDependencies` and GitHub Releases for 3 mainstream platforms:

- `linux-x64` (`@yuyi919/ttsc-typia-linux-x64`)
- `darwin-arm64` (`@yuyi919/ttsc-typia-darwin-arm64`)
- `win32-x64` (`@yuyi919/ttsc-typia-win32-x64`)

## Install & Usage

Your project only needs `typia` (for runtime helpers/types) and `@yuyi919/ttsc-typia` (zero cold Go compilation, zero `ttsc` host overhead):

```bash
pnpm add typia
pnpm add -D @yuyi919/ttsc-typia
```

Run directly via the `ttsc-typia` command:

```bash
# Compile & emit typia-transformed JS
npx ttsc-typia build --tsconfig=tsconfig.json

# Type-check & run typia diagnostics without emitting
npx ttsc-typia check --tsconfig=tsconfig.json

# Resident check server over stdin/stdout
npx ttsc-typia check-serve
```

Programmatic path resolution is also exported:

```js
const { resolveBinaryPath, metadata } = require("@yuyi919/ttsc-typia");
```

## Version Convention

Package versions follow deterministic SemVer encoding the exact upstream triple:

```text
<typia>-ts.<typescript>.ttsc.<ttsc>
# e.g. 15.7.0-ts.7.1.2.ttsc.0.41.3
```

Every new build is tagged as `latest` on npm and paired with a matching GitHub Release (`v<version>`).

## CI Setup

1. Add an npm Automation / Granular Access Token with publish permission for `@yuyi919/*` as repository secret `NPM_TOKEN` in **Settings → Secrets and variables → Actions**.
2. Trigger **Build & Release @yuyi919/ttsc-typia** manually via `workflow_dispatch` (or wait for the 12-hour cron schedule).
3. If `NPM_TOKEN` is not set yet, the workflow still builds and publishes the GitHub Release binaries and skips npm publish with a warning.
