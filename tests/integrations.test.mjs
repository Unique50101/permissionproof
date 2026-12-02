import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
	mkdtempSync,
	writeFileSync,
	mkdirSync,
	readFileSync,
	rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { checkPostgres } from "../examples/postgresql/test.mjs";
import { checkGraphQL } from "../examples/graphql/test.mjs";
import { runDemo } from "../dist/examples/shop/index.js";
import { format, formats } from "../dist/packages/reporting/index.js";
import { discover } from "../dist/packages/discovery/index.js";
import { restRead } from "../dist/packages/adapters/index.js";
const cli = resolve("dist/cli.js");
const invoke = (...args) =>
	spawnSync(process.execPath, [cli, ...args], {
		encoding: "utf8",
		timeout: 20000,
	});
test("in-process GraphQL field evidence and non-admin PostgreSQL RLS", async () => {
	assert.equal((await checkGraphQL()).counts.passed, 1);
	assert.equal((await checkPostgres()).regression.counts.failed, 1);
});
test("REST observation rejects ambiguous bodies and service faults", async () => {
	const run = (r) =>
		restRead(
			r,
			true,
			(b) => b?.id === "fixture",
			(b) => b?.code === "denied",
		);
	assert.equal(
		(await run(new Response("maintenance", { status: 503 }))).kind,
		"infrastructure-error",
	);
	assert.equal((await run(new Response("html"))).kind, "inconclusive");
	assert.equal(
		(await run(Response.json({ code: "other" }, { status: 403 }))).kind,
		"inconclusive",
	);
	assert.equal(
		(await run(Response.json({ code: "denied" }, { status: 403 }))).decision,
		"deny",
	);
});
test("CLI commands operate on actual runs; exports retain semantics", async () => {
	const dir = mkdtempSync(join(tmpdir(), "pp-"));
	try {
		const c = join(dir, "permissionproof.yml"),
			a = join(dir, "a.json"),
			b = join(dir, "b.json");
		assert.equal(invoke("init", "--yes", "--out", c).status, 0);
		assert.equal(invoke("init", "--yes", "--out", c).status, 2);
		assert.equal(invoke("validate", "--config", c).status, 0);
		assert.equal(invoke("test", "--config", c).status, 3);
		assert.equal(invoke("test", "--demo", "regression", "--save", a).status, 1);
		assert.equal(invoke("test", "--demo", "corrected", "--save", b).status, 0);
		assert.equal(
			JSON.parse(invoke("compare", "--before", a, "--after", b).stdout).resolved
				.length,
			1,
		);
		assert.match(
			invoke("explain", "--run", a, "--id", "owner-read").stdout,
			/handler/,
		);
		for (const cmd of ["--help", "version", "doctor", "discover"])
			assert.equal(invoke(cmd).status, 0);
		assert.equal(invoke("typo").status, 2);
		const report = (await runDemo("regression")).report;
		for (const f of formats) {
			const output = format(report, f);
			assert.ok(output.length > 0);
		}
		assert.equal(JSON.parse(format(report, "sarif")).runs[0].results.length, 1);
		assert.match(format(report, "junit"), /failures="1"/);
		const h = join(dir, "report.html");
		assert.equal(
			invoke("report", "--run", a, "--format", "html", "--out", h).status,
			0,
		);
		assert.match(readFileSync(h, "utf8"), /Content-Security-Policy/);
	} finally {
		rmSync(dir, { recursive: true, force: true });
	}
});
test("discovery ignores executable hooks and secret files", () => {
	const dir = mkdtempSync(join(tmpdir(), "pp-scan-"));
	try {
		mkdirSync(join(dir, "src"));
		writeFileSync(
			join(dir, "package.json"),
			JSON.stringify({
				scripts: { install: "untrusted" },
				dependencies: { react: "1", express: "1" },
			}),
		);
		writeFileSync(join(dir, ".env"), "private");
		writeFileSync(join(dir, "src", "firestore.rules"), "");
		const scan = discover(dir);
		assert.deepEqual(
			scan.findings.map((f) => f.technology),
			["express", "react", "firestore"],
		);
		assert.ok(!JSON.stringify(scan).includes("private"));
	} finally {
		rmSync(dir, { recursive: true, force: true });
	}
});
test("MCP supports initialization, discovery, evidence tools and sanitized errors", async () => {
	const { config, evidence } = await runDemo();
	const messages = [
		{ method: "initialize", params: { protocolVersion: "2025-06-18" } },
		{ method: "tools/list" },
		{
			method: "tools/call",
			params: { name: "evaluate_evidence", arguments: { config, evidence } },
		},
		{
			method: "tools/call",
			params: {
				name: "validate_policy",
				arguments: { config: { token: "RAW_SECRET_SAMPLE" } },
			},
		},
		{ method: "no-method" },
	]
		.map((x, id) => JSON.stringify({ jsonrpc: "2.0", id, ...x }))
		.join("\n");
	const p = spawnSync(process.execPath, ["dist/mcp.js"], {
		input: messages + "\n",
		encoding: "utf8",
	});
	assert.equal(p.status, 0);
	const responses = p.stdout
		.trim()
		.split("\n")
		.map((x) => JSON.parse(x));
	assert.equal(responses[1].result.tools.length, 4);
	assert.equal(
		JSON.parse(responses[2].result.content[0].text).counts.passed,
		25,
	);
	assert.equal(responses[3].result.isError, true);
	assert.equal(responses[4].error.code, -32601);
	assert.ok(!p.stdout.includes("RAW_SECRET_SAMPLE"));
});
