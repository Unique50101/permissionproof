import {
	existsSync,
	mkdirSync,
	writeFileSync,
	renameSync,
	rmSync,
} from "node:fs";
import { resolve, dirname } from "node:path";
import { parseArgs } from "node:util";
import { randomUUID } from "node:crypto";
import { createInterface } from "node:readline/promises";
import {
	loadConfig,
	validate,
	boundedRead,
	isId,
	type Severity,
} from "../config/index.js";
import {
	compare,
	evaluate,
	evidenceFor,
	gate,
	remediation,
	type Evidence,
} from "../core/index.js";
import { discover } from "../discovery/index.js";
import { format } from "../reporting/index.js";
import { html, serveDashboard } from "../dashboard/index.js";
import { demoConfig, runDemo } from "../../examples/shop/index.js";
const help = `PermissionProof · Test every permission before you ship.

  init       Write an editable synthetic policy (interactive on a terminal)
  discover   Identify local technology markers without executing project code
  validate   Check a reviewed YAML or JSON contract
  test       Evaluate a contract and observations, or run the bundled shop
  report     Export a saved run as text, JSON, HTML, Markdown, CSV, JUnit, SARIF or SVG
  dashboard  Open a saved run on a local HTTP server
  explain    Explain one requirement from a saved run
  compare    Compare two saved runs with matching project and environment
  mcp        Start the read-only MCP server over standard input/output
  doctor     Check the current Node runtime and working directory
  version    Show package version

  test --config policy.yml --evidence observations.json [--save run.json]
  test --demo corrected|regression [--role customer] [--resource orders]
  test --layer frontend|api|database --fail-on low|medium|high|critical
  report --run run.json --format html --out report.html
  dashboard --run run.json [--before earlier.json] [--port 4173]
  compare --before first.json --after next.json
  explain --run run.json --id owner-read
  discover --root .    init --out permissionproof.yml --yes

Exit codes: 0 gate satisfied, 1 mismatch at threshold, 2 input/infrastructure error,
3 incomplete or empty selection. Use --help on any command.`;
const opts = {
	config: "string",
	evidence: "string",
	save: "string",
	out: "string",
	run: "string",
	root: "string",
	format: "string",
	role: "string",
	resource: "string",
	layer: "string",
	port: "string",
	before: "string",
	after: "string",
	id: "string",
	demo: "string",
	"fail-on": "string",
	help: "boolean",
	yes: "boolean",
	ci: "boolean",
	"no-color": "boolean",
	verbose: "boolean",
} as const;
function output(file: string, content: string, exclusive = false) {
	mkdirSync(dirname(resolve(file)), { recursive: true });
	if (exclusive) {
		writeFileSync(file, content, { flag: "wx", mode: 0o600 });
		return;
	}
	const temp = resolve(dirname(file), ".pp-" + randomUUID() + ".tmp");
	try {
		writeFileSync(temp, content, { flag: "wx", mode: 0o600 });
		renameSync(temp, file);
	} finally {
		rmSync(temp, { force: true });
	}
}
export function readRun(file: string) {
	const data = JSON.parse(boundedRead(file));
	if (!data || typeof data !== "object") throw Error("Invalid run bundle");
	return evaluate(validate(data.config), data.evidence);
}
export async function main(argv: string[]) {
	try {
		const command = argv[0] ?? "help";
		const types = Object.fromEntries(
			Object.entries(opts).map(([key, type]) => [key, { type }]),
		) as Record<string, { type: "string" | "boolean" }>;
		const { values } = parseArgs({
			args: argv.slice(1),
			options: types,
			strict: true,
			allowPositionals: false,
		});
		const s = (k: string) =>
			typeof values[k] === "string" ? String(values[k]) : undefined;
		const need = (k: string) => {
			const v = s(k);
			if (!v) throw Error("Missing --" + k);
			return v;
		};
		const emit = (value: string) =>
			s("out") ? output(need("out"), value + "\n") : console.log(value);
		const configPath = () =>
			s("config") ??
			[
				"permissionproof.yml",
				"permissionproof.yaml",
				"permissionproof.json",
			].find(existsSync) ??
			"permissionproof.yml";
		if (command === "help" || command === "--help" || values.help) {
			console.log(help);
			return;
		}
		switch (command) {
			case "mcp": {
				const { serve } = await import("../../integrations/mcp/index.js");
				serve();
				return;
			}
			case "version":
			case "--version":
				console.log("0.1.0-dev.1");
				return;
			case "doctor": {
				const [major, minor] = process.versions.node.split(".").map(Number);
				if (major < 24 || (major === 24 && minor < 12))
					throw Error("Node 24.12 or newer required");
				emit(
					"Node " +
						process.version +
						" · " +
						process.platform +
						" / " +
						process.arch +
						" · runtime ready",
				);
				return;
			}
			case "init": {
				const config = demoConfig();
				config.project = "my-project";
				config.environment = "local";
				if (process.stdin.isTTY && !values.yes) {
					const rl = createInterface({
						input: process.stdin,
						output: process.stdout,
					});
					try {
						const name = (await rl.question("Project ID [my-project] ")).trim();
						if (name) {
							if (!isId(name)) throw Error("Use a lowercase project slug");
							config.project = name;
						}
					} finally {
						rl.close();
					}
				}
				const file = s("out") ?? "permissionproof.json";
				output(file, JSON.stringify(config, null, 2) + "\n", true);
				console.log(
					"Created policy template. Review every example assumption.",
				);
				return;
			}
			case "discover":
				emit(JSON.stringify(discover(resolve(s("root") ?? ".")), null, 2));
				return;
			case "validate": {
				const c = loadConfig(configPath());
				emit(
					"Valid policy · " +
						c.project +
						" · " +
						c.requirements.length +
						" requirements",
				);
				return;
			}
			case "test": {
				if (s("demo") && (s("config") || s("evidence")))
					throw Error("Choose either the bundled shop or a project contract");
				const variant = s("demo");
				if (
					variant !== undefined &&
					variant !== "corrected" &&
					variant !== "regression"
				)
					throw Error("Unknown demo variant");
				const demo = variant
					? await runDemo(variant, process.env.GITHUB_SHA ?? null)
					: null;
				const config = demo?.config ?? loadConfig(configPath());
				const evidence: Evidence =
					demo?.evidence ??
					(s("evidence")
						? JSON.parse(boundedRead(need("evidence")))
						: evidenceFor(config, []));
				if (
					s("layer") &&
					!["frontend", "api", "database"].includes(need("layer"))
				)
					throw Error("Unknown layer");
				const r = evaluate(config, evidence, {
					role: s("role"),
					resource: s("resource"),
					layer: s("layer"),
				});
				const code = gate(r, (s("fail-on") ?? "low") as Severity);
				if (s("save"))
					output(need("save"), JSON.stringify({ config, evidence }, null, 2));
				if (values.verbose)
					console.error(
						"Evaluated " +
							r.selected +
							" declared layer checks in " +
							r.durationMs +
							" ms",
					);
				emit(format(r, s("format") ?? "text"));
				process.exitCode = code;
				return;
			}
			case "report":
				emit(format(readRun(need("run")), s("format") ?? "text"));
				return;
			case "explain": {
				const items = readRun(need("run")).rows.filter(
					(x) => x.id === need("id"),
				);
				if (!items.length) throw Error("Unknown requirement");
				emit(
					items
						.map((x) =>
							[x.id, x.layer, x.status, x.reason, remediation(x)].join(" · "),
						)
						.join("\n"),
				);
				return;
			}
			case "compare":
				emit(
					JSON.stringify(
						compare(readRun(need("before")), readRun(need("after"))),
						null,
						2,
					),
				);
				return;
			case "dashboard": {
				const port = Number(s("port") ?? 4173);
				if (!Number.isInteger(port) || port < 0 || port > 65535)
					throw Error("Invalid port");
				const server = serveDashboard(
					html(
						readRun(need("run")),
						s("before") ? readRun(need("before")) : undefined,
					),
					port,
				);
				server.on("listening", () => {
					const a = server.address();
					if (a && typeof a !== "string")
						console.log("Dashboard http://127.0.0.1:" + a.port + "/");
				});
				server.on("error", () => {
					console.error("Dashboard could not open its local port");
					process.exitCode = 2;
				});
				return;
			}
			default:
				throw Error("Unknown command. Use permissionproof --help");
		}
	} catch (e) {
		const err = e as NodeJS.ErrnoException;
		const safe = err.code
			? "I/O error (" + String(err.code).replace(/[^A-Z0-9_]/g, "") + ")"
			: err instanceof SyntaxError
				? "Invalid input syntax"
				: err.message;
		console.error("PermissionProof: " + safe);
		process.exitCode = 2;
	}
}
