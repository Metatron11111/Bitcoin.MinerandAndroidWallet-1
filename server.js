const http = require("node:http");
const { readFileSync } = require("node:fs");
const path = require("node:path");

const pageTemplate = readFileSync(
  path.join(__dirname, "public", "index.html"),
  "utf8",
);

function createServer() {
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

    response.writeHead(200, {
      "content-type": "text/html; charset=utf-8",
      "content-length": Buffer.byteLength(pageTemplate),
    });
    response.end(request.method === "HEAD" ? undefined : pageTemplate);
  });
}

if (require.main === module) {
  const port = Number(process.env.PORT || 8080);
  createServer().listen(port, "0.0.0.0", () => {
    console.log(`Web app listening on port ${port}`);
  });
}

module.exports = { createServer };
