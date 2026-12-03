# Development and distribution report

**3 December 2026 · 0.1.0-dev.1 · Unique Open Sources**

| Status | Delivery |
|---|---|
| Implemented and verified | Strict TypeScript modules, JSON/YAML contracts and schema, bounded static framework discovery, a deterministic evidence engine, six outcome states, severity gates, filtering, incomplete coverage, CLI and compare. |
| Implemented and verified | Shop component rendering, in-process REST handler, independent SQLite view and persisted update checks. A shared rule identifies the API-only regression. |
| Implemented and verified | Firestore emulator owner and guest read assertions; corrected and over-restrictive variants. PGlite ordinary-role RLS and a nested GraphQL field assertion. These are first-party fixture integrations with defined scope. |
| Implemented and verified | Responsive loopback dashboard, HTML, JSON, text, Markdown, JUnit, CSV, SARIF and SVG exports. Read-only MCP operations have protocol-level tests. Basic Python wrapper and schema-only VSIX are packaged. |
| Implemented and verified | Public [repository](https://github.com/Unique50101/permissionproof), MIT license, community files, workflows and a compiled reusable GitHub Action. The initial implementation is commit [e90d112](https://github.com/Unique50101/permissionproof/commit/e90d112774d621e0e08dc551130e5052b4244757). Both fixture and CI checks are documented in [test results](test-report.md). |
| Partially implemented | Firebase, PostgreSQL, GraphQL, REST and frontend integrations. The developer's own test suite can also supply observations. The engine does not infer enforcement from discovered metadata. |
| Verified in VS Code | The installed preview extension provided schema completion and diagnostics. The hosted test also corrected a contract and checked that the diagnostic cleared. |
| Not implemented | Full Supabase stack, Firebase Auth/Storage coverage, comprehensive CRUD/framework adapters, arbitrary-target test orchestration, complete config inheritance, multi-run charting and full editor tooling. |
| Published | The [installation table](../README.md#install-the-developer-preview) links to the npm CLI, Python wrapper, GitHub Action, VS Code extension and official MCP Registry entry. |

**UniqueOSS directory.** The [project card](https://uniqueoss.com/#projects) links to the repository and guide. [Website PR 1](https://github.com/Unique50101/unique-website/pull/1) added the card. [Website PR 2](https://github.com/Unique50101/unique-website/pull/2) added the five package listings, each with its version, command and links. The [installation dropdown](https://uniqueoss.com/#permissionproof-packages) groups all five options under PermissionProof. Desktop and mobile checks covered keyboard controls, the direct project link and each copy button.

**Architecture.** The modules in packages/ separate config validation, discovery, observations, evaluation, reporting and dashboard rendering. One npm distribution installs the CLI and JavaScript API together. The Action is bundled separately and accepts workspace-relative inputs. The MCP stdio server and Python wrapper reuse the same engine. [CLI and API guide](guide.md) · [Research](market-research.md) · [Security review](security-review.md) · [Roadmap and acceptance](release-checklist.md).

## Preview release records

- [GitHub pre-release v0.1.0-dev.1](https://github.com/Unique50101/permissionproof/releases/tag/v0.1.0-dev.1) targets commit [318d100](https://github.com/Unique50101/permissionproof/commit/318d1006649c6bcb56a720a2cb26b47145d5c4ad). A [distribution workflow](https://github.com/Unique50101/permissionproof/actions/runs/46917248021) tested the preview and attached the npm tarball, Python wheel, schema-only VSIX and SHA256SUMS.
- A clean npm install passed all 25 corrected shop checks. The public PyPI wheel passed validation, evaluation and Markdown export using the npm CLI. The VS Code package passed a real editor-host test for completion, diagnostics and correction.
- The [PyPI publication](https://github.com/Unique50101/permissionproof/actions/runs/46917149666) and [MCP publication](https://github.com/Unique50101/permissionproof/actions/runs/46917389116) ran through GitHub Actions. The initial VS Code pre-release used version `0.1.0`. [Editor update 0.1.1](https://github.com/Unique50101/permissionproof/releases/tag/vscode-v0.1.1) adds the project icon. Its [editor-host test](https://github.com/Unique50101/permissionproof/actions/runs/47021710229) verified the installed PNG, schema diagnostics, correction and completion.
- The [regular VS Code release 0.2.0](https://github.com/Unique50101/permissionproof/releases/tag/vscode-v0.2.0) includes a [three-screenshot walkthrough](../integrations/vscode/README.md) of schema completion, an invalid version and its correction. The [packaging and editor-host workflow](https://github.com/Unique50101/permissionproof/actions/runs/47061141205) checks the installed extension.
- [Earlier CI](https://github.com/Unique50101/permissionproof/actions/runs/46858155344) passed on Windows, Ubuntu and macOS and ran the independent Firestore emulator job.
