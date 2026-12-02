# Developer preview release checklist

Version: 0.1.0-dev.1. The public repository can be used from source. The preview packaging workflow builds an npm tarball, Python wheel, VSIX and checksum manifest. Its explicit draft option prepares a maintainer-reviewed GitHub release. Local installation and validation instructions are in the guide.

| Gate | Evidence |
|---|---|
| Type check, lint, core and integration suites | npm run typecheck, npm run lint, npm run coverage |
| Test real decisions and state | Shop, local Firestore rules, SQL RLS and GraphQL field fixtures |
| Cross-platform CI | Windows, Ubuntu and macOS jobs and separate Firestore job |
| Browser and dashboard | Linux Chromium exercises filtering, sorting, theming, JSON download, finding expansion and a mobile viewport |
| Packaging | npm pack, clean tarball install, Python wheel smoke and VSIX archive inspection |
| Audit | npm audit for root and emulator example dependency trees |
| Public registries | Require publisher access, package identity checks and maintainer sign-off |
| VS Code Marketplace | Confirm publisher ownership and interactive extension-host acceptance |
| Website | Project card merged in [directory PR 1](https://github.com/Unique50101/unique-website/pull/1). Registry listings depend on publication |

## Remaining implementation

1. Expand first-party tests for Firebase Auth and Storage, more Firestore operations and SQL grants, functions, views and storage policies.
2. Add maintained Supabase service and framework-specific fixtures for Express, Next.js, FastAPI, Django, React, Angular and Vue. Track which versions have passed.
3. Extend contract authoring with inheritance and environment overlays, richer attribute expressions, and relationship resolution. Add a reviewed discovery-to-policy draft workflow.
4. Expand browser-level frontend interaction tests and field/mutation cases, while retaining source-specific evidence provenance and incomplete states.
5. Add an editor findings panel and integration tests in a real VS Code extension host. Extend MCP client interoperability coverage and score history across a sequence of runs.
6. Verify publisher identities, registry namespaces, Marketplace name availability, release provenance and reusable Action tagging before announcing package availability.

The source preview and the full platform have separate completion criteria. The release notes must describe only capabilities that have actually run.
