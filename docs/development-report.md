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

**Directory.** One project card and its compatible visual were added through [UniqueOSS website PR 1](https://github.com/Unique50101/unique-website/pull/1), merge commit `0cdb693314c96024f2a1a49abc69159b374d9e0c`. The production build and rendered category filters passed. Deployed to the existing Firebase Hosting site uniqueopensources. Both uniqueoss.com and uniqueopensources.web.app returned the approved production bundle main-FXRGFJ1w.js byte-for-byte after deployment. Package sections have no PermissionProof registry entries.

**Architecture.** The modules in packages/ separate config validation, discovery, observations, evaluation, reporting and dashboard rendering. One npm distribution installs the CLI and JavaScript API together. The Action is bundled separately and accepts workspace-relative inputs. The MCP stdio server and Python wrapper reuse the same engine. [CLI and API guide](guide.md) · [Research](market-research.md) · [Security review](security-review.md) · [Roadmap and acceptance](release-checklist.md).

Use the quick start in the [README](../README.md) for installation from source. Preview artifacts can be installed from the local tarball or wheel by passing its full path to npm install or python -m pip install. No public registry install command is advertised.


## Final release records

- Verified implementation commit [3dc58e9](https://github.com/Unique50101/permissionproof/commit/3dc58e91c22b9809c0b19590b5a743c00b3bce36). [CI on this commit](https://github.com/Unique50101/permissionproof/actions/runs/46858155344) passed Windows, Ubuntu, macOS and the independent Firestore emulator job.
- [Distribution verification](https://github.com/Unique50101/permissionproof/actions/runs/46858155306) passed. [Draft release run](https://github.com/Unique50101/permissionproof/actions/runs/46858615179) packaged and attached an npm tarball, Python wheel, schema-only VSIX and SHA256SUMS. Maintainers can open the draft in the repository Releases view. It is a private draft in a public source repository.
- The local clean consumer install passed all 25 corrected shop checks. The installed Python wheel passed validation, evaluation and Markdown export. The VSIX archive passed integrity verification. Interactive VS Code extension-host verification is pending.
- The project homepage and topics are configured. Discussions are enabled. The main branch has classic protection against force pushes and deletions and requires PR conversations to be resolved. Normal maintainer bypass behavior is retained.
- Public installation from npm, PyPI and VS Code Marketplace remains pending publisher authentication and the acceptance items in [the release checklist](release-checklist.md). The GitHub Action can be pinned to the verified implementation commit.
- No new hosting site or product landing page was created. The existing [UniqueOSS project directory](https://uniqueoss.com/#projects) now contains the project card.
