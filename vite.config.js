import { defineConfig, loadEnv } from "vite";
import vue from "@vitejs/plugin-vue";
import vuetify from "vite-plugin-vuetify";
import { sentryVitePlugin } from "@sentry/vite-plugin";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { headersFile, missingValues } from "./config/security-headers.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Writes dist/_headers (CSP and caching for Cloudflare, see
// config/security-headers.js) from the VITE_* values of this build.
function securityHeadersFile(mode) {
  const env = loadEnv(mode, process.cwd(), "VITE_");
  const values = {
    api: env.VITE_API,
    auth0Domain: env.VITE_AUTH0_DOMAIN,
    sentryDsn: env.VITE_SENTRY_DSN,
  };
  return {
    name: "skdvin-security-headers",
    apply: "build",
    generateBundle() {
      const missing = missingValues(values);
      if (missing.length) {
        this.warn(`_headers: CSP without ${missing.join(", ")} (not set)`);
      }
      this.emitFile({
        type: "asset",
        fileName: "_headers",
        source: headersFile(values),
      });
    },
  };
}

// https://vitejs.dev/config/
// Sentry release with source maps: only in deploy builds, where
// .github/workflows/deploy-environment.yml sets the token. The maps are
// "hidden" (no sourceMappingURL) and deleted after the upload, so they never
// reach the host. The plugin also injects the release into the bundle, which
// Sentry.init picks up.
function sentryRelease(mode) {
  if (mode !== "production" || !process.env.SENTRY_AUTH_TOKEN) return null;
  return sentryVitePlugin({
    org: "skdvin",
    project: process.env.SENTRY_PROJECT,
    authToken: process.env.SENTRY_AUTH_TOKEN,
    release: { name: process.env.SENTRY_RELEASE },
    // also when the upload fails: maps never reach the host
    sourcemaps: { delete: true },
    telemetry: false,
  });
}

export default defineConfig(({ mode }) => configFor(mode));

function configFor(mode) {
  const sentry = sentryRelease(mode);
  return {
    // sentry last: it reads the final chunks
    plugins: [
      vue(),
      vuetify({ autoImport: false }),
      securityHeadersFile(mode),
      sentry,
    ],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
        // In test mode, redirect @auth0/auth0-vue to a lightweight mock so
        // components share the same Vue instance as the test environment.
        ...(process.env.VITEST
          ? {
              "@auth0/auth0-vue": path.resolve(
                __dirname,
                "tests/unit/__mocks__/auth0-vue.js",
              ),
            }
          : {}),
        // Playwright builds (`vite build --mode e2e`) use a fake Auth0 whose
        // user/roles are set by the tests. Never active in normal builds.
        ...(mode === "e2e"
          ? {
              "@auth0/auth0-vue": path.resolve(
                __dirname,
                "e2e/support/auth0-stub.js",
              ),
            }
          : {}),
      },
      extensions: [".js", ".json", ".jsx", ".mjs", ".ts", ".tsx", ".vue"],
    },
    server: {
      port: 8080,
      proxy: {
        "/api": {
          target: "http://localhost:8081",
          changeOrigin: true,
          ws: true,
        },
      },
    },
    define: {
      "process.env": {},
      __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: "false",
    },
    build: {
      sourcemap: sentry ? "hidden" : false,
      rolldownOptions: {
        output: {
          // Split large, rarely changing libraries into their own cacheable chunks.
          // A group also pulls in the dependencies of its modules: `vue` has the
          // highest priority so Vue's core is not dragged into `vuetify` or `vendor`.
          codeSplitting: {
            groups: [
              {
                name: "vue",
                test: /[\\/]node_modules[\\/](@vue|vue|vue-router|vue-i18n|@intlify|pinia)[\\/]/,
                priority: 40,
              },
              {
                name: "vuetify",
                test: /[\\/]node_modules[\\/]vuetify[\\/]/,
                priority: 30,
              },
              {
                name: "sentry",
                test: /[\\/]node_modules[\\/]@sentry/,
                priority: 20,
              },
              { name: "vendor", test: /[\\/]node_modules[\\/]/, priority: 10 },
            ],
          },
        },
      },
    },
    optimizeDeps: {
      // In test mode: exclude vue (prevent duplicate instances between Vite ESM and
      // Node CJS), exclude axios (browser optimizer externalizes util/stream which
      // axios/form-data need). Let Node.js load them from CJS directly so all
      // packages share the same module instances.
      include: process.env.VITEST
        ? ["vue-router", "vuetify", "luxon"]
        : [
            "vue",
            "vue-router",
            "vuetify",
            "luxon",
            "axios",
            // Vuetify 4 upgrade guide: keeps a single useStack instance in dev,
            // otherwise overlays inside a dialog can open behind it
            "vuetify/components/VOverlay",
            "vuetify/components/VDialog",
            "vuetify/components/VMenu",
            "vuetify/components/VSelect",
            "vuetify/components/VTooltip",
          ],
    },
    test: {
      globals: true,
      environment: "jsdom",
      setupFiles: ["tests/unit/setup.js"],
      include: ["tests/unit/**/*.spec.js"],
      server: {
        deps: {
          inline: ["vuetify"],
        },
      },
      coverage: {
        provider: "v8",
        reporter: ["text", "json", "html"],
        exclude: ["node_modules/", "tests/", "**/*.spec.js"],
      },
    },
  };
}
