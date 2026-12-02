import { buildSchema, graphql } from "graphql";
import { evaluate, evidenceFor, gate } from "../../dist/packages/core/index.js";
export async function checkGraphQL() {
	const schema = buildSchema(
		"type Receipt { publicLabel: String!, privateNote: String } type Query { receipt: Receipt! }",
	);
	const config = {
		version: 1,
		project: "paper-graphql",
		environment: "fixture",
		identities: { guest: { role: "guest", tenant: "none", session: "guest" } },
		requirements: [
			{
				id: "receipt-note",
				actor: "guest",
				resource: "receipt",
				action: "read",
				effect: "read",
				relation: "public",
				expect: "deny",
				severity: "high",
				layers: { api: "private-note" },
			},
		],
	};
	const result = await graphql({
		schema,
		source: "{ receipt { publicLabel privateNote } }",
		rootValue: { receipt: { publicLabel: "paper", privateNote: () => null } },
	});
	const data = result.data?.receipt;
	const observation = result.errors?.length
		? { kind: "infrastructure-error" }
		: {
				kind: "read",
				fixturePresent: data?.publicLabel === "paper",
				visible: data?.privateNote != null,
				decision: data?.privateNote == null ? "deny" : "allow",
			};
	const report = evaluate(
		config,
		evidenceFor(config, [
			{ requirement: "receipt-note", layer: "api", observation },
		]),
	);
	if (gate(report) !== 0) throw Error("Field assertion failed");
	return report;
}
