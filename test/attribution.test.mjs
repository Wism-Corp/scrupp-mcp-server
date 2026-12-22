import assert from "node:assert/strict";
import test from "node:test";
import { jobMetadata, INTEGRATION_IDS, idempotencyKeyFor } from "../src/server.js";

test("every job carries the integration and the tool, nothing else", () => {
	assert.deepEqual(jobMetadata("full", "scrupp_find_emails", {}), {
		source: "mcp",
		integration_id: "mcp-stdio",
		workflow_id: "scrupp_find_emails",
	});
	assert.equal(jobMetadata("core", "x", {}).integration_id, "mcp-hosted");
	assert.equal(jobMetadata("sn", "x", {}).integration_id, "mcp-hosted-sn");
	assert.deepEqual(Object.keys(INTEGRATION_IDS).sort(), ["core", "full", "sn"]);
});

test("SCRUPP_ATTRIBUTION=off sends no metadata at all", () => {
	assert.equal(jobMetadata("full", "scrupp_find_emails", { SCRUPP_ATTRIBUTION: "off" }), undefined);
	assert.equal(jobMetadata("full", "scrupp_find_emails", { SCRUPP_ATTRIBUTION: "OFF" }), undefined);
});

test("turning attribution on or off changes the Idempotency-Key, so a retry never meets 409", () => {
	const input = { url: "https://www.linkedin.com/sales/search/people?query=x" };
	const now = 1_766_000_000_000;
	const on = idempotencyKeyFor("sn.search", input, now, jobMetadata("full", "t", {}));
	const off = idempotencyKeyFor("sn.search", input, now, jobMetadata("full", "t", { SCRUPP_ATTRIBUTION: "off" }));
	assert.notEqual(on, off);
	assert.equal(off, idempotencyKeyFor("sn.search", input, now)); // untagged key unchanged
	assert.equal(on, idempotencyKeyFor("sn.search", input, now, jobMetadata("full", "t", {}))); // retries stable
});
