// Serve the committed build without npm install, like the lecturer's runner.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.resolve(
  fileURLToPath(new URL("../client/dist/", import.meta.url)),
);
const port = Number(process.env.WEB_PORT || 4173),
  apiPort = Number(process.env.API_PORT || 3001);
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".json": "application/json",
};
http
  .createServer((req, res) => {
    if (req.url.startsWith("/api/")) {
      const upstream = http.request(
        {
          hostname: "127.0.0.1",
          port: apiPort,
          path: req.url,
          method: req.method,
          headers: req.headers,
        },
        (r) => {
          res.writeHead(r.statusCode, r.headers);
          r.pipe(res);
        },
      );
      upstream.on("error", () => {
        res.writeHead(502, { "Content-Type": "application/json" });
        res.end(
          JSON.stringify({
            error: {
              code: "API_UNAVAILABLE",
              message:
                "Mock chưa chạy. Hãy mở node mock/server.mjs rồi thử lại.",
              fields: {},
            },
          }),
        );
      });
      req.pipe(upstream);
      return;
    }
    let filename;
    try {
      filename = path.resolve(
        root,
        "." + decodeURIComponent(new URL(req.url, "http://localhost").pathname),
      );
    } catch {
      res.writeHead(400);
      res.end();
      return;
    }
    if (filename !== root && !filename.startsWith(root + path.sep)) {
      res.writeHead(403);
      res.end();
      return;
    }
    if (!fs.existsSync(filename) || !fs.statSync(filename).isFile())
      filename = path.join(root, "index.html");
    if (!fs.existsSync(filename)) {
      res.writeHead(503);
      res.end("Build client/dist first.");
      return;
    }
    res.writeHead(200, {
      "Content-Type":
        types[path.extname(filename)] || "application/octet-stream",
      "Cache-Control": "no-store",
    });
    fs.createReadStream(filename).pipe(res);
  })
  .listen(port, "127.0.0.1", () =>
    console.log(`GradStudio build http://127.0.0.1:${port}`),
  );
