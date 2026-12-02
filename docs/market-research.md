# Authorization verification landscape

Research date: 2 December 2026. This is a comparison of documented capabilities. A feature absent from the reviewed documentation remains unverified.

| Tool | Documented focus | Implication for PermissionProof |
|---|---|---|
| Firebase Emulator Suite | Local authenticated and unauthenticated rule contexts, fixture setup, rule evaluation. [Firebase](https://firebase.google.com/docs/rules/unit-tests) | Use the official testing SDK and retain only the decision and effect. |
| Supabase RLS Tester | Interactive policy testing in Studio. [Feature announcement](https://supabase.com/changelog/45233-feature-preview-rls-tester) | Teams already have an interactive database workflow. Offer links between independently tested application layers. |
| Supabase and pgTAP | SQL and application-level testing with CI integration. [Testing guide](https://supabase.com/docs/guides/local-development/testing/overview) | Keep database assertions close to their existing suites. |
| rlsautotest | Generates pgTAP tests and seed data. [Repository](https://github.com/unitautogen/rlsautotest) | Generating SQL test cases alone has established alternatives. |
| TenantCheck | Explicit authorization matrices for multi-tenant HTTP APIs, pytest and reports. [Repository](https://github.com/AvivShpak/tenantcheck) | An API-only matrix offers limited differentiation. |
| Overstep | API and MCP authorization regression testing, baselines and SARIF. [Repository](https://github.com/kabiri-labs/overstep) | SARIF, drift detection and permission matrices already exist. |
| Cerbos | Policy authoring, validation and repeatable tests within a policy platform. [Documentation](https://docs.cerbos.dev/cerbos/latest/tutorial/04_testing-policies.html) | Teams with existing policy engines can import independently observed outcomes. |

OWASP describes a role/resource/action matrix and recurring authorization checks in CI. This supports the technical design. It does not quantify market size or establish product demand. [OWASP guidance](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Regression_Testing_Cheat_Sheet.html)

**Opportunity to validate.** A small team using a frontend, an API and a database often has three different test harnesses. A shared rule ID lets a reviewer follow the same business requirement across all three. The working shop demonstrates this is technically feasible. Interview maintainers and measure time to locate a mismatch before making adoption or revenue forecasts. The local demo and free CLI are initial paths for student and open-source adoption.

**Names and search limits.** The npm registry returned HTTP 404 for the exact unscoped name during research. This is a point-in-time lookup, with no reservation or guarantee of publishing rights. Searches of PyPI, GitHub Marketplace and VS Code Marketplace did not establish a claimable exact name. PyPI's direct JSON lookup timed out from this environment. Recheck when publishing. Registry, marketplace and forum search results did not supply reliable demand counts. [npm registry](https://registry.npmjs.org/permissionproof) · [PyPI](https://pypi.org/project/permissionproof/) · [GitHub Marketplace](https://github.com/marketplace) · [VS Code Marketplace](https://marketplace.visualstudio.com/)

The initial npm dependencies were checked against registry metadata. TypeScript 5.9.3 was selected for the existing NodeNext/tsc build. package-lock.json records the tested versions. Node 24 is the minimum maintained line targeted here. The Firestore example uses a separately locked SDK and a checksum-pinned emulator artifact.
