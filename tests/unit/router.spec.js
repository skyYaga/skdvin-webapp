import { describe, it, expect, vi, beforeEach } from "vitest";

// the real router, without loading any view or Auth0
vi.mock("@/views/HomeView.vue", () => ({ default: { render: () => null } }));
vi.mock("@/auth/authGuard", () => ({ authGuard: () => true }));

// The /:lang guard runs when that record is entered, i.e. on a page load:
// each test loads a fresh router and makes its first navigation.
let router;
let i18n;

beforeEach(async () => {
  vi.resetModules();
  router = (await import("@/router")).default;
  i18n = (await import("@/i18n")).default;
  i18n.global.locale.value = "de";
});

const load = async (path) => {
  await router.push(path);
  return router.currentRoute.value.fullPath;
};

describe("router", () => {
  it("switches the i18n locale to the one in the path", async () => {
    expect(await load("/en/home")).toBe("/en/home");
    expect(i18n.global.locale.value).toBe("en");
  });

  it("redirects an unknown locale to German", async () => {
    expect(await load("/xx/home")).toBe("/de/home");
    expect(i18n.global.locale.value).toBe("de");
  });

  it("sends the bare locale to its home page", async () => {
    expect(await load("/en")).toBe("/en/home");
  });

  it("sends the root to the German home page", async () => {
    expect(await load("/")).toBe("/de/home");
  });
});
