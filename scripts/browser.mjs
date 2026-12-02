import { chromium } from "@playwright/test";
import { strict as assert } from "node:assert";
import { mkdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { once } from "node:events";
import { runDemo, renderCard } from "../dist/examples/shop/index.js";
import { html, serveDashboard } from "../dist/packages/dashboard/index.js";
const p = await chromium.launch({
	executablePath: process.env.PP_CHROMIUM || undefined,
});
const report = (await runDemo("regression")).report;
const server = serveDashboard(html(report), 0);
await once(server, "listening");
const capture = process.argv.includes("--capture");
try {
	const page = await p.newPage({
		viewport: { width: 1250, height: 830 },
		colorScheme: "light",
	});
	const errors = [];
	page.on("pageerror", (e) => errors.push(e.message));
	await page.goto("http://127.0.0.1:" + server.address().port + "/");
	await page.getByRole("heading", { name: "Verification report" }).waitFor();
	assert.equal(await page.locator("tbody tr:visible").count(), 25);
	if (capture) {
		mkdirSync("assets", { recursive: true });
		await page.screenshot({ path: "assets/dashboard.png" });
	}
	await page.getByLabel("Filter status").selectOption("failed");
	assert.equal(await page.locator("tbody tr:visible").count(), 1);
	await page.locator(".finding summary").click();
	await page.locator(".finding[open]").waitFor();
	if (capture) await page.screenshot({ path: ".permissionproof/frame-2.png" });
	await page.getByLabel("Filter layer").selectOption("database");
	assert.equal(await page.locator("tbody tr:visible").count(), 0);
	await page.getByLabel("Filter layer").selectOption("");
	await page.getByLabel("Filter status").selectOption("");
	await page.getByLabel("Search checks").fill("owner-read");
	assert.equal(await page.locator("tbody tr:visible").count(), 3);
	await page.getByRole("button", { name: "Dark mode" }).click();
	assert.equal(await page.locator("body.dark").count(), 1);
	if (capture) await page.screenshot({ path: ".permissionproof/frame-3.png" });
	const download = page.waitForEvent("download");
	await page.getByRole("button", { name: "Export JSON" }).click();
	assert.equal(
		(await download).suggestedFilename(),
		"permissionproof-report.json",
	);
	await page.getByRole("button", { name: "Requirement ↕" }).click();
	await page.setViewportSize({ width: 395, height: 780 });
	assert.ok(
		await page.evaluate(
			() => document.documentElement.scrollWidth <= innerWidth,
		),
	);
	for (const [actor, visible] of [
		[
			{ id: "alice", role: "customer", session: "active", tenant: "north" },
			true,
		],
		[{ id: "guest", role: "visitor", session: "guest", tenant: "none" }, false],
	]) {
		const component = await p.newPage();
		await component.setContent(renderCard(actor));
		assert.equal(
			await component.getByText("synthetic-paper-order").isVisible(),
			visible,
		);
		await component.close();
	}
	if (capture) {
		const terminal = await p.newPage({
			viewport: { width: 970, height: 325 },
			deviceScaleFactor: 1,
		});
		await terminal.setContent(
			'<html><body style="margin:0;background:#171b18;padding:24px;color:white"><div id="terminal"></div></body></html>',
		);
		await terminal.addStyleTag({
			path: "node_modules/@xterm/xterm/css/xterm.css",
		});
		await terminal.addScriptTag({
			path: "node_modules/@xterm/xterm/lib/xterm.js",
		});
		const result = spawnSync(
			process.execPath,
			["dist/cli.js", "test", "--demo", "regression"],
			{ encoding: "utf8" },
		);
		assert.equal(result.status, 1);
		await terminal.evaluate(async (output) => {
			const t = new window.Terminal({
				cols: 100,
				rows: 12,
				fontFamily: "monospace",
				fontSize: 15,
				convertEol: true,
				theme: { background: "#171b18", foreground: "#f0f3e9" },
			});
			t.open(document.querySelector("#terminal"));
			await new Promise((resolve) =>
				t.write(
					"$ node dist/cli.js test --demo regression\r\n" + output,
					resolve,
				),
			);
		}, result.stdout);
		await terminal.screenshot({ path: "assets/cli.png" });
	}
	assert.deepEqual(errors, []);
	console.log(
		"Browser passed: matrix filters, sorting, finding, theme, export, mobile width and rendered identities.",
	);
} finally {
	await p.close();
	await new Promise((resolve) => server.close(resolve));
}
