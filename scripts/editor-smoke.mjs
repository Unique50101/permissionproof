import {
	mkdtempSync,
	mkdirSync,
	readFileSync,
	writeFileSync,
	rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { execFileSync } from "node:child_process";
import {
	downloadAndUnzipVSCode,
	resolveCliArgsFromVSCodeExecutablePath,
	runTests,
} from "@vscode/test-electron";
const packagePath = resolve(process.argv[2]);
const scratch = mkdtempSync(join(tmpdir(), "pp-editor-"));
try {
	const executable = await downloadAndUnzipVSCode("stable");
	const [cli, ...cliArgs] = resolveCliArgsFromVSCodeExecutablePath(executable);
	const user = join(scratch, "user"),
		extensions = join(scratch, "extensions"),
		folder = join(scratch, "workspace");
	mkdirSync(folder, { recursive: true });
	const policy = JSON.parse(
		readFileSync("examples/shop/permissionproof.json", "utf8"),
	);
	policy.version = 2;
	writeFileSync(
		join(folder, "permissionproof.json"),
		JSON.stringify(policy, null, 2),
	);
	execFileSync(
		cli,
		[
			...cliArgs,
			"--user-data-dir",
			user,
			"--extensions-dir",
			extensions,
			"--install-extension",
			packagePath,
			"--force",
		],
		{ stdio: "inherit" },
	);
	await runTests({
		vscodeExecutablePath: executable,
		extensionDevelopmentPath: resolve("tests/editor/driver"),
		extensionTestsPath: resolve("tests/editor/host.cjs"),
		launchArgs: [
			folder,
			"--user-data-dir",
			user,
			"--extensions-dir",
			extensions,
			"--no-sandbox",
			"--disable-gpu",
			"--disable-workspace-trust",
			"--disable-updates",
			"--skip-welcome",
			"--skip-release-notes",
		],
	});
} finally {
	rmSync(scratch, { recursive: true, force: true });
}
