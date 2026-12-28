import { describe, it, expect } from "vitest";
import { vScrollRegion } from "@/directives/scrollRegion";

describe("v-scroll-region", () => {
  it("makes the table wrapper a focusable, named region", () => {
    const el = document.createElement("div");
    el.innerHTML = '<div class="v-table__wrapper"><table></table></div>';
    vScrollRegion.mounted(el, { value: "Verfügbare Tandemmaster" });
    const wrapper = el.querySelector(".v-table__wrapper");
    expect(wrapper.getAttribute("tabindex")).toBe("0");
    expect(wrapper.getAttribute("role")).toBe("region");
    expect(wrapper.getAttribute("aria-label")).toBe("Verfügbare Tandemmaster");
  });

  it("follows a changed label (locale switch)", () => {
    const el = document.createElement("div");
    el.innerHTML = '<div class="v-table__wrapper"></div>';
    vScrollRegion.mounted(el, { value: "a" });
    vScrollRegion.updated(el, { value: "b" });
    expect(
      el.querySelector(".v-table__wrapper").getAttribute("aria-label"),
    ).toBe("b");
  });
});
