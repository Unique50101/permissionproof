# Developer preview release checklist

Version: 0.1.0-dev.1. The public repository can be used from source. The preview packaging workflow builds an npm tarball, Python wheel, VSIX and checksum manifest. Its explicit draft option prepares a maintainer-reviewed GitHub release. The [public release](https://github.com/Unique50101/permissionproof/releases/tag/v0.1.0-dev.1) includes the tested artifacts and checksums. See the [installation commands](../README.md#install-the-developer-preview).

| Gate | Evidence |
|---|---|
| Type check, lint, core and integration suites | npm run typecheck, npm run lint, npm run coverage |
| Test real decisions and state | Shop, local Firestore rules, SQL RLS and GraphQL field fixtures |
| Cross-platform CI | Windows, Ubuntu and macOS jobs and separate Firestore job |
| Browser and dashboard | Linux Chromium exercises filtering, sorting, theming, JSON download, finding expansion and a mobile viewport |
| Packaging | Clean npm install, Python wheel validation and report generation, and installed VSIX tests in VS Code |
| Audit | npm audit for root and emulator example dependency trees |
| Public registries | Preview published to npm, PyPI and the official MCP Registry. The reusable Action is listed on GitHub Marketplace. |
| VS Code Marketplace | Publisher `uniqueoss`, extension `permissionproof`, regular release `0.2.0`. Clean install and editor-host checks cover the package, completion and diagnostics. |
| Website | Project card and five installation rows merged in [directory PR 1](https://github.com/Unique50101/unique-website/pull/1) and [package PR 2](https://github.com/Unique50101/unique-website/pull/2). The [dropdown](https://uniqueoss.com/#permissionproof-packages) was tested at desktop and mobile widths, including keyboard operation and all five copy buttons. |

## Remaining implementation

1. Expand first-party tests for Firebase Auth and Storage, more Firestore operations and SQL grants, functions, views and storage policies.
2. Add maintained Supabase service and framework-specific fixtures for Express, Next.js, FastAPI, Django, React, Angular and Vue. Track which versions have passed.
3. Extend contract authoring with inheritance and environment overlays, richer attribute expressions, and relationship resolution. Add a reviewed discovery-to-policy draft workflow.
4. Expand browser-level frontend interaction tests and field/mutation cases, while retaining source-specific evidence provenance and incomplete states.
5. Add an editor findings panel and cover it in the existing VS Code host suite. Extend MCP client interoperability coverage and score history across a sequence of runs.

The source preview and the full platform have separate completion criteria. The release notes must describe only capabilities that have actually run.
