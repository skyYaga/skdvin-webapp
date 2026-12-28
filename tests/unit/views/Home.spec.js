import { describe, it, expect } from "vitest";
import { mountComponent } from "../helpers";
import HomeView from "@/views/HomeView.vue";

describe("HomeView.vue", () => {
  it("shows the welcome hero above the hint and the booking", async () => {
    const wrapper = await mountComponent(HomeView);
    const order = ["WelcomeHero", "HomepageHint", "BookAppointment"].map(
      (name) => wrapper.html().indexOf(wrapper.findComponent({ name }).html()),
    );
    expect(order.every((i) => i >= 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
  });
});
