# <img src="assets/permissionproof.svg" alt="" width="32" align="center"> PermissionProof

**Test every permission before you ship.** A local-first authorization contract checker from Unique Open Sources. Declare what an actor may do once, and see the evidence for each application layer side by side.

A customer should be able to read an order they own. In the included shop, the regression fixture removes that permission from the API. The interface still shows the order and the database still returns it. PermissionProof points to the API row for `owner-read`.

[![CI](https://github.com/Unique50101/permissionproof/actions/workflows/ci.yml/badge.svg)](https://github.com/Unique50101/permissionproof/actions/workflows/ci.yml) · [MIT license](LICENSE) · [UniqueOSS project directory](https://uniqueoss.com/#projects)

## Install the developer preview

Use Node.js 24.12 or newer to install the CLI and run its included shop test.

```sh
npm install -g permissionproof@0.1.0-dev.1
permissionproof test --demo corrected
```

| Distribution | Use it |
|---|---|
| [npm CLI and JavaScript API](https://www.npmjs.com/package/permissionproof) | `npm install -g permissionproof@0.1.0-dev.1` |
| [Python wrapper](https://pypi.org/project/permissionproof/0.1.0.dev1/) | Install the CLI above, then run `python -m pip install permissionproof==0.1.0.dev1` |
| [GitHub Action](https://github.com/marketplace/actions/permissionproof) | Add `uses: Unique50101/permissionproof@v0.1.0-dev.1` to a workflow step after generating evidence |
| [VS Code extension](https://marketplace.visualstudio.com/items?itemName=uniqueoss.permissionproof) | `code --install-extension uniqueoss.permissionproof --pre-release` installs the schema extension for VS Code 1.90 or newer |
| [MCP server](https://registry.modelcontextprotocol.io/v0.1/servers/io.github.Unique50101%2Fpermissionproof/versions/0.1.0-dev.1) | Start the stdio server with `npx -y permissionproof@0.1.0-dev.1 mcp` |

The [GitHub pre-release](https://github.com/Unique50101/permissionproof/releases/tag/v0.1.0-dev.1) includes the CLI tarball, Python wheel, VSIX and SHA-256 checksums.

## Run the shop from source

Use Node.js 24.12 or newer and npm. From a checkout of this repository:

```sh
npm ci
npm run build
node dist/cli.js test --demo corrected --save good.json
node dist/cli.js test --demo regression --save regression.json
node dist/cli.js dashboard --run regression.json
```

The regression command intentionally exits 1 and writes its run before exiting. Open the loopback address printed by the dashboard. Run the commands individually if your shell stops on a nonzero exit.

| Requirement | Frontend | API | Database |
|---|---|---|---|
| Owner reads own order, corrected | Passed | Passed | Passed |
| Same requirement, regression | Passed | Failed | Passed |

![PermissionProof dashboard showing the API regression](assets/dashboard.png)

[Animated dashboard walkthrough](assets/walkthrough.gif) · [Actual CLI output](assets/cli.png)

## Use your own test evidence

1. Run `node dist/cli.js init --yes`. Review the example identities and replace the requirements with your application's permission contract.
2. Add observations in the tests that already exercise your components. Each observation carries a rule ID, layer, fixture precondition, decision and the observed data or state effect.
3. Use `node dist/cli.js test --config permissionproof.json --evidence evidence.json --save run.json`. Missing evidence makes the CI gate incomplete. Raw response bodies, headers and tokens have no fields in the evidence format.
4. Use `node dist/cli.js report --run run.json --format html --out report.html` to save an interactive report. Compare two saved runs with `node dist/cli.js compare --before regression.json --after good.json`.

## Architecture

```mermaid
flowchart TD
  A["Reviewed permission contract"] --> C["Validate and match requirement IDs"]
  B["Observations from application tests"] --> C
  C --> D["Compare decision and effect by layer"]
  D --> E["CLI and CI gate"]
  D --> F["Local dashboard and exports"]
```

The shop executes a rendered component, in-process REST handler and in-memory SQLite queries independently. Separate fixtures exercise official Firestore rules testing, PostgreSQL RLS through PGlite and GraphQL field selection. Imported observations depend on the assertions in the producer. The CLI accepts local files and synthetic demos.

## Documentation

- [Guide, CLI, API and examples](docs/guide.md)
- [Configuration schema](packages/config/schema.json)
- [Market research and tool comparison](docs/market-research.md)
- [Security model and review](docs/security-review.md)
- [Development and distribution status](docs/development-report.md)
- [Test results and benchmarks](docs/test-report.md)
- [Release checklist and roadmap](docs/release-checklist.md)
- [Contributing](CONTRIBUTING.md) · [Security reporting](SECURITY.md) · [MIT license](LICENSE)
