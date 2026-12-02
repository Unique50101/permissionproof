import { build } from "esbuild";
import { copyFileSync, cpSync, mkdirSync, chmodSync } from "node:fs";
mkdirSync("dist/examples/shop", { recursive: true });
copyFileSync(
	"examples/shop/permissionproof.json",
	"dist/examples/shop/permissionproof.json",
);
cpSync("packages/dashboard/static", "dist/packages/dashboard/static", {
	recursive: true,
});
for (const [entry, out] of [
	["scripts/cli.mjs", "dist/cli.js"],
	["scripts/mcp.mjs", "dist/mcp.js"],
]) {
	await build({
		entryPoints: [entry],
		outfile: out,
		platform: "node",
		format: "esm",
		bundle: false,
		banner: { js: "#!/usr/bin/env node" },
	});
	chmodSync(out, 0o755);
}
await build({
	entryPoints: ["scripts/action.ts"],
	outfile: "action/index.cjs",
	platform: "node",
	format: "cjs",
	bundle: true,
	minify: true,
	legalComments: "eof",
	target: "node24",
});
