const assert = require("node:assert/strict");
const vscode = require("vscode");
const { setTimeout: wait } = require("node:timers/promises");

async function eventually(fn, message) {
	for (let attempt = 0; attempt < 80; attempt++) {
		if (await fn()) return;
		await wait(250);
	}
	throw Error(message);
}

exports.run = async function run() {
	const extension = vscode.extensions.getExtension("uniqueoss.permissionproof");
	assert.ok(extension, "Packaged PermissionProof extension must be installed");
	assert.equal(extension.packageJSON.version, "0.1.0");
	const folder = vscode.workspace.workspaceFolders[0].uri;
	const uri = vscode.Uri.joinPath(folder, "permissionproof.json");
	const doc = await vscode.workspace.openTextDocument(uri);
	await vscode.window.showTextDocument(doc);
	const versionLine = doc
		.getText()
		.split("\n")
		.findIndex((line) => line.includes('"version"'));
	const diagnostics = () => vscode.languages.getDiagnostics(uri);
	await eventually(
		() => diagnostics().some((d) => d.range.start.line === versionLine),
		"Expected schema diagnostic on incorrect version",
	);
	const edit = new vscode.WorkspaceEdit();
	const col = doc.lineAt(versionLine).text.indexOf("2");
	edit.replace(
		uri,
		new vscode.Range(versionLine, col, versionLine, col + 1),
		"1",
	);
	assert.ok(await vscode.workspace.applyEdit(edit));
	await doc.save();
	await eventually(
		() => diagnostics().length === 0,
		"Schema diagnostic should clear after correction",
	);
	const lines = doc.getText().split("\n");
	const line = lines.findIndex((value) => value.includes('"expect":'));
	const column = lines[line].indexOf('"allow"') + 2;
	assert.ok(line >= 0 && column > 1);
	await eventually(async () => {
		const result = await vscode.commands.executeCommand(
			"vscode.executeCompletionItemProvider",
			uri,
			new vscode.Position(line, column),
		);
		return result?.items.some((item) =>
			String(
				typeof item.label === "string" ? item.label : item.label.label,
			).includes("deny"),
		);
	}, "Expected schema completion for deny");
	console.log(
		"Installed VSIX verified: schema diagnostic, correction and completion.",
	);
};
