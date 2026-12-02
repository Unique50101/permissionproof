# Development and distribution report

**2 December 2026 · 0.1.0-dev.1 · Unique Open Sources**

| Status | Delivery |
|---|---|
| Implemented and verified | Strict TypeScript modules, JSON/YAML contracts and schema, bounded static framework discovery, a deterministic evidence engine, six outcome states, severity gates, filtering, incomplete coverage, CLI and compare. |
| Implemented and verified | Shop component rendering, in-process REST handler, independent SQLite view and persisted update checks. A shared rule identifies the API-only regression. |
| Implemented and verified | Firestore emulator owner and guest read assertions; corrected and over-restrictive variants. PGlite ordinary-role RLS and a nested GraphQL field assertion. These are first-party fixture integrations with defined scope. |
| Implemented and verified | Responsive loopback dashboard, HTML, JSON, text, Markdown, JUnit, CSV, SARIF and SVG exports. Read-only MCP operations have protocol-level tests. Basic Python wrapper and schema-only VSIX are packaged. |
| Implemented and verified | Public [repository](https://github.com/Unique50101/permissionproof), MIT license, community files, workflows and a compiled reusable GitHub Action. The initial implementation is commit [e90d112](https://github.com/Unique50101/permissionproof/commit/e90d112774d621e0e08dc551130e5052b4244757). Both fixture and CI checks are documented in [test results](test-report.md). |
| Partially implemented | Firebase, PostgreSQL, GraphQL, REST and frontend integrations. The developer's own test suite can also supply observations. The engine does not infer enforcement from discovered metadata. |
| Implemented but not verified in its host | Declarative VS Code extension. Schema packaging and file layout were inspected. Interactive extension-host acceptance and Marketplace publishing are outstanding. |
| Not implemented | Full Supabase stack, Firebase Auth/Storage coverage, comprehensive CRUD/framework adapters, arbitrary-target test orchestration, complete config inheritance, multi-run charting and full editor tooling. |
| Blocked by external requirements | npm, PyPI and VS Code Marketplace publication require authenticated publisher access or configured trusted publishing. The Action works by repository reference. Marketplace listing and MCP directory registration are pending. |

**Directory.** One project card and its compatible visual were added through [UniqueOSS website PR 1](https://github.com/Unique50101/unique-website/pull/1), merge commit `0cdb693314c96024f2a1a49abc69159b374d9e0c`. The production build and rendered category filters passed. Live Firebase Hosting deployment has not been verified. Package sections have no PermissionProof registry entries.

**Architecture.** The modules in packages/ separate config validation, discovery, observations, evaluation, reporting and dashboard rendering. One npm distribution installs the CLI and JavaScript API together. The Action is bundled separately and accepts workspace-relative inputs. The MCP stdio server and Python wrapper reuse the same engine. [CLI and API guide](guide.md) · [Research](market-research.md) · [Security review](security-review.md) · [Roadmap and acceptance](release-checklist.md).

Use the quick start in the [README](../README.md) for installation from source. Preview artifacts can be installed from the local tarball or wheel by passing its full path to npm install or python -m pip install. No public registry install command is advertised.
