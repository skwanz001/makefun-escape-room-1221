// Tiny static server for playing the room locally: `node serve.ts`,
// then open the printed address. Standard library only, like main.ts.

import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const gameDir = join(fileURLToPath(new URL(".", import.meta.url)), "game");
const types: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
};

const server = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url ?? "/", "http://localhost").pathname));
  const file = join(gameDir, path === "/" ? "index.html" : path);
  if (!file.startsWith(gameDir)) {
    res.writeHead(403).end("outside the shop");
    return;
  }
  try {
    const body = await readFile(file);
    res.writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream" });
    res.end(body);
  } catch {
    res.writeHead(404).end("not in this room");
  }
});

server.listen(8080, () => console.log("The Clockmaker's Last Hour at http://localhost:8080"));
