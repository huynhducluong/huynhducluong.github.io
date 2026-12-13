/// <reference types="vitest/config" />
import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";

export default defineConfig({
  base: "/",
  plugins: [{
    name: "public-detail-dev-routes",
    configureServer(server) {
      server.middlewares.use((request, _response, next) => {
        const { pathname, search } = new URL(request.url ?? "/", "http://localhost");
        const detail = /^\/(project|tool)\/[a-zA-Z0-9_-]+\/?$/.exec(pathname);
        if (request.method === "GET" && detail) request.url = `/${detail[1]}/index.html${search}`;
        next();
      });
    },
  }],
  // Stylesheet contract tests import CSS with ?raw; without this Vitest replaces CSS with an empty string.
  test: { css: true },
  build: {
    rollupOptions: {
      input: {
        home: fileURLToPath(new URL("./index.html", import.meta.url)),
        cv: fileURLToPath(new URL("./cv/index.html", import.meta.url)),
        projects: fileURLToPath(new URL("./projects/index.html", import.meta.url)),
        project: fileURLToPath(new URL("./project/index.html", import.meta.url)),
        tools: fileURLToPath(new URL("./tools/index.html", import.meta.url)),
        tool: fileURLToPath(new URL("./tool/index.html", import.meta.url)),
        admin: fileURLToPath(new URL("./admin/index.html", import.meta.url)),
        coverLetterAdmin: fileURLToPath(new URL("./admin/cover-letter/index.html", import.meta.url)),
        coverLettersAdmin: fileURLToPath(new URL("./admin/cover-letters/index.html", import.meta.url)),
        coverLetter: fileURLToPath(new URL("./cover-letter/index.html", import.meta.url)),
        portfolio: fileURLToPath(new URL("./portfolio/index.html", import.meta.url)),
      },
    },
  },
});
