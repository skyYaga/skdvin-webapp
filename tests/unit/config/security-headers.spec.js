import {
  contentSecurityPolicy,
  headersFile,
  missingValues,
  securityHeaders,
  sentryEndpoints,
} from "../../../config/security-headers.js";

// Shape of the real values (the DSN key is public: it ships in the bundle)
const dsn =
  "https://9d3f0ac6e237457099e846b977f69d69@o381189.ingest.sentry.io/5219798";
const uat = {
  api: "https://skdvin-api-acc.herokuapp.com/api",
  auth0Domain: "skdvin-dev.eu.auth0.com",
  sentryDsn: dsn,
};

describe("sentryEndpoints", () => {
  it("derives the ingest origin and the CSP report URI from the DSN", () => {
    expect(sentryEndpoints(dsn)).toEqual({
      origin: "https://o381189.ingest.sentry.io",
      reportUri:
        "https://o381189.ingest.sentry.io/api/5219798/security/?sentry_key=9d3f0ac6e237457099e846b977f69d69",
    });
  });

  it.each([undefined, "", "not a url", "https://o1.ingest.sentry.io/5"])(
    "returns null for %j",
    (value) => {
      expect(sentryEndpoints(value)).toBeNull();
    },
  );
});

describe("contentSecurityPolicy", () => {
  it("allows only this environment's API, Auth0 tenant and Sentry project", () => {
    expect(contentSecurityPolicy(uat)).toBe(
      "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self'; " +
        "font-src 'self'; script-src 'self'; " +
        "connect-src https://skdvin-api-acc.herokuapp.com https://skdvin-dev.eu.auth0.com https://o381189.ingest.sentry.io; " +
        "frame-src 'self' https://skdvin-dev.eu.auth0.com; " +
        "report-uri https://o381189.ingest.sentry.io/api/5219798/security/?sentry_key=9d3f0ac6e237457099e846b977f69d69",
    );
  });

  it("uses the prod hosts for a prod build, without the UAT ones", () => {
    const csp = contentSecurityPolicy({
      api: "https://api.hassfurt.mydropz.one/api",
      auth0Domain: "skdvin-prod.eu.auth0.com",
      sentryDsn: dsn,
    });
    expect(csp).toContain(
      "connect-src https://api.hassfurt.mydropz.one https://skdvin-prod.eu.auth0.com https://o381189.ingest.sentry.io;",
    );
    expect(csp).toContain("frame-src 'self' https://skdvin-prod.eu.auth0.com;");
    expect(csp).not.toMatch(/skdvin-dev|skdvin-api-acc/);
  });

  it("allows the own origin for a relative API path", () => {
    expect(contentSecurityPolicy({ api: "/api" })).toContain(
      "connect-src 'self';",
    );
  });

  it("stays valid without any values", () => {
    const csp = contentSecurityPolicy();
    expect(csp).toContain("connect-src 'none'");
    expect(csp).toMatch(/frame-src 'self'$/);
    expect(csp).not.toContain("report-uri");
  });
});

describe("headersFile", () => {
  const file = headersFile(uat);
  const lines = file.trimEnd().split("\n");

  it("gives every path the security headers and no-cache", () => {
    const all = lines.slice(0, lines.indexOf("/assets/*"));
    expect(all[0]).toBe("/*");
    for (const [name, value] of securityHeaders(uat)) {
      expect(all).toContain(`  ${name}: ${value}`);
    }
    expect(all).toContain("  Cache-Control: no-cache");
  });

  it("caches hashed assets for a year instead of revalidating them", () => {
    expect(lines.slice(lines.indexOf("/assets/*"))).toEqual([
      "/assets/*",
      "  ! Cache-Control",
      "  Cache-Control: public, max-age=31536000, immutable",
    ]);
  });

  it("keeps every line within Cloudflare's 2,000 character limit", () => {
    for (const line of lines) expect(line.length).toBeLessThanOrEqual(2000);
  });
});

describe("missingValues", () => {
  it("names what the build lacks", () => {
    expect(missingValues({ api: "/api" })).toEqual([
      "VITE_AUTH0_DOMAIN",
      "VITE_SENTRY_DSN",
    ]);
    expect(missingValues(uat)).toEqual([]);
  });
});
