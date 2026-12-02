import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
const url =
	"https://storage.googleapis.com/firebase-preview-drop/emulator/cloud-firestore-emulator-v1.19.8.jar";
const expected =
	"9d43599ed6151199e8d604dc87fac51218e49e5f3a48519b1ae560bbe5e3382d";
const response = await fetch(url, { signal: AbortSignal.timeout(120000) });
if (!response.ok) throw Error("Emulator download failed");
const bytes = Buffer.from(await response.arrayBuffer());
if (createHash("sha256").update(bytes).digest("hex") !== expected)
	throw Error("Unexpected emulator checksum");
mkdirSync(".permissionproof", { recursive: true });
writeFileSync(".permissionproof/firestore.jar", bytes);
