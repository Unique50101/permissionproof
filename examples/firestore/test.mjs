import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import {
	initializeTestEnvironment,
	assertFails,
} from "@firebase/rules-unit-testing";
import { getDoc, setDoc, doc } from "firebase/firestore";
import { evaluate, evidenceFor, gate } from "../../dist/packages/core/index.js";
const cfg = {
	version: 1,
	project: "receipt-shop",
	environment: "emulator",
	identities: {
		owner: { role: "customer", tenant: "shop", session: "active" },
		guest: { role: "guest", tenant: "none", session: "guest" },
	},
	requirements: ["owner", "guest"].map((actor) => ({
		id: actor + "-receipt",
		actor,
		resource: "receipts",
		action: "read",
		relation: actor === "owner" ? "own" : "none",
		effect: "read",
		expect: actor === "owner" ? "allow" : "deny",
		severity: "high",
		layers: { database: "firestore-receipt" },
	})),
};
const rules = readFileSync(new URL("firestore.rules", import.meta.url), "utf8");
for (const variant of ["corrected", "regression"]) {
	const projectId = "demo-permissionproof-" + variant;
	const env = await initializeTestEnvironment({
		projectId,
		firestore: {
			host: "127.0.0.1",
			port: Number(process.env.PP_FIXTURE_PORT || 8185),
			rules:
				variant === "corrected"
					? rules
					: rules.replace(
							"request.auth != null && request.auth.uid == resource.data.owner",
							"false",
						),
		},
	});
	try {
		await env.withSecurityRulesDisabled(async (ctx) => {
			await setDoc(doc(ctx.firestore(), "receipts/paper"), {
				owner: "owner",
				label: "paper",
			});
		});
		let present = false;
		await env.withSecurityRulesDisabled(async (ctx) => {
			present = (await getDoc(doc(ctx.firestore(), "receipts/paper"))).exists();
		});
		const entries = [];
		for (const actor of ["owner", "guest"]) {
			const ctx =
				actor === "owner"
					? env.authenticatedContext("owner")
					: env.unauthenticatedContext();
			let decision, visible;
			try {
				const snapshot = await getDoc(doc(ctx.firestore(), "receipts/paper"));
				visible = snapshot.data()?.label === "paper";
				decision = "allow";
			} catch (e) {
				await assertFails(Promise.reject(e));
				visible = false;
				decision = "deny";
			}
			entries.push({
				requirement: actor + "-receipt",
				layer: "database",
				observation: {
					kind: "read",
					fixturePresent: present,
					visible,
					decision,
				},
			});
		}
		const evidence = evidenceFor(
			cfg,
			entries,
			variant,
			process.env.GITHUB_SHA ?? null,
		);
		const report = evaluate(cfg, evidence);
		mkdirSync(".permissionproof/firestore", { recursive: true });
		writeFileSync(
			".permissionproof/firestore/" + variant + ".json",
			JSON.stringify({ config: cfg, evidence }, null, 2),
		);
		const expected = variant === "corrected" ? 0 : 1;
		if (
			gate(report) !== expected ||
			report.counts.failed !== expected ||
			report.counts.passed !== 2 - expected
		)
			throw Error("Unexpected Firestore result");
		console.log(
			"Firestore " +
				variant +
				": " +
				report.counts.passed +
				" passed, " +
				report.counts.failed +
				" failed",
		);
	} finally {
		await env.cleanup();
	}
}
