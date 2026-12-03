# PermissionProof for VS Code

Write down who should be allowed to do what in your application. PermissionProof adds JSON suggestions and highlights mistakes as you edit your permission contract.

## Try it in VS Code

1. Open **Extensions**, search for `uniqueoss.permissionproof`, and click **Install**. You can also run `code --install-extension uniqueoss.permissionproof` with VS Code 1.90 or newer.
2. Open the [shop example](https://github.com/Unique50101/permissionproof/blob/main/examples/shop/permissionproof.json) in VS Code. Files named `permissionproof.json` or ending in `.permissionproof.json` pick up the schema automatically in JSON language mode.
3. Find the `owner-read` rule. It describes a customer reading their own order. Clear the value of `expect`, put the cursor between the quotes, and press **Ctrl+Space** to see the allowed decisions.

![VS Code suggests allow and deny for the owner-read rule](https://raw.githubusercontent.com/Unique50101/permissionproof/vscode-v0.2.0/integrations/vscode/images/decision-completion.png)

Choose `allow` to record the expected decision. The rule's `layers` list identifies the frontend, API and database checks that supply evidence for it.

## Find and fix a contract error

Change the top-level `version` from `1` to `2`, then open **View → Problems**. VS Code marks the value and shows the line to fix.

![The Problems panel shows that the contract version must be 1](https://raw.githubusercontent.com/Unique50101/permissionproof/vscode-v0.2.0/integrations/vscode/images/contract-diagnostic.png)

Set `version` back to `1` and save. The warning clears. These screenshots show a working copy of the shop contract in VS Code for the Web.

![After saving version 1 the Problems panel reports no problems](https://raw.githubusercontent.com/Unique50101/permissionproof/vscode-v0.2.0/integrations/vscode/images/corrected-contract.png)

## Run a permission test

The extension checks the structure of the JSON file. To compare the shop's actual frontend, API and database decisions against its contract, use the companion CLI with Node.js 24.12 or newer.

```sh
npx --yes permissionproof@0.1.0-dev.1 test --demo corrected
```

[CLI and evidence guide](https://github.com/Unique50101/permissionproof/blob/main/docs/guide.md) · [Source repository](https://github.com/Unique50101/permissionproof)
