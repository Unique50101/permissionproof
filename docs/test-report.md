# Verification report

2 December 2026. Tests used synthetic data. The two deliberately over-restrictive fixtures must produce a failed permission check for their regression assertions to pass.

| Check | Actual result |
|---|---|
| TypeScript strict compilation and Biome lint | Passed locally |
| Node test suite | 24 passed, 0 failed, 0 skipped |
| Engine coverage, dist/packages/core/index.js | 100% lines, 98.48% branches, 100% functions. This measurement covers the engine module only. |
| Corrected shop | All 25 layer checks passed |
| Regression shop | 24 passed and 1 failed. Only the API for owner-read denied the legitimate owner. |
| Firestore Emulator, Java 21 and official rules SDK | Corrected 2/2 passed. Regression 1 passed and 1 failed. The guest denial held in both. |
| Real SQL and GraphQL | PGlite ordinary-role RLS and a nested GraphQL field assertion passed inside the integration suite. |
| Browser | Chromium verified filter counts, sorting, finding expansion, dark mode, JSON export, mobile width and the two rendered identities. |
| GitHub CI | All four jobs passed on the final implementation commit. [Windows, macOS, Ubuntu and Firestore run](https://github.com/Unique50101/permissionproof/actions/runs/46858155344) |
| npm audit | Zero known advisories in the root and Firestore fixture lockfiles after upgrading the example's transitive gRPC dependency and rerunning the emulator tests. |
| Package checks | Local npm tarball installation and shop run, installed Python wheel validation, evaluation, and Markdown export; VSIX archive validation. [Independent distribution and clean-install run](https://github.com/Unique50101/permissionproof/actions/runs/46858155306). |

## Reproduce

From the repository root, run:

```sh
npm ci
npm run build
npm run typecheck
npm run lint
npm run coverage
npm run bench
npm ci --prefix examples/firestore
node scripts/fetch-emulator.mjs
node examples/firestore/run.mjs .permissionproof/firestore.jar
```

For browser coverage use the bundled Chromium installed by Playwright or set PP_CHROMIUM to an existing compatible Chromium executable, then run `node scripts/browser.mjs`. To capture the screenshots, create .permissionproof first and run the same script with `--capture`. The local run used Chromium on Linux. Browser engine and browser UI compatibility beyond the recorded run are unverified.

## Benchmark

Node 24.22.3 on Linux x64, AMD EPYC 9V74. The generated matrix has 1,000 requirements, three layers each, all with concrete observations. Each median uses seven samples after an initial evaluation.

| Measurement | Result |
|---|---:|
| Evaluate 3,000 observations | 169.20 ms |
| Render the same 3,000 rows to HTML | 28.25 ms |
| Discover this checkout | 1.47 ms |
| Peak RSS for the benchmark process | 129 MiB |

Timings describe this machine and fixture size. They exclude network and emulator startup. The benchmark evaluates local evidence sequentially. Parallel throughput and incremental execution have not been characterized.

## Captures

[Dashboard screenshot](../assets/dashboard.png) · [Actual command output in a terminal renderer](../assets/cli.png) · [Animated demonstration](../assets/walkthrough.gif).
