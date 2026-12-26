// Opens Spellforge in its own window beside the T3 Code app already running on this computer.
// It passes API calls through and never changes the app or its settings. Stop it with Ctrl+C.
import * as NodeChildProcess from "node:child_process";
import * as NodeFS from "node:fs";
import * as NodeHttp from "node:http";
import * as NodeNet from "node:net";
import * as NodeOS from "node:os";
import * as NodePath from "node:path";

const dist = NodePath.join(import.meta.dirname, "../apps/web/dist");
const port = Number(process.env.SPELLFORGE_PORT ?? 5799);
const runtimeFile = NodePath.join(
  process.env.T3CODE_HOME ?? NodePath.join(NodeOS.homedir(), ".t3"),
  "userdata/server-runtime.json",
);
const prefixes = ["/api", "/oauth", "/.well-known", "/ws", "/mcp"];
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".wasm": "application/wasm",
  ".webmanifest": "application/manifest+json",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
};

if (!NodeFS.existsSync(NodePath.join(dist, "index.html"))) {
  console.error("Build it first: cd apps/web && vp build");
  process.exit(1);
}
// Read each time, since the app's port can change when it restarts.
const backendPort = () => JSON.parse(NodeFS.readFileSync(runtimeFile, "utf8")).port;
const isBackend = (path) => prefixes.some((p) => path === p || path.startsWith(`${p}/`));
// Only this Mac's own browser may use it, including against DNS rebinding.
const hosts = new Set([`localhost:${port}`, `127.0.0.1:${port}`]);

const server = NodeHttp.createServer((req, res) => {
  if (!hosts.has(req.headers.host)) return void res.writeHead(403).end();
  const path = req.url.split("?")[0];
  if (isBackend(path)) {
    let target;
    try {
      target = backendPort();
    } catch {
      return void res.writeHead(502).end("T3 Code is not running");
    }
    const upstream = NodeHttp.request(
      { host: "127.0.0.1", port: target, method: req.method, path: req.url, headers: req.headers },
      (reply) => {
        res.writeHead(reply.statusCode, reply.rawHeaders);
        reply.pipe(res);
      },
    );
    upstream.on("error", () =>
      res.headersSent ? res.destroy() : res.writeHead(502).end("T3 Code is not running"),
    );
    res.on("close", () => upstream.destroy());
    return void req.pipe(upstream);
  }
  let file;
  try {
    file = NodePath.normalize(NodePath.join(dist, decodeURIComponent(path)));
  } catch {
    return void res.writeHead(400).end();
  }
  const found =
    file.startsWith(dist + NodePath.sep) &&
    NodeFS.existsSync(file) &&
    NodeFS.statSync(file).isFile();
  if (!found && NodePath.extname(path)) return void res.writeHead(404).end();
  if (!found) file = NodePath.join(dist, "index.html");
  res.writeHead(200, {
    "content-type": types[NodePath.extname(file)] ?? "application/octet-stream",
    "cache-control": path.startsWith("/assets/") ? "max-age=31536000, immutable" : "no-cache",
  });
  NodeFS.createReadStream(file).pipe(res);
});

server.on("upgrade", (req, socket, head) => {
  socket.on("error", () => socket.destroy());
  if (!hosts.has(req.headers.host) || !isBackend(req.url.split("?")[0])) return socket.destroy();
  let target;
  try {
    target = backendPort();
  } catch {
    return socket.destroy();
  }
  const upstream = NodeNet.connect(target, "127.0.0.1", () => {
    let raw = `${req.method} ${req.url} HTTP/1.1\r\n`;
    for (let i = 0; i < req.rawHeaders.length; i += 2)
      raw += `${req.rawHeaders[i]}: ${req.rawHeaders[i + 1]}\r\n`;
    upstream.write(`${raw}\r\n`);
    upstream.write(head);
    upstream.pipe(socket).pipe(upstream);
  });
  upstream.on("error", () => socket.destroy());
  upstream.on("close", () => socket.destroy());
  socket.on("close", () => upstream.destroy());
});

server.on("error", (error) => {
  console.error(error.code === "EADDRINUSE" ? "Spellforge is already running." : error.message);
  process.exit(1);
});
server.listen(port, "127.0.0.1", () => {
  const url = `http://localhost:${port}`;
  console.log(`Spellforge: ${url}\nKeep this terminal open. Ctrl+C stops it.`);
  if (process.argv.includes("--no-open")) return;
  const [command, args] =
    process.platform === "darwin"
      ? ["open", [url]]
      : process.platform === "win32"
        ? ["cmd", ["/c", "start", "", url]]
        : ["xdg-open", [url]];
  // No browser command is fine: the address is printed above.
  NodeChildProcess.spawn(command, args, { stdio: "ignore" }).on("error", () => {});
});
