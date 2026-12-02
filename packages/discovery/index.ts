import { opendirSync, lstatSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
const names: Record<string, string> = {
	"firebase.json": "firebase",
	"firestore.rules": "firestore",
	"storage.rules": "firebase-storage",
	"schema.graphql": "graphql",
	"openapi.json": "openapi",
	"openapi.yaml": "openapi",
	"angular.json": "angular",
	"manage.py": "django",
	"next.config.js": "next",
	"next.config.mjs": "next",
	"next.config.ts": "next",
};
const deps: Record<string, string> = {
	firebase: "firebase",
	"firebase-admin": "firebase-admin",
	"@supabase/supabase-js": "supabase",
	pg: "postgresql",
	react: "react",
	next: "next",
	vue: "vue",
	express: "express",
	graphql: "graphql",
	"@angular/core": "angular",
};
export function discover(root: string) {
	const findings: { technology: string; path: string; basis: string }[] = [];
	let visited = 0,
		truncated = false;
	function walk(dir: string, depth: number) {
		const handle = opendirSync(dir);
		try {
			for (let entry = handle.readSync(); entry; entry = handle.readSync()) {
				if (++visited > 12000) {
					truncated = true;
					break;
				}
				if (
					entry.name.startsWith(".") ||
					[
						"node_modules",
						"dist",
						"vendor",
						"build",
						"coverage",
						"venv",
					].includes(entry.name) ||
					entry.isSymbolicLink()
				)
					continue;
				const abs = join(dir, entry.name),
					path = relative(root, abs).split("\\").join("/");
				if (!/^[a-zA-Z0-9_./@-]{1,240}$/.test(path)) continue;
				if (entry.isDirectory()) {
					if (depth < 10) walk(abs, depth + 1);
					else truncated = true;
					continue;
				}
				if (!entry.isFile()) continue;
				const add = (technology: string, basis: string) =>
					findings.push({ technology, path, basis });
				if (Object.hasOwn(names, entry.name))
					add(names[entry.name], "filename");
				if (path.endsWith("supabase/config.toml")) add("supabase", "filename");
				if (entry.name === "package.json" && lstatSync(abs).size < 256000) {
					try {
						const pkg = JSON.parse(readFileSync(abs, "utf8"));
						for (const dep of Object.keys({
							...pkg.dependencies,
							...pkg.devDependencies,
						}))
							if (Object.hasOwn(deps, dep)) add(deps[dep], "manifest");
					} catch {
						add("unknown", "unreadable-manifest");
					}
				}
				if (entry.name === "requirements.txt" && lstatSync(abs).size < 100000) {
					const text = readFileSync(abs, "utf8");
					for (const pkg of ["fastapi", "django"])
						if (new RegExp("^" + pkg + "(?:[=<>~! ;\\[]|$)", "im").test(text))
							add(pkg, "manifest");
				}
			}
		} finally {
			handle.closeSync();
		}
	}
	walk(root, 0);
	return {
		visited,
		truncated,
		findings: findings.sort(
			(a, b) =>
				a.path.localeCompare(b.path) ||
				a.technology.localeCompare(b.technology),
		),
		permissions: "unknown; review the contract with the application owner",
	};
}
