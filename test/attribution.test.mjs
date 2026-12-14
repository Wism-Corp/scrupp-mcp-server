import assert from "node:assert/strict";
import test from "node:test";
import { jobMetadata, INTEGRATION_IDS } from "../src/server.js";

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
