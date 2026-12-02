import type { Observation } from "../core/index.js";
import type { Decision } from "../config/index.js";
/** Call from a test that already owns the response. No network or session handling. */
export function readObservation(
	fixturePresent: boolean,
	visible: boolean,
	decision: Decision,
): Observation {
	return { kind: "read", fixturePresent, visible, decision };
}
export function changeObservation(
	fixturePresent: boolean,
	changed: boolean,
	intended: boolean,
	decision: Decision,
): Observation {
	return { kind: "change", fixturePresent, changed, intended, decision };
}
export async function restRead(
	response: Response,
	fixturePresent: boolean,
	matches: (body: unknown) => boolean,
	denial: (body: unknown) => boolean,
): Promise<Observation> {
	if (response.status >= 500) return { kind: "infrastructure-error" };
	let body: unknown;
	try {
		body = await response.json();
	} catch {
		return { kind: "inconclusive" };
	}
	const visible = matches(body);
	if (
		(response.status === 401 || response.status === 403) &&
		(visible || denial(body))
	)
		return readObservation(fixturePresent, visible, "deny");
	if (response.ok) return readObservation(fixturePresent, visible, "allow");
	return { kind: "inconclusive" };
}
