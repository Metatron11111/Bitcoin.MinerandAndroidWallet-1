const assert = require("node:assert/strict");
const { after, before, test } = require("node:test");
const { createServer, donationLink } = require("../server");

const server = createServer({ donationUrl: null });
let origin;

before(async () => {
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  origin = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve, reject) =>
    server.close((error) => (error ? reject(error) : resolve())),
  );
});

test("serves the home page and omits unconfigured donation details", async () => {
  const response = await fetch(origin);
  const body = await response.text();

  assert.equal(response.status, 200);
  assert.match(body, /<h1>Hello World<\/h1>/);
  assert.match(body, /Bitcoin Miner and Android Wallet/);
  assert.match(body, /Donations are not configured/);
  assert.doesNotMatch(body, /api_key=/i);
});

test("serves a health check", async () => {
  const response = await fetch(`${origin}/health`);

  assert.equal(response.status, 200);
  assert.equal(await response.text(), "ok");
});

test("returns 404 for unknown paths", async () => {
  const response = await fetch(`${origin}/missing`);

  assert.equal(response.status, 404);
});

test("allows only HTTPS NOWPayments donation URLs", () => {
  assert.match(
    donationLink("https://nowpayments.io/donation?a=1&b=2"),
    /a=1&amp;b=2/,
  );
  assert.throws(
    () => donationLink("javascript:alert(1)"),
    /must be an HTTPS URL on nowpayments\.io/,
  );
  assert.throws(
    () => createServer({ donationUrl: "https://example.com/donation" }),
    /must be an HTTPS URL on nowpayments\.io/,
  );
});
