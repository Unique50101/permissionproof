import { performance } from "node:perf_hooks";
import os from "node:os";
import { runDemo } from "../dist/examples/shop/index.js";
import { discover } from "../dist/packages/discovery/index.js";
import { evaluate, evidenceFor } from "../dist/packages/core/index.js";
import { format } from "../dist/packages/reporting/index.js";
const { config } = await runDemo();
const template = config.requirements[0];
const requirements = Array.from({ length: 1000 }, (_, i) => ({
	...template,
	id: "rule-" + i,
}));
const policy = { ...config, requirements };
const evidence = evidenceFor(
	policy,
	requirements.flatMap((r) =>
		Object.keys(r.layers).map((layer) => ({
			requirement: r.id,
			layer,
			observation: {
				kind: "read",
				fixturePresent: true,
				visible: true,
				decision: "allow",
			},
		})),
	),
);
function time(fn) {
	const a = performance.now();
	fn();
	return +(performance.now() - a).toFixed(2);
}
const r = evaluate(policy, evidence);
const median = (fn) =>
	Array.from({ length: 7 }, () => time(fn)).sort((a, b) => a - b)[3];
console.log(
	JSON.stringify(
		{
			node: process.version,
			platform: process.platform,
			arch: process.arch,
			cpu: os.cpus()[0]?.model,
			checks: r.selected,
			samples: 7,
			medianMs: {
				evaluate: median(() => evaluate(policy, evidence)),
				html: median(() => format(r, "html")),
				discover: median(() => discover(".")),
			},
			peakRssMiB: Math.round(process.resourceUsage().maxRSS / 1024),
		},
		null,
		2,
	),
);
