import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import { compare, remediation, statuses, type Report } from "../core/index.js";
export const esc = (s: unknown) =>
	String(s).replace(
		/[&<>"']/g,
		(c) =>
			({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
				c
			] ?? "",
	);
const css = readFileSync(new URL("static/style.css", import.meta.url), "utf8"),
	js = readFileSync(new URL("static/ui.js", import.meta.url), "utf8");
const hash = (s: string) =>
	"'sha256-" + createHash("sha256").update(s).digest("base64") + "'";
const mark =
	'<span class="mark"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 4h12l4 4v6l-8 7-8-7z" stroke="currentColor" stroke-width="2"/><path d="m8 11 3 3 6-7" stroke="currentColor" stroke-width="2"/></svg></span>';
const percent = (n: number | null) =>
	n === null ? "—" : Math.round(n * 1000) / 10 + "%";
function history(previous: Report, current: Report) {
	const delta = compare(previous, current);
	const groups: [string, Report["rows"]][] = [
		["New failures", delta.introduced],
		["Resolved", delta.resolved],
		["Persistent", delta.persistent],
		["Unverified", delta.unverified],
	];
	const details = groups
		.map(
			([title, items]) =>
				'<details class="finding"><summary>' +
				title +
				" · " +
				items.length +
				"</summary><p>" +
				esc(
					items.map((row) => row.id + " / " + row.layer).join(", ") ||
						"No checks in this group.",
				) +
				"</p></details>",
		)
		.join("");
	return (
		'<section class="history"><h2>Run comparison</h2><p class="hint">' +
		esc(previous.run) +
		" → " +
		esc(current.run) +
		" · Coverage change " +
		Math.round(delta.coverageDelta * 1000) / 10 +
		" percentage points</p>" +
		details +
		"</section>"
	);
}
export function html(r: Report, previous?: Report) {
	const klass = (s: string) => (s === "passed" || s === "failed" ? s : "other");
	const opt = (x: string) => "<option>" + esc(x) + "</option>";
	const metric = (label: string, value: string | number, detail: string) =>
		'<div class="metric"><small>' +
		label +
		"</small><strong>" +
		esc(value) +
		"</strong><span>" +
		detail +
		"</span></div>";
	const bars = statuses
		.filter((s) => r.counts[s])
		.map((s) => '<i class="' + klass(s) + " bar-" + s + '"></i>')
		.join("");
	const styles =
		css +
		statuses.map((s) => ".bar-" + s + "{flex:" + r.counts[s] + "}").join("");
	const failure = r.rows
		.filter((x) => x.status === "failed")
		.map(
			(x) =>
				'<details class="finding"><summary>' +
				esc(x.id) +
				" · " +
				esc(x.layer) +
				' <span class="badge failed">' +
				x.severity +
				"</span></summary><p>" +
				esc(x.reason) +
				". Expected " +
				x.expected +
				", observed " +
				x.observed +
				".</p><p>" +
				esc(remediation(x)) +
				"</p></details>",
		)
		.join("");
	const table = r.rows
		.map(
			(x) =>
				'<tr data-id="' +
				esc(x.id) +
				'" data-status="' +
				x.status +
				'" data-layer="' +
				x.layer +
				'"><td><b>' +
				esc(x.id) +
				"</b><small>" +
				esc(x.resource) +
				" / " +
				esc(x.action) +
				"</small></td><td>" +
				esc(x.actor) +
				"<small>" +
				esc(x.role) +
				" · " +
				esc(x.relation) +
				"</small></td><td>" +
				x.layer +
				"<small>" +
				esc(x.mapping) +
				"</small></td><td>" +
				x.expected +
				"</td><td>" +
				(x.observed ?? "—") +
				'</td><td><span class="badge ' +
				klass(x.status) +
				'">' +
				x.status +
				"</span></td></tr>",
		)
		.join("");
	const timed = esc(r.timestamp.replace("T", " ").replace(/\.\d{3}Z$/, " UTC"));
	return (
		'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src ' +
		hash(styles) +
		"; script-src " +
		hash(js) +
		"; base-uri 'none'; form-action 'none'\"><title>PermissionProof · " +
		esc(r.project) +
		"</title><style>" +
		styles +
		"</style></head><body><header><b>" +
		mark +
		'PermissionProof</b><nav><a href="#findings">Findings</a><a href="#matrix">Permission matrix</a><button id="theme">Dark mode</button></nav></header><main><div class="intro"><div><div class="eyebrow">' +
		esc(r.project) +
		" / " +
		esc(r.environment) +
		'</div><h1>Verification report</h1><p class="muted">' +
		esc(r.run) +
		" · " +
		timed +
		"</p></div><small>Commit <code>" +
		esc(r.commit?.slice(0, 12) ?? "unrecorded") +
		"</code><br>Evaluation " +
		r.durationMs +
		' ms</small></div><div class="metrics">' +
		metric("Declared checks", r.declared, r.selected + " selected") +
		metric(
			"Passed",
			r.counts.passed,
			percent(r.passRate) + " of decided checks",
		) +
		metric(
			"Failed",
			r.counts.failed,
			r.severity.critical + " critical · " + r.severity.high + " high",
		) +
		metric(
			"Policy coverage",
			percent(r.coverage),
			"Decided / declared checks",
		) +
		'</div><div class="panels"><section><h2>Check outcomes</h2><div class="stack" role="img" aria-label="Check outcome distribution">' +
		bars +
		'</div><div class="legend">' +
		statuses
			.map(
				(s) =>
					'<button class="' +
					klass(s) +
					'" data-pick="' +
					s +
					'">' +
					s +
					" " +
					r.counts[s] +
					"</button>",
			)
			.join("") +
		'</div><p class="hint">Select an outcome to filter the matrix.</p></section><section id="findings"><h2>Findings</h2>' +
		(failure || '<p class="hint">No mismatches in the decided checks.</p>') +
		'<p class="hint">Critical ' +
		r.severity.critical +
		" · High " +
		r.severity.high +
		" · Medium " +
		r.severity.medium +
		" · Low " +
		r.severity.low +
		"</p></section></div>" +
		(previous ? history(previous, r) : "") +
		'<section id="matrix"><div class="matrix-head"><h2>Permission matrix</h2><button id="export">Export JSON</button></div><div class="filters"><input type="search" aria-label="Search checks" id="search" placeholder="Search by rule, actor or resource"><select aria-label="Filter layer" id="layer"><option value="">All layers</option>' +
		["frontend", "api", "database"].map(opt).join("") +
		'</select><select aria-label="Filter status" id="status"><option value="">All outcomes</option>' +
		statuses.map(opt).join("") +
		'</select></div><div id="shown" aria-live="polite" class="hint">' +
		r.selected +
		" of " +
		r.selected +
		' checks</div><div class="tablebox"><table><thead><tr><th><button id="sort">Requirement ↕</button></th><th>Identity</th><th>Layer / mapping</th><th>Expected</th><th>Observed</th><th>Result</th></tr></thead><tbody>' +
		table +
		'</tbody></table></div></section><footer>Unique Open Sources · Results cover the declared requirements and supplied observations.</footer><div hidden id="payload">' +
		esc(JSON.stringify(r, null, 2)) +
		"</div></main><script>" +
		js +
		"</script></body></html>"
	);
}
export function serveDashboard(page: string, port: number) {
	const server = createServer((req, res) => {
		if (
			req.method !== "GET" ||
			req.url !== "/" ||
			req.headers.host !== "127.0.0.1:" + req.socket.localPort
		) {
			res.writeHead(404).end();
			return;
		}
		res
			.writeHead(200, {
				"Content-Type": "text/html; charset=utf-8",
				"Cache-Control": "no-store",
				"X-Content-Type-Options": "nosniff",
				"X-Frame-Options": "DENY",
			})
			.end(page);
	});
	return server.listen(port, "127.0.0.1");
}
