import { join, resolve } from "node:path";

const root = resolve("./dist");
const port = Number(process.env["PORT"] ?? 4173);
const hostname = process.env["HOST"] ?? "0.0.0.0";

const server = Bun.serve({
  port,
  hostname,
  async fetch(request) {
    const url = new URL(request.url);
    const pathname = decodeURIComponent(url.pathname);
    const relativePath = pathname.endsWith("/")
      ? `${pathname}index.html`
      : pathname;
    const candidate = resolve(root, `.${relativePath}`);

    if (candidate === root || candidate.startsWith(`${root}/`)) {
      const file = Bun.file(candidate);
      if (await file.exists()) {
        return new Response(file);
      }
    }

    const index = Bun.file(join(root, "index.html"));
    if (await index.exists()) {
      return new Response(index, {
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    }

    return new Response(
      "Build não encontrado. Rode `bun run build` primeiro.",
      {
        status: 404,
      },
    );
  },
});

console.log(`Preview em http://localhost:${server.port}`);
