import { test, expect } from "../support/fixtures.js";
import { t } from "../support/ui.js";

// After a deploy, a tab open on the old version asks for chunks that no
// longer exist (Cloudflare answers missing /assets/* with 404).
test("a route chunk of an older deploy is gone: loads the target page anew", async ({
  page,
  api,
}) => {
  let requests = 0;
  await page.route(/\/assets\/FaqView-[^/]+\.js$/, (route) => {
    requests += 1;
    return requests === 1
      ? route.fulfill({ status: 404, body: "Not Found" })
      : route.continue();
  });

  await page.goto("/de/home");
  await page
    .locator(".v-navigation-drawer")
    .getByText(t("faq.faq"), { exact: true })
    .click();

  await expect(page).toHaveURL(/\/de\/faq$/);
  const faq = api.state.commonSettings.faq;
  await expect(
    page.getByRole("button", { name: faq[0].question }),
  ).toBeVisible();
  expect(requests).toBe(2);
});
