import { build } from "esbuild";
import {
	copyFileSync,
	cpSync,
	mkdirSync,
	chmodSync,
	readFileSync,
	writeFileSync,
} from "node:fs";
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

const notices = [];
for (const pkg of [
	"ajv",
	"fast-deep-equal",
	"fast-uri",
	"json-schema-traverse",
	"require-from-string",
	"yaml",
]) {
	const meta = JSON.parse(
		readFileSync("node_modules/" + pkg + "/package.json", "utf8"),
	);
	const license = readFileSync("node_modules/" + pkg + (pkg === "require-from-string" ? "/license" : "/LICENSE"), "utf8");
	notices.push(pkg + " " + meta.version + "\n\n" + license);
}
writeFileSync("action/THIRD_PARTY_NOTICES.txt", notices.join("\n\n"));
