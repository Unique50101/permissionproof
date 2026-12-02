import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import {
	readObservation,
	changeObservation,
	restRead,
} from "../../packages/adapters/index.js";
import {
	evaluate,
	evidenceFor,
	type Entry,
	type Observation,
} from "../../packages/core/index.js";
import {
	parseConfig,
	type Config,
	type Identity,
	type Requirement,
} from "../../packages/config/index.js";
const marker = "synthetic-paper-order";
export const demoConfig = () =>
	parseConfig(
		readFileSync(new URL("./permissionproof.json", import.meta.url), "utf8"),
	);
type Actor = Identity & { id: string };
export function renderCard(a: Actor) {
	const show =
		a.session === "active" &&
		(a.role === "admin" ||
			(a.tenant === "north" && (a.id === "alice" || a.role === "employee")));
	return show
		? '<article data-order="visible">synthetic-paper-order</article>'
		: '<p data-order="hidden">Order unavailable</p>';
}
function canRead(a: Actor) {
	return (
		a.session === "active" &&
		(a.role === "admin" ||
			(a.tenant === "north" && (a.role === "employee" || a.id === "alice")))
	);
}
function handler(
	request: Request,
	a: Actor,
	record: { id: string; quantity: number },
	regression: boolean,
) {
	const allowed =
		request.method === "GET"
			? canRead(a)
			: a.session === "active" && a.id === "alice" && a.tenant === "north";
	if (!allowed || (regression && request.method === "GET" && a.id === "alice"))
		return Response.json({ code: "denied" }, { status: 403 });
	if (request.method === "PATCH") record.quantity = 2;
	return Response.json(record);
}
async function api(
	r: Requirement,
	a: Actor,
	regression: boolean,
): Promise<Observation> {
	const record = { id: marker, quantity: 1 };
	const request = new Request("https://example.invalid/orders/fixture", {
		method: r.action === "read" ? "GET" : "PATCH",
	});
	const response = handler(request, a, record, regression);
	if (r.action === "read")
		return restRead(
			response,
			true,
			(b) =>
				typeof b === "object" && b !== null && "id" in b && b.id === marker,
			(b) =>
				typeof b === "object" &&
				b !== null &&
				"code" in b &&
				b.code === "denied",
		);
	return changeObservation(
		true,
		record.quantity !== 1,
		record.quantity === 2,
		response.ok ? "allow" : "deny",
	);
}
function database(r: Requirement, a: Actor): Observation {
	const db = new DatabaseSync(":memory:");
	try {
		db.exec(
			"CREATE TABLE orders (id TEXT PRIMARY KEY, owner TEXT, tenant TEXT, qty INTEGER); CREATE TABLE actor (id TEXT, role TEXT, tenant TEXT, session TEXT);",
		);
		db.prepare("INSERT INTO orders VALUES (?,?,?,1)").run(
			marker,
			"alice",
			"north",
		);
		db.prepare("INSERT INTO actor VALUES (?,?,?,?)").run(
			a.id,
			a.role,
			a.tenant,
			a.session,
		);
		const present = Boolean(
			db.prepare("SELECT id FROM orders WHERE id=?").get(marker),
		);
		db.exec(
			"CREATE VIEW visible_orders AS SELECT o.* FROM orders o, actor a WHERE a.session='active' AND (a.role='admin' OR (a.tenant=o.tenant AND (a.id=o.owner OR a.role='employee')))",
		);
		if (r.action === "read") {
			const visible = Boolean(
				db.prepare("SELECT id FROM visible_orders WHERE id=?").get(marker),
			);
			return readObservation(present, visible, visible ? "allow" : "deny");
		}
		const result = db
			.prepare(
				"UPDATE orders SET qty=2 WHERE id=? AND EXISTS (SELECT 1 FROM actor WHERE session='active' AND id=orders.owner AND tenant=orders.tenant)",
			)
			.run(marker);
		const qty = db
			.prepare("SELECT qty FROM orders WHERE id=?")
			.get(marker)?.qty;
		return changeObservation(
			present,
			qty !== 1,
			qty === 2,
			result.changes ? "allow" : "deny",
		);
	} finally {
		db.close();
	}
}
export async function runDemo(
	variant: "corrected" | "regression" = "corrected",
	commit: string | null = null,
) {
	const config: Config = demoConfig(),
		entries: Entry[] = [];
	for (const r of config.requirements) {
		const a = { ...config.identities[r.actor], id: r.actor };
		if (r.layers.frontend) {
			const html = renderCard(a),
				visible = html.includes(marker);
			entries.push({
				requirement: r.id,
				layer: "frontend",
				observation: readObservation(
					true,
					visible,
					html.includes('data-order="hidden"') ? "deny" : "allow",
				),
			});
		}
		entries.push({
			requirement: r.id,
			layer: "api",
			observation: await api(r, a, variant === "regression"),
		});
		entries.push({
			requirement: r.id,
			layer: "database",
			observation: database(r, a),
		});
	}
	const evidence = evidenceFor(config, entries, "shop-" + variant, commit);
	return { config, evidence, report: evaluate(config, evidence) };
}
