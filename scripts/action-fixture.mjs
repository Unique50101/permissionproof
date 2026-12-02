import { runDemo } from "../dist/examples/shop/index.js";
import { mkdirSync, writeFileSync } from "node:fs";
const { config, evidence } = await runDemo(
	"corrected",
	process.env.GITHUB_SHA ?? null,
);
mkdirSync(".permissionproof", { recursive: true });
for (const [file, data] of [
	["policy", config],
	["evidence", evidence],
])
	writeFileSync(".permissionproof/" + file + ".json", JSON.stringify(data));
