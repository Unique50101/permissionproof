# Using PermissionProof

## First run

Follow the five commands in the [README](../README.md). The source installation works without registry publication. Run the regression and corrected variants separately. Expand the API finding and filter the matrix by `owner-read` to see the other two layers. The dashboard is a local reader for a saved run. Give the dashboard a previous run with `--before previous.json` to inspect introduced, persistent, resolved and unverified findings. Use Ctrl+C to stop it. HTML reports also open offline.

## Define the contract

The full example is [permissionproof.json](../examples/shop/permissionproof.json). Use the [version 1 schema](../packages/config/schema.json) in your editor. YAML 1.2 and JSON share the same validation. Project, environment, actor, role, resource, action and mapping names use lowercase slugs. Keep real identities and credentials outside the contract. Each actor has a role, tenant and session state. Each requirement identifies one actor, resource, action, relationship, expected decision, severity and the layers to verify. Use `read` for visibility and `change` for changes to persisted state. Action names can represent custom operations. Relationships and identities describe the scenario that the producer must establish. This explicit format supports policies defined per actor and condition. There is no embedded expression evaluator.

## Connect an existing test suite

The root JavaScript API exports `validate`, `digest`, `evidenceFor`, `evaluate`, `gate`, `compare` and `remediation`. Use your application's normal unit or integration tests to generate observations. The following example assembles one observation from the bundled shop. Other required rows will remain inconclusive until the tests supply them.

```js
import {readFileSync,writeFileSync} from 'node:fs';
import {evaluate,evidenceFor,validate} from './dist/packages/core/index.js';
import {renderCard} from './dist/examples/shop/index.js';
const policy=validate(JSON.parse(readFileSync('examples/shop/permissionproof.json','utf8')));
const view=renderCard({id:'alice',...policy.identities.alice});
const evidence=evidenceFor(policy,[{
  requirement:'owner-read',layer:'frontend',
  observation:{kind:'read',fixturePresent:true,visible:view.includes('synthetic-paper-order'),decision:view.includes('data-order="visible"')?'allow':'deny'}
}], 'ui-test',process.env.GITHUB_SHA ?? null);
writeFileSync('evidence.json',JSON.stringify(evidence));
console.log(evaluate(policy,evidence).counts);
```

A **read** observation requires a known-present synthetic fixture, a decision and whether the expected specific data appeared. A **change** requires the precondition, whether any state changed, whether the resulting change was intended and the operation's decision. Inspect the persisted result after the operation. A denied mutation with any side effect fails. For unavailable or untested components use one of `skipped`, `unsupported`, `inconclusive` or `infrastructure-error` as the observation kind. Each requirement/layer pair accepts one observation per run. Preserve each policy plus evidence pair when saving history.

## CLI and reports

| Command | Behavior |
|---|---|
| `init --yes --out policy.yml` | Writes a fresh editable template. JSON syntax is valid YAML. Existing files are protected. |
| `discover --root .` | Lists technology markers and paths. Permissions remain unknown until reviewed. |
| `validate --config policy.yml` | Checks schemas and references. |
| `test --config policy.yml --evidence evidence.json --save run.json` | Evaluates all declared mappings and persists a reusable run bundle. |
| `test --demo corrected` or `test --demo regression` | Executes the local shop. |
| `report --run run.json --format html --out report.html` | Exports text, HTML, JSON, Markdown, JUnit XML, SARIF, CSV or SVG. |
| `dashboard --run run.json` | Starts the loopback report viewer with search, filters, sorting, finding details and JSON export. |
| `explain --run run.json --id owner-read` | Shows per-layer outcomes and guidance. |
| `compare --before first.json --after next.json` | Reports introduced, persistent, resolved and no-longer-verifiable failures and coverage change. |
| `doctor`, `version`, `--help` | Inspect the environment, package version or command help. |

Filter tests by role, resource or layer. `--fail-on` selects low, medium, high or critical. Exit 0 satisfies the configured gate. Exit 1 means a finding meets the threshold, 2 means invalid input or infrastructure failure, and 3 means incomplete evidence or an empty selection. Errors take priority over mismatches, which take priority over missing evidence. A skipped or otherwise incomplete selected check keeps CI from passing. A lower-severity finding can remain visible below the configured gate.

Declared coverage = (passed + failed selected layer checks) / all declared layer checks. Pass rate = passed / (passed + failed), and is undefined with no decided checks. Severity counts group failed layers, so one requirement can contribute multiple findings. Duration is engine evaluation time. The CLI reports four severity counts separately. Compare matches requirement, layer, mapping, actor, role, resource, action, relationship and expectation. A removed or untested failure remains unverified.

## Fixtures and integrations

- **Firestore**. Install the locked fixture dependencies with `npm ci --prefix examples/firestore`. Run `node scripts/fetch-emulator.mjs` then `node examples/firestore/run.mjs .permissionproof/firestore.jar` with Java 21 installed. It seeds one synthetic receipt and checks the authenticated owner and the guest through the official SDK. The regression rule denies a legitimate owner. Open the saved run with `node dist/cli.js dashboard --run .permissionproof/firestore/regression.json`. The process exits after cleanup.
- **PostgreSQL**. The integration suite executes the PostgreSQL engine compiled to WebAssembly in PGlite. It creates a fresh database, sets an ordinary role and tests an RLS policy before and after an over-restrictive change. Full Supabase services and hosted PostgreSQL are outside this fixture.
- **REST, frontend, and GraphQL**. The shop creates a Fetch Request and calls an in-process handler. Its database oracle reads an independent SQLite view. Component rendering is exercised by the shop and browser test. The separate GraphQL fixture checks a nested field and public sibling in the same result. See the tests for complete executable examples.
- **Python**. Install the npm CLI first, then run `python -m pip install permissionproof==0.1.0.dev1` with Python 3.9 or newer. The wrapper calls the installed CLI. Its validate, evaluate and report functions work in a project test suite or notebook. Use a trusted executable path. The wrapper preserves failure and incomplete exit codes.
- **MCP**. Configure a stdio client with `{"command":"npx","args":["-y","permissionproof@0.1.0-dev.1","mcp"]}`. The four read-only tools validate, evaluate, explain or compare inline data. Client UI-specific setup varies.
- **VS Code**. The extension under integrations/vscode contributes schema completion and diagnostics for JSON in untrusted workspaces. A schema-only extension has no activation code. Install the preview with `code --install-extension uniqueoss.permissionproof --pre-release`, then open a file named `permissionproof.json` or ending in `.permissionproof.json`.
- **GitHub Actions**. Generate observations with your own reviewed tests, setting their commit to GITHUB_SHA. Use the Action afterward. The repository CI generates isolated shop evidence before calling its local Action. The example pins the commit tagged `v0.1.0-dev.1`.

```yaml
permissions:
  contents: read
steps:
  - uses: actions/checkout@v6
    with:
      persist-credentials: false
  # Run your project's normal tests here to produce evidence.json.
  - uses: Unique50101/permissionproof@318d1006649c6bcb56a720a2cb26b47145d5c4ad
    with:
      config: permissionproof.json
      evidence: evidence.json
      fail-on: high
```

## Troubleshooting

A policy digest mismatch means the observations came from a different contract. Regenerate them with the reviewed policy. A successful response without the expected data is inconclusive. Check the synthetic fixture and the application's data assertion. Use a fresh file name if init reports EEXIST. An incomplete report remains useful for identifying missing layer coverage.
