const http = require("http");
const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");

const root = path.resolve(__dirname);
const host = process.env.FRONTEND_HOST || "127.0.0.1";
const port = Number(process.env.FRONTEND_PORT || process.env.PORT || 3000);

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".jsx": "text/babel; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".webp": "image/webp",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
};

function send(res, statusCode, body, contentType = "text/plain; charset=utf-8") {
  res.writeHead(statusCode, {
    "Content-Type": contentType,
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
  });
  res.end(body);
}

const server = http.createServer((req, res) => {
  try {
    const requestUrl = new URL(req.url, `http://${req.headers.host || `${host}:${port}`}`);
    let pathname = decodeURIComponent(requestUrl.pathname);
    if (pathname === "/") pathname = "/index.html";

    const candidate = path.resolve(root, `.${pathname}`);
    if (candidate !== root && !candidate.startsWith(`${root}${path.sep}`)) {
      send(res, 403, "Forbidden");
      return;
    }

    fs.stat(candidate, (statError, stats) => {
      if (statError || !stats.isFile()) {
        send(res, 404, "Not found");
        return;
      }

      const contentType = mimeTypes[path.extname(candidate).toLowerCase()] || "application/octet-stream";
      res.writeHead(200, {
        "Content-Type": contentType,
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      });

      const stream = fs.createReadStream(candidate);
      stream.on("error", () => send(res, 500, "Unable to read file"));
      stream.pipe(res);
    });
  } catch (error) {
    send(res, 400, "Bad request");
  }
});

server.listen(port, host, () => {
  const browserUrl = `http://localhost:${port}`;
  console.log(`Niroggi frontend is running at ${browserUrl}`);
  console.log("Press Ctrl+C to stop.");

  if (process.platform === "win32" && process.env.NO_BROWSER !== "true") {
    const opener = spawn("cmd.exe", ["/c", "start", "", browserUrl], {
      detached: true,
      stdio: "ignore",
    });
    opener.unref();
  }
});

server.on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    console.error(`Port ${port} is already in use. Close the other frontend process or set FRONTEND_PORT.`);
  } else {
    console.error(error.message);
  }
  process.exit(1);
});
