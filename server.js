const http = require("node:http");
const { readFileSync } = require("node:fs");
const path = require("node:path");

const pageTemplate = readFileSync(
  path.join(__dirname, "public", "index.html"),
  "utf8",
);

function donationLink(value = process.env.NOWPAYMENTS_DONATION_URL) {
  if (!value) {
    return "<p>Donations are not configured.</p>";
  }

  const url = new URL(value);
  if (
    url.protocol !== "https:" ||
    !["nowpayments.io", "www.nowpayments.io"].includes(url.hostname) ||
    url.username ||
    url.password
  ) {
    throw new Error(
      "NOWPAYMENTS_DONATION_URL must be an HTTPS URL on nowpayments.io",
    );
  }

  const href = url.href.replaceAll("&", "&amp;").replaceAll('"', "&quot;");
  return `<a href="${href}" target="_blank" rel="noreferrer noopener">Donate with NOWPayments</a>`;
}

function createServer({
  donationUrl = process.env.NOWPAYMENTS_DONATION_URL,
} = {}) {
  const donationMarkup = donationLink(donationUrl);

  return http.createServer((request, response) => {
    if (request.url === "/health") {
      response.writeHead(200, { "content-type": "text/plain; charset=utf-8" });
      response.end("ok");
      return;
    }

    if (request.url !== "/" || !["GET", "HEAD"].includes(request.method)) {
      response.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
      response.end("Not found");
      return;
    }

    const page = pageTemplate.replace("<!-- DONATION_LINK -->", donationMarkup);
    response.writeHead(200, {
      "content-type": "text/html; charset=utf-8",
      "content-length": Buffer.byteLength(page),
    });
    response.end(request.method === "HEAD" ? undefined : page);
  });
}

if (require.main === module) {
  const port = Number(process.env.PORT || 8080);
  createServer().listen(port, "0.0.0.0", () => {
    console.log(`Web app listening on port ${port}`);
  });
}

module.exports = { createServer, donationLink };
