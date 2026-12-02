import { createInterface } from "node:readline";
import {
	evaluate,
	compare,
	remediation,
	type Evidence,
} from "../../packages/core/index.js";
import { validate } from "../../packages/config/index.js";
const policy = { type: "object" },
	bundle = {
		type: "object",
		properties: { config: policy, evidence: policy },
		required: ["config", "evidence"],
		additionalProperties: false,
	};
const tools = [
	{
		name: "validate_policy",
		description: "Validate an inline permission contract.",
		inputSchema: {
			type: "object",
			properties: { config: policy },
			required: ["config"],
			additionalProperties: false,
		},
	},
	{
		name: "evaluate_evidence",
		description:
			"Evaluate already collected observations from this inline run.",
		inputSchema: bundle,
	},
	{
		name: "explain_findings",
		description: "Explain permission mismatches in an inline run.",
		inputSchema: bundle,
	},
	{
		name: "compare_runs",
		description: "Compare two inline permission runs.",
		inputSchema: {
			type: "object",
			properties: { before: bundle, after: bundle },
			required: ["before", "after"],
			additionalProperties: false,
		},
	},
];
type Bundle = { config: unknown; evidence: Evidence };
const run = (v: Bundle) => evaluate(validate(v.config), v.evidence);
export function serve() {
	const rl = createInterface({ input: process.stdin, crlfDelay: Infinity });
	rl.on("line", (line) => {
		let id: string | number | null = null;
		const send = (reply: object) =>
			console.log(JSON.stringify({ jsonrpc: "2.0", id, ...reply }));
		try {
			if (Buffer.byteLength(line) > 4_000_000) throw Error();
			const msg = JSON.parse(line);
			if (msg.jsonrpc !== "2.0" || typeof msg.method !== "string")
				return send({ error: { code: -32600, message: "Invalid request" } });
			if (!Object.hasOwn(msg, "id")) return;
			if (typeof msg.id !== "string" && typeof msg.id !== "number")
				return send({ error: { code: -32600, message: "Invalid ID" } });
			id = msg.id;
			if (msg.method === "initialize")
				return send({
					result: {
						protocolVersion: "2025-06-18",
						capabilities: { tools: {} },
						serverInfo: { name: "permissionproof", version: "0.1.0-dev.1" },
					},
				});
			if (msg.method === "ping") return send({ result: {} });
			if (msg.method === "tools/list") return send({ result: { tools } });
			if (msg.method !== "tools/call")
				return send({ error: { code: -32601, message: "Method not found" } });
			const name = msg.params?.name,
				a = msg.params?.arguments;
			if (!tools.some((t) => t.name === name))
				return send({ error: { code: -32602, message: "Unknown tool" } });
			try {
				let result: unknown;
				if (name === "validate_policy")
					result = { valid: true, project: validate(a.config).project };
				else if (name === "compare_runs")
					result = compare(run(a.before), run(a.after));
				else {
					const report = run(a);
					result =
						name === "explain_findings"
							? report.rows
									.filter((x) => x.status === "failed")
									.map((x) => ({
										id: x.id,
										layer: x.layer,
										guidance: remediation(x),
									}))
							: report;
				}
				send({
					result: { content: [{ type: "text", text: JSON.stringify(result) }] },
				});
			} catch {
				send({
					result: {
						isError: true,
						content: [
							{
								type: "text",
								text: "Invalid permission contract or evidence.",
							},
						],
					},
				});
			}
		} catch {
			send({
				error: { code: -32700, message: "Malformed or oversized request" },
			});
		}
	});
}
