/**
 * A static server of dist/ under /cat_coat/ that answers as GitHub Pages
 * does where vite preview does not: a missing file gets dist/404.html
 * with the status 404; a folder named without its last slash is sent to
 * it with a 301; and a name is matched with its case, as on GitHub's
 * servers, although the Mac's disk ignores case. Run by Playwright, at
 * the port given as its argument (`sites.ts`).
 */
import { readdir, readFile, stat } from "node:fs/promises";
import { createServer, type ServerResponse } from "node:http";
import { extname, join } from "node:path";

/** The built site. */
const DIST = join(import.meta.dirname, "..", "dist");

/** The base under which the site is served. */
const BASE = "/cat_coat/";

/** The media type of each kind of file the build writes. */
const TYPES = new Map([
  [".html", "text/html; charset=utf-8"],
  [".js", "text/javascript; charset=utf-8"],
  [".css", "text/css; charset=utf-8"],
  [".svg", "image/svg+xml"],
  [".json", "application/json"],
  [".png", "image/png"],
  [".woff2", "font/woff2"],
]);

/**
 * The file or folder of dist/ that `segments` name with their exact case,
 * or `null` when one of them is missing or differs in case.
 */
async function exactPath(segments: readonly string[]): Promise<string | null> {
  let path = DIST;
  for (const segment of segments) {
    let names: string[];
    try {
      names = await readdir(path);
    } catch {
      return null;
    }
    if (!names.includes(segment)) {
      return null;
    }
    path = join(path, segment);
  }
  return path;
}

/** Sends the file at `path` with `status`. */
async function sendFile(
  response: ServerResponse,
  path: string,
  status: number,
): Promise<void> {
  const body = await readFile(path);
  response.writeHead(status, {
    "content-type": TYPES.get(extname(path)) ?? "application/octet-stream",
  });
  response.end(body);
}

const port = Number(process.argv[2]);

createServer((request, response) => {
  void (async () => {
    const address = new URL(request.url ?? "/", "http://localhost");
    const missing = async (): Promise<void> => {
      await sendFile(response, join(DIST, "404.html"), 404);
    };
    if (!address.pathname.startsWith(BASE)) {
      await missing();
      return;
    }
    const segments = decodeURIComponent(address.pathname.slice(BASE.length))
      .split("/")
      .filter((segment) => segment !== "");
    const found = await exactPath(segments);
    if (found === null) {
      await missing();
      return;
    }
    if ((await stat(found)).isDirectory()) {
      if (!address.pathname.endsWith("/")) {
        response.writeHead(301, {
          location: `${address.pathname}/${address.search}`,
        });
        response.end();
        return;
      }
      const index = await exactPath([...segments, "index.html"]);
      if (index === null) {
        await missing();
        return;
      }
      await sendFile(response, index, 200);
      return;
    }
    await sendFile(response, found, 200);
  })().catch((error: unknown) => {
    response.writeHead(500);
    response.end(error instanceof Error ? error.message : "error");
  });
}).listen(port);
