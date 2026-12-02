import { realpathSync, appendFileSync } from "node:fs";
import { resolve, relative, isAbsolute, sep } from "node:path";
import {
	loadConfig,
	boundedRead,
	type Severity,
} from "../packages/config/index.js";
import { evaluate, gate } from "../packages/core/index.js";
try {
	const root = realpathSync(process.env.GITHUB_WORKSPACE ?? process.cwd());
	const local = (name: string) => {
		const supplied = process.env["INPUT_" + name];
		if (!supplied || isAbsolute(supplied)) throw Error();
		const path = realpathSync(resolve(root, supplied)),
			rel = relative(root, path);
		if (!rel || rel === ".." || rel.startsWith(".." + sep) || isAbsolute(rel))
			throw Error();
		return path;
	};
	const r = evaluate(
		loadConfig(local("CONFIG")),
		JSON.parse(boundedRead(local("EVIDENCE"))),
	);
	if (process.env.GITHUB_SHA && r.commit !== process.env.GITHUB_SHA)
		throw Error();
	const code = gate(r, (process.env["INPUT_FAIL-ON"] ?? "low") as Severity);
	const summary = [
		"## PermissionProof",
		"",
		r.project + " · " + r.environment,
		"",
		r.counts.passed +
			" passed · " +
			r.counts.failed +
			" failed · " +
			r.selected +
			" selected / " +
			r.declared +
			" declared",
		"",
		...r.rows
			.filter((row) => row.status !== "passed")
			.slice(0, 100)
			.map(
				(row) =>
					"- " +
					row.id +
					" / " +
					row.layer +
					" · " +
					row.status +
					" · " +
					row.reason,
			),
	].join("\n");
	console.log(summary);
	if (process.env.GITHUB_STEP_SUMMARY)
		appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary + "\n");
	process.exitCode = code;
} catch {
	console.error(
		"PermissionProof could not validate the configured workspace inputs",
	);
	process.exitCode = 2;
}
