import { test, expect } from "../support/fixtures.js";
import { t } from "../support/ui.js";

test.describe("appointment verification link", () => {
  test("valid token confirms the appointment", async ({ page, api }) => {
    await page.goto("/de/appointment/verify?id=42&token=abc");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      t("appointment.confirmation.success"),
    );
    await expect(page.getByText(t("result.verified"))).toBeVisible();
    await expect(
      page.getByRole("link", { name: t("result.toHome") }),
    ).toBeVisible();
    const call = api.calls("GET", "/appointment/42/confirm/abc")[0];
    expect(call.headers["accept-language"]).toBe("de");
  });

  test("invalid token shows an error", async ({ page, api }) => {
    api.state.verify.success = false;
    await page.goto("/de/appointment/verify?id=42&token=wrong");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      t("appointment.confirmation.error"),
    );
    await expect(page.getByRole("alert")).toContainText("Token invalid");
  });
});
