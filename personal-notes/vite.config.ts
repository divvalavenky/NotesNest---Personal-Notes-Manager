import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";

/** ADR-004 baseline + SEC-005 framing directives. */
const PRODUCTION_CSP =
  "default-src 'self'; connect-src 'none'; img-src 'self'; style-src 'self'; script-src 'self'; base-uri 'self'; form-action 'none'; object-src 'none'; frame-src 'none'; frame-ancestors 'none'";

function productionCspMeta(): Plugin {
  return {
    name: "personal-notes-production-csp",
    transformIndexHtml(html, ctx) {
      if (ctx.server) return html;
      if (html.includes("Content-Security-Policy")) return html;
      return html.replace(
        /<head>/i,
        `<head>\n    <meta http-equiv="Content-Security-Policy" content="${PRODUCTION_CSP}" />`
      );
    },
  };
}

/**
 * SEC-005: CSP + X-Frame-Options on preview/static serve only.
 * Dev server intentionally omits these so Vite HMR websockets work.
 * frame-ancestors is effective only as an HTTP header (ignored in meta).
 */
function previewSecurityHeaders(): Plugin {
  return {
    name: "personal-notes-preview-security-headers",
    configurePreviewServer(server) {
      server.middlewares.use((_req, res, next) => {
        res.setHeader("Content-Security-Policy", PRODUCTION_CSP);
        res.setHeader("X-Frame-Options", "DENY");
        next();
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), productionCspMeta(), previewSecurityHeaders()],
  server: {
    host: "127.0.0.1",
    port: 5173,
    strictPort: true,
  },
  preview: {
    host: "127.0.0.1",
    port: 4173,
    strictPort: true,
  },
});
