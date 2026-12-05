import assert from "node:assert/strict";
import test from "node:test";
import { compact, withCompactItems } from "../src/server.js";

test("empty fields are cut from records, the rest of the response stays", () => {
	const rec = { email: "patrick@stripe.com", email_status: 4, email_probable: false, linkedin: "", positions: [], company: { name: null, size: "" }, score: 0, tags: [null, ""] };
	const out = withCompactItems({ job_id: 1, status: "succeeded", items: [rec, {}] });
	assert.deepEqual(out, { job_id: 1, status: "succeeded", items: [{ email: "patrick@stripe.com", email_status: 4, email_probable: false, score: 0 }, {}] });
	assert.deepEqual(withCompactItems({ status: "running", items: [] }), { status: "running", items: [] });
	assert.deepEqual(withCompactItems({ credits: 5, plan: "" }), { credits: 5, plan: "" });
	assert.equal(compact(""), undefined);
});
