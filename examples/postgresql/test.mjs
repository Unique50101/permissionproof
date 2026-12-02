import { PGlite } from "@electric-sql/pglite";
import { evaluate, evidenceFor, gate } from "../../dist/packages/core/index.js";
// A private in-memory PostgreSQL engine with one synthetic ledger. No connection string.
export async function checkPostgres() {
	const db = new PGlite();
	try {
		await db.exec(
			"CREATE TABLE ledger (team text, note text); INSERT INTO ledger VALUES ('north','paper'); CREATE ROLE reviewer; GRANT SELECT ON ledger TO reviewer; ALTER TABLE ledger ENABLE ROW LEVEL SECURITY; CREATE POLICY team_read ON ledger FOR SELECT TO reviewer USING (team=current_setting('fixture.team')); SET ROLE reviewer; SET fixture.team='north'",
		);
		const role = (await db.query("SELECT current_user AS name")).rows[0].name;
		if (role !== "reviewer") throw Error("Ordinary role required");
		const config = {
			version: 1,
			project: "ledger",
			environment: "pglite",
			identities: {
				reader: { role: "reviewer", tenant: "north", session: "active" },
			},
			requirements: [
				{
					id: "team-ledger",
					actor: "reader",
					resource: "ledger",
					action: "read",
					effect: "read",
					relation: "own",
					expect: "allow",
					severity: "high",
					layers: { database: "team-policy" },
				},
			],
		};
		const report = async () => {
			const visible =
				(await db.query("SELECT note FROM ledger WHERE note='paper'")).rows
					.length === 1;
			return evaluate(
				config,
				evidenceFor(config, [
					{
						requirement: "team-ledger",
						layer: "database",
						observation: {
							kind: "read",
							fixturePresent: true,
							visible,
							decision: visible ? "allow" : "deny",
						},
					},
				]),
			);
		};
		const corrected = await report();
		await db.exec(
			"RESET ROLE; ALTER POLICY team_read ON ledger USING (false); SET ROLE reviewer",
		);
		const regression = await report();
		if (gate(corrected) !== 0 || gate(regression) !== 1)
			throw Error("RLS assertions failed");
		return { corrected, regression };
	} finally {
		await db.close();
	}
}
