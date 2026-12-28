import { test as base, expect } from "@playwright/test";
import { MockApi } from "./mock-api.js";

const ROLE_USERS = {
  admin: { email: "admin@e2e.example", roles: ["ROLE_ADMIN"] },
  moderator: { email: "moderator@e2e.example", roles: ["ROLE_MODERATOR"] },
  tandemmaster: { email: "tm@e2e.example", roles: ["ROLE_TANDEMMASTER"] },
  videoflyer: { email: "vf@e2e.example", roles: ["ROLE_VIDEOFLYER"] },
};

export const test = base.extend({
  /** Mock backend, installed before every test. */
  api: async ({ page }, use) => {
    const api = new MockApi();
    await api.install(page);
    await use(api);
  },

  /** loginAs('admin' | 'moderator' | 'tandemmaster' | 'videoflyer'), before page.goto(). */
  loginAs: async ({ page }, use) => {
    await use(async (role) => {
      const user = ROLE_USERS[role];
      if (!user) throw new Error(`unknown role ${role}`);
      await page.addInitScript(
        (u) => window.localStorage.setItem("e2e-auth", JSON.stringify(u)),
        user,
      );
    });
  },
});

export { expect };
