import { createHash } from "node:crypto";
import {
	readFileSync,
	openSync,
	fstatSync,
	closeSync,
	lstatSync,
} from "node:fs";
import { Ajv } from "ajv";
import { isAlias, isMap, isPair, parseDocument, visit } from "yaml";
import schema from "./schema.json" with { type: "json" };

export type Layer = "frontend" | "api" | "database";
export type Decision = "allow" | "deny";
export type Severity = "low" | "medium" | "high" | "critical";
export interface Identity {
	role: string;
	tenant: string;
	session: "active" | "guest" | "expired";
}
export interface Requirement {
	id: string;
	actor: string;
	resource: string;
	action: string;
	relation: "own" | "peer" | "other-tenant" | "public" | "none";
	effect: "read" | "change";
	expect: Decision;
	severity: Severity;
	layers: Partial<Record<Layer, string>>;
}
export interface Config {
	version: 1;
	project: string;
	environment: string;
	identities: Record<string, Identity>;
	requirements: Requirement[];
}
const check = new Ajv({ allErrors: false }).compile(schema);
export const isId = (value: unknown): value is string =>
	typeof value === "string" && /^[a-z][a-z0-9-]{0,47}$/.test(value);
export function validate(input: unknown): Config {
	if (!check(input))
		throw Error(
			"Invalid policy at " +
				(check.errors?.[0]?.instancePath?.replace(
					/\/identities\/[^/]+/g,
					"/identities/{actor}",
				) || "/") +
				" (" +
				check.errors?.[0]?.keyword +
				")",
		);
	const config = input as unknown as Config;
	const seen = new Set<string>();
	for (const rule of config.requirements) {
		if (seen.has(rule.id)) throw Error("Duplicate requirement ID");
		if (!Object.hasOwn(config.identities, rule.actor))
			throw Error("Unknown actor on " + rule.id);
		seen.add(rule.id);
	}
	return config;
}
export function boundedRead(file: string, max = 4_000_000) {
	if (!lstatSync(file).isFile()) throw Error("Expected a regular input file");
	const fd = openSync(file, "r");
	try {
		const s = fstatSync(fd);
		if (!s.isFile() || s.size > max)
			throw Error("Input exceeds the size limit");
		return readFileSync(fd, "utf8");
	} finally {
		closeSync(fd);
	}
}
export function parseConfig(source: string): Config {
	if (Buffer.byteLength(source) > 2_000_000)
		throw Error("Policy exceeds the size limit");
	// Parse JSON via the same YAML 1.2 parser so duplicate keys never silently override.
	const doc = parseDocument(source, {
		schema: "core",
		uniqueKeys: true,
		strict: true,
	});
	if (doc.errors.length || doc.warnings.length)
		throw Error("Invalid YAML/JSON syntax, tag or duplicate key");
	visit(doc, (_key, node, path) => {
		if (
			path.length > 30 ||
			isAlias(node) ||
			(node && typeof node === "object" && "tag" in node && node.tag) ||
			(isMap(node) &&
				node.items.some((p) => isPair(p) && String(p.key) === "<<"))
		)
			throw Error("Unsupported configuration structure");
	});
	return validate(doc.toJS({ maxAliasCount: 0 }));
}
export function loadConfig(file: string) {
	return parseConfig(boundedRead(file, 2_000_000));
}
function canonical(value: unknown): unknown {
	if (Array.isArray(value)) return value.map(canonical);
	if (value && typeof value === "object")
		return Object.fromEntries(
			Object.entries(value)
				.sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
				.map(([key, v]) => [key, canonical(v)]),
		);
	return value;
}
export function digest(config: Config) {
	return createHash("sha256")
		.update(JSON.stringify(canonical(config)))
		.digest("hex");
}
