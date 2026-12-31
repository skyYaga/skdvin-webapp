// Response headers for the static host (Cloudflare Workers static assets),
// written to dist/_headers at build time by the plugin in vite.config.js.
//
// The CSP is built per environment from the same VITE_* values the bundle is
// built with, so each build only allows its own API, Auth0 tenant and Sentry
// project. Format: https://developers.cloudflare.com/workers/static-assets/headers/
//
// config/nginx.conf.erb still holds the Heroku copy of these headers until
// the move is done; config/check-headers.sh checks both.

/** Origin of an absolute URL, or null for a relative one such as "/api". */
function originOf(url) {
  try {
    return new URL(url).origin;
  } catch {
    return null;
  }
}

/**
 * Sentry ingest origin and CSP report URI from a DSN
 * (https://<key>@<host>/<project>).
 */
export function sentryEndpoints(dsn) {
  if (!dsn) return null;
  let url;
  try {
    url = new URL(dsn);
  } catch {
    return null;
  }
  // "/5219798" → "5219798" (no regex: Sonar S8786, backtracking)
  const project = url.pathname.split("/").filter(Boolean).join("/");
  if (!url.username || !project) return null;
  return {
    origin: url.origin,
    reportUri: `${url.origin}/api/${project}/security/?sentry_key=${url.username}`,
  };
}

/**
 * Content-Security-Policy for one environment.
 * @param {object} env
 * @param {string} [env.api] VITE_API: absolute API URL, or a path on this origin
 * @param {string} [env.auth0Domain] VITE_AUTH0_DOMAIN, e.g. skdvin-dev.eu.auth0.com
 * @param {string} [env.sentryDsn] VITE_SENTRY_DSN
 */
export function contentSecurityPolicy({ api, auth0Domain, sentryDsn } = {}) {
  const auth0 = auth0Domain ? `https://${auth0Domain}` : null;
  const sentry = sentryEndpoints(sentryDsn);
  const apiSource = api ? (originOf(api) ?? "'self'") : null;

  const connect = [apiSource, auth0, sentry?.origin].filter(Boolean);
  const directives = [
    "default-src 'self'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self'",
    "font-src 'self'",
    "script-src 'self'",
    // 'none' if nothing is configured: a bare "connect-src" would be invalid
    `connect-src ${[...new Set(connect)].join(" ") || "'none'"}`,
    // Auth0's silent-auth iframe (refresh token fallback, see src/auth/options.js)
    `frame-src ${["'self'", auth0].filter(Boolean).join(" ")}`,
  ];
  if (sentry) directives.push(`report-uri ${sentry.reportUri}`);
  return directives.join("; ");
}

/** The security headers every response gets, as [name, value] pairs. */
export function securityHeaders(env) {
  return [
    ["Content-Security-Policy", contentSecurityPolicy(env)],
    ["Referrer-Policy", "no-referrer-when-downgrade"],
    ["Strict-Transport-Security", "max-age=31536000; includeSubDomains"],
    ["X-Content-Type-Options", "nosniff"],
    ["X-Frame-Options", "DENY"],
  ];
}

/**
 * Contents of dist/_headers.
 * - Everything, including the SPA fallback for /:lang/... routes, is
 *   revalidated, so a deploy is picked up on the next load.
 * - Vite's hashed /assets/ never change under the same name: cache for good.
 *   "! Cache-Control" drops the no-cache inherited from the /* rule.
 */
export function headersFile(env) {
  const lines = [
    "/*",
    ...securityHeaders(env).map(([name, value]) => `  ${name}: ${value}`),
    "  Cache-Control: no-cache",
    "/assets/*",
    "  ! Cache-Control",
    "  Cache-Control: public, max-age=31536000, immutable",
  ];
  return lines.join("\n") + "\n";
}

/** Names of the VITE_* values the CSP needs but the build doesn't have. */
export function missingValues({ api, auth0Domain, sentryDsn } = {}) {
  return [
    !api && "VITE_API",
    !auth0Domain && "VITE_AUTH0_DOMAIN",
    !sentryEndpoints(sentryDsn) && "VITE_SENTRY_DSN",
  ].filter(Boolean);
}
