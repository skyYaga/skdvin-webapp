import { describe, it, expect, vi } from "vitest";
import { auth0Options } from "@/auth/options";

const base = {
  domain: "tenant.eu.auth0.com",
  clientId: "client-123",
  audience: "https://api.example",
  origin: "https://app.example",
};

describe("auth0Options", () => {
  it("uses rotating refresh tokens with iframe fallback, kept in localStorage", () => {
    const options = auth0Options({ ...base, router: { push: vi.fn() } });

    expect(options).toMatchObject({
      domain: base.domain,
      clientId: base.clientId,
      authorizationParams: {
        audience: base.audience,
        redirect_uri: base.origin,
      },
      cacheLocation: "localstorage",
      useRefreshTokens: true,
      useRefreshTokensFallback: true,
    });
  });

  it("returns to the target saved before the login redirect", () => {
    const router = { push: vi.fn() };
    auth0Options({ ...base, router }).onRedirectCallback({
      target: "/de/appointments",
    });

    expect(router.push).toHaveBeenCalledWith("/de/appointments");
  });

  it.each([undefined, {}, { target: "" }])(
    "falls back to the current path without a target (%o)",
    (appState) => {
      window.history.replaceState(null, "", "/en/home");
      const router = { push: vi.fn() };
      auth0Options({ ...base, router }).onRedirectCallback(appState);

      expect(router.push).toHaveBeenCalledWith("/en/home");
    },
  );
});
