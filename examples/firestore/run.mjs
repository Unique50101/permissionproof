// Start a dedicated emulator process. Bind HTTP and auxiliary ports to an isolated local job.
import { spawn } from "node:child_process";
import { once } from "node:events";
import { fileURLToPath } from "node:url";
import { createServer } from "node:net";
import { setTimeout as sleep } from "node:timers/promises";
const jar = process.argv[2];
if (!jar) throw Error("Supply the Firestore emulator JAR path");
async function availablePort() {
	const s = createServer();
	s.listen(0, "127.0.0.1");
	await once(s, "listening");
	const p = s.address().port;
	await new Promise((resolve) => s.close(resolve));
	return p;
}
const port = await availablePort(),
	wsPort = await availablePort();
const emulator = spawn(
	"java",
	[
		"-XX:ActiveProcessorCount=2",
		"-jar",
		jar,
		"--host",
		"127.0.0.1",
		"--port",
		String(port),
		"--websocket_port",
		String(wsPort),
	],
	{ stdio: ["ignore", "ignore", "inherit"] },
);
const closed = once(emulator, "close");
let running;
try {
	let ready = false;
	for (let i = 0; i < 120; i++) {
		if (emulator.exitCode !== null) break;
		try {
			ready = (
				await fetch("http://127.0.0.1:" + port + "/", {
					signal: AbortSignal.timeout(500),
				})
			).ok;
		} catch {}
		if (ready) break;
		await sleep(250);
	}
	if (!ready) throw Error("Emulator did not start");
	running = spawn(
		process.execPath,
		[fileURLToPath(new URL("test.mjs", import.meta.url))],
		{
			env: { ...process.env, PP_FIXTURE_PORT: String(port) },
			stdio: "inherit",
			timeout: 60000,
		},
	);
	const [status] = await once(running, "close");
	if (status !== 0) throw Error("Firestore assertions failed");
} finally {
	running?.kill();
	emulator.kill();
	await closed;
}
