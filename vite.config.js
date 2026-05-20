import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");

  // ---- DEBUG: log on startup what keys were loaded ----
  console.log("\n[vite.config] env vars loaded:");
  console.log(
    "  OPENAI_API_KEY    :",
    env.OPENAI_API_KEY
      ? `${env.OPENAI_API_KEY.slice(0, 10)}...${env.OPENAI_API_KEY.slice(-4)} (${
          env.OPENAI_API_KEY.length
        } chars)`
      : "❌ MISSING"
  );
  console.log(
    "  ANTHROPIC_API_KEY :",
    env.ANTHROPIC_API_KEY
      ? `${env.ANTHROPIC_API_KEY.slice(0, 12)}...${env.ANTHROPIC_API_KEY.slice(
          -4
        )} (${env.ANTHROPIC_API_KEY.length} chars)`
      : "❌ MISSING"
  );
  console.log("");

  return {
    plugins: [react()],
    server: {
      port: 5173,
      proxy: {
        "/api/openai": {
          target: "https://api.openai.com",
          changeOrigin: true,
          rewrite: (p) => p.replace(/^\/api\/openai/, "/v1/chat/completions"),
          configure: (proxy) => {
            proxy.on("proxyReq", (proxyReq) => {
              if (env.OPENAI_API_KEY) {
                proxyReq.setHeader(
                  "Authorization",
                  `Bearer ${env.OPENAI_API_KEY}`
                );
              }
            });
            proxy.on("proxyRes", (proxyRes) => {
              console.log(
                `[openai proxy] ← ${proxyRes.statusCode} ${proxyRes.statusMessage}`
              );
            });
            proxy.on("error", (err) => {
              console.error("[openai proxy] ERROR:", err.message);
            });
          },
        },
        "/api/anthropic": {
          target: "https://api.anthropic.com",
          changeOrigin: true,
          rewrite: (p) => p.replace(/^\/api\/anthropic/, "/v1/messages"),
          configure: (proxy) => {
            proxy.on("proxyReq", (proxyReq) => {
              const hasKey = !!env.ANTHROPIC_API_KEY;
              const keyLen = env.ANTHROPIC_API_KEY?.length || 0;
              const keyHead = env.ANTHROPIC_API_KEY?.slice(0, 12) || "";
              const keyTail = env.ANTHROPIC_API_KEY?.slice(-4) || "";
              console.log(
                `[anthropic proxy] → POST /v1/messages | key: ${
                  hasKey ? `${keyHead}...${keyTail} (${keyLen} chars)` : "❌ NOT SET"
                }`
              );
              if (hasKey) {
                // Clear any client-sent x-api-key, set the server one
                proxyReq.removeHeader("x-api-key");
                proxyReq.setHeader("x-api-key", env.ANTHROPIC_API_KEY);
              }
              proxyReq.setHeader("anthropic-version", "2023-06-01");
              // Anthropic requires this header for browser-originated requests
              proxyReq.setHeader("anthropic-dangerous-direct-browser-access", "true");
              // Strip accept-encoding so proxyRes body is readable in logs
              proxyReq.removeHeader("accept-encoding");
              // Strip the browser origin so Anthropic doesn't see it as a direct browser call
              proxyReq.removeHeader("origin");
              proxyReq.removeHeader("referer");
            });
            proxy.on("proxyRes", (proxyRes) => {
              console.log(
                `[anthropic proxy] ← ${proxyRes.statusCode} ${proxyRes.statusMessage}`
              );
              // Capture body on error
              if (proxyRes.statusCode >= 400) {
                let body = "";
                proxyRes.on("data", (chunk) => (body += chunk));
                proxyRes.on("end", () => {
                  console.error("[anthropic proxy] error body:", body);
                });
              }
            });
            proxy.on("error", (err) => {
              console.error("[anthropic proxy] ERROR:", err.message);
            });
          },
        },
      },
    },
  };
});
